// usePostSubmit - orchestrates create_post_v2 and hands media uploads to
// the module-level postUploadController, which OUTLIVES the composer.
//
// Text-only:  UNREACHABLE from the wizard since media became mandatory. The
//             has_media:false branch is kept only for legacy/scheduled rows.

// With media: create_post_v2(has_media:true) -> addPending/attachPostId ->
//             startPostUpload(...) fires and returns synchronously so the
//             composer can dismiss instantly. Controller finalizes later.

import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { uploadEventBus } from '@/uploads/uploadEventBus';
import { usePendingPostsStore, type PendingPost } from '@/uploads/pendingPostsStore';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useProfileData } from '@/hooks/useProfileData';
import { startPostUpload } from '../lib/postUploadController';
import { extractMentions, stripMentionMarkup } from '@/lib/mentions/format';
import type { StageMediaItem, StageCourse, FrameId } from './useStageComposer';
import type { ShotTagJob } from '../lib/shotTagWrites';
import { isHoleTag, type PostVisibility } from '../lib/golfPostRules';
import { writePostWith } from '../lib/postWith';
import { reportPostWithError } from '../lib/postWithError';
import {golfPostPatch,type PostShotTag} from '../lib/composerGolfRules';
import { videoDuration, type VideoDetails } from '../lib/videoDetails';
import { writeVideoDetails } from '../lib/videoDetailsWrites';

export interface SubmitInput {
  caption: string;
  media: StageMediaItem[];
  /** Primary course - written to posts.course_id exactly as today. */
  course: StageCourse | null;
  /** Full ordered tag list - written to posts.tagged_course_ids. */
  courses?: StageCourse[];
  scheduledAt: Date | null;

  actorType: 'personal' | 'business';
  actorId: string;
  authorName: string;
  authorAvatarUrl: string | null;
  authorUsername: string | null;
  /** Who can see this — a post_visibility value. Defaults to 'anyone'. */
  visibility?: PostVisibility;
  /** Played with: member ids written to post_with after the post exists. */
  playedWith?: string[];
  playedWithPeople?: { id: string; name: string; avatarUrl?: string | null }[];
  bestHour?: number | null;
  /** Per-photo course tags, carried with the upload job. */
  shotTags?: ShotTagJob;
  holeNo?: number | null;
  postShotTags?: PostShotTag[];
  attachedScoreId?: string | null;
  roundHoles?: number | null;
  round?: { gross: number | null; toPar: number | null };
  /** PF1B: the hole-guide toggle. Written to posts.add_to_hole_guide in the
   *  same posts patch; the server adds the media to the hole guide. */
  addToGuide?: boolean;
  videoData?: VideoDetails;
}

export type SubmitResultKind = 'published' | 'scheduled' | 'uploading';

export interface SubmitResult {
  kind: SubmitResultKind;
  postId: string;
  scheduledAt?: string;
  /** Present on the media path; drives live progress in PostSuccessV2. */
  jobId?: string;
  /** True when the client returned early and the controller is still uploading. */
  isUploading?: boolean;
  /** True when the post is scheduled (independent of upload state). */
  isScheduled?: boolean;

  // ---- facts the success screen states. Nothing is derived or invented here:
  // a field is absent when the post does not have it, and the screen omits
  // whatever is absent rather than showing a zero or a dash.
  /** Primary tagged course name, when one was tagged. */
  courseName?: string;
  /** Photo count on this post (0 for text-only). */
  photoCount?: number;
  /** Video count on this post. */
  videoCount?: number;
  /**
   * Round figures for a round post. NOTE: the post-v2 composer cannot attach a
   * round today, so nothing populates this yet - the success strip renders it
   * only when a caller supplies it, and shows media counts otherwise.
   */
  round?: { gross?: number | null; toPar?: number | null; birdies?: number | null };

  // ---- card facts (§2): the material needed to render the post AS IT WILL
  // APPEAR while it uploads. Client-side only. Media is handed over as the
  // picked File, never the composer's blob URL: that URL is owned by the
  // pending-posts store and revoked on upload:complete, the same event that
  // mounts PostedScreen. The success card mints and revokes its own URLs.
  /** The caption the member typed, verbatim (may be empty). */
  caption?: string;
  /** Posting actor's display name. */
  actorName?: string;
  /** Posting actor's avatar. */
  actorAvatarUrl?: string | null;
  /** Posting actor's id — keys the avatar fallback hue. */
  actorId?: string | null;
  /** Ordered picked media for the card's media block. `file` is absent for
   *  already-uploaded items (edit path) — those have no local preview. */
  taggedNames?: string[];
  /** Brief 220: the same saved list as taggedNames, with faces for the card. */
  taggedPeople?: { id: string; name: string; avatarUrl: string | null }[];
  mentionNames?: string[];
  visibility?: PostVisibility;
  isEdit?: boolean;
  /** Brief 176: itemId is the StageMediaItem id the tag belongs to. */
  holeTags?: { courseId: string; courseName: string; hole: number; itemId?: string }[];
  bestHour?: number | null;
  mediaPreviews?: { id: string; naturalWidth?: number; naturalHeight?: number; file?: File; type: 'image' | 'video'; posterTimestamp?: number | null; url?: string; posterUrl?: string | null; streamId?: string | null; frame?: FrameId; crop?: { x: number; y: number; scale: number } | null; duration?: number | null }[];
}

export function usePostSubmit() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { activeActor } = useActiveActor();
  const { profile } = useProfileData();

  const submit = useCallback(async (input: SubmitInput): Promise<SubmitResult> => {
    setSubmitting(true);
    setError(null);
    const jobId = crypto.randomUUID();
    const hasMedia = input.media.length > 0;
    try {
      const userId = profile?.id;
      if (!userId) throw new Error('Not signed in');

      // Push optimistic pending card only when we have media - text-only
      // posts land as real rows in a single round-trip and don't need one.
      if (hasMedia) {
        const pending: PendingPost = {
          jobId,
          postId: null,
          actorType: input.actorType,
          actorId: input.actorId,
          userId,
          viewerActorType: (activeActor?.type ?? 'personal') as 'personal' | 'business',
          viewerActorId: activeActor?.id ?? userId,
          authorName: input.authorName,
          authorAvatarUrl: input.authorAvatarUrl,
          authorUsername: input.authorUsername,
          caption: input.caption,
          media: input.media.map(m => ({ id: m.id, kind: m.type, previewUrl: m.previewUrl })),
          courseId: input.course?.id,
          courseName: input.course?.name,
          totalFiles: input.media.length,
          fileProgress: {},
          status: 'queued',
          files: input.media.map(m => m.file),
          createdAt: new Date().toISOString(),
        };
        usePendingPostsStore.getState().addPending(pending);
        uploadEventBus.emit('upload:enqueued', {
          type: 'upload:enqueued',
          jobId,
          uploadType: 'post',
          actorType: input.actorType,
          actorId: input.actorId,
          fileCount: input.media.length,
        });
      }

      // Birth the post via RPC (SECURITY INVOKER; RLS enforces actor rights).
      // Visibility: the member's "Who can see this" choice (default 'anyone').
      const { data: born, error: bornErr } = await supabase.rpc('create_post_v2', {
        p_actor_id: input.actorId,
        p_actor_type: input.actorType,
        p_content: input.caption,
        p_course_id: input.course?.id ?? undefined,
        p_has_media: hasMedia,
        p_scheduled_at: input.scheduledAt ? input.scheduledAt.toISOString() : undefined,
        p_visibility: input.visibility ?? 'anyone',
      });
      if (bornErr) throw bornErr;
      const bornObj = (born ?? {}) as { post_id?: string; status?: string; scheduled_at?: string };
      const postId = bornObj.post_id;
      if (!postId) throw new Error('create_post_v2 returned no post_id');

      // Multi-course tag: write the full ordered list to posts.tagged_course_ids.
      // The primary tag (course_id) is already set by create_post_v2 above.
      const taggedIds = (input.courses && input.courses.length > 0)
        ? input.courses.map((c) => c.id)
        : (input.course ? [input.course.id] : []);
      const postPatch = golfPostPatch({...input,attachedScoreId:input.actorType==='personal'?input.attachedScoreId:null});
      if (Object.keys(postPatch).length > 0) {
        const { error: tagErr } = await supabase
          .from('posts')
          .update(postPatch as never)
          .eq('id', postId);
        if (tagErr) console.warn('[post-v2] tag write failed:', tagErr);
      }





      const videoData = input.videoData;
      await writeVideoDetails(postId, input.media, videoData ? { ...videoData, title: stripMentionMarkup(videoData.titleMarkup ?? videoData.title) } : undefined, { scoreId: input.actorType === 'personal' ? input.attachedScoreId ?? null : null, holes: input.roundHoles ?? null });

      // Mention notifications: insert into the canonical public.mentions
      // pipeline (source_type='post'). The trg_create_mention_notification
      // trigger fans out notifications with self-mention and block guards.
      // Non-blocking: a mention-write failure must never fail the post.
      const mentions = [...new Map([...extractMentions(input.caption), ...extractMentions(videoData?.titleMarkup ?? '')].map(m => [`${m.entityType}:${m.entityId}`, m])).values()];
      if (mentions.length > 0) {
        const rows = mentions.map((m) => ({
          source_type: 'post' as const,
          source_id: postId,
          mentioned_type: m.entityType,
          mentioned_id: m.entityId,
          mentioner_id: userId,
        }));
        const { error: mErr } = await supabase
          .from('mentions')
          .insert(rows as never);
        if (mErr) console.warn('[post-v2] mentions write failed:', mErr);
      }

      // Played with: rows after the post exists. The notification is a
      // database trigger on post_with; nothing is sent from here.
      const withResult = input.playedWith?.length ? await writePostWith(postId, userId, input.playedWith) : { saved: [], error: null };
      reportPostWithError(withResult.error, input.playedWith?.length ?? 0, 'create');
      const taggedPeople = withResult.saved.flatMap(id => { const p = input.playedWithPeople?.find(p => p.id === id); return p ? [{ id: p.id, name: p.name, avatarUrl: p.avatarUrl ?? null }] : []; });
      const taggedNames = taggedPeople.map(p => p.name);
      const holeTags = input.actorType !== 'personal' || (input.visibility ?? 'anyone') !== 'anyone' ? [] : Object.entries(input.shotTags?.items ?? {}).flatMap(([itemId, choice]) => {
        if (!('hole' in choice.tag)) return [];
        const course = (input.courses ?? (input.course ? [input.course] : [])).find(c => c.id === choice.courseId);
        return course ? [{ courseId: course.id, courseName: course.name, hole: choice.tag.hole, itemId }] : [];
      });



      // Text-only or scheduled-text: single-shot. finalize is implicit on the server.
      // PF1B: the SERVER decides scheduled — create_post_v2 returns
      // status 'scheduled' for a text-only post with a scheduled time.
      if (!hasMedia) {
        const isScheduled = bornObj.status === 'scheduled' || !!input.scheduledAt;
        return {
          kind: isScheduled ? 'scheduled' : 'published',
          postId,
          scheduledAt: bornObj.scheduled_at ?? input.scheduledAt?.toISOString(),
          isScheduled,
          taggedNames,
          taggedPeople,
          mentionNames: mentions.map(m => m.display.replace(/^@/, '')),
          visibility: input.visibility ?? 'anyone',
          round: input.round,
          holeTags,
          bestHour: input.bestHour,
          courseName: input.course?.name,
          caption: input.caption,
          actorName: input.authorName,
          actorAvatarUrl: input.authorAvatarUrl,
          actorId: input.actorId,
        };
      }

      // Media path: hand off to the module-level controller and return
      // immediately. The controller finalizes on completion.
      startPostUpload(
        {
          jobId,
          postId,
          userId,
          actorType: input.actorType,
          actorId: input.actorId,
          isScheduled: !!input.scheduledAt,
          scheduledAt: input.scheduledAt?.toISOString(),
          shotTags: input.shotTags ? { ...input.shotTags, personal: input.actorType === 'personal', visibility: input.visibility ?? 'anyone' } : undefined,
        },
        input.media,
      );

      return {
        kind: 'uploading',
        taggedNames,
        taggedPeople,
        mentionNames: mentions.map(m => m.display.replace(/^@/, '')),
        visibility: input.visibility ?? 'anyone',
        round: input.round,
        holeTags,
        bestHour: input.bestHour,
        postId,
        jobId,
        scheduledAt: input.scheduledAt?.toISOString(),
        isUploading: true,
        isScheduled: !!input.scheduledAt,
        courseName: input.course?.name,
        photoCount: input.media.filter((m) => m.type !== 'video').length,
        videoCount: input.media.filter((m) => m.type === 'video').length,
        caption: input.caption,
        actorName: input.authorName,
        actorAvatarUrl: input.authorAvatarUrl,
        actorId: input.actorId,
        mediaPreviews: input.media.map((m) => ({ id: m.id, naturalWidth: m.naturalWidth, naturalHeight: m.naturalHeight, file: m.file, type: m.type, posterTimestamp: m.posterTimestamp, url: m.file ? undefined : m.previewUrl, posterUrl: m.posterUrl, streamId: m.streamId, frame: m.frame, crop: m.crop ?? null, duration: m.type === 'video' ? videoDuration(m) ?? null : null })),
      };
    } catch (e) {
      // Roll back the optimistic pending card - the post was never born.
      if (hasMedia) {
        try { usePendingPostsStore.getState().removeJob(jobId); } catch { /* store rollback best-effort */ }
      }
      const msg = e instanceof Error ? e.message : 'Submit failed';
      setError(msg);
      throw e;
    } finally {
      setSubmitting(false);
    }
  }, [profile?.id, activeActor?.id, activeActor?.type]);

  return { submit, submitting, error };
}
