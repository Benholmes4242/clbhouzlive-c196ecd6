// supabase/functions/_shared/whsQueueRules.ts
//
// Pure clock and classification rules for the four-times-daily WHS queue.
// Every run is identified by its Europe/London local date and hour. Release is
// immediate except during the configured local quiet hours; there is no 07:00
// fetch window or pre-release claim stop (Addendum 15).
// No Deno or network imports: unit-tested from src/test/whsQueueRules.test.ts.

export const LONDON = "Europe/London";

export interface LondonParts { date: string; hour: number; minute: number }

/** Local London calendar date (YYYY-MM-DD), hour and minute for an instant. */
export function londonParts(now: Date): LondonParts {
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone: LONDON, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(now)) p[x.type] = x.value;
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute) };
}

/** The local London date on which this run happened. */
export function runDateFor(now: Date): string {
  return londonParts(now).date;
}

/** The local London hour identifying this run within run_date. */
export function runHourFor(now: Date): number {
  return londonParts(now).hour;
}

/** Whether a local hour is inside [openHour, closeHour), wrapping midnight. */
export function inWindow(hour: number, openHour: number, closeHour: number): boolean {
  if (openHour === closeHour) return false;
  if (openHour < closeHour) return hour >= openHour && hour < closeHour;
  return hour >= openHour || hour < closeHour;
}

/** Quiet hours are config-owned local wall-clock hours, not a literal 02:00 check. */
export function isQuietHours(now: Date, quietStartHour: number, releaseHour: number): boolean {
  return inWindow(londonParts(now).hour, quietStartHour, releaseHour);
}

/** One decision at worker claim time applies to every row in that claim. */
export function stampReleasedAtClaim(now: Date, quietStartHour: number, releaseHour: number): boolean {
  return !isQuietHours(now, quietStartHour, releaseHour);
}

export const REPAIR_MARK = "[repaired]";

/** England Golf failures worth one same-run retry: 5xx, timeouts, unavailability. Never auth. */
export function isTransientEgError(lastError: string | null | undefined): boolean {
  if (!lastError) return false;
  if (isAuthEgError(lastError)) return false;
  return /\b5\d\d\b|timed? ?out|timeout|AbortError|eg_unavailable|transient_error|unavailable/i.test(lastError);
}
export function isAuthEgError(lastError: string | null | undefined): boolean {
  return !!lastError && /auth_failed|\b401\b|\b403\b|unauthori[sz]ed|invalid credentials/i.test(lastError);
}
export function eligibleForRepair(lastError: string | null | undefined): boolean {
  return isTransientEgError(lastError) && !(lastError ?? "").includes(REPAIR_MARK);
}

/** Error class for the Health card breakdown. */
export function errorClass(lastError: string | null | undefined): "auth" | "transient" | "other" | null {
  if (!lastError) return null;
  if (isAuthEgError(lastError)) return "auth";
  if (isTransientEgError(lastError)) return "transient";
  return "other";
}

/** Release period: from the configured release hour to local midnight. */
export function inReleasePeriod(now: Date, releaseHour: number): boolean {
  return londonParts(now).hour >= releaseHour;
}

/** Run a list through a fixed-width promise pool; never rejects. */
export async function promisePool<T>(items: T[], width: number, fn: (t: T) => Promise<void>): Promise<void> {
  let i = 0;
  const lanes = Array.from({ length: Math.max(1, Math.min(width, items.length)) }, async () => {
    while (i < items.length) {
      const item = items[i++];
      try { await fn(item); } catch (e) { console.error("[pool]", e instanceof Error ? e.message : e); }
    }
  });
  await Promise.all(lanes);
}

/** Addendum 16 — pace a run across its drain window. Pure; the worker feeds it
 *  counts for the run's own rows. claim_batch is a per-tick ceiling, not the rate.
 *  Paced from the run's earliest enqueued_at, so a late start gets a full window. */
export function pacedClaimCount(args: {
  total: number; done: number; earliestEnqueuedAt: string | null; now: Date;
  drainWindowMinutes: number; claimBatch: number;
}): number {
  const { total, done, earliestEnqueuedAt, now, drainWindowMinutes, claimBatch } = args;
  if (!(total > 0) || !earliestEnqueuedAt) return 0;
  const elapsed = Math.max(0, (now.getTime() - Date.parse(earliestEnqueuedAt)) / 60_000);
  const fraction = drainWindowMinutes > 0 ? Math.min(1, elapsed / drainWindowMinutes) : 1;
  // ceil of a positive fraction is ≥ 1, so a small run never stalls at zero.
  const target = Math.ceil(total * fraction);
  return Math.max(0, Math.min(target - done, claimBatch));
}

/**
 * Addendum 17: next_sync_after is purely a failure backoff for the worker.
 * Success -> null (eligible for the very next scheduled run; the queue key
 * (connection_id, run_date, run_hour) prevents double enqueue within a run).
 * Failure -> unchanged exponential backoff: 5, 10, 20 ... minutes, capped at 24h.
 */
export function nextSyncAfter(ok: boolean, consecutiveFailures: number, now: Date): string | null {
  if (ok) return null;
  const minutes = Math.min(5 * Math.pow(2, consecutiveFailures), 24 * 60);
  return new Date(now.getTime() + minutes * 60_000).toISOString();
}
