/** Brief 108: shared voice and presentation only. Confirmation/expiry and all figures remain RPC-owned. */
import { averageCoached, isMonth, monthLabel, periodPhrase, wasLabel } from './coachPeriodRules';
import { c122 } from './coach122Copy';
import { coachId, type CoachResults, type CoachRequest, type MyCoach, type MyCoachRequests } from './contracts';

export function coachVoice(name?: string | null, gender?: string | null, business = false) {
  const first = (business ? name?.trim() : name?.trim().split(/\s+/)[0]) || 'this coach';
  const he = business ? 'they' : gender === 'male' ? 'he' : gender === 'female' ? 'she' : 'they';
  const him = business ? 'them' : gender === 'male' ? 'him' : gender === 'female' ? 'her' : 'them';
  const his = business ? 'their' : gender === 'male' ? 'his' : gender === 'female' ? 'her' : 'their';
  return { first, he, him, his, He: he[0].toUpperCase() + he.slice(1), confirms: he === 'they' ? 'confirm' : 'confirms' };
}
export const coachChangeTone = (change?: number | null) => change != null && change < 0 ? 'down' : change != null && change > 0 ? 'up' : 'level';
/** Ben's 6 Dec Activity ruling: stored messages belong to push only, never these in-app rows. */
export function coachActivitySentence(type: string, name: string, requestedBy?: string, gender?: string | null, business = false) {
  if (type === 'coach_request') return `${name} named you as their coach.`;
  if (type === 'coach_invite') return `${name} wants to add you as one of ${coachVoice(name, gender, business).his} golfers.`;
  if (type === 'coach_confirmed' && requestedBy === 'coach') return `${name} is now one of your golfers.`;
  return `${name} confirmed you as one of ${coachVoice(name, gender, business).his} golfers.`;
}
export const coachMeasured = (r?: CoachResults | null) => !!r && r.hidden !== true && r.n >= 1 && r.avg_change != null;
export function coachingTitle(r: CoachResults | null, name: string, own = false) {
  if (r?.hidden === true) return own ? 'No golfers yet' : `Coached by ${name}?`;
  if (coachMeasured(r) && r?.avg_change != null) {
    const singular = r.n === 1;
    const subject = `${own ? 'Your' : `${name}'s`} ${singular ? 'golfer is' : 'golfers are'}`;
    const result = Math.abs(r.avg_change) < .05 ? 'level' : `${r.avg_change < 0 ? 'down' : 'up'} ${Math.abs(r.avg_change).toFixed(1)}`;
    if (r.coached === 0) return c122(own ? singular ? 'formerTitleOwnOne' : 'formerTitleOwnMany' : singular ? 'formerTitleOne' : 'formerTitleMany', { name, n: r.n, result });
    // Brief 120: distinguish measured golfers from the RPC's current coached total.
    if (typeof r.coached === 'number' && r.n < r.coached) {
      return `${r.n} of ${own ? 'your' : `${name}'s`} ${r.coached} golfers ${singular ? 'is' : 'are'} ${result}${singular ? '' : ' on average'}`;
    }
    return `${subject} ${result}${singular ? '' : ' on average'}`;
  }
  if (r && r.coached >= 1) return `${r.coached} ${r.coached === 1 ? 'golfer has' : 'golfers have'} ${own ? 'you' : name} as their coach`;
  return own ? 'No golfers yet' : `Coached by ${name}?`;
}
export function coachingLead(r: CoachResults | null, voice: ReturnType<typeof coachVoice>, own: boolean, waiting = 0, resultsPublic?: boolean | null, former = 0) {
  const { first, he, his, him, He } = voice;
  const coached = r?.hidden === true ? undefined : r?.coached;
  if (own && coached === 0 && former >= 1) return c122((resultsPublic ?? r?.results_public) === false ? 'formerLeadHidden' : 'formerLeadOwn', { n: former });
  if (!own && coached === 0 && coachMeasured(r) && r) {
    const n = r.coached_ever; const avg = averageCoached(r.avg_months);
    if (typeof n === 'number' && n >= 1) return c122('formerLeadVisitor', { n, golfer: n === 1 ? 'golfer' : 'golfers', handicap: n === 1 ? 'handicap' : 'handicaps', average: avg ? c122('coachedFor', { average: avg, suffix: n === 1 ? '' : ' on average' }) : '' });
  }
  /* Brief 113 (Ben's per-state ruling): former golfers join the owner lead; with none, the 108/109 wording stands. */
  if (own && coached != null && former >= 1) {
    const now = `${coached} ${coached === 1 ? 'golfer' : 'golfers'} now`;
    if ((resultsPublic ?? r?.results_public) === false) return `${now} and ${former} former. Your results are hidden from visitors.`;
    if (waiting) return `${now}, ${former} more over the years, and ${waiting} waiting for you.`;
    return `${now} and ${former} former. Everyone who visits your profile sees these results.`;
  }
  if (!own && coachMeasured(r) && coached != null && r) {
    const avg = averageCoached(r.avg_months);
    const ever = typeof r.coached_ever === 'number' && Number.isFinite(r.coached_ever) ? r.coached_ever : null;
    if (avg || ever != null) {
      const coachedFor = avg ? `, coached for ${avg}${coached === 1 && (ever == null || ever <= 1) ? '' : ' on average'}` : '';
      if (ever != null && ever > coached) return `${ever} golfers over the years, ${coached} of them now${coachedFor}. Measured from their official handicaps over the time each one was coached.`;
      return coached === 1
        ? `1 golfer has ${first} as their coach${coachedFor}. Measured from their official handicap, from the day they named ${him}.`
        : `${coached} golfers have ${first} as their coach${coachedFor}. Measured from their official handicaps over the time each one was coached.`;
    }
  }
  if (own) {
    if ((resultsPublic ?? r?.results_public) === false && coached != null) return `${coached} golfers. Your results are hidden from visitors.`;
    if (waiting && coached != null) return `${coached} ${coached === 1 ? 'golfer' : 'golfers'}, and ${waiting} more waiting for you to confirm them.`;
    if (coached != null && coached >= 1) return `${coached} ${coached === 1 ? 'golfer' : 'golfers'}. Everyone who visits your profile sees these results.`;
    return 'Golfers name you as their coach from your profile or theirs, and you confirm them. Or add a golfer yourself, and they confirm. From then on their official handicap shows what your coaching does, here for everyone to see.';
  }
  if (coachMeasured(r) && coached != null) return coached === 1
    ? `1 golfer has ${first} as their coach. Measured from their official handicap, from the day they named ${him}.`
    : `${coached} golfers have ${first} as their coach. Measured from their official handicaps, from the day each one named ${him}.`;
  if (coached != null && coached >= 1) return 'Results show after their next round.';
  return `Name ${first} as your coach and your official handicap shows what ${his} coaching is doing for you. ${He} ${he === 'they' ? 'confirm' : 'confirms'} you first, so only ${his} real golfers count towards ${his} results.`;
}
export function coachRelationship(id: string, requests: MyCoachRequests | null, mine: MyCoach | null): { kind: 'invite' | 'pending'; request: CoachRequest } | { kind: 'confirmed'; coach: MyCoach } | { kind: 'none' } {
  const invite = requests?.invites.find(c => coachId(c) === id);
  if (invite) return { kind: 'invite', request: invite };
  if (requests?.pending && coachId(requests.pending) === id) return { kind: 'pending', request: requests.pending };
  if (mine && coachId(mine) === id) return { kind: 'confirmed', coach: mine };
  return { kind: 'none' };
}
export function coachChartPoints(months: NonNullable<CoachResults['months']>) {
  if (!months.length) return [];
  const low = Math.min(...months.map(p => p.avg)); const high = Math.max(...months.map(p => p.avg));
  // Canonical 0–12 month axis; lower averages plot lower on screen.
  return months.map(p => ({ ...p, x: 12 + (p.m / 12) * 308, y: 88 - ((p.avg - low) / (high - low || 1)) * 64 }));
}
export function addGolferToast(name: string, status: 'pending' | 'confirmed', already: boolean, requested: boolean) {
  const first = coachVoice(name).first;
  return status === 'pending' ? `${first} will be asked to confirm.` : already ? `${first} is already one of your golfers.` : requested ? `${first} asked to be one of your golfers, so they're confirmed.` : `${first} is already one of your golfers.`;
}
/** Brief 113 notification sentences from type and data; legacy rows without dates keep the 108 sentence. */
export function coachActivitySentence113(type: string, name: string, data: Record<string, unknown>, gender?: string | null, business = false) {
  const v = coachVoice(name, gender, business); const period = periodPhrase(data.start, data.end);
  const past = data.past === true || data.past === 'true';
  if (data.reopen === true || data.reopen === 'true') {
    if (type === 'coach_request' && period) return c122('activityReopenRequest', { name, month: monthLabel(data.start) });
    if (type === 'coach_invite' && period) return c122('activityReopenInvite', { name, his: v.his, month: monthLabel(data.start) });
    if (type === 'coach_confirmed') return c122(data.requested_by === 'coach' ? 'activityReopenCoachConfirmed' : 'activityReopenGolferConfirmed', { name });
  }
  /* Brief 121: proposed_by 'coach' reaches the golfer; anything else is the golfer's own change reaching the coach. */
  if (type === 'coach_dates' && period) {
    if (isMonth(data.end)) return `${name} changed your coaching dates to ${monthLabel(data.start)} to ${monthLabel(data.end)}.`;
    return data.proposed_by === 'coach' ? `${name} changed when ${v.he} started coaching you to ${monthLabel(data.start)}.` : `${name} changed when you started coaching ${v.him} to ${monthLabel(data.start)}.`;
  }
  if (type === 'coach_request' && period) return past ? `${name} named you as a past coach, ${period}.` : `${name} named you as ${v.his} coach, since ${monthLabel(data.start)}.`;
  if (type === 'coach_invite' && period) return past ? `${name} wants to add you as one of ${v.his} golfers, ${period}.` : `${name} wants to add you as one of ${v.his} golfers, since ${monthLabel(data.start)}.`;
  if (type === 'coach_confirmed' && period) return `${name} confirmed your dates: ${past ? period : `${monthLabel(data.start)} to now`}.`;
  return null;
}
/** The sub line under a dated coach notification; null keeps the legacy line. */
export function coachActivityMeta113(type: string, name: string, data: Record<string, unknown>, business = false) {
  const first = coachVoice(name, null, business).first; const pending = data.status === 'pending' || data.status == null;
  if (data.reopen === true || data.reopen === 'true') {
    if (type === 'coach_invite') return c122('activityReopenInviteMeta', { him: coachVoice(name, null, business).him });
    if (type === 'coach_confirmed' && isMonth(data.start)) return c122('activityReopenConfirmedMeta', { month: monthLabel(data.start) });
  }
  if (!periodPhrase(data.start, data.end)) return null;
  const past = data.past === true || data.past === 'true';
  if (type === 'coach_dates') {
    const was = wasLabel(data.was_start) ? `${wasLabel(data.was_start)}${isMonth(data.end) ? ` to ${wasLabel(data.was_end) || 'now'}` : ''}` : '';
    if (data.proposed_by === 'coach') {
      if (data.status === 'confirmed') return isMonth(data.end) ? 'You confirmed. Your results count over those dates' : `You confirmed. Your progress counts from ${monthLabel(data.start)}`;
      if (pending) return was ? `It was ${was}. Confirm if that’s right.` : 'Confirm if that’s right.';
    }
    return was ? `It was ${was}.` : '';
  }
  if (type === 'coach_request') return past || !pending ? '' : `Confirm if you’ve coached ${first} since then.`;
  if (type === 'coach_invite') return past || !pending ? '' : `Confirm if ${first} has coached you since then.`;
  if (type === 'coach_confirmed') return `Your progress counts from ${monthLabel(data.start)}`;
  return null;
}
