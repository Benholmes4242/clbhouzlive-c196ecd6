/**
 * Brief 278: the published-rank line under the course hero's spec line.
 *
 * SOURCE: list memberships only (useCourseListRanks: course_top100_memberships
 * joined to active top100_lists). The course's own global_rank / regional_rank /
 * usa_rank columns are never read here, under any condition (Ben, 30 Dec 2026):
 * a course on no list has no rank line whatever a stale column holds.
 *
 * LABELS: the list's stored short_label verbatim ("Global", "GB&I", "Europe",
 * "USA"), never derived from the course's country and never reworded.
 *
 * STATES: Global + one list, list only, Global only, or nothing at all (no
 * placeholder, no reserved space). A course on TWO regional lists never has one
 * chosen for it: the regional half is dropped and the Global rank, if held,
 * stands alone; with no Global membership there is no line (Ben, 30 Dec 2026).
 *
 * WRAP: each placement is unbreakable and the "·" stays with the first, so a
 * long line wraps as a unit; the type is never shrunk to fit.
 */
import React from 'react';
import { useCourseListRanks, type ListPlacement, type ListRank } from '@/lib/courses/listRank';

/** Pure: the placements the hero prints, or null when the line is absent. */
export function heroRankPlacements(rank: ListRank | null | undefined): ListPlacement[] | null {
  if (!rank || rank.length === 0) return null;
  const global = rank.filter((p) => p.slug === 'global');
  const regional = rank.filter((p) => p.slug !== 'global');
  if (global.length > 1) return null;
  // Two regional lists: drop only the ambiguous half, keep what is true.
  const out = regional.length > 1 ? global : [...global, ...regional];
  return out.length ? out : null;
}

export const CourseHeroRank: React.FC<{ courseId: string | null }> = ({ courseId }) => {
  const { data } = useCourseListRanks(courseId ? [courseId] : []);
  const placements = courseId ? heroRankPlacements(data?.get(courseId)) : null;
  if (!placements) return null;
  return (
    <div className="cp82-rank" data-course-rank>
      {placements.map((p, i) => (
        <React.Fragment key={p.slug ?? p.label}>
          <span className="cp82-rank-part">
            {p.label} <b>#{p.rank}</b>
            {i < placements.length - 1 ? ' \u00B7' : null}
          </span>
          {i < placements.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </div>
  );
};
