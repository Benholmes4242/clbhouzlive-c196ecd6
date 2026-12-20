// Pure rules for connect-whs (CONNECT-WHS brief): the membership-number shape
// logged on failure (never the value) and the single EG-auth retry policy.
// No Deno or network imports so vitest can exercise them.

export interface MembershipShape {
  membership_len: number;
  membership_shape: string;
  had_leading_trailing_space: boolean;
}

/** Shape of the submitted value: digits → "9", letters → "A", other characters kept. */
export function membershipShape(raw: unknown): MembershipShape {
  const s = typeof raw === "string" ? raw : "";
  const trimmed = s.trim();
  return {
    membership_len: trimmed.length,
    membership_shape: trimmed.replace(/[0-9]/g, "9").replace(/\p{L}/gu, "A"),
    had_leading_trailing_space: s !== trimmed,
  };
}

const RETRY_STATUSES = new Set([500, 502, 503, 504]);
export const EG_AUTH_RETRY_DELAY_MS = 800;

/** Retry only transient failures; never auth_failed (401/403 risk an EG lockout). */
export function shouldRetryEgAuth(kind: string, status: number | null): boolean {
  if (kind === "auth_failed") return false;
  if (status === 401 || status === 403) return false;
  return kind === "transient_error" || (status !== null && RETRY_STATUSES.has(status));
}

/**
 * Calls `attempt` once, and exactly once more after `delayMs` when the first
 * failure qualifies. The second failure is rethrown as-is.
 */
export async function withOneAuthRetry<T>(
  attempt: () => Promise<T>,
  classify: (err: unknown) => { kind: string; status: number | null },
  onRetry: (firstStatus: number | null) => void,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
  delayMs = EG_AUTH_RETRY_DELAY_MS,
): Promise<T> {
  try {
    return await attempt();
  } catch (err) {
    const c = classify(err);
    if (!shouldRetryEgAuth(c.kind, c.status)) throw err;
    onRetry(c.status);
    await sleep(delayMs);
    return await attempt();
  }
}

// =============================================================================
// In-session ladder (connect-flow brief, 20 Dec 2026). While the member watches,
// a 5xx from England Golf's sign-in is tried again after 2s, 5s, 15s and 25s
// (about 47 seconds of waiting in all). It stops at once on success and on any
// refusal of the member's details, and never starts a rung past the deadline so
// a run of slow timeouts cannot hold the request open indefinitely.
// The background rungs live in _shared/whsConnectLadder.ts.
// =============================================================================

export const SESSION_LADDER_GAPS_MS = [2_000, 5_000, 15_000, 25_000] as const;
/** No rung starts later than this after the member's original attempt. */
export const SESSION_LADDER_DEADLINE_MS = 70_000;

export interface SessionLadderHooks {
  /** Called before each wait, with the rung about to run (1-based) and the failure that caused it. */
  onRetry: (rung: number, failure: { kind: string; status: number | null; detail?: string }) => void | Promise<void>;
}

/**
 * Runs `attempt`, then up to four more times on the session ladder. The last
 * failure is rethrown as-is, so the caller's own classification still applies.
 */
export async function withSessionLadder<T>(
  attempt: () => Promise<T>,
  classify: (err: unknown) => { kind: string; status: number | null; detail?: string },
  hooks: SessionLadderHooks,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
  now: () => number = Date.now,
): Promise<T> {
  const startedAt = now();
  let rung = 0;
  for (;;) {
    try {
      return await attempt();
    } catch (err) {
      const c = classify(err);
      if (!shouldRetryEgAuth(c.kind, c.status)) throw err;
      const gap = SESSION_LADDER_GAPS_MS[rung];
      if (gap === undefined) throw err;
      if (now() - startedAt + gap > SESSION_LADDER_DEADLINE_MS) throw err;
      rung += 1;
      await hooks.onRetry(rung, c);
      await sleep(gap);
    }
  }
}
