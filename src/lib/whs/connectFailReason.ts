// src/lib/whs/connectFailReason.ts
//
// The `reason` carried by the whs_connect_failed analytics event (Ben, 24 Dec
// 2026): enough to tell mistyped details from a fault, and nothing else.
//
// It is a word from the closed list below, never text from England Golf, never
// the server's message, never the membership number, password or any
// governing-body identifier. A code this file does not list is reported as
// 'unlisted_code' rather than passed through, so a new server string cannot
// reach the analytics table unread.

export const CONNECT_FAIL_CODES = [
  'eg_auth_failed',
  'eg_unavailable',
  'eg_connection_refreshing',
  'already_connected',
  'invalid_request',
  'not_authenticated',
  'internal_error',
  'consent_required',
  'consent_documents_changed',
] as const;

export type ConnectFailReason =
  | (typeof CONNECT_FAIL_CODES)[number]
  | 'linked_elsewhere'
  | 'unlisted_code'
  | 'timeout'
  | 'network'
  | 'client_error';

const LISTED = new Set<string>(CONNECT_FAIL_CODES);

/** `code` is the server's error_code (null when the call itself threw). */
export function connectFailReason(
  code: string | null,
  err: unknown,
  linkedElsewhere = false,
): ConnectFailReason {
  if (linkedElsewhere) return 'linked_elsewhere';
  if (code !== null) return LISTED.has(code) ? (code as ConnectFailReason) : 'unlisted_code';
  if (err instanceof Error) {
    if (err.name === 'AbortError' || err.name === 'TimeoutError') return 'timeout';
    if (err instanceof TypeError) return 'network';
  }
  return 'client_error';
}
