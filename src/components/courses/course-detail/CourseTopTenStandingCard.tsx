import { useState } from 'react';
import { ClbhouzTenSheet } from '@/components/courses/browse/ClbhouzTenSheet';
import { CourseTopTenAvatar } from './CourseTopTenAvatar';
import { CourseTopTenMembersSheet } from './CourseTopTenMembersSheet';
import { courseTenMembersCopy, type CourseTenMovement, type CourseTopTenStanding } from './courseTopTenRules';
import { ratingRankable } from '@/features/explore-magazine/courseRatingFloor';
import { formatNumber } from '@/i18n/format';
import '@/styles/clbhouz-ten.css';
import './courseTopTenStanding.css';

/** Brief 82 §4: the Ten tile's movement line, from the movement the Ten card showed. */
export function tenTileMovement(movement: CourseTenMovement, delta: number | null): { text: string; tone: 'up' | 'down' | 'same' } | null {
  switch (movement) {
    case 'new': return { text: 'New this week', tone: 'up' };
    case 're': return { text: 'Back this week', tone: 'up' };
    case 'up': return { text: `\u25B2${Math.abs(delta ?? 0)}`, tone: 'up' };
    case 'down': return { text: `\u25BC${Math.abs(delta ?? 0)}`, tone: 'down' };
    case 'same': return { text: 'No change', tone: 'same' };
    default: return null;
  }
}

/** Golfers' rating tile: no count sits beside it, so COURSE_RATING_FLOOR applies. */
export function golfersRatingTile(rating: number | null | undefined, count: number | null | undefined): string {
  return ratingRankable(rating, count) ? Number(rating).toFixed(1) : '\u2013';
}

/**
 * Brief 82 §4–5 — the three tiles (rounds, golfers' rating, clbhouz ten) and the
 * members' tens row. Replaces the Brief 33 Ten card; the chart and members
 * sheets are the same ones it opened. Tiles render for every course.
 */
export function CourseTopTenStandingCard({ courseId, courseName, standing, rounds, rating, ratingCount }: {
  courseId: string;
  courseName: string;
  standing: CourseTopTenStanding | null;
  rounds?: number | null;
  rating?: number | null;
  ratingCount?: number | null;
}) {
  const [chartOpen, setChartOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const chart = standing?.chart ?? null;
  const move = chart ? tenTileMovement(chart.movement, chart.delta) : null;
  const r = Number(rounds ?? 0);
  const inTens = standing?.in_tens ?? 0;

  return <>
    <div className="ov48-tiles cp82-tiles" data-course-top-tiles>
      <div className="ov48-tile" data-tile="rounds">
        <b>{rounds != null ? formatNumber(r) : '\u2013'}</b>
        <span className="ov48-tile-label">Rounds</span>
      </div>
      <div className="ov48-tile" data-tile="rating">
        <b>{golfersRatingTile(rating, ratingCount)}</b>
        <span className="ov48-tile-label">Golfers' rating</span>
      </div>
      <button type="button" className="ov48-tile cp82-tile-btn" data-tile="ten" data-course-top-ten-standing onClick={() => setChartOpen(true)}>
        <b>{chart ? `#${chart.rank}` : '\u2013'}</b>
        <span className="ov48-tile-label cp82-brand">clbhouz ten</span>
        {standing && !chart ? <span className="cp82-move" data-tone="same" data-ten-joins>Joins Monday</span> : null}
        {!standing ? <span className="cp82-move" data-tone="same" data-ten-out>Not in the ten</span> : null}
        {move ? <span className="cp82-move" data-tone={move.tone} data-movement={chart?.movement}>{move.text}</span> : null}
      </button>
    </div>
    {standing && inTens > 0 ? (
      <button type="button" className="cp82-members" data-course-ten-members onClick={() => setMembersOpen(true)}>
        <span className="cp82-members-faces">
          {standing.members.slice(0, 4).map(member => <span key={member.user_id}><CourseTopTenAvatar member={member} size={24} /></span>)}
        </span>
        <span className="cp82-members-text">{courseTenMembersCopy(inTens)}</span>
        <svg className="cp82-members-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="rgba(248,250,252,.45)" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </button>
    ) : null}
    <ClbhouzTenSheet cohort="everyone" highlightCourseId={courseId} open={chartOpen} onOpenChange={setChartOpen} />
    {standing ? <CourseTopTenMembersSheet courseId={courseId} courseName={courseName} standing={standing} open={membersOpen} onOpenChange={setMembersOpen} /> : null}
  </>;
}
