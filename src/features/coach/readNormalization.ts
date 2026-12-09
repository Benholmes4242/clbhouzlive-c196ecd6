/** Brief 108 iterable RPC payloads are normalized before caching; optional editor requests also guard legacy/partial cache values without delaying established states. */
import type { CoachLevels, CoachLevelKey, CoachPeer, CoachPeers, CoachDateChange, CoachGolfers, CoachRequest, CoachResults, MyCoach, MyCoachRequests, PastCoach, FormerGolfer, CoachPickerGolfer, CoachGolferPicker, CoachFinderCard, CoachFinder } from './contracts';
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
    pending: isRequest(raw.pending) ? normalizeRequest(raw.pending) : null,
    invites: Array.isArray(raw.invites) ? raw.invites.filter(isRequest).map(normalizeRequest) : [],
    past_pending: Array.isArray(raw.past_pending) ? raw.past_pending.filter(isRequest).map(normalizeRequest) : [],
  };
}

export function normalizeCoachGolfers(raw: unknown): CoachGolfers | null {
  if (!isPlainObject(raw)) return null;
  return {
    ...raw,
    named: Array.isArray(raw.named) ? raw.named : [],
    requests: Array.isArray(raw.requests) ? raw.requests.map(v => isPlainObject(v) ? { ...v, reopen: v.reopen === true } : v) : [],
    invites: Array.isArray(raw.invites) ? raw.invites.map(v => isPlainObject(v) ? { ...v, reopen: v.reopen === true, ...suggestedFields(v) } : v) : [],
    former_list: Array.isArray(raw.former_list) ? raw.former_list.filter(isFormerGolfer).map(g => ({ ...g, official_index: finite(g.official_index) })) : [],
    former: typeof raw.former === 'number' && Number.isFinite(raw.former) ? raw.former : undefined,
    date_changes: Array.isArray(raw.date_changes) ? raw.date_changes.filter(isDateChange) : [],
  } as unknown as CoachGolfers;
}
/* Brief 141: suggested invites carry the golfer's original ask; malformed months are dropped, never invented. */
const suggestedFields = (v: Record<string, unknown>) => ({ suggested: v.suggested === true, asked_start: isMonth(v.asked_start) ? v.asked_start as string : null, asked_end: isMonth(v.asked_end) ? v.asked_end as string : null });
const normalizeRequest = (r: CoachRequest): CoachRequest => ({ ...r, reopen: r.reopen === true, ...suggestedFields(r as unknown as Record<string, unknown>) });
function isFormerGolfer(v: unknown): v is FormerGolfer { return isPlainObject(v) && typeof v.link_id === 'string' && typeof v.user_id === 'string' && typeof v.display_name === 'string' && isMonth(v.started_at) && isMonth(v.ended_at); }
/** Brief 122: dedicated RPC payloads keep server ordering; malformed rows are omitted, figures are never invented. */
export function normalizePastCoaches(raw: unknown): PastCoach[] {
  return Array.isArray(raw) ? raw.filter(isPastCoach).map(p => ({ ...p, start_index: finite(p.start_index), end_index: finite(p.end_index), change: finite(p.change), proposed_start: isMonth(p.proposed_start) ? p.proposed_start : null, proposed_end: isMonth(p.proposed_end) ? p.proposed_end : null, proposed_by: p.proposed_by === 'coach' || p.proposed_by === 'golfer' ? p.proposed_by : null })) : [];
}
const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? v : null;
function isPickerGolfer(v: unknown): v is CoachPickerGolfer { return isPlainObject(v) && typeof v.user_id === 'string' && typeof v.display_name === 'string' && ['none', 'golfer', 'invited', 'asked', 'former'].includes(String(v.status)); }
export function normalizeCoachGolferPicker(raw: unknown): CoachGolferPicker {
  const list = (v: unknown) => Array.isArray(v) ? v.filter(isPickerGolfer).map(g => ({ ...g, official_index: finite(g.official_index) })) : [];
  return isPlainObject(raw) ? { following: list(raw.following), results: list(raw.results) } : { following: [], results: [] };
}
function isFinderCard(v: unknown): v is CoachFinderCard { return isPlainObject(v) && (v.kind === 'pro' || v.kind === 'business') && typeof v.id === 'string' && typeof v.name === 'string'; }
export function normalizeCoachFinder(raw: unknown): CoachFinder {
  const list = (v: unknown) => Array.isArray(v) ? v.filter(isFinderCard).map(c => ({ ...c, results_hidden: c.results_hidden === true, golfers: c.results_hidden === true ? null : finite(c.golfers), avg_change: c.results_hidden === true ? null : finite(c.avg_change), relation: ['current', 'asked', 'invited', 'former'].includes(c.relation) ? c.relation : 'none' as const })) : [];
  return isPlainObject(raw) ? { following: list(raw.following), results: list(raw.results) } : { following: [], results: [] };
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
/** Brief 123: anything malformed reads as null and renders nothing; level averages are never derived here. */
export const COACH_LEVEL_KEYS: readonly CoachLevelKey[] = ['under_5', '5_10', '10_15', '15_20', '20_plus'];
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
export function normalizeCoachLevels(raw: unknown): CoachLevels | null {
  if (!isPlainObject(raw)) return null;
  if (raw.visible === false) return { visible: false };
  if (raw.visible !== true) return null;
  const { mine, results_public, levels_public, enough, golfers, needed, unmeasured, rows, viewer } = raw;
  if (typeof mine !== 'boolean' || typeof results_public !== 'boolean' || typeof levels_public !== 'boolean' || typeof enough !== 'boolean') return null;
  if (!isCount(golfers) || !isCount(needed) || !isCount(unmeasured) || !Array.isArray(rows)) return null;
  if (rows.length !== 0 && rows.length !== 5) return null;
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!isPlainObject(r) || r.key !== COACH_LEVEL_KEYS[i] || !isCount(r.golfers) || !isCount(r.measured)) return null;
    if (r.change !== null && !(typeof r.change === 'number' && Number.isFinite(r.change))) return null;
    out.push({ key: r.key as CoachLevelKey, golfers: r.golfers, measured: r.measured, change: r.change as number | null });
  }
  let v: { kind: 'now' | 'start'; key: CoachLevelKey; index: number } | null = null;
  if (viewer != null) {
    if (!isPlainObject(viewer) || (viewer.kind !== 'now' && viewer.kind !== 'start') || !COACH_LEVEL_KEYS.includes(viewer.key as CoachLevelKey) || typeof viewer.index !== 'number' || !Number.isFinite(viewer.index)) return null;
    v = { kind: viewer.kind, key: viewer.key as CoachLevelKey, index: viewer.index };
  }
  return { visible: true, mine, results_public, levels_public, enough, golfers, needed, unmeasured, rows: out, viewer: v };
}
