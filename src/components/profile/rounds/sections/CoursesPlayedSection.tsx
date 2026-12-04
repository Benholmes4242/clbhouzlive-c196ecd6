/**
 * Brief 105 §4 (mock101) — Where you play: up to five courses with 2+ full rounds. courseStats only
 * (full-18 count and average, one population). HOME follows ClubsCard's
 * template: useProfileClubs (primary_club_id, home_club_visibility gate) then
 * useClubsCourses (golf_courses.club_id).
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { useProfileClubs } from '@/components/profile/hooks/useProfileClubs';
import { useClubsCourses } from '@/components/profile/clubs/useClubsCourses';
import { formatNumber } from '@/i18n/format';
import { wherePlay, whereKicker, whereTitle, type Voice } from '../roundsTab101Rules';
import type { ProfileRound } from '../useProfileRounds';
import { fmt1, RT } from './roundsTokens';
import { isEarlyData } from '@/lib/earlyData';

interface Props {
  rounds: ProfileRound[];
  userId: string;
  viewerId: string | undefined;
  voice: Voice;
}

/** Splits names that share a club prefix with another row: club truncates, course stays visible. */
export function splitClubCourse(names: (string | null)[]): ({ club: string; course: string } | null)[] {
  const words = names.map((n) => (n ?? '').split(/\s+/).filter(Boolean));
  return words.map((w, i) => {
    let best = 0;
    words.forEach((o, j) => {
      if (j === i) return;
      let k = 0;
      while (k < w.length && k < o.length && w[k] === o[k]) k++;
      best = Math.max(best, k);
    });
    if (best < 2 || best >= w.length) return null;
    const club = w.slice(0, best).join(' ').replace(/\s*[-–—,]$/, '');
    const rest = w.slice(best).join(' ').replace(/^[-–—,(]\s*|\)$/g, '').replace(/\s+Course$/i, '').trim();
    return rest ? { club, course: `(${rest})` } : null;
  });
}

const CoursesPlayedSection: React.FC<Props> = ({ rounds, userId, viewerId, voice }) => {
  const navigate = useNavigate();
  const w = wherePlay(rounds);
  // homeClub is already null when home_club_visibility hides it from this viewer.
  const { homeClub } = useProfileClubs(w ? userId : undefined, viewerId);
  const { data: byClub = {} } = useClubsCourses(homeClub?.id ? [homeClub.id] : []);
  const homeIds = new Set((homeClub?.id ? byClub[homeClub.id] ?? [] : []).map((c) => c.id));
  if (!w) return null;
  return (
    <section data-pr101-where style={{ marginTop: 34 }}>
      <Head86 kicker={whereKicker(voice)} title={w.pct != null ? whereTitle(w.lead, w.pct, voice) : ''} />
      {/* Addendum A/C: one chip for the section's stated shares, gated on the same full-18 total the pct divides by. */}
      {w.pct != null && isEarlyData(w.total) ? <span className="pr101-ochip pr101-early" data-pr101-early style={{ color: RT.MUTE }}>Early data</span> : null}
      <div className="pr101-where">
        <div className="pr101-wgrid pr101-whead"><span /><span>Rounds</span><span>Avg</span><span>Best</span></div>
        {w.rows.map((c) => (
          <button key={c.key} type="button" className="pr101-wrow pr101-wgrid" data-pr101-place={c.key} onClick={() => c.courseId && navigate(`/courses/${c.courseId}`)}>
            <span style={{ minWidth: 0 }}>
              <span className="pr101-wname"><span>{c.label}</span>{c.pct != null ? <b className="pr101-wfig pr101-wpct" data-pr101-pct>{c.pct}%</b> : null}{c.courseId && homeIds.has(c.courseId) ? <i className="pr101-home" style={{ fontStyle: 'normal' }}>HOME</i> : null}</span>
              {/* Addendum B: shared denominator (all full-18 rounds); CSS min-width 2px floor keeps tiny shares visible. */}
              <span className="pr101-bar"><i style={{ width: `${(c.rounds / w.total) * 100}%` }} /></span>
            </span>
            <span className="pr101-wfig">{formatNumber(c.rounds)}</span>
            <span className="pr101-wfig m">{c.avg != null ? fmt1(c.avg) : ''}</span>
            <span className="pr101-wfig">{c.best ?? ''}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CoursesPlayedSection;
