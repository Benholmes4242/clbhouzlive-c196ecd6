/** Brief 136 — the Review a course search content, with two homes: the
 * receipt's ReviewCourseSearchSheet (surface "sheet", unchanged) and the
 * picker's expanded Review tile (surface "glass"). The host owns the field and
 * hands its query in; everything below the field lives here: the idle and
 * results reads, the three sections, skeletons, results, no match, the ask row,
 * CourseRow and their analytics. List rules live in reviewCourseSearchRules.ts.
 * `surface` switches styling only. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { useTranslation } from 'react-i18next';
import { openRequestCourseSheet } from '@/components/courses/requestCourseSheetStore';
import { useTop100Config } from '@/hooks/top100/useTop100Config';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useReviewCourseIdle, useReviewCourseResults } from './hooks/useReviewCourseSearch';
import { highlightParts, placeLine, rightState, SEARCH_MIN_CHARS, thresholdExplainer, type PickList, type ReviewCourseRow } from './reviewCourseSearchRules';
import './review-course-search.css';

export const REVIEW_COURSE_PHOTO_VT = 'review-course-photo';

interface BodyProps {
  open: boolean;
  userId: string | null;
  q: string;
  surface?: 'sheet' | 'glass';
  onPick: (row: ReviewCourseRow) => void;
  /** Called before the request-a-course sheet opens, so the host can close first. */
  onBeforeRequest?: () => void;
  /** The one row whose thumb carries the photo view-transition name. */
  namedRowId?: string | null;
}

export default function ReviewCourseSearchBody({ open, userId, q, surface = 'sheet', onPick, onBeforeRequest, namedRowId }: BodyProps) {
  const { t } = useTranslation('composerFlow');
  const { subscoreMinRatings: min } = useTop100Config();
  const idle = useReviewCourseIdle(open, userId, min);
  const results = useReviewCourseResults(open, userId, q);
  const opened = useRef(false);
  useEffect(() => {
    if (open && !opened.current) { opened.current = true; analyticsEvents.track('review_search_opened', {}); }
    if (!open) opened.current = false;
  }, [open]);

  const searching = q.trim().length >= SEARCH_MIN_CHARS;
  const pick = (row: ReviewCourseRow, list: PickList) => {
    analyticsEvents.track('review_search_pick', { list, reviewed: row.mine != null });
    onPick(row);
  };
  const ask = () => {
    analyticsEvents.track('review_course_request_tap', {});
    onBeforeRequest?.();
    const name = q.trim();
    setTimeout(() => openRequestCourseSheet(name || undefined), 0);
  };
  const lists = idle.isError ? null : idle.data;
  const idleLoading = !idle.isError && !idle.data;
  const rows = results.isError ? [] : results.data ?? [];
  const ready = searching && results.term === q.trim() && results.isSuccess;

  return <div className="rcs-body" data-surface={surface}>
          {searching ? (ready && <>
            {rows.length > 0 && <>
              <div className="rcs-count" data-testid="rcs-count">{`${rows.length} ${rows.length === 1 ? 'course' : 'courses'}`}</div>
              <div className="rcs-results" data-list="search">{rows.map(r => <CourseRow key={r.id} row={r} list="search" min={min} q={q} onPick={pick} named={r.id === namedRowId} />)}</div>
            </>}
            {rows.length === 0 && <p className="rcs-none" data-testid="rcs-none">No courses match “<b>{q.trim()}</b>”. Check the spelling, or ask us to add it.</p>}
            <button type="button" className="rcs-ask" data-alone={rows.length === 0} onClick={ask}><span className="rcs-ask-plus" aria-hidden="true">+</span>{t('reviewSearch.ask', { defaultValue: 'Not here? Ask us to add it' })}</button>
          </>) : idleLoading ? <>
            <SkeletonSection list="recent" title={t('reviewSearch.recent', { defaultValue: 'Looked at recently' })} />
            <SkeletonSection list="threshold" title={t('reviewSearch.threshold', { defaultValue: 'One review from its full scores' })} />
            <SkeletonSection list="popular" title={t('reviewSearch.popular', { defaultValue: 'Most reviewed this month' })} />
          </> : lists && <>
            <Section  list="recent" title={t('reviewSearch.recent', { defaultValue: 'Looked at recently' })} rows={lists.recent} min={min} onPick={pick} namedRowId={namedRowId} />
            <Section  list="threshold" title={t('reviewSearch.threshold', { defaultValue: 'One review from its full scores' })} explainer={thresholdExplainer(min)} rows={lists.threshold} min={min} onPick={pick} namedRowId={namedRowId} />
            <Section  list="popular" title={t('reviewSearch.popular', { defaultValue: 'Most reviewed this month' })} rows={lists.popular} min={min} onPick={pick} namedRowId={namedRowId} />
          </>}
  </div>;
}

/** Brief 134 §1: loading cards share the real row geometry (52 thumb, two text bones, right column). */
function SkeletonSection({ list, title }: { list: PickList; title: string }) {
  return (
    <section className="rcs-section" data-skeleton-list={list} data-skeleton="true" aria-hidden="true">
      <h2 style={{ color: A.INK }}>{title}</h2>
      <div className="rcs-rows">{[0, 1].map(i => (
        <div key={i} className="rcs-row rcs-skel" data-testid="rcs-skeleton-row">
          <span className="rcs-thumb" />
          <span className="rcs-text"><span className="rcs-bone" style={{ width: '62%', height: 14 }} /><span className="rcs-bone" style={{ width: '44%', height: 11, marginTop: 6 }} /></span>
          <span className="rcs-right"><span className="rcs-bone" style={{ width: 28, height: 15 }} /><span className="rcs-bone" style={{ width: 40, height: 10, marginTop: 5 }} /></span>
        </div>
      ))}</div>
    </section>
  );
}

function Section({ list, title, explainer, rows, min, onPick, namedRowId }: { list: PickList; title: string; explainer?: string; rows: ReviewCourseRow[]; min: number; onPick: (r: ReviewCourseRow, l: PickList) => void; namedRowId?: string | null }) {
  if (!rows.length) return null;
  return (
    <section className="rcs-section" data-list={list}>
      <h2 data-eyebrow="review-course-search-sheet-1" style={{ color: A.INK }}>{title}</h2>
      {explainer && <p>{explainer}</p>}
      <div className="rcs-rows">{rows.map(r => <CourseRow key={r.id} row={r} list={list} min={min} onPick={onPick} named={r.id === namedRowId} />)}</div>
    </section>
  );
}

export function CourseRow({ row, list, min, q, onPick, named }: { row: ReviewCourseRow; list: PickList; min: number; q?: string; onPick: (r: ReviewCourseRow, l: PickList) => void; named?: boolean }) {
  const right = rightState(row, list, min);
  return (
    <button type="button" className="rcs-row" data-course={row.id} onClick={() => onPick(row, list)}>
      <span className="rcs-thumb" data-vt-photo={named || undefined} style={named ? ({ viewTransitionName: REVIEW_COURSE_PHOTO_VT } as CSSProperties) : undefined}>{row.thumbnail && <img src={row.thumbnail} alt="" />}</span>
      <span className="rcs-text">
        <span className="rcs-name" data-testid="rcs-name">{q ? highlightParts(row.name, q).map((p, i) => <span key={i} className={p.match ? 'rcs-hit' : 'rcs-miss'}>{p.text}</span>) : row.name}</span>
        <span className="rcs-place"><span className="rcs-place-text">{placeLine(row, list === 'search' ? 'search' : 'idle')}</span>{row.rank && <span className="rcs-rank" data-testid="rcs-rank">{row.rank}</span>}</span>
      </span>
      <span className="rcs-right" data-state={right.kind}>
        {right.kind === 'mine' && <><b className="rcs-mine">{right.score}</b><small className="rcs-yours">YOURS · EDIT</small></>}
        {right.kind === 'scored' && <><b className="rcs-score">{right.score}</b><small>{right.count}</small></>}
        {right.kind === 'bethe' && <><b className="rcs-be">{right.label}</b><small>{right.count}</small></>}
        {right.kind === 'first' && <b className="rcs-be">Be the first</b>}
      </span>
    </button>
  );
}
