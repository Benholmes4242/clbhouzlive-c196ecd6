/**
 * POSITION: MEMBER MEDIA IS PUBLIC BY DESIGN.
 *
 * Recorded here, at the upload pipeline, because this is the assumption that
 * gets remembered the other way round in a privacy conversation a year from
 * now.
 *
 * - Every image and video this pipeline uploads lands at a BARE PERMANENT url
 *   on a CDN outside Supabase (media.clbhouz.co.uk / Cloudflare Stream).
 *   Nothing is signed and nothing expires.
 * - The post's visibility setting governs THE FEED, NOT THE FILE. A
 *   followers-only post's photograph is retrievable by anyone holding its url.
 *   That consequence is deliberate: signing would touch every render path in
 *   the app to protect something nothing currently relies on, and clbhouz is a
 *   photo-sharing golf app.
 * - The post page's "Who can see this" row (golf post page brief) chooses
 *   the post's visibility for THE FEED only. Its copy must never promise a
 *   private file: files stay at bare permanent urls whatever is chosen.
 * - RLS on post_media therefore only ever gated METADATA, not files. The
 *   blanket public-read policy was dropped to stop anonymous ENUMERATION of
 *   every url in one request, and to stop a future exif column publishing
 *   itself. That is not file protection and was never claimed to be.
 * - If signed urls are ever introduced, this header and the audience-copy rule
 *   beside the visibility enums (useUpdatePost.ts) both change together.
 */
// postUploadController - module-level upload engine that OUTLIVES the composer.
//
// The composer fires jobs at start(); the controller then owns their lifecycle
// entirely - compression, R2/TUS upload, per-file post_media inserts, and the
// final finalize_post_v2 RPC. Uploads keep running through any React unmount:
// closing the composer, navigating away, backgrounding the tab all leave the
// job untouched. Only killing the whole app stops it (the publisher cron
// sweeper is the backstop for stuck-processing rows).
//
// Emits the same pendingPostsStore/eventBus lifecycle the old orchestrator
// did so feed pending cards + toasts remain unchanged.

import { requestOwnFeedRefresh } from '@/lib/ownFeedRefresh';
import { imageUploadFileName, assertSavableImageUrl } from '@/lib/media/imageUploadName';
import { supabase } from '@/integrations/supabase/client';
import { uploadEventBus } from '@/uploads/uploadEventBus';
import { compressImage, COMPRESSION_PRESETS } from '@/uploads/imageCompression';
import { uploadVideoResilient } from '@/uploads/resilientVideoUpload';
import { uploadToCloudflareR2 } from '@/utils/cloudflareUpload';
import { derivePosterUrl } from '@/uploads/posterUrl';
import { trackError } from '@/lib/errorTracking';
import { bakeFrameCrop } from './bakeFrameCrop';
import type { StageMediaItem } from '../hooks/useStageComposer';
import { writeShotTagAfterUpload, shotMediaPatch, type ShotTagJob, type SavedHoleTag } from './shotTagWrites';

export interface UploadJobContext {
  jobId: string;
  postId: string;
  userId: string;
  actorType: 'personal' | 'business';
  actorId: string;
  isScheduled: boolean;
  scheduledAt?: string;
  /**
   * Edit mode: post already exists and is (usually) published. Skip the
   * finalize_post_v2 call (which flips processing -> published) and skip
   * the post:shell-created event (no pending card - the post row is real).
   */
  skipFinalize?: boolean;
  /** Continue numbering post_media.display_order from this offset (edit adds). */
  displayOrderOffset?: number;
  /** Per-photo course tags, written when each item's upload completes
   *  (see shotTagWrites.ts). Rides the job so it survives the composer. */
  shotTags?: ShotTagJob;
}

export type UploadJobPhase = 'running' | 'complete' | 'failed';

export interface UploadJobSnapshot {
  jobId: string;
  postId: string;
  phase: UploadJobPhase;
  totalFiles: number;
  completedFiles: number;
  failedFiles: number;
  overallProgress: number; // 0..100
  /**
   * BRIEF_UPLOAD_PROGRESS S2 - the phase model. A percentage alone lies at the
   * start: bake and compress happen before a single byte moves.
   *   preparing  - job start until the first progress event of the current item
   *   uploading  - bytes are moving
   *   publishing - every item done, finalize_post_v2 in flight
   */
  stage: 'preparing' | 'uploading' | 'publishing';
  /** Bytes moved so far across every item. */
  bytesUploaded: number;
  /**
   * Known total. GROWS during a multi-image post because item 3's compressed
   * size is unknown until item 3 is compressed. Never estimated from original
   * file sizes - a wrong estimate would make the bar retreat.
   */
  bytesTotal: number;
  savedHoleTags?: SavedHoleTag[];
  currentItemId?: string;
  /** Brief 220: each shot's own progress, 0..100, keyed by item id (the
   *  controller's perFile), so a tile can draw its own bar. */
  itemProgress?: Record<string, number>;
  error?: string;
}

type Listener = (s: UploadJobSnapshot) => void;

interface InternalJob {
  ctx: UploadJobContext;
  items: StageMediaItem[];
  snapshot: UploadJobSnapshot;
  perFile: Record<string, number>;
  bytesById: Record<string, { uploaded: number; total: number }>;
  listeners: Set<Listener>;
}

const jobs = new Map<string, InternalJob>();
const globalListeners = new Set<Listener>();

function emitSnapshot(job: InternalJob) {
  const total = job.items.length || 1;
  const sum = Object.values(job.perFile).reduce((acc, v) => acc + v, 0);
  const next = Math.min(100, Math.round(sum / total));
  // MONOTONIC: a bar that retreats destroys trust in every other figure on the
  // screen. If a recomputation would lower the value, hold the previous one.
  job.snapshot.overallProgress = Math.max(job.snapshot.overallProgress, next);
  let up = 0;
  let tot = 0;
  for (const b of Object.values(job.bytesById)) { up += b.uploaded; tot += b.total; }
  job.snapshot.bytesUploaded = up;
  job.snapshot.bytesTotal = tot;
  job.snapshot.itemProgress = { ...job.perFile };
  for (const l of job.listeners) l(job.snapshot);
  for (const l of globalListeners) l(job.snapshot);
}

async function insertMediaRow(
  postId: string,
  displayOrder: number,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase.from('post_media').insert({
    post_id: postId,
    display_order: displayOrder,
    upload_status: 'completed',
    // Images have no encoding stage; videos still await Stream completion.
    processing_status: patch.media_type === 'image' ? 'complete' : 'ready',
    ...patch,
  } as never);
  if (error) throw error;
}

async function runImage(job: InternalJob, item: StageMediaItem, displayOrder: number) {
  const { ctx } = job;
  uploadEventBus.emit('file:upload-start', {
    type: 'file:upload-start',
    jobId: ctx.jobId,
    fileId: item.id,
    fileIndex: displayOrder,
    totalFiles: job.items.length,
  });

  const crop = item.crop;
  const hasCropAdjust = !!crop && (crop.scale !== 1 || crop.x !== 50 || crop.y !== 50);
  const shouldBake = (item.frame && item.frame !== 'original') || hasCropAdjust;
  if(item.remoteUrl && !shouldBake) {
    await insertMediaRow(ctx.postId,displayOrder,{...shotMediaPatch(ctx.shotTags,item.id),media_type:'image',media_url:item.remoteUrl,width:item.naturalWidth??null,height:item.naturalHeight??null,filter_id:item.filterId??null,studio_edits:{shotTag:ctx.shotTags?.items[item.id]??null,frame:item.frame,crop:item.crop??null}});
    await writeShotTagAfterUpload(ctx.shotTags, ctx.userId, item, { url: item.remoteUrl }, tag => { (job.snapshot.savedHoleTags ??= []).push(tag); });
    job.perFile[item.id]=100;emitSnapshot(job);
    uploadEventBus.emit('file:upload-complete',{type:'file:upload-complete',jobId:ctx.jobId,fileId:item.id});return;
  }
  let sourceFile=item.file;
  if(!sourceFile && item.remoteUrl) {const response=await fetch(item.remoteUrl);if(!response.ok) throw new Error('Draft photo could not be loaded'); const blob=await response.blob();sourceFile=new File([blob],'draft-photo.jpg',{type:blob.type});}
  if(!sourceFile) throw new Error('Image item missing file');
  if (shouldBake) {
    try {
      const pos = crop ? { x: crop.x, y: crop.y } : { x: 50, y: 50 };
      const scale = crop?.scale ?? 1;
      sourceFile = await bakeFrameCrop(sourceFile, item.frame, pos, scale);
    } catch (err) {
      console.warn('[post-v2] frame bake failed, falling back to original', err);
    }
  }

  const compressed = await compressImage(sourceFile, COMPRESSION_PRESETS.feed);
  // bytesTotal only becomes known here - the compressed size, never an estimate.
  job.bytesById[item.id] = { uploaded: 0, total: compressed.file.size };
  emitSnapshot(job);

  const result = await uploadToCloudflareR2(
    compressed.file,
    'clbhouz-post-images',
    imageUploadFileName(compressed.file, `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`),
    (bytesUploaded, bytesTotal) => {
      const pct = bytesTotal > 0 ? Math.round((bytesUploaded / bytesTotal) * 100) : 0;
      job.perFile[item.id] = pct;
      job.bytesById[item.id] = { uploaded: bytesUploaded, total: bytesTotal };
      job.snapshot.stage = 'uploading';
      uploadEventBus.emit('file:upload-progress', {
        type: 'file:upload-progress',
        jobId: ctx.jobId,
        fileId: item.id,
        progress: pct,
        bytesUploaded,
        bytesTotal,
      });
      emitSnapshot(job);
    },
  );
  if (!result.success || !result.publicUrl) {
    throw new Error(result.error || 'Image upload failed');
  }
  assertSavableImageUrl(result.publicUrl, result.publicUrl);
  job.perFile[item.id] = 100;
  {
    const known = job.bytesById[item.id];
    if (known) job.bytesById[item.id] = { uploaded: known.total, total: known.total };
  }
  uploadEventBus.emit('file:upload-progress', {
    type: 'file:upload-progress',
    jobId: ctx.jobId,
    fileId: item.id,
    progress: 100,
  });
  emitSnapshot(job);

  await insertMediaRow(ctx.postId, displayOrder, {
    ...shotMediaPatch(ctx.shotTags, item.id),
    media_type: 'image',
    media_url: result.publicUrl,
    aspect_ratio: compressed.width && compressed.height ? compressed.width / compressed.height : null,
    width: compressed.width ?? null,
    height: compressed.height ?? null,
    studio_edits: { shotTag: ctx.shotTags?.items[item.id] ?? null, frame: item.frame, crop: item.crop ?? null },
  });
  await writeShotTagAfterUpload(ctx.shotTags, ctx.userId, item, { url: result.publicUrl }, tag => { (job.snapshot.savedHoleTags ??= []).push(tag); });

  uploadEventBus.emit('file:upload-complete', {
    type: 'file:upload-complete',
    jobId: ctx.jobId,
    fileId: item.id,
  });
}

async function runVideo(job: InternalJob, item: StageMediaItem, displayOrder: number) {
  const { ctx } = job;
  uploadEventBus.emit('file:upload-start', {
    type: 'file:upload-start',
    jobId: ctx.jobId,
    fileId: item.id,
    fileIndex: displayOrder,
    totalFiles: job.items.length,
  });

  if(item.remoteUrl && item.streamId) {
    await insertMediaRow(ctx.postId,displayOrder,{...shotMediaPatch(ctx.shotTags,item.id),media_type:'video',media_url:item.remoteUrl,stream_id:item.streamId,poster_url:item.posterUrl??derivePosterUrl({streamId:item.streamId,posterTimestamp:item.posterTimestamp??null,durationSeconds:item.duration??null}),width:item.naturalWidth??null,height:item.naturalHeight??null,duration_seconds:item.duration??null,trim_start:item.trimStart??null,trim_end:item.trimEnd??null,poster_timestamp:item.posterTimestamp??null,filter_id:item.filterId??null,studio_edits:{shotTag:ctx.shotTags?.items[item.id]??null,frame:item.frame,crop:item.crop??null}});
    await writeShotTagAfterUpload(ctx.shotTags, ctx.userId, item, { url: item.remoteUrl, streamId: item.streamId }, tag => { (job.snapshot.savedHoleTags ??= []).push(tag); });
    job.perFile[item.id]=100;emitSnapshot(job);uploadEventBus.emit('file:upload-complete',{type:'file:upload-complete',jobId:ctx.jobId,fileId:item.id});return;
  }
  if (!item.file) throw new Error('Video item missing file');
  const videoFile: File = item.file;
  const streamId = await new Promise<string>((resolve, reject) => {
    uploadVideoResilient({
      file: videoFile,
      onProgress: (bytesUploaded, bytesTotal) => {
        const pct = bytesTotal > 0 ? Math.round((bytesUploaded / bytesTotal) * 100) : 0;
        job.perFile[item.id] = pct;
        job.bytesById[item.id] = { uploaded: bytesUploaded, total: bytesTotal };
        job.snapshot.stage = 'uploading';
        uploadEventBus.emit('file:upload-progress', {
          type: 'file:upload-progress',
          jobId: ctx.jobId,
          fileId: item.id,
          progress: pct,
          bytesUploaded,
          bytesTotal,
        });
        emitSnapshot(job);
      },
      onSuccess: (sid) => resolve(sid),
      onError: (err) => reject(err),
      metadata: { postId: ctx.postId, actorType: ctx.actorType, actorId: ctx.actorId },
    }).catch(reject);
  });

  const posterTimestamp = typeof item.posterTimestamp === 'number' ? item.posterTimestamp : null;

  // A WRITE THAT NEVER HAPPENS LEAVES NO TRACE. A column that can be silently
  // skipped will be. This used to be
  //     ...(posterUrl ? { poster_url: posterUrl } : {})
  // and because nobody ever picks a poster frame, poster_url was never written
  // for eight weeks and nothing anywhere reported it. poster_url is now ALWAYS
  // written: the member's chosen frame if there is one, otherwise the derived
  // Stream thumbnail. One definition of that URL lives in @/uploads/posterUrl
  // and the SQL backfill agrees with it exactly.
  const posterUrl = derivePosterUrl({
    streamId,
    posterTimestamp,
    durationSeconds: item.duration ?? null,
  });

  // Assert at the write. Never blocks the member's post - reports instead.
  if (!posterUrl) {
    trackError({
      kind: 'error',
      message: `postUploadController: poster_url absent at insert for stream ${streamId}`,
    });
  }

  await insertMediaRow(ctx.postId, displayOrder, {
    ...shotMediaPatch(ctx.shotTags, item.id),
    media_type: 'video',
    media_url: `stream:${streamId}`,
    stream_id: streamId,
    trim_start: item.trimStart ?? null,
    trim_end: item.trimEnd ?? null,
    poster_timestamp: posterTimestamp,
    poster_url: posterUrl,
    width:item.naturalWidth??null,
    height:item.naturalHeight??null,
    duration_seconds:item.duration??null,
    studio_edits: { shotTag: ctx.shotTags?.items[item.id] ?? null, frame: item.frame, crop: item.crop ?? null },
  });
  await writeShotTagAfterUpload(ctx.shotTags, ctx.userId, item, { streamId }, tag => { (job.snapshot.savedHoleTags ??= []).push(tag); });

  uploadEventBus.emit('file:upload-complete', {
    type: 'file:upload-complete',
    jobId: ctx.jobId,
    fileId: item.id,
  });
}

async function runJob(job: InternalJob): Promise<void> {
  const { ctx, items } = job;
  const offset = ctx.displayOrderOffset ?? 0;

  if (!ctx.skipFinalize) {
    uploadEventBus.emit('post:shell-created', {
      type: 'post:shell-created',
      jobId: ctx.jobId,
      postId: ctx.postId,
      actorType: ctx.actorType,
      actorId: ctx.actorId,
      hasMedia: items.length > 0,
    });
  }

  const failedIndices: number[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    job.snapshot.currentItemId = item.id;
    job.snapshot.stage = 'preparing';
    emitSnapshot(job);
    try {
      if (item.type === 'video') {
        await runVideo(job, item, offset + i);
      } else {
        await runImage(job, item, offset + i);
      }
      job.snapshot.completedFiles++;
      emitSnapshot(job);
    } catch (err) {
      failedIndices.push(i);
      job.snapshot.failedFiles++;
      uploadEventBus.emit('file:upload-failed', {
        type: 'file:upload-failed',
        jobId: ctx.jobId,
        fileId: item.id,
        error: err instanceof Error ? err.message : String(err),
      });
      emitSnapshot(job);
    }
  }

  if (job.snapshot.completedFiles === 0 && items.length > 0) {
    throw new Error('All media uploads failed');
  }

  if (failedIndices.length > 0) {
    uploadEventBus.emit('upload:partial-failure', {
      type: 'upload:partial-failure',
      jobId: ctx.jobId,
      completedFiles: job.snapshot.completedFiles,
      failedFiles: failedIndices.length,
      totalFiles: items.length,
    });
  }

  job.snapshot.stage = 'publishing';
  emitSnapshot(job);

  if (!ctx.skipFinalize) {
    const { data: fin, error } = await supabase.rpc('finalize_post_v2', { p_post_id: ctx.postId });
    if (error) throw error;

    const finalized = (fin as any)?.finalized === true;

    if (!finalized) {
      const reason = (fin as any)?.reason
        ?? ((fin as any)?.pending_media != null
             ? `media still processing (${(fin as any).pending_media})`
             : 'finalize refused');

      throw new Error(`Post could not be published: ${reason}`);
    }
  }

  /* PF1B: the hole guide is server-side now (posts.add_to_hole_guide). The
     client never writes hole-guide media rows — the database adds every ready
     photo, and every video once it has a poster, including after the app
     closes. */

  uploadEventBus.emit('upload:complete', {
    type: 'upload:complete',
    jobId: ctx.jobId,
    uploadType: 'post',
    postId: ctx.postId,
    actorType: ctx.actorType,
    actorId: ctx.actorId,
    isScheduled: ctx.isScheduled,
    scheduledAt: ctx.scheduledAt,
  });
}


/**
 * Start an upload job. Returns synchronously with the job snapshot; the
 * actual work runs in the background and survives any React unmount.
 */
export function startPostUpload(ctx: UploadJobContext, items: StageMediaItem[]): UploadJobSnapshot {
  const job: InternalJob = {
    ctx,
    items,
    perFile: {},
    bytesById: {},
    listeners: new Set(),
    snapshot: {
      jobId: ctx.jobId,
      postId: ctx.postId,
      phase: 'running',
      totalFiles: items.length,
      completedFiles: 0,
      failedFiles: 0,
      overallProgress: 0,
      stage: 'preparing',
      bytesUploaded: 0,
      bytesTotal: 0,
    },
  };
  jobs.set(ctx.jobId, job);

  runJob(job)
    .then(() => {
      job.snapshot.phase = 'complete';
      job.snapshot.overallProgress = 100;
      emitSnapshot(job);
      requestOwnFeedRefresh();
      // Retain briefly so late subscribers still see the terminal state.
      setTimeout(() => jobs.delete(ctx.jobId), 30_000);
    })
    .catch((err) => {
      job.snapshot.phase = 'failed';
      job.snapshot.error = err instanceof Error ? err.message : String(err);
      uploadEventBus.emit('upload:failed', {
        type: 'upload:failed',
        jobId: ctx.jobId,
        postId: ctx.postId,
        error: job.snapshot.error ?? 'Upload failed',
      });
      emitSnapshot(job);
      setTimeout(() => jobs.delete(ctx.jobId), 30_000);
    });

  return job.snapshot;
}

export function getJobSnapshot(jobId: string): UploadJobSnapshot | null {
  return jobs.get(jobId)?.snapshot ?? null;
}

export function subscribeToJob(jobId: string, listener: Listener): () => void {
  const job = jobs.get(jobId);
  if (!job) return () => {};
  job.listeners.add(listener);
  listener(job.snapshot);
  return () => { job.listeners.delete(listener); };
}

export function subscribeToAllJobs(listener: Listener): () => void {
  globalListeners.add(listener);
  return () => { globalListeners.delete(listener); };
}
