/**
 * HeroCourseRecord — BRIEF_COURSE_HERO_1 / 1A (hero-option-a.html).
 *
 * The course record row under the hero reference line. LOWEST GROSS ONLY —
 * it never carries stableford, net or differential holders.
 *
 * Holders come from useCourseRecordSummary (get_course_legends via
 * useCourseLegends), the same read the record boards use, so the hero and the
 * boards can never name different holders. No second fetch, no re-derivation.
 *
 * Absent cases: no record, or any holder without a showable name → null.
 * Brief 82: glass card presentation. Brief 252: the card is tappable. One
 * holder opens their profile; joint holders open the Legends tab on the Lowest
 * gross board (the page's own ?tab=legends&cat= deep link). The empty card
 * stays non-tappable. Press feedback is opacity only: nothing changes size.
 */
import type { ReactNode } from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import Pressable from '@/components/ui/Pressable';
import { analyticsEvents } from '@/utils/analyticsEvents';
import type { CourseLegendRow } from '@/lib/gam/types';
import { displayName } from '@/lib/whs/utils/initials';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { formatNumber } from '@/i18n/format';
import './states87.css';

const MAX_AVATARS = 3;
export function heroRecordNames(holders: CourseLegendRow[]): string | null {
  const names = holders.map((h) => displayName(h.user_display_name).trim());
  if (!names.length || names.some((n) => !n)) return null;
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]} & ${names.length - 1} others`;
}

/** True when the hero renders the row; height remains fixed even with a record. */
export function heroRecordVisible(holders: CourseLegendRow[]): boolean {
  return heroRecordNames(holders) != null;
}

/** The Lowest gross board the joint-holder tap lands on. */
export const HERO_RECORD_BOARD = 'lowest_gross_all_time';
/** Brief 252 §3c: where a tap on the record card goes. */
export function heroRecordDestination(holders: CourseLegendRow[], courseId?: string | null): string | null {
  if (!holders.length) return null;
  if (holders.length === 1) return holders[0].user_id ? `/profile/${holders[0].user_id}` : null;
  return courseId ? `/courses/${courseId}?tab=legends&cat=${HERO_RECORD_BOARD}` : null;
}

/* The inner wrapper carries the card's own row layout, so the Pressable's
   feedback box changes nothing about its size or arrangement. */
const PRESS_INNER = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 } as const;
function RecordPress({ to, holders, courseId, className, mine, children }: { to: string; holders: CourseLegendRow[]; courseId?: string | null; className: string; mine: boolean; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <Pressable variant="card" role="link" tabIndex={0} className={className} innerStyle={PRESS_INNER}
      data-hero-course-record data-record-mine={mine || undefined} data-record-tap={holders.length === 1 ? 'profile' : 'board'}
      /* The Courses page hero opens the course on click; the card's own tap must not also do that. */
      onClickCapture={(e) => e.stopPropagation()}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); navigate(to); } }}
      onPress={() => {
        analyticsEvents.track('course_record_holder_tap', { course_id: courseId ?? null, holders: holders.length });
        navigate(to);
      }}>
      {children}
    </Pressable>
  );
}

/** Brief 82 §2: the record in the tour hybrid glass card (ov48 classes), names
 *  wrap to two lines with no ellipsis, the figure is white. */
export function HeroCourseRecord({ holders, rounds, viewerId, courseId }: { holders: CourseLegendRow[]; rounds?: number | null; viewerId?: string | null;
  /** Brief 252: the course, for the joint-holder tap and the tap event. */
  courseId?: string | null }) {
  const names = heroRecordNames(holders);
  const inRouter = useInRouterContext();
  /* Brief 87 S2 — a settled zero-round course: no faces, no figure, an invitation. */
  if (!names && rounds === 0) {
    return (
      <div className="ov48-glass cp82-glass" data-hero-course-record data-record-empty>
        <div className="ov48-glass-left">
          <div className="ov48-glass-copy">
            <div className="ov48-glass-label">Lowest gross</div>
            <div className="cp87-empty-title">No rounds logged here yet</div>
            <div className="cp87-empty-sub">The first member round sets it</div>
          </div>
        </div>
      </div>
    );
  }
  if (!names) return null;
  /* Brief 87 S5 — the viewer holds or shares the record: name and figure amber. */
  const mine = !!viewerId && holders.some((h) => h.is_self || h.user_id === viewerId);
  const score = holders[0].value;
  const r = Number(rounds ?? 0);
  const className = `ov48-glass cp82-glass${mine ? ' cp87-me' : ''}`;
  const to = heroRecordDestination(holders, courseId);
  const body = (
    <>
      <div className="ov48-glass-left">
        <span className="ov48-faces">
          {holders.slice(0, MAX_AVATARS).map((h, i) => (
            <span className="ov48-face" key={h.user_id} style={{ zIndex: MAX_AVATARS - i }}>
              <SquircleAvatar src={h.user_photo_url} alt={h.user_display_name ?? ''} userId={h.user_id} size={48} hairlineRing />
            </span>
          ))}
        </span>
        <div className="ov48-glass-copy">
          <div className="ov48-glass-label">Lowest gross</div>
          <div className="ov48-glass-name" data-record-names>{names}</div>
          {r > 0 ? <div className="ov48-glass-sub">Best of {formatNumber(r)} rounds</div> : null}
        </div>
      </div>
      <div className="ov48-glass-figure" data-record-figure>
        {Math.round(Number(score))}
        <span className="ov48-glass-unit">Gross</span>
      </div>
    </>
  );
  if (to && inRouter) return <RecordPress to={to} holders={holders} courseId={courseId} className={className} mine={mine}>{body}</RecordPress>;
  return <div className={className} data-hero-course-record data-record-mine={mine || undefined}>{body}</div>;
}
