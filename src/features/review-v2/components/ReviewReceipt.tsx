/** Confirmation owns presentation and upload lifecycle only. Client scores/media
 * snapshot render immediately; receipt figures wait for the RPC. Suggestions
 * reuse the review search's idle lists, never round-derived receipt fields. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { WizardIslands } from '@/features/post-v2/components/WizardIslands';
import { useHeroFold } from './ReviewStepOneHero';
import { receiptRows } from '../lib/reviewReceiptRows';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useTop100Config } from '@/hooks/top100/useTop100Config';
import ReviewCourseSearchSheet, { CourseRow } from '@/features/composer-flow/ReviewCourseSearchSheet';
import { useReviewCourseIdle } from '@/features/composer-flow/hooks/useReviewCourseSearch';
import { ordinalWord } from '@/features/composer-flow/reviewCourseSearchRules';
import { shortCourseName } from '@/features/courses/_shared/courseLabel';
import { subscribeToReviewPublish, type ReviewPublishState } from '../lib/reviewUploadController';
import { useReviewReceipt } from '../hooks/useReviewReceipt';
import { CALIBRATION_MIN_PEERS } from '../hooks/useMyRatedScores';
import { categoryAverage } from '../lib/categoryAverage';
import { scoreShareKey } from '../lib/scoreStepRules';
import { receiptSuggestions } from '../lib/receiptSuggestions';
import { ReviewCourseHero } from './ReviewCourseHero';
import type { CategoryKey, ReviewV2Course } from '../types';
import './reviewReceipt.css';
interface Props {
  ratingId: string | null; pending?: boolean; course: ReviewV2Course; overall: number | null;
  scores: Record<CategoryKey, number | null>; shareToFeed: boolean; mediaCount?: number; hasText?: boolean; userId?: string | null;
  onClubhouse: () => void; onBack: () => void; onNextCourse: (courseId: string) => void;
  uploadKey?: string | null; onPublished?: (ratingId: string) => void;
  /** Composer state at submit (Brief 130 §5): never re-read by the receipt. */
  taggedNames?: string[]; holeShots?: number; holes?: number[];
}
const CAT_ORDER: CategoryKey[] = ['design', 'condition', 'clubhouse', 'facilities'];
export function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  const rem10 = n % 10;
  if (rem10 === 1) return `${n}st`;
  if (rem10 === 2) return `${n}nd`;
  if (rem10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function ReviewReceipt({ ratingId, pending, course, overall, scores, shareToFeed, mediaCount = 0, hasText = false, userId = null, onClubhouse, onBack, onNextCourse, uploadKey, onPublished, taggedNames = [], holeShots = 0, holes = [] }: Props) {
  const { t } = useTranslation('courses');
  const [pub, setPub] = useState<ReviewPublishState | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    setPub(null);
    if (!pending || !uploadKey) return;
    return subscribeToReviewPublish(uploadKey, setPub);
  }, [pending, uploadKey]);
  useEffect(() => { if (pub?.phase === 'published' && pub.ratingId) onPublished?.(pub.ratingId); }, [pub, onPublished]);
  const live = !pending || pub?.phase === 'published';
  const { data: receipt } = useReviewReceipt(pub?.ratingId ?? ratingId);
  const { subscoreMinRatings } = useTop100Config();
  const idle = useReviewCourseIdle(live, userId, subscoreMinRatings);
  const suggestions = receiptSuggestions(idle.isError ? null : idle.data, course.id);
  const viewed = useRef<string | null>(null);
  useEffect(() => {
    if (!live || !receipt || (!idle.isSuccess && !idle.isError) || viewed.current === course.id) return;
    viewed.current = course.id;
    analyticsEvents.track('review_receipt_viewed', { course_id: course.id, unlocked_subscores: !!receipt.subscore_threshold_met, is_top100: receipt.top100_rank != null, next_count: suggestions.length });
  }, [live, receipt, idle.isSuccess, idle.isError, course.id, suggestions.length]);
  const footerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const footer = footerRef.current; const content = contentRef.current;
    if (!footer || !content) return;
    const measure = () => content.style.setProperty('--receipt-footer-height', `${footer.getBoundingClientRect().height}px`);
    measure(); const observer = new ResizeObserver(measure); observer.observe(footer); return () => observer.disconnect();
  }, [live, shareToFeed]);
  const short = shortCourseName(course.name);
  const avg = categoryAverage(scores);
  const score = overall == null ? '—' : overall.toFixed(1);
  const peers = receipt?.your_total_rated == null ? 0 : receipt.your_total_rated - 1;
  const calibration = receipt?.your_rank_of_rated != null && peers >= CALIBRATION_MIN_PEERS
    ? t(`review.wizard.step3.${receipt.your_rank_of_rated === 1 ? 'calibrationFirst' : 'calibration'}`, { ordinal: ordinal(receipt.your_rank_of_rated), count: receipt.your_total_rated }) : null;
  const action = (which: 'back' | 'close' | 'clubhouse') => { analyticsEvents.track('review_receipt_action', { course_id: course.id, action: which }); if (which === 'clubhouse') onClubhouse(); else onBack(); };
  const key = (name: string) => `review.wizard.receipt.${name}`;
  const bold = { b: <b /> };
  const phase = pub?.phase ?? 'uploading';
  const failed = !live && phase === 'failed';
  const progress = pending && uploadKey && (phase === 'uploading' || phase === 'publishing');
  const percent = phase === 'publishing' ? 100 : pub?.percent ?? 0;
  const pendingTitle = !uploadKey ? 'pendingTitle' : phase === 'publishing' ? 'publishingTitle' : 'uploadingTitle';
  const { ref: heroSentinel, folded } = useHeroFold();
  const rows = live && receipt ? receiptRows(receipt, { overall, taggedNames, holeShots, holes, min: subscoreMinRatings, ordinalWord }, t) : [];
  const status = live
    ? { tone: shareToFeed ? 'green' : 'white', kicker: t(key(shareToFeed ? 'liveKicker' : 'pageKicker')), title: t(key(shareToFeed ? 'liveTitle' : 'pageTitle')),
      line: shareToFeed ? `${t(`review.wizard.step3.${scoreShareKey(mediaCount, hasText)}`, { count: mediaCount })}.` : t(key('statusSavedSub')) }
    : failed ? { tone: 'red', kicker: t(key('failedKicker')), title: t(key('failedHeadline')), line: t(key('failedLine')) }
    : { tone: 'white', kicker: t(key('postingKicker')), title: t(key(pendingTitle)), line: t(key(progress ? 'uploadingBody' : 'pendingBody')) };
  return <div className="review-receipt pw128">
    <WizardIslands name={short} folded={folded} leading="close" onLeading={() => action('close')} canPreview={false} onPreview={() => {}} showPreview={false} />
    <div className="receipt-content" ref={contentRef}>
      <div className="rw-hero" data-receipt-hero data-hero-wrap="">
        <ReviewCourseHero objectPosition="center 46%" courseId={course.id} name={course.name} courseRegion={course.region} subCountry={course.sub_country} country={course.country} thumbnail={course.thumbnail_image} />
        <div ref={heroSentinel} aria-hidden className="rw-hero-sentinel" />
      </div>
      <div className="receipt-status" data-testid="receipt-status" data-tone={status.tone} data-phase={live ? 'live' : failed ? 'failed' : 'posting'}>
        <div className="receipt-status-kicker"><i aria-hidden />{status.kicker}</div>
        <h1 className="receipt-status-title">{status.title}</h1>
        {progress && <>
          <div className="receipt-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><div style={{ width: `${percent}%` }} /></div>
          <div className="receipt-progress-row"><span><Trans ns="courses" i18nKey={key('photosProgress')} values={{ done: pub?.uploaded ?? 0, total: pub?.total ?? mediaCount }} components={bold} /></span><span>{percent}%</span></div>
        </>}
        <p className="receipt-status-sub">{status.line}</p>
      </div>
      <div className="receipt-score-card" data-testid="receipt-score-card"><div className="receipt-score-head"><h2>{t(key('yourScore'))}</h2>{avg != null && <span>{t(key('average'))} <b>{avg.toFixed(1)}</b></span>}</div>
        <div className="receipt-overall"><b>{score}</b><span>/ 10</span></div><div className="receipt-calibration" data-testid="receipt-calibration">{calibration}</div>
        <div className="receipt-categories">{CAT_ORDER.map(category => <div className="receipt-category" key={category} data-category={category}><span>{t(`review.subscore.${category}`)}</span><div className="receipt-category-track"><i style={{ width: `${(scores[category] ?? 0) * 10}%` }} /></div><b data-empty={scores[category] == null}>{scores[category] == null ? '—' : scores[category]?.toFixed(1)}</b></div>)}</div>
      </div>
      {rows.length > 0 && <section className="receipt-did"><h2>{t(key('didEyebrow'))}</h2><div className="receipt-rows">
        {rows.map(row => <div className="receipt-row" key={row.id} data-testid={`receipt-${row.id}`}><span className="receipt-row-label">{row.label}</span><span className="receipt-row-main"><b>{row.value}</b>{row.sub && <small>{row.sub}</small>}</span></div>)}
      </div></section>}
      {live && <section className="receipt-next"><h2>{t(key('nextEyebrow'))}</h2><div className="rcs-rows">{suggestions.map(({ row, list }) => <CourseRow key={row.id} row={row} list={list} min={subscoreMinRatings} onPick={(r, l) => { analyticsEvents.track('review_next_course_tapped', { from_course_id: course.id, to_course_id: r.id, list: l }); onNextCourse(r.id); }} />)}</div><button type="button" className="receipt-find" onClick={() => setSearchOpen(true)}><Search size={17} strokeWidth={2.2} />{t(key('findAnother'))}</button></section>}
    </div>
    {/* Brief 177: the post confirmation's own buttons (post-wizard128.css owns their look). */}
    <div className="receipt-footer" ref={footerRef}><div className="pw-outcome-buttons" data-single={!(live && shareToFeed)}>{live && shareToFeed
      ? <><button type="button" className="pw-pill pw-pill-outline receipt-back" onClick={() => action('back')}>{t(key('backCourse'))}</button><button type="button" className="pw-pill receipt-view" onClick={() => action('clubhouse')}>{t(key('clubhouse'))}</button></>
      : <button type="button" className="pw-pill receipt-back" onClick={() => action(failed ? 'close' : 'back')}>{failed ? t(key('done')) : t(key('back'), { course: short })}</button>}</div></div>
    <ReviewCourseSearchSheet  open={searchOpen} userId={userId} onClose={() => setSearchOpen(false)} onBeforeRequest={() => setSearchOpen(false)} onPick={id => { setSearchOpen(false); onNextCourse(id); }} />
  </div>;
}
