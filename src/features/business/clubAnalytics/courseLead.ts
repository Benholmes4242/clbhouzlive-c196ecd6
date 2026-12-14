// Architecture note (moved from AGENTS.md): Club weekday conclusions share weekRoom between the lead and tee-sheet card; selected-course conclusions must not drift between surfaces.
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import type { ClubCourseAnalytics } from './types';

/** CB95: the lead and tee-sheet card share Monday-first ties and the same
 * adjacent quiet-day rule, so their selected-payload conclusions cannot drift.
 */
export function weekRoom(weekdays: ClubCourseAnalytics['weekdays']) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const week = days.map((name, i) => ({ name, dow: i + 1, rounds: weekdays.find(day => day.dow === i + 1)?.rounds ?? 0 }));
  const total = week.reduce((sum, day) => sum + day.rounds, 0);
  if (total === 0) return null;
  const busiest = [...week].sort((a, b) => b.rounds - a.rounds || a.dow - b.dow)[0];
  const quietest = [...week].sort((a, b) => a.rounds - b.rounds || a.dow - b.dow);
  const [first, second] = quietest;
  if (!busiest || !first || !second) return null;
  const pair = Math.abs(first.dow - second.dow) === 1 && (first.rounds + second.rounds) * 10 < total;
  const quiet = (pair ? [first, second] : [first]).sort((a, b) => a.dow - b.dow);
  return { total, busiest, quiet, quietRounds: quiet.reduce((sum, day) => sum + day.rounds, 0) };
}

/** The course as the lead names it: "the East Course" within a multi-course
 * club, otherwise the business name without its trailing Golf Club. */
export function courseLeadLabel(courseName: string, { courseCount, businessName }: { courseCount: number; businessName: string }) {
  const within = courseNameWithinClub(courseName);
  return courseCount > 1
    ? (/^the\s/i.test(within) ? within : `the ${within}`)
    : businessName.trim().replace(/\s+(?:Golf Club|Golf Course|GC)$/i, '').trim();
}

/** CB91: selected payload only; weekdays are ISO Monday-first, never local dates.
 * Complete-round eligibility belongs to the server; the client only reads rank one.
 */
export function courseLead(data: ClubCourseAnalytics, { courseCount, businessName }: { courseCount: number; businessName: string }) {
  const early = data.rounds < 50;
  const label = courseLeadLabel(data.course_name, { courseCount, businessName });
  const headline = data.avg_gross == null ? '' : `Golfers on clbhouz go round ${label} in ${data.avg_gross.toFixed(1)}.`;
  const hardest = data.complete_rounds > 0 ? data.holes.find(hole => hole.measured_rank === 1) : undefined;
  const emphasis = hardest ? `Hole ${hardest.hole_no} plays hardest.` : '';
  const first = data.first_round ? new Date(data.first_round) : null;
  const since = first && Number.isFinite(first.getTime()) ? ` since ${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}` : '';
  let line = `From ${data.rounds.toLocaleString('en-GB')} ${data.rounds === 1 ? 'round' : 'rounds'} by ${data.members.toLocaleString('en-GB')} ${data.members === 1 ? 'golfer' : 'golfers'}${since}`;
  line += !hardest && data.rounds > 0 ? ', too few full rounds yet to say which hole plays hardest.' : '.';
  const week = weekRoom(data.weekdays);
  if (week) {
    const room = week.quiet.map(day => day.name).join(' and ');
    line += ` ${week.busiest.name} is your busiest day; ${room} ${week.quiet.length === 2 ? 'have' : 'has'} the most room.`;
  }
  if (early) line += ' Every figure firms up as more of your members connect.';
  return { early, headline, emphasis, line };
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "13 Dec", with the year only when it is not the current one. UTC, like every date here. */
export function latestRoundLabel(iso: string | null | undefined, now: Date = new Date()): string | null {
  if (!iso) return null;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const base = `${d.getUTCDate()} ${SHORT_MONTHS[d.getUTCMonth()]}`;
  return d.getUTCFullYear() === now.getUTCFullYear() ? base : `${base} ${d.getUTCFullYear()}`;
}

/** Brief 198 §3: the hero. Headline, emphasis and the early rule are
 * courseLead's own; the weekday sentence lives in When they play, so the line
 * here ends with the latest round instead. When courseLead's "too few full
 * rounds" clause applies it ends the sentence and the latest round is left out.
 */
export function courseHero(data: ClubCourseAnalytics, context: { courseCount: number; businessName: string }, now: Date = new Date()) {
  const lead = courseLead(data, context);
  const tooFew = lead.emphasis === '' && data.rounds > 0;
  const headline = data.avg_gross == null && data.rounds > 0
    ? `Golfers on clbhouz have played ${courseLeadLabel(data.course_name, context)} ${data.rounds === 1 ? 'once' : `${data.rounds.toLocaleString('en-GB')} times`}.`
    : lead.headline;
  const emphasis = data.avg_gross == null ? '' : lead.emphasis;
  const first = data.first_round ? new Date(data.first_round) : null;
  const since = first && Number.isFinite(first.getTime()) ? ` since ${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}` : '';
  let line = `From ${data.rounds.toLocaleString('en-GB')} ${data.rounds === 1 ? 'round' : 'rounds'} by ${data.members.toLocaleString('en-GB')} ${data.members === 1 ? 'golfer' : 'golfers'}${since}`;
  if (tooFew) line += ', too few full rounds yet to say which hole plays hardest.';
  else {
    const latest = latestRoundLabel(data.last_round, now);
    line += latest ? `. Latest round ${latest}.` : '.';
  }
  if (lead.early) line += ' Every figure firms up as more of your members connect.';
  return { early: lead.early, headline, emphasis, line };
}
