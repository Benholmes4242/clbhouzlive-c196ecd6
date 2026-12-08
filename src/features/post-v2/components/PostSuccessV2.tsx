/** Brief 128 full-bleed outcomes. Submit-time facts own rows; upload snapshots
 * own progress and confirmed hole publication. Local Files get independent
 * object URLs (layout effect, cleanup); remote edit URLs are never revoked.
 * Shared ImmersiveSuccessShell stays frozen for review callers. */
import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { SubmitResult } from '../hooks/usePostSubmit';
import { subscribeToJob, getJobSnapshot, type UploadJobSnapshot } from '../lib/postUploadController';
import { outcomeFacts, uploadFailureCopy } from '../lib/wizardOutcome';
import { formatScheduleTime } from '../lib/formatSchedule';
import { datedSchedule, scheduleDayKey, countdown } from '../lib/postFlowRules';
import { useClubhouseShare } from '@/components/clubhouse/hooks/useClubhouseShare';
import { buildDraftFeedPost } from './golf/PostPreview';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { MentionText } from '@/components/mentions/MentionText';
import { WizardPoster } from './WizardChrome';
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
      return [{ id: m.id, type: m.type, previewUrl: url, frame: 'original' as const, posterUrl: m.posterUrl, posterTimestamp: m.posterTimestamp, streamId: m.streamId }];
    }));
    return () => { owned.forEach(url => { try { URL.revokeObjectURL(url); } catch { /* independent URL cleanup */ } }); };
  }, [list]);
  return media;
}
/** Kept export for callers/tests; the post confirmation is now a hero, not a mosaic. */
export function PostCard({ result, completedFiles, resolved, mediaHeight }: { result: SubmitResult; completedFiles: number; resolved?: boolean; mediaHeight?: number }) {
  const media = useOwnedPreviews(result.mediaPreviews);
  return <div className="pw-outcome-hero" data-testid="outcome-hero" style={mediaHeight ? { height: mediaHeight } : undefined}>
    {media[0] && <div className="pw-hero-photo"><WizardPoster item={media[0]}/></div>}
    <div className="pw-outcome-shade"/>
    {!resolved && <div className="pw-outcome-pending"/>}
    <div className="pw-outcome-copy"><div className="pw-outcome-author">
      <SquircleAvatar src={result.actorAvatarUrl} alt={result.actorName ?? ''} fallback={getInitialsFromName(result.actorName ?? '')} userId={result.actorId} size={32} surface="canvas" hairlineRing/>
      <span>{result.actorName}</span>{(result.mediaPreviews?.length ?? 0)>1 && <b className="pw-outcome-count">1 / {result.mediaPreviews?.length}</b>}
    </div>{result.caption && <div className="pw-outcome-caption"><MentionText text={result.caption} disableNavigation/></div>}</div>
  </div>;
}
export default function PostSuccessV2({ result, onDone, onViewPost, onOpenScheduled }: Props) {
  const { t } = useTranslation('composer');
  const { handleShare } = useClubhouseShare(undefined);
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
  const confirmed = snapshot?.phase === 'complete' ? { ...result, holeTags: (snapshot.savedHoleTags ?? []).flatMap(tag => { const fact=result.holeTags?.find(f=>f.courseId===tag.courseId&&f.hole===tag.hole); return fact ? [fact] : []; }) } : result;
  const facts = uploading || failed ? [] : outcomeFacts(confirmed, scheduled);
  const item = result.mediaPreviews?.find(m => m.id === snapshot?.currentItemId) ?? result.mediaPreviews?.[snapshot?.completedFiles ?? 0];
  const photos = result.mediaPreviews?.filter(m => m.type === 'image') ?? [];
  const photoIndex = item ? Math.max(1, photos.findIndex(m => m.id === item.id) + 1) : 1;
  const pct = Math.max(0, Math.min(100, snapshot?.overallProgress ?? 0));
  const stage = snapshot?.stage ?? 'preparing';
  const stageText = stage==='preparing' ? t('postFlow.preparing') : stage==='publishing' ? t('postFlow.processing') : item?.type==='video' ? <>Uploading video · <b>{Math.round((snapshot?.bytesUploaded??0)/1000000)} of {Math.round((snapshot?.bytesTotal??0)/1000000)} MB</b></> : `Uploading photo ${photoIndex} of ${photos.length}`;
  const share = () => {
    const post = buildDraftFeedPost({ caption: result.caption ?? '', media: [], course: null, actor: { id: result.actorId ?? '', type: 'personal', name: result.actorName ?? '', avatarUrl: result.actorAvatarUrl ?? null, username: null }, userId: '' });
    handleShare({ ...post, id: result.postId });
  };
  return createPortal(<div className="pw128-outcome pw128-root" role="dialog" aria-modal="true" onClick={failed ? undefined : onDone} style={{ zIndex: 12500, overflowY: 'auto', paddingBottom: 'calc(env(safe-area-inset-bottom,0px) + 24px)', willChange: 'transform' }}>
    <PostCard result={result} completedFiles={snapshot?.completedFiles ?? 0} resolved={!uploading && !failed}/>
    <div className="pw-outcome-status"><div className="pw-outcome-kicker"><i className="pw-outcome-dot" data-tone={failed ? 'failed' : scheduled || uploading ? 'neutral' : 'live'}/>{uploading ? 'Posting' : failed ? 'Upload failed' : scheduled ? 'Scheduled' : 'Live in the Clubhouse'}</div>
      {!uploading && <h2 className="pw-outcome-title">{failed ? 'Your post didn’t go up' : scheduled ? target ? `Goes live at ${formatScheduleTime(target)}` : 'Scheduled' : result.isEdit ? 'Saved' : 'Posted'}</h2>}
      {uploading ? <><div className="pw-outcome-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><div style={{ width: `${pct}%` }}/></div><div className="pw-outcome-stage"><span>{stageText}</span><span>{Math.round(pct)}%</span></div><p className="pw-outcome-body">{t('postFlow.background')}</p></> : failed ? <p className="pw-outcome-body">{uploadFailureCopy(item?.type)}</p> : scheduled && remaining ? <p className="pw-outcome-body">{day} · in {remaining.hours} hr {remaining.minutes} min</p> : result.isEdit ? <p className="pw-outcome-body">Your changes are on the post.</p> : null}
    </div>
    {facts.length > 0 && <><div className="pw-kicker pw-outcome-facts-head">{scheduled ? 'When it goes live' : 'What your post did'}</div><div className="pw-card pw-outcome-facts">{facts.map(f => <div className="pw-outcome-fact" key={f.label} data-outcome-fact={f.label}><span>{f.label}</span><div><b>{f.value}</b>{f.sub && <small>{f.sub}</small>}</div></div>)}</div></>}
    <div className="pw-outcome-buttons" data-single={uploading || failed} onClick={e => e.stopPropagation()}>
      {uploading ? <button type="button" className="pw-pill pw-pill-outline" onClick={onDone}>Keep using the app</button> : failed ? <button type="button" className="pw-pill" onClick={onDone}>Done</button> : scheduled ? <><button type="button" className="pw-pill pw-pill-outline" onClick={onOpenScheduled}>View scheduled</button><button type="button" className="pw-pill" onClick={onDone}>Done</button></> : <><button type="button" className="pw-pill pw-pill-outline" onClick={result.isEdit ? onDone : share}>{result.isEdit ? 'Done' : 'Share link'}</button><button type="button" className="pw-pill" onClick={onViewPost}>View post</button></>}
    </div>
    {!uploading && !failed && <div className="pw-outcome-hint">TAP ANYWHERE ELSE TO CLOSE</div>}
  </div>, document.body);
}
