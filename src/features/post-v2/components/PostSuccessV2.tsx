/** Brief 128 full-bleed outcomes. Submit-time facts own rows; upload snapshots
 * own progress and confirmed hole publication. Local Files get independent
 * object URLs (layout effect, cleanup); remote edit URLs are never revoked.
 * Shared ImmersiveSuccessShell stays frozen for review callers.
 * Brief 176: the media is OutcomeStrip, the wizard's own tiles made read-only
 * (wizardTileSize + SlideThumb), in posted order. Hole chips follow the "Hole
 * pages" row and nothing else, so a chip never claims a tag the row does not.
 * The strip and the status copy share outcomeCurrentItem, so the marked tile
 * is always the shot the copy is about. The viewer is a sibling portal of the
 * overlay, never a child, so no tap inside it reaches the overlay's close. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { SubmitResult } from '../hooks/usePostSubmit';
import { subscribeToJob, getJobSnapshot, type UploadJobSnapshot } from '../lib/postUploadController';
import { outcomeFacts, uploadFailureCopy } from '../lib/wizardOutcome';
import { formatScheduleTime } from '../lib/formatSchedule';
import { datedSchedule, scheduleDayKey, countdown } from '../lib/postFlowRules';
import { useClubhouseShare } from '@/components/clubhouse/hooks/useClubhouseShare';
import { buildDraftFeedPost } from './golf/PostPreview';
import SlideThumb from './SlideThumb';
import { wizardTileSize, singleTilePadding } from '../lib/wizardTileRules';
import { chapterTime } from '../lib/videoDetails';
import { MediaPreviewViewer } from '@/components/shared/media/MediaPreviewViewer';
import { generateStreamHlsUrl } from '@/config/cloudflareStream';
import { POST_OUTCOME_VIEWER_Z } from '@/lib/zLayers';
import { setStatusBarStyleColor } from '@/hooks/useMedianStatusBar';
import { applyRouteChrome } from '@/lib/routeChrome';
import type { StageMediaItem } from '../hooks/useStageComposer';

interface Props { result: SubmitResult; onDone: () => void; onViewPost?: () => void; onOpenScheduled?: () => void }
function useOwnedPreviews(list: SubmitResult['mediaPreviews']) {
  const [media, setMedia] = useState<StageMediaItem[]>([]);
  useLayoutEffect(() => {
    const owned: string[] = [];
    setMedia((list ?? []).flatMap(m => {
      const url = m.file ? URL.createObjectURL(m.file) : m.url;
      if (!url) return [];
      if (m.file) owned.push(url);
      return [{ id: m.id, type: m.type, previewUrl: url, frame: m.frame ?? 'original' as const, crop: m.crop ?? null, duration: m.duration ?? undefined, posterUrl: m.posterUrl, posterTimestamp: m.posterTimestamp, streamId: m.streamId, naturalWidth: m.naturalWidth, naturalHeight: m.naturalHeight }];
    }));
    return () => { owned.forEach(url => { try { URL.revokeObjectURL(url); } catch { /* independent URL cleanup */ } }); };
  }, [list]);
  return media;
}
type Previews = NonNullable<SubmitResult['mediaPreviews']>;
/** The shot the upload is on (or stopped on): the snapshot's current item, else
 * the one at completedFiles. One owner for the status copy and the strip. */
export function outcomeCurrentItem(result: SubmitResult, snapshot: UploadJobSnapshot | null): Previews[number] | undefined {
  return result.mediaPreviews?.find(m => m.id === snapshot?.currentItemId) ?? result.mediaPreviews?.[snapshot?.completedFiles ?? 0];
}
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** Brief 176: the wizard's tiles, read-only. No pencil, tag chip, Add tile,
 * reorder or hint line. Taps and swipes on the strip never close the page. */
export function OutcomeStrip({ result, snapshot, mode, holes, onOpen }: { result: SubmitResult; snapshot: UploadJobSnapshot | null; mode: 'live' | 'uploading' | 'failed' | 'scheduled'; holes?: ReadonlyMap<string, number>; onOpen?: (index: number) => void }) {
  const previews = result.mediaPreviews ?? [];
  const media = useOwnedPreviews(result.mediaPreviews);
  const stripRef = useRef<HTMLDivElement>(null);
  const followed = useRef<string | null>(null);
  const count = previews.length;
  const completed = snapshot?.completedFiles ?? 0;
  const current = mode === 'uploading' || mode === 'failed' ? outcomeCurrentItem(result, snapshot) : undefined;
  const allDone = mode === 'uploading' && count > 0 && completed >= count;
  const stateOf = (id: string) => {
    if (mode === 'failed') return current?.id === id ? 'failed' : '';
    if (mode !== 'uploading') return '';
    if (allDone || previews.findIndex(m => m.id === id) < completed) return 'done';
    return current?.id === id ? 'uploading' : 'waiting';
  };
  const followId = allDone ? null : current?.id ?? null;
  useEffect(() => {
    if (!followId) return;
    const key = `${mode}:${followId}`;
    if (followed.current === key) return;
    const strip = stripRef.current;
    const tile = [...(strip?.children ?? [])].find(el => (el as HTMLElement).dataset.mediaId === followId) as HTMLElement | undefined;
    if (!strip || !tile) return;
    followed.current = key;
    strip.scrollTo?.({ left: Math.max(0, tile.offsetLeft - 56), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [mode, followId, media.length]);
  if (!count) return null;
  // Brief 208 §6: one posted shot is centred; two or more stay left-aligned.
  const singlePad = singleTilePadding(count, media[0] ? wizardTileSize(media[0], count).width : 0);
  return <div ref={stripRef} className="pw-outcome-strip" data-testid="outcome-strip" data-single={count === 1 || undefined} onClick={e => e.stopPropagation()} style={singlePad ? { paddingLeft: singlePad, paddingRight: singlePad } : undefined}>
    {media.map((m, i) => {
      const size = wizardTileSize(m, count);
      const state = stateOf(m.id);
      const hole = holes?.get(m.id);
      const timed = m.type === 'video' && typeof m.duration === 'number' && m.duration >= 1;
      return <div key={m.id} className="pw171-tile pw-outcome-tile" role="button" tabIndex={0} aria-label={`${m.type === 'video' ? 'Video' : 'Photo'} ${i + 1}`} data-testid="outcome-tile" data-media-id={m.id} data-state={state}
        onClick={() => onOpen?.(i)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(i); } }}
        style={{ position: 'relative', flex: 'none', width: size.width, height: size.height, borderRadius: 18, overflow: 'hidden', background: '#1B1B20' }}>
        <SlideThumb item={m} glyph={0}/>
        {timed ? <><span className="pw-strip-duration">{chapterTime(m.duration as number)}</span><span className="pw-strip-play"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span></> : <span className="pw-strip-number">{i + 1}</span>}
        {typeof hole === 'number' && <span className="pw171-shot-chip" data-tagged="true" style={{ position: 'absolute', left: 8, bottom: 8 }}><Check size={11} strokeWidth={3.2}/>Hole {hole}</span>}
        {state === 'uploading' && <span className="pw-outcome-spin" aria-label="Uploading"/>}
        {state === 'failed' && <span className="pw-outcome-bad" aria-label="This shot stopped uploading">!</span>}
      </div>;
    })}
  </div>;
}
/** Mounted only while a shot is open, so its object URLs live exactly that long. */
function OutcomeViewer({ result, index, onClose }: { result: SubmitResult; index: number; onClose: () => void }) {
  const media = useOwnedPreviews(result.mediaPreviews);
  if (!media.length) return null;
  return createPortal(<MediaPreviewViewer items={media.map((item, i) => ({ id: item.id, type: item.type, previewUrl: item.previewUrl, thumbnailUrl: item.posterUrl ?? undefined, order: i,
    ...(item.type === 'video' && item.streamId && !item.previewUrl.startsWith('blob:') ? { hlsUrl: generateStreamHlsUrl(item.streamId) } : {}) }))}
    initialIndex={Math.min(index, media.length - 1)} onClose={onClose} floorZ={POST_OUTCOME_VIEWER_Z} />, document.body);
}
export default function PostSuccessV2({ result, onDone, onViewPost, onOpenScheduled }: Props) {
  const { t } = useTranslation('composer');
  const { handleShare } = useClubhouseShare(undefined);
  const footerRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(136);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = footerRef.current; if (!el) return;
    const read = () => setFooterHeight(el.getBoundingClientRect().height);
    read(); const observer = new ResizeObserver(read); observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const jobId = result.jobId ?? null;
  const [snapshot, setSnapshot] = useState<UploadJobSnapshot | null>(() => jobId ? getJobSnapshot(jobId) : null);
  useEffect(() => { if (jobId) return subscribeToJob(jobId, s => setSnapshot({ ...s, savedHoleTags: s.savedHoleTags ? [...s.savedHoleTags] : undefined })); }, [jobId]);
  useLayoutEffect(() => {
    const shield = document.getElementById('safe-area-shield');
    if (shield) shield.style.backgroundColor = 'transparent';
    try { setStatusBarStyleColor('light', '00000000'); } catch { /* native best effort */ }
    return () => { try { applyRouteChrome(window.location.pathname, true); } catch { /* restore underlying route */ } };
  }, []);
  const uploading = result.kind === 'uploading' && snapshot?.phase !== 'complete' && snapshot?.phase !== 'failed';
  const failed = result.kind === 'uploading' && snapshot?.phase === 'failed';
  const scheduled = !uploading && !failed && (result.kind === 'scheduled' || !!result.isScheduled);
  const target = scheduled && result.scheduledAt ? new Date(result.scheduledAt) : null;
  const now = new Date();
  const dayKey = target ? scheduleDayKey(target, now) : null;
  const day = target ? dayKey ? t(`postFlow.${dayKey}`) : datedSchedule(target) : '';
  const remaining = target ? countdown(target, now) : null;
  const confirmed = snapshot?.phase === 'complete' ? { ...result, holeTags: (snapshot.savedHoleTags ?? []).flatMap(tag => { const fact=result.holeTags?.find(f=>f.courseId===tag.courseId&&f.hole===tag.hole); return fact ? [{ ...fact, itemId: tag.itemId }] : []; }) } : result;
  const facts = uploading || failed ? [] : outcomeFacts(confirmed, scheduled);
  const item = outcomeCurrentItem(result, snapshot);
  const mode = uploading ? 'uploading' : failed ? 'failed' : scheduled ? 'scheduled' : 'live';
  // Chips only where the Hole pages row is shown, from the same confirmed list.
  const holes = new Map<string, number>(facts.some(f => f.label === 'Hole pages') ? (confirmed.holeTags ?? []).flatMap(t => t.itemId ? [[t.itemId, t.hole] as [string, number]] : []) : []);
  const photos = result.mediaPreviews?.filter(m => m.type === 'image') ?? [];
  const photoIndex = item ? Math.max(1, photos.findIndex(m => m.id === item.id) + 1) : 1;
  const pct = Math.max(0, Math.min(100, snapshot?.overallProgress ?? 0));
  const stage = snapshot?.stage ?? 'preparing';
  const stageText = stage==='preparing' ? t('postFlow.preparing') : stage==='publishing' ? t('postFlow.processing') : item?.type==='video' ? <>Uploading video · <b>{Math.round((snapshot?.bytesUploaded??0)/1000000)} of {Math.round((snapshot?.bytesTotal??0)/1000000)} MB</b></> : `Uploading photo ${photoIndex} of ${photos.length}`;
  const share = () => {
    const post = buildDraftFeedPost({ caption: result.caption ?? '', media: [], course: null, actor: { id: result.actorId ?? '', type: 'personal', name: result.actorName ?? '', avatarUrl: result.actorAvatarUrl ?? null, username: null }, userId: '' });
    handleShare({ ...post, id: result.postId });
  };
  return <>{createPortal(<div className="pw128-outcome pw128-root" role="dialog" aria-modal="true" onClick={failed ? undefined : onDone} style={{ zIndex: 12500 }}>
    <div className="pw-outcome-content" style={{ paddingBottom: footerHeight + 24 }}>
    <OutcomeStrip result={result} snapshot={snapshot} mode={mode} holes={holes} onOpen={setViewerIndex}/>
    <div className="pw-outcome-status"><div className="pw-outcome-kicker"><i className="pw-outcome-dot" data-tone={failed ? 'failed' : scheduled || uploading ? 'neutral' : 'live'}/>{uploading ? 'Posting' : failed ? 'Upload failed' : scheduled ? 'Scheduled' : 'Live in the Clubhouse'}</div>
      {!uploading && <h2 className="pw-outcome-title">{failed ? 'Your post didn’t go up' : scheduled ? target ? `Goes live at ${formatScheduleTime(target)}` : 'Scheduled' : result.isEdit ? 'Saved' : 'Posted'}</h2>}
      {uploading ? <><div className="pw-outcome-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><div style={{ width: `${pct}%` }}/></div><div className="pw-outcome-stage"><span>{stageText}</span><span>{Math.round(pct)}%</span></div><p className="pw-outcome-body">{t('postFlow.background')}</p></> : failed ? <p className="pw-outcome-body">{uploadFailureCopy(item?.type)}</p> : scheduled && remaining ? <p className="pw-outcome-body">{day} · in {remaining.hours} hr {remaining.minutes} min</p> : result.isEdit ? <p className="pw-outcome-body">Your changes are on the post.</p> : null}
    </div>
    {facts.length > 0 && <div className="pw-card pw-outcome-facts">{facts.map(f => <div className="pw-outcome-fact" key={f.label} data-outcome-fact={f.label}><span>{f.label}</span><div><b>{f.value}</b>{f.sub && <small>{f.sub}</small>}</div></div>)}</div>}
    </div>
    <div ref={footerRef} className="pw-outcome-footer" onClick={e => e.stopPropagation()}>
    {!uploading && !failed && <div className="pw-outcome-hint">TAP ANYWHERE ELSE TO CLOSE</div>}
    <div className="pw-outcome-buttons" data-single={uploading || failed}>
      {uploading ? <button type="button" className="pw-pill" onClick={onDone}>Keep using the app</button> : failed ? <button type="button" className="pw-pill" onClick={onDone}>Done</button> : scheduled ? <><button type="button" className="pw-pill pw-pill-outline" onClick={onOpenScheduled}>View scheduled</button><button type="button" className="pw-pill" onClick={onDone}>Done</button></> : <><button type="button" className="pw-pill pw-pill-outline" onClick={result.isEdit ? onDone : share}>{result.isEdit ? 'Done' : 'Share link'}</button><button type="button" className="pw-pill" onClick={onViewPost}>View post</button></>}
    </div>
    </div>
  </div>, document.body)}{viewerIndex !== null && <OutcomeViewer result={result} index={viewerIndex} onClose={() => setViewerIndex(null)}/>}</>;
}
