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
