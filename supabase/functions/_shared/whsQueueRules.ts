// supabase/functions/_shared/whsQueueRules.ts
//
// Pure clock and classification rules for the nightly WHS queue. Every time
// decision is made in Europe/London local time, never UTC, so DST nights are
// handled by the calendar rather than by arithmetic (WHS daily queue brief).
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

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The date of the release this fetch feeds: today before the release hour, else tomorrow. */
export function runDateFor(now: Date, releaseHour: number): string {
  const p = londonParts(now);
  return p.hour < releaseHour ? p.date : addDays(p.date, 1);
}

/** Whether a local hour is inside [openHour, releaseHour), wrapping midnight when open > release. */
export function inWindow(hour: number, openHour: number, releaseHour: number): boolean {
  if (openHour === releaseHour) return false;
  if (openHour < releaseHour) return hour >= openHour && hour < releaseHour;
  return hour >= openHour || hour < releaseHour;
}

/** Minutes until the next local release hour (0..1439), by local wall clock. */
export function minutesToRelease(now: Date, releaseHour: number): number {
  const p = londonParts(now);
  const nowMin = p.hour * 60 + p.minute;
  const rel = releaseHour * 60;
  return nowMin < rel ? rel - nowMin : 1440 - nowMin + rel;
}

/** The worker stops claiming within this many minutes of release. */
export const CLAIM_STOP_MINUTES = 15;
export function shouldStopClaiming(now: Date, releaseHour: number): boolean {
  return minutesToRelease(now, releaseHour) <= CLAIM_STOP_MINUTES;
}

/** Transient-failure repair runs only with more than this much time left. */
export const REPAIR_MIN_MINUTES = 60;
export const REPAIR_MARK = "[repaired]";

/** England Golf failures worth one same-night retry: 5xx, timeouts, unavailability. Never auth. */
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

/** Release period: from the release hour to local midnight, so a late-completing
 * or missed row for today's run_date is still released the same day. */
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
