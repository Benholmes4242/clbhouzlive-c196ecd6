/**
 * Brief 198 §3 and §4 — the hero and What stands out (signed-off
 * your_courses_mock.html). Both read only the selected-course payload.
 *
 * The hero carries the four figures a club quotes; How it plays no longer
 * repeats them. What stands out holds up to three findings, each drawn only
 * when its own card has it, and each row brings that card to the top:
 *   Card — the first flagged "harder" row of the SAME buildSiLadder result
 *          Card against course renders;
 *   When — weekRoom, the rule When they play uses;
 *   Who  — whoPlaysLead's share line, unless Who plays here is withheld for
 *          early data.
 * Nothing here recomputes a threshold or names a member, round or score.
 */
import React from 'react';
import { buildSiLadder } from '@/features/courses/_shared/siLadderRules';
import { ordinal } from '@/lib/text/numbers';
import { Kicker } from '@/components/business/insights/insightsUi';
import { courseHero, weekRoom } from './courseLead';
import { whoPlaysLead, whoPlaysWithheld } from './whoPlaysLead';
import type { ClubCourseAnalytics } from './types';

const fmt = (v: number | null | undefined) => (v ?? 0).toLocaleString('en-GB');

/** §3.4 — the hero's four figures. */
export function courseKpis(data: ClubCourseAnalytics) {
  const o = data.outcomes ?? { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 0, bogey: 0, double_plus: 0 };
  const total = data.outcomes_total ?? 0;
  const better = (o.par ?? 0) + (o.birdie ?? 0) + (o.eagle ?? 0) + (o.albatross ?? 0) + (o.ace ?? 0);
  return [
    data.avg_gross == null
      ? { id: 'average', figure: '–', label: 'average 18-hole score, once a full round is in' }
      : { id: 'average', figure: Number(data.avg_gross).toFixed(1), label: 'average 18-hole score' },
    { id: 'par', figure: total > 0 ? `${Math.round((better / total) * 100)}%` : '–', label: 'of holes in par or better' },
    { id: 'rounds', figure: fmt(data.rounds), label: 'rounds' },
    { id: 'golfers', figure: fmt(data.members), label: 'golfers' },
  ];
}

export const CourseHero: React.FC<{ data: ClubCourseAnalytics; courseCount: number; businessName: string; now?: Date }> = ({ data, courseCount, businessName, now }) => {
  const hero = courseHero(data, { courseCount, businessName }, now);
  return (
    <div className="ins-hero yc-hero" data-testid="course-hero">
      {hero.early && <span className="yc-early" data-testid="course-early">Early data</span>}
      {(hero.headline || hero.emphasis) && (
        <h2>{hero.headline}{hero.headline && hero.emphasis ? ' ' : ''}{hero.emphasis && <span>{hero.emphasis}</span>}</h2>
      )}
      <p data-testid="course-hero-line">{hero.line}</p>
      <div className="yc-kpis" data-testid="course-kpis">
        {courseKpis(data).map(kpi => <div key={kpi.id} data-kpi={kpi.id}><b>{kpi.figure}</b><span>{kpi.label}</span></div>)}
      </div>
    </div>
  );
};

export interface StandOutRow { id: 'card' | 'when' | 'who'; lead: string; rest: string; label: string }

export function standOutRows(data: ClubCourseAnalytics): StandOutRow[] {
  const rows: StandOutRow[] = [];
  const harder = (buildSiLadder(data.holes ?? [], data.complete_rounds)?.flagged ?? [])
    .filter(row => row.direction === 'harder').sort((a, b) => a.measuredRank - b.measuredRank)[0];
  if (harder) rows.push({ id: 'card', label: 'Card', lead: `Hole ${harder.holeNo} plays ${harder.measuredRank === 1 ? 'hardest' : `${ordinal(harder.measuredRank)} hardest`}.`, rest: `Your card makes it ${harder.strokeIndex}.` });
  const week = weekRoom(data.weekdays ?? []);
  if (week) rows.push({ id: 'when', label: 'When', lead: `${week.quiet.map(day => day.name).join(' and ')} ${week.quiet.length === 2 ? 'have' : 'has'} the most room.`, rest: `${fmt(week.quietRounds)} of ${fmt(week.total)} rounds.` });
  const who = whoPlaysWithheld(data) ? null : whoPlaysLead(data.handicap_bands ?? []).line;
  if (who?.kind === 'share') rows.push({ id: 'who', label: 'Who', lead: `Golfers off ${who.y} and above play ${who.q}% of rounds.`, rest: 'The group you see least.' });
  return rows;
}

/** Brings a card to the top of the page, just below the fixed header. */
function scrollToCard(id: StandOutRow['id']) {
  const card = document.querySelector<HTMLElement>(`[data-yc-card="${id}"]`);
  if (!card) return;
  const header = document.querySelector('[data-fixed-page-header]')?.getBoundingClientRect().height ?? 0;
  card.style.scrollMarginTop = `${Math.round(header) + 12}px`;
  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export const StandOutSection: React.FC<{ data: ClubCourseAnalytics }> = ({ data }) => {
  const rows = standOutRows(data);
  if (rows.length === 0) return null;
  return (
    <section className="ins-card" data-testid="stands-out">
      <Kicker left="What stands out" />
      {rows.map((row, i) => (
        <button key={row.id} type="button" className="yc-grow" data-first={i === 0 || undefined} data-stand-out={row.id} onClick={() => scrollToCard(row.id)}>
          <div><b>{row.lead}</b> <span>{row.rest}</span></div>
          <em>{row.label} <span aria-hidden>›</span></em>
        </button>
      ))}
    </section>
  );
};
