/** Brief 108 iterable RPC payloads are normalized before caching; optional editor requests also guard legacy/partial cache values without delaying established states. */
import type { CoachPeer, CoachPeers, CoachDateChange, CoachGolfers, CoachRequest, CoachResults, MyCoach, MyCoachRequests, PastCoach } from './contracts';
import { isMonth } from './coachPeriodRules';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isRequest(value: unknown): value is CoachRequest {
  return isPlainObject(value) && typeof value.link_id === 'string' && typeof value.name === 'string';
}

export function normalizeCoachRequests(raw: unknown): MyCoachRequests | null {
  if (!isPlainObject(raw)) return null;
  return {
    pending: isRequest(raw.pending) ? raw.pending : null,
    invites: Array.isArray(raw.invites) ? raw.invites.filter(isRequest) : [],
    past_pending: Array.isArray(raw.past_pending) ? raw.past_pending.filter(isRequest) : [],
  };
}

export function normalizeCoachGolfers(raw: unknown): CoachGolfers | null {
  if (!isPlainObject(raw)) return null;
  return {
    ...raw,
    named: Array.isArray(raw.named) ? raw.named : [],
    requests: Array.isArray(raw.requests) ? raw.requests : [],
    invites: Array.isArray(raw.invites) ? raw.invites : [],
    former: typeof raw.former === 'number' && Number.isFinite(raw.former) ? raw.former : undefined,
    date_changes: Array.isArray(raw.date_changes) ? raw.date_changes.filter(isDateChange) : [],
  } as unknown as CoachGolfers;
}

export function normalizeCoachResults(raw: unknown): CoachResults | null {
  if (!isPlainObject(raw)) return null;
  return { ...raw, months: Array.isArray(raw.months) ? raw.months : [] } as unknown as CoachResults;
}
/** Brief 113: a malformed date change or past coach is dropped, never shown with invented dates. */
function isDateChange(value: unknown): value is CoachDateChange {
  return isPlainObject(value) && typeof value.link_id === 'string' && typeof value.user_id === 'string' && typeof value.display_name === 'string' && isMonth(value.start) && isMonth(value.was_start);
}
function isPastCoach(value: unknown): value is PastCoach {
  return isPlainObject(value) && typeof value.link_id === 'string' && typeof value.name === 'string' && isMonth(value.started_at) && isMonth(value.ended_at);
}
/** Period fields on get_my_coach: anything malformed reads as "nothing to show". */
export function coachPeriodOf(coach: MyCoach | null | undefined) {
  if (!isPlainObject(coach)) return { periodSet: false, proposedStart: null as string | null, proposedEnd: null as string | null, proposedBy: null as 'golfer' | 'coach' | null, past: [] as PastCoach[] };
  return {
    periodSet: coach.period_set === true,
    proposedStart: isMonth(coach.proposed_start) ? coach.proposed_start : null,
    proposedEnd: isMonth(coach.proposed_start) && isMonth(coach.proposed_end) ? coach.proposed_end : null,
    proposedBy: coach.proposed_by === 'golfer' || coach.proposed_by === 'coach' ? coach.proposed_by : null,
    past: Array.isArray(coach.past) ? coach.past.filter(isPastCoach) : [],
  };
}
/** Brief 121: a malformed peers payload reads as "not a golfer" so nothing new shows. */
const count = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
function isPeer(v: unknown): v is CoachPeer { return isPlainObject(v) && typeof v.user_id === 'string' && typeof v.display_name === 'string' && isMonth(v.started_at); }
export function normalizeCoachPeers(raw: unknown): CoachPeers {
  if (!isPlainObject(raw) || raw.golfer !== true || typeof raw.link_id !== 'string') return { golfer: false };
  if (raw.sharing !== true) return { golfer: true, sharing: false, link_id: raw.link_id, others: count(raw.others) };
  return { golfer: true, sharing: true, link_id: raw.link_id, others: count(raw.others), peers: Array.isArray(raw.peers) ? raw.peers.filter(isPeer).map(p => ({ ...p, profile_photo_url: typeof p.profile_photo_url === 'string' ? p.profile_photo_url : null })) : [], hidden: count(raw.hidden) };
}
