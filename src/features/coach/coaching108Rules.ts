/** Brief 108: shared voice and presentation only. Confirmation/expiry and all figures remain RPC-owned. */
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
    return `${subject} ${result}${singular ? '' : ' on average'}`;
  }
  if (r && r.coached >= 1) return `${r.coached} ${r.coached === 1 ? 'golfer has' : 'golfers have'} ${own ? 'you' : name} as their coach`;
  return own ? 'No golfers yet' : `Coached by ${name}?`;
}
export function coachingLead(r: CoachResults | null, voice: ReturnType<typeof coachVoice>, own: boolean, waiting = 0, resultsPublic?: boolean | null) {
  const { first, he, his, him, He } = voice;
  const coached = r?.hidden === true ? undefined : r?.coached;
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