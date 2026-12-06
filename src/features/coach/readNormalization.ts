/** Brief 108 iterable RPC payloads are normalized before caching; optional editor requests also guard legacy/partial cache values without delaying established states. */
import type { CoachDateChange, CoachGolfers, CoachRequest, CoachResults, MyCoach, MyCoachRequests, PastCoach } from './contracts';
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
  if (!isPlainObject(coach)) return { periodSet: false, proposedStart: null as string | null, proposedBy: null as 'golfer' | 'coach' | null, past: [] as PastCoach[] };
  return {
    periodSet: coach.period_set === true,
    proposedStart: isMonth(coach.proposed_start) ? coach.proposed_start : null,
    proposedBy: coach.proposed_by === 'golfer' || coach.proposed_by === 'coach' ? coach.proposed_by : null,
    past: Array.isArray(coach.past) ? coach.past.filter(isPastCoach) : [],
  };
}
