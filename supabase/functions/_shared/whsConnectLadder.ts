// supabase/functions/_shared/whsConnectLadder.ts
//
// Pure rules for the background half of the connect ladder (connect-flow brief,
// 20 Dec 2026). No Deno, network or database imports, so vitest exercises them.
//
// NOT WIRED TO ANYTHING YET. A background rung means holding a member's
// England Golf password before it is known to be valid; nothing may run one
// until the pending-connect store, the consent-at-attempt record and the
// deletion path on every stop exist (see the brief's credential section).
//
// Times are measured from the member's ORIGINAL attempt, never from the
// previous rung. Every background rung carries plus or minus 20 percent
// randomisation so that, in a real outage, members on the same ladder do not
// all return to England Golf at the same instant.

const MIN = 60_000;
const HOUR = 60 * MIN;

/** Offsets from the original attempt. Rungs 5 to 10 are the short ladder, 11 to 14 the long one. */
export const BACKGROUND_LADDER_OFFSETS_MS = [
  2.5 * MIN, 5 * MIN, 10 * MIN, 20 * MIN, 30 * MIN, 1 * HOUR,
  3 * HOUR, 6 * HOUR, 9 * HOUR, 12 * HOUR,
] as const;

/** The in-session ladder uses rungs 1 to 4; the background starts here. */
export const FIRST_BACKGROUND_RUNG = 5;
export const LAST_RUNG = FIRST_BACKGROUND_RUNG + BACKGROUND_LADDER_OFFSETS_MS.length - 1; // 14
/** The last rung of the short ladder (1 hour). Past it the member wording changes. */
export const LAST_SHORT_RUNG = FIRST_BACKGROUND_RUNG + 5; // 10
export const LADDER_LIFETIME_MS = 12 * HOUR;
export const LADDER_JITTER = 0.2;
/** How long after a fresh token is expected a held rung runs. */
export const TOKEN_WAIT_PAD_MS = 2 * MIN;

/** Un-jittered offset of a background rung from the original attempt, or null when there is no such rung. */
export function rungOffsetMs(rung: number): number | null {
  const off = BACKGROUND_LADDER_OFFSETS_MS[rung - FIRST_BACKGROUND_RUNG];
  return off === undefined ? null : off;
}

/** The moment the ladder ends: twelve hours from the original attempt, exactly. Never randomised. */
export function ladderEndsAt(originalAttemptAt: number): number {
  return originalAttemptAt + LADDER_LIFETIME_MS;
}

/**
 * When a background rung is due, or null when it is not to be scheduled.
 * `random` is a number in [0, 1]. The plus or minus 20 percent applies to the
 * rung's own offset. The twelve hour lifetime is an absolute cap and is never
 * randomised: a rung whose randomised time would fall beyond it is not
 * scheduled at all (Ben's rule, 20 Dec 2026), and the ladder ends at
 * ladderEndsAt.
 */
export function rungDueAt(originalAttemptAt: number, rung: number, random: number): number | null {
  const off = rungOffsetMs(rung);
  if (off === null) return null;
  const r = Math.min(Math.max(random, 0), 1);
  const jittered = off * (1 + (r * 2 - 1) * LADDER_JITTER);
  if (jittered > LADDER_LIFETIME_MS) return null;
  return originalAttemptAt + jittered;
}

export type LadderStop =
  | "success"
  | "details_refused"   // eg_auth_failed on ANY attempt: never resume
  | "cancelled"         // the member stopped it
  | "connected_elsewhere" // the member connected by another route
  | "erased"            // account or handicap data deleted
  | "expired";          // twelve hours with no success

export type LadderAttemptResult =
  | { kind: "success" }
  | { kind: "auth_failed" }
  | { kind: "unavailable" };

export type LadderNext =
  | { action: "stop"; reason: LadderStop }
  | { action: "retry"; rung: number; dueAt: number };

/**
 * What follows an attempt that ran on `rung` (0 = the member's own tap, 1 to 4
 * the in-session rungs, 5 to 14 the background ones).
 */
export function nextAfterAttempt(
  result: LadderAttemptResult,
  rung: number,
  originalAttemptAt: number,
  random: number,
): LadderNext {
  if (result.kind === "success") return { action: "stop", reason: "success" };
  if (result.kind === "auth_failed") return { action: "stop", reason: "details_refused" };
  const next = Math.max(rung + 1, FIRST_BACKGROUND_RUNG);
  const dueAt = rungDueAt(originalAttemptAt, next, random);
  if (dueAt === null) return { action: "stop", reason: "expired" };
  return { action: "retry", rung: next, dueAt };
}

export type RungGate =
  | { action: "stop"; reason: LadderStop }
  /** Our token has lapsed: no attempt is spent and no failure counted. */
  | { action: "hold"; dueAt: number }
  | { action: "run" };

/**
 * Checked before every background attempt. A lapsed pre-auth token never
 * consumes a rung: the same rung is held until shortly after a fresh token is
 * expected. Twelve hours from the original attempt always ends the ladder,
 * to the millisecond.
 */
export function gateBeforeRung(input: {
  now: number;
  originalAttemptAt: number;
  cancelled: boolean;
  connectedElsewhere: boolean;
  erased: boolean;
  tokenLapsed: boolean;
  /** When a fresh token is expected, if known. */
  tokenExpectedAt: number | null;
}): RungGate {
  if (input.erased) return { action: "stop", reason: "erased" };
  if (input.cancelled) return { action: "stop", reason: "cancelled" };
  if (input.connectedElsewhere) return { action: "stop", reason: "connected_elsewhere" };
  const end = input.originalAttemptAt + LADDER_LIFETIME_MS;
  if (input.tokenLapsed) {
    const dueAt = Math.max(input.tokenExpectedAt ?? input.now, input.now) + TOKEN_WAIT_PAD_MS;
    if (dueAt > end) return { action: "stop", reason: "expired" };
    return { action: "hold", dueAt };
  }
  // A rung may land exactly on the end; anything later has run out. The end is
  // never widened by the randomisation.
  if (input.now > end) return { action: "stop", reason: "expired" };
  return { action: "run" };
}

/**
 * Which of the member's states a ladder is in. Never silence:
 *  connecting       in session, no error shown
 *  taking_longer    handed off, up to and including the 1 hour rung
 *  eg_trouble       past the 1 hour rung, still trying
 *  connected        success at any rung (with a push)
 *  details_refused  England Golf refused the details
 *  failed           twelve hours with no success; Reconnect
 *  none             stopped by the member, by another route or by erasure
 */
export type LadderMemberState =
  | "connecting" | "taking_longer" | "eg_trouble" | "connected" | "details_refused" | "failed" | "none";

export function memberStateFor(input: { stop: LadderStop | null; pendingRung: number | null }): LadderMemberState {
  if (input.stop === "success") return "connected";
  if (input.stop === "details_refused") return "details_refused";
  if (input.stop === "expired") return "failed";
  if (input.stop) return "none";
  const rung = input.pendingRung;
  if (rung === null || rung < FIRST_BACKGROUND_RUNG) return "connecting";
  return rung <= LAST_SHORT_RUNG ? "taking_longer" : "eg_trouble";
}

/** The success push (Ben's wording, 20 Dec 2026). Sent on success at any background rung. */
export const CONNECT_SUCCESS_PUSH = {
  title: "clbhouz",
  body: "Your handicap is connected. Your rounds are on their way in.",
} as const;

// The stored per-rung labels live in whsConnectRungs.ts, which connect-whs
// reads on its own so that nothing in this file is wired into a function yet.
export { LADDER_BACKGROUND, LADDER_IN_SESSION, RUNG_LABELS, ladderOf, rungLabel } from "./whsConnectRungs.ts";
