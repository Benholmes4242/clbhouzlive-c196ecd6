/** Brief 108 iterable RPC payloads are normalized before caching; optional editor requests also guard legacy/partial cache values without delaying established states. */
import type { CoachGolfers, CoachRequest, CoachResults, MyCoachRequests } from './contracts';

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
  };
}

export function normalizeCoachGolfers(raw: unknown): CoachGolfers | null {
  if (!isPlainObject(raw)) return null;
  return {
    ...raw,
    named: Array.isArray(raw.named) ? raw.named : [],
    requests: Array.isArray(raw.requests) ? raw.requests : [],
    invites: Array.isArray(raw.invites) ? raw.invites : [],
  } as unknown as CoachGolfers;
}

export function normalizeCoachResults(raw: unknown): CoachResults | null {
  if (!isPlainObject(raw)) return null;
  return { ...raw, months: Array.isArray(raw.months) ? raw.months : [] } as unknown as CoachResults;
}