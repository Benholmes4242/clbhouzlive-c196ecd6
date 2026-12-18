// supabase/functions/_shared/eg-api.ts
//
// Shared library for talking to England Golf's WHS API
// (api.whsplatform.englandgolf.org, vendored by DotGolf).
//
// Imported by every Edge Function that needs to call EG: connect-whs, sync-whs-due,
// future score-detail-fetcher, etc.
//
// This module is pure. No state, no caching, no DB access. Callers handle:
//   - obtaining the user's password (via Vault decryption in the calling fn)
//   - rate limiting and retry strategy
//   - persistence of returned data
//
// Pre-auth token: see getPreAuthToken() — currently env var, will become a
// `mintPreAuthToken()` call once Phase 2.5 (HMAC extraction) lands.

// =============================================================================
// Configuration
// =============================================================================

const EG_BASE = "https://api.whsplatform.englandgolf.org";

// Headers that mimic the iOS app. Will revisit once Phase 2.5 lets us identify
// as Clbhouz with our own client ID.
const COMMON_HEADERS: Record<string, string> = {
  "Accept": "application/json",
  "Accept-Language": "en-GB,en;q=0.9",
  "X-DG-AppClientId": "7437B0E3-0313-41FE-9B3E-D4CE320EB298",
  "X-DG-AppPlatform": "iOS 26.3.1",
  "User-Agent": "MyGolf/2.0.8+28820619 (iOS 26.3.1, 7437B0E3-0313-41FE-9B3E-D4CE320EB298)",
};

function egPlayDateToLocal(playDate: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(playDate));
}

// =============================================================================
// Error types — callers branch on `kind` to decide retry/abort
// =============================================================================

export type EgErrorKind =
  | "auth_failed"           // user creds wrong, or pre-auth token rejected
  | "preauth_expired"       // OUR pre-auth token has lapsed (established from its expiry, never from a 401)
  | "rate_limited"          // 429
  | "transient_error"       // 5xx, network failure, timeout
  | "not_found"             // 404
  | "bad_request"           // 400
  | "unknown_error";        // anything else

export class EgApiError extends Error {
  readonly kind: EgErrorKind;
  readonly status: number;
  readonly upstreamBody: string | null;
  constructor(kind: EgErrorKind, status: number, message: string, upstreamBody: string | null = null) {
    super(message);
    this.kind = kind;
    this.status = status;
    this.upstreamBody = upstreamBody;
  }
}

function classifyResponse(status: number, body: string): EgErrorKind {
  if (status === 401) return "auth_failed";
  if (status === 429) return "rate_limited";
  if (status === 404) return "not_found";
  if (status >= 500) return "transient_error";
  if (status === 400) return "bad_request";
  return "unknown_error";
}

// =============================================================================
// Pre-auth token — abstracted so we can swap implementations
// =============================================================================

/**
 * Returns the pre-auth Bearer token required to call /auth/credentials-token.
 *
 * Today: read from EG_PREAUTH_TOKEN env var (set via `supabase secrets set`).
 *        Captured manually from the iOS app via mitmproxy, refreshed every ~10h.
 *
 * Phase 2.5 future: call mintPreAuthToken() which signs a fresh JWT using the
 *                  HMAC secret extracted from the iOS app binary.
 */
export function getPreAuthToken(): string {
  const tok = Deno.env.get("EG_PREAUTH_TOKEN");
  if (!tok) {
    throw new EgApiError(
      "auth_failed",
      0,
      "EG_PREAUTH_TOKEN env var not set — call supabase secrets set EG_PREAUTH_TOKEN=<token>",
    );
  }
  const expiresAt = preAuthExpiry(tok);
  if (expiresAt != null && expiresAt - PREAUTH_EXPIRY_MARGIN_MS <= Date.now()) {
    throw new EgApiError(
      "preauth_expired",
      0,
      `EG_PREAUTH_TOKEN lapsed at ${new Date(expiresAt).toISOString()} — refresh it before syncing`,
    );
  }
  return tok;
}

/* CALL-SITE MARGIN. Deliberately tighter than sync-whs-due's
   TOKEN_EXPIRY_MARGIN_S: by the time this runs the EG request is imminent, so
   60s is enough to stop a token dying in flight. The two margins share ONE
   decoder (preAuthExpiry) and that is intentional. */
const PREAUTH_EXPIRY_MARGIN_MS = 60_000;

/**
 * Expiry of the pre-auth token in epoch ms, established WITHOUT guessing:
 *   1. the token is a three-part JWT whose payload carries a numeric `exp`;
 *   2. otherwise EG_PREAUTH_EXPIRES_AT, if set to a parseable RFC3339 timestamp;
 *   3. otherwise null — behave exactly as before.
 * THE ONE place the token's expiry is established. Takes no view on margin:
 * callers apply their own.
 * NEVER inferred from a 401: a 401 cannot tell our token from their password.
 */
export function preAuthExpiry(tok: string): number | null {
  const parts = tok.trim().replace(/^Bearer\s+/i, "").split(".");
  if (parts.length === 3) {
    try {
      const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)));
      if (typeof payload?.exp === "number" && Number.isFinite(payload.exp)) return payload.exp * 1000;
    } catch {
      // not a decodable JWT — fall through to the env var
    }
  }
  const envExp = Deno.env.get("EG_PREAUTH_EXPIRES_AT");
  if (envExp) {
    const ms = Date.parse(envExp);
    if (Number.isFinite(ms)) return ms;
  }
  return null;
}

// =============================================================================
// Internal: HTTP helpers
// =============================================================================

interface CallOpts {
  method: "GET" | "POST" | "PUT";
  path: string;
  body?: unknown;
  bearer: string;            // either the pre-auth token (login only) or the user JWT (everything else)
}

/**
 * Hard ceiling on every outbound EG call.
 *
 * WHY THIS EXISTS: EG can accept a connection and then never respond. Deno's
 * fetch has no default timeout, so a single hung call consumed the whole
 * invocation of the sync-whs-due sweep — the platform killed the worker before
 * anything was logged or written, and because the queue was ordered by
 * last_synced_at the same connection led the queue on the next run. That
 * head-of-line block froze eighteen of nineteen connections for two days
 * (18–20 Aug 2026). No unbounded awaits against EG. Ever.
 */
const EG_CALL_TIMEOUT_MS = Number(Deno.env.get("EG_CALL_TIMEOUT_MS") ?? "20000");

async function call<T>(opts: CallOpts): Promise<T> {
  const headers: Record<string, string> = {
    ...COMMON_HEADERS,
    "Authorization": `Bearer ${opts.bearer}`,
  };
  if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json; charset=utf-8";
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EG_CALL_TIMEOUT_MS);

  // The timer covers the BODY READ as well as the connection: EG has been seen
  // to hold a response open and stream nothing.
  try {
    let res: Response;
    try {
      res = await fetch(`${EG_BASE}${opts.path}`, {
        method: opts.method,
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: controller.signal,
      });
    } catch (err) {
      const aborted = controller.signal.aborted ||
        (err instanceof Error && err.name === "AbortError");
      throw new EgApiError(
        "transient_error",
        0,
        aborted
          ? `Timed out after ${EG_CALL_TIMEOUT_MS}ms calling ${opts.method} ${opts.path}`
          : `Network error calling ${opts.method} ${opts.path}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new EgApiError(
        classifyResponse(res.status, text),
        res.status,
        `${opts.method} ${opts.path} returned ${res.status} ${res.statusText}`,
        text,
      );
    }

    // EG returns JSON for everything we care about
    try {
      return await res.json() as T;
    } catch (err) {
      const aborted = controller.signal.aborted ||
        (err instanceof Error && err.name === "AbortError");
      throw new EgApiError(
        "transient_error",
        res.status,
        aborted
          ? `Timed out after ${EG_CALL_TIMEOUT_MS}ms reading ${opts.method} ${opts.path}`
          : `Unreadable body from ${opts.method} ${opts.path}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  } finally {
    clearTimeout(timer);
  }

}

// =============================================================================
// JWT helpers
// =============================================================================

export interface DecodedUserJwt {
  passportId: number;
  iss: string;
  iat: number;
  exp: number;
}

export function decodeUserJwt(token: string): DecodedUserJwt {
  const [, payload] = token.split(".");
  const padded = payload + "=".repeat((4 - payload.length % 4) % 4);
  const decoded = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(decoded) as DecodedUserJwt;
}

// =============================================================================
// Endpoint: authenticate
// POST /api/v1/auth/credentials-token
// =============================================================================

export interface AuthTokenResponse {
  Token: string;
}

/**
 * Exchanges a user's membership number + password for a short-lived JWT.
 * The JWT cannot be reused after it's used — every sync re-authenticates.
 */
export async function egAuth(membershipNumber: string, password: string): Promise<{
  token: string;
  decoded: DecodedUserJwt;
}> {
  const data = await call<AuthTokenResponse>({
    method: "POST",
    path: "/api/v1/auth/credentials-token",
    body: { userName: membershipNumber, password },
    bearer: getPreAuthToken(),
  });

  if (!data.Token) {
    throw new EgApiError(
      "auth_failed",
      200,
      `Auth response missing Token field: ${JSON.stringify(data)}`,
    );
  }

  const decoded = decodeUserJwt(data.Token);
  // Measurement only: how long England Golf says a member sign-in token lasts.
  // Two numbers from the token's own dates; never the token or the golfer id.
  if (typeof decoded.exp === "number" && typeof decoded.iat === "number") {
    console.log(JSON.stringify({ event: "eg_member_token_lifetime", seconds: decoded.exp - decoded.iat }));
  }

  return {
    token: data.Token,
    decoded,
  };
}

// =============================================================================
// Endpoint: user details (current user's profile + handicap)
// GET /api/v1/user/user-details
// =============================================================================

export interface EgClub {
  ClubId: number;
  Name: string;
  IsHomeClub: boolean;
  MemberCode: string;
  IsCategoryNineHole?: boolean;
}

export interface EgUserDetails {
  Name: string;
  FirstName: string;
  LastName: string;
  Gender: string;
  Dob: string;
  Email: string;
  PhoneNumber: string;
  HandicapIndex: number;
  CentralMemberCode: string;
  Clubs: EgClub[];
  // ... many more fields, see raw response in recon report
}

export async function egGetUserDetails(token: string): Promise<EgUserDetails> {
  return await call<EgUserDetails>({
    method: "GET",
    path: "/api/v1/user/user-details",
    bearer: token,
  });
}

// =============================================================================
// Endpoint: list scores (paginated WHS history)
// POST /api/v1/mygolf/whs/list-scores
// =============================================================================

export interface EgCourseRef {
  CourseId: number | null;
  CourseName: string;
  Name: string;
  Country?: { CountryId: number; Name: string; Code: string } | null;
  IsLinkedToMultiCourseClub?: boolean;
}

export interface EgMarker {
  Name: string;
  CourseRating: number | null;
  SlopeRating: number | null;
}

export interface EgScore {
  ScoreId: number;
  WHSScoreUID: string | null;
  ActualGross: number | null;
  AdjustedGross: number | null;
  PlayDate: string;
  CaptureDate: string | null;
  Course: EgCourseRef;
  Marker: EgMarker;
  HandicapIndex: number | null;
  HandicapDifferential: number | null;
  CourseHandicap: number | null;
  CourseRating: number | null;
  SlopeRating: number | null;
  Pcc: number | null;
  StablefordPoints: number | null;
  IsCounter: boolean;
  IsConsidered: boolean;
  IsNineHole: boolean;
  IsCompetitionScore: boolean;
  IsPenaltyScore: boolean;
  IsEligibleForHandicapping: boolean;
  AllHolesAttempted: boolean;
  TotalHoles: number;
  PermalinkURL: string | null;
  // many more fields preserved in raw_payload at the DB layer
}

export interface EgListScoresResponse {
  TotalScoreCount: number;
  Scores: EgScore[];
}

export async function egListScores(
  token: string,
  passportId: number,
  page: number = 1,
  pageSize: number = 30,
): Promise<EgListScoresResponse> {
  return await call<EgListScoresResponse>({
    method: "POST",
    path: "/api/v1/mygolf/whs/list-scores",
    body: {
      FacilityTypeId: null,
      numberOfHoles: null,
      PageNumber: page,
      PageSize: pageSize,
      PassportId: passportId,
      CasualScoresOnly: false,
    },
    bearer: token,
  });
}

// =============================================================================
// Endpoint: counted-period scores (the 8 driving the current handicap)
// POST /api/v1/mygolf/whs/list-counted-period-scores/{passportId}
// =============================================================================

export interface EgCountedScoresResponse {
  Scores: EgScore[];
}

export async function egListCountedScores(
  token: string,
  passportId: number,
): Promise<EgCountedScoresResponse> {
  return await call<EgCountedScoresResponse>({
    method: "POST",
    path: `/api/v1/mygolf/whs/list-counted-period-scores/${passportId}`,
    body: {
      PassportId: passportId,
      FacilityTypeId: null,
      NumberOfHoles: null,
      CasualScoresOnly: false,
    },
    bearer: token,
  });
}

// =============================================================================
// Endpoint: scorecard hole-by-hole detail
// GET /api/v1/mygolf/score/{scoreId}
// =============================================================================

export interface EgHole {
  HoleNo: number;
  HoleAlias: string;
  ActualGross: number | null;
  AdjustedGross: number | null;
  Played: boolean;
  Distance: number | null;
  Par: number;
  Stroke: number | null;
  StrokesAllowed: number;
  HoleId: number;
}

export interface EgScorecardResponse {
  Score: EgScore & {
    Holes: EgHole[];
    EnteredHoleByHole: boolean;
  };
}

export async function egGetScorecard(
  token: string,
  scoreId: number,
): Promise<EgScorecardResponse> {
  return await call<EgScorecardResponse>({
    method: "GET",
    path: `/api/v1/mygolf/score/${scoreId}`,
    bearer: token,
  });
}

// =============================================================================
// Endpoint: friends list
// POST /api/v1/mygolf/list-friends
// =============================================================================

export interface EgFriend {
  RowNum: number;
  PassportId: number;
  PassportUID: string;
  Name: string;
  Gender: string;
  IsNineHole: boolean;
  PrivacyMode: string;
  HomeClub: { Name: string };
  HandicapIndex: number | null;
  HandicapIndexText: string | null;
  LastScore: EgScore | null;
  ThumbnailUrl: string | null;
}

export interface EgListFriendsResponse {
  TotalFriendCount: number;
  Friends: EgFriend[];
}

/**
 * RAW friends page. Deliberately NOT exported: England Golf's list names golfers
 * who have never heard of clbhouz, and Ben's ruling (15 Dec 2026) is that nothing
 * about them is stored, cached, logged or shown. The only door to this payload is
 * `egListFriends` below, which discards them before returning. Never export this,
 * never log its result, and never add a second caller.
 */
async function fetchFriendsPageRaw(
  token: string,
  page: number,
  pageSize: number,
  sortAscending: boolean,
  sortKey: string,
): Promise<EgListFriendsResponse> {
  return await call<EgListFriendsResponse>({
    method: "POST",
    path: "/api/v1/mygolf/list-friends",
    body: {
      PageNumber: page,
      PageSize: pageSize,
      SortAscending: sortAscending,
      SortKey: sortKey,
    },
    bearer: token,
  });
}

/**
 * Pure half of the discard: keep only entries whose passport id is in the set of
 * actively connected clbhouz members. Everything else is dropped whole.
 */
export function keepConnectedFriends(
  friends: EgFriend[] | null | undefined,
  connectedPassportIds: ReadonlySet<number>,
): EgFriend[] {
  if (!Array.isArray(friends)) return [];
  return friends.filter((f) =>
    f != null && Number.isFinite(Number(f.PassportId)) && connectedPassportIds.has(Number(f.PassportId))
  );
}

/**
 * THE ONE POINT OF RECEIPT for England Golf's friends list.
 *
 * Returns only friends who are connected clbhouz members: a `whs_connections` row
 * with the same passport id and `deleted_at IS NULL`. Every other entry is dropped
 * here, before any writer, cache, log line or screen can see it.
 *
 * Fails closed: if the membership read fails, nothing is returned and the call
 * throws (without any payload content), so callers report a failed friends fetch
 * rather than passing unfiltered golfers on.
 */
export async function egListFriends(
  client: SupabaseClient,
  token: string,
  page: number = 1,
  pageSize: number = 30,
  sortAscending: boolean = true,
  sortKey: string = "Name",
): Promise<EgListFriendsResponse> {
  const raw = await fetchFriendsPageRaw(token, page, pageSize, sortAscending, sortKey);
  const ids = Array.from(new Set(
    (Array.isArray(raw?.Friends) ? raw.Friends : [])
      .map((f) => Number(f?.PassportId))
      .filter((n) => Number.isFinite(n)),
  ));
  if (ids.length === 0) return { TotalFriendCount: 0, Friends: [] };

  const { data, error } = await client
    .from("whs_connections")
    .select("passport_id")
    .in("passport_id", ids)
    .is("deleted_at", null);
  if (error) {
    throw new Error("friends discarded: connected-member lookup failed");
  }
  const connected = new Set<number>((data ?? []).map((r: { passport_id: number }) => Number(r.passport_id)));
  const kept = keepConnectedFriends(raw.Friends, connected);
  return { TotalFriendCount: kept.length, Friends: kept };
}

// =============================================================================
// Sync helpers (used by connect-whs and sync-whs-due)
// =============================================================================
//
// These functions take a Supabase admin client (service_role) and persist
// the data returned from the EG API into our schema. Same upsert keys we
// established in Phase 2:
//   - whs_courses keyed on (provider, upstream_course_id)
//   - whs_scores  keyed on (connection_id, whs_score_uid)
//   - whs_friends keyed on (connection_id, friend_passport_id)

import { requestCourseMapping } from "./courseMappingTrigger.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export interface SyncSummary {
  scoresUpserted: number;
  friendsUpserted: number;
  coursesUpserted: number;
  handicapSnapshotInserted: boolean;
}

/**
 * Insert a handicap snapshot if it differs from the most recent one for this connection.
 * Returns true if a row was inserted, false if the value matched the previous snapshot.
 */
export async function insertHandicapSnapshotIfChanged(
  client: SupabaseClient,
  connectionId: string,
  handicapIndex: number,
): Promise<boolean> {
  const { data: latest } = await client
    .from("whs_handicap_snapshots")
    .select("handicap_index")
    .eq("connection_id", connectionId)
    .order("observed_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latest && Number(latest.handicap_index) === handicapIndex) {
    return false;
  }

  const { error } = await client
    .from("whs_handicap_snapshots")
    .insert({ connection_id: connectionId, handicap_index: handicapIndex });

  if (error) {
    console.error("[eg-api] handicap snapshot insert failed:", error);
    return false;
  }
  return true;
}

/**
 * Write the federation index onto the member's profile on EVERY successful
 * sync, unconditionally.
 *
 * The old path relied solely on the whs_handicap_snapshots insert trigger, so a
 * profile whose eg_handicap_index had been nulled by an unrelated write stayed
 * null forever whenever the index hadn't changed (snapshots are deduped). This
 * is the idempotent repair: the sync is the only writer of eg_handicap_index,
 * and it writes it every time. It also clears any manual figure, because a
 * connected account's handicap comes from the federation, full stop.
 */
export async function syncProfileHandicapIndex(
  client: SupabaseClient,
  connectionId: string,
  handicapIndex: number,
): Promise<void> {
  const { data: conn, error: connError } = await client
    .from("whs_connections")
    .select("user_id")
    .eq("id", connectionId)
    .maybeSingle();

  if (connError || !conn?.user_id) {
    console.error("[eg-api] profile handicap write skipped, no connection:", connError);
    return;
  }

  const { error } = await client
    .from("user_profiles")
    .update({
      eg_handicap_index: handicapIndex,
      manual_handicap_index: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", conn.user_id);

  if (error) {
    console.error("[eg-api] profile handicap write failed:", error);
  }
}

/**
 * Upsert courses for the given scores. Returns a Map of upstream_course_id → DB UUID.
 */
export async function upsertCoursesFromScores(
  client: SupabaseClient,
  scores: EgScore[],
): Promise<Map<number, string>> {
  const seen = new Map<number, EgScore>();
  for (const s of scores) {
    if (s.Course?.CourseId != null && !seen.has(s.Course.CourseId)) {
      seen.set(s.Course.CourseId, s);
    }
  }
  if (seen.size === 0) return new Map();

  const rows = Array.from(seen.values()).map((s) => ({
    provider: "england_golf" as const,
    upstream_course_id: s.Course!.CourseId!,
    name: s.Course!.Name ?? s.Course!.CourseName ?? "Unknown course",
    country_code: s.Course!.Country?.Code ?? null,
    country_name: s.Course!.Country?.Name ?? null,
    is_linked_to_multi_course_club: s.Course!.IsLinkedToMultiCourseClub ?? false,
    last_seen_course_rating: s.CourseRating ?? s.Marker?.CourseRating ?? null,
    last_seen_slope_rating: s.SlopeRating ?? s.Marker?.SlopeRating ?? null,
    last_seen_marker_name: s.Marker?.Name ?? null,
  }));

  const { data, error } = await client
    .from("whs_courses")
    .upsert(rows, { onConflict: "provider,upstream_course_id" })
    .select("id, upstream_course_id");

  const idMap = new Map<number, string>();
  if (!error) {
    for (const row of data ?? []) {
      idMap.set(row.upstream_course_id as number, row.id as string);
    }
    return idMap;
  }

  // The batch failed. Write the courses one at a time so one unstorable course
  // costs only itself: a number missing from the returned map means "this
  // course write failed", and upsertScores fails only the rounds that carry it.
  console.error("[eg-api] upsert courses failed, retrying one at a time:", error.message);
  for (const row of rows) {
    const { data: one, error: oneErr } = await client
      .from("whs_courses")
      .upsert([row], { onConflict: "provider,upstream_course_id" })
      .select("id, upstream_course_id");
    if (oneErr) {
      console.error(`[eg-api] course write failed number=${row.upstream_course_id}: ${oneErr.message}`);
      continue;
    }
    for (const r of one ?? []) idMap.set(r.upstream_course_id as number, r.id as string);
  }
  return idMap;
}

export interface ScoreUpsertRejection {
  whsScoreUid: string | null;
  playDate: string | null;
  constraint: string | null;
  message: string;
}

export interface ScoreUpsertResult {
  written: number;
  rejected: number;
  failures: ScoreUpsertRejection[];
}

/**
 * Upsert scores for a connection. Existing scores get updated, new scores get inserted.
 * Fast path is a single batch statement. If that statement fails, we retry row by
 * row so ONE unstorable score can never lose the other 29 — and every rejection is
 * reported back to the caller rather than swallowed.
 *
 * THE ROUND'S COURSE (Ben's rulings, 18 Dec 2026). This is the only writer of
 * whs_scores.course_id, for all four sync entry points:
 *  - a round's course is written only from a payload carrying a course number;
 *  - a payload with no number leaves the stored course exactly as it is: the
 *    column is left out of the statement, never sent as null;
 *  - a different number wins;
 *  - every "feed sent nothing against a round holding a course" is recorded
 *    in whs_feed_course_omissions, one row per sync run, through
 *    whs_record_feed_course_omissions (the database merges this member's
 *    round ids into the run's row). It is expected noise and never goes into
 *    whs_course_divergence_log, where any non-zero row must be news. Anything
 *    reading that log for divergence filters source in ('cron','manual'):
 *    restore rows are not a divergence count;
 *  - a failed course write never stops the batch and never blanks a course:
 *    only the rounds carrying that number fail. They are not written, keep
 *    what they hold, and come back as failures (constraint 'course_write_failed').
 */
export async function upsertScores(
  client: SupabaseClient,
  connectionId: string,
  scores: EgScore[],
  opts: { release?: "now" | "defer" } = {},
): Promise<ScoreUpsertResult> {
  // RELEASE STAMP (WHS addendum 5). whs_scores.released_at gates the evaluator
  // and friend-recompute triggers and every social reader. A NEW round gets
  // released_at = now() inline (connect-whs, sync-whs-one, the legacy sweep)
  // or null (a quiet-hours worker run, released by whs-release at release_hour).
  // An EXISTING round is upserted WITHOUT the column, so a re-sync can never
  // un-release or re-stamp it. Default "now" preserves every legacy caller.
  const release = opts.release ?? "now";
  const empty: ScoreUpsertResult = { written: 0, rejected: 0, failures: [] };
  if (scores.length === 0) return empty;

  const courseRows = await upsertCoursesFromScores(client, scores);

  // BRIEF_COURSE_MAPPING_ON_SYNC: match never-processed courses now, most
  // played in this sync first. Fire-and-forget; never awaited, never throws.
  {
    const roundCounts = new Map<string, number>();
    for (const s of scores) {
      const id = courseRows.get(s.Course?.CourseId ?? -1);
      if (id) roundCounts.set(id, (roundCounts.get(id) ?? 0) + 1);
    }
    requestCourseMapping(client, [...courseRows.values()], roundCounts);
  }

  // A number the feed sent but whose course row could not be written.
  const courseWriteFailed = (s: EgScore) =>
    s.Course?.CourseId != null && !courseRows.has(s.Course.CourseId);
  const courseFailures: ScoreUpsertRejection[] = scores
    .filter((s) => s.WHSScoreUID != null && courseWriteFailed(s))
    .map((s) => ({
      whsScoreUid: String(s.WHSScoreUID),
      playDate: egPlayDateToLocal(s.PlayDate),
      constraint: "course_write_failed",
      message: `course ${s.Course!.CourseId} could not be written; round left as stored`,
    }));
  for (const f of courseFailures) {
    console.error(`[eg-api] score held back conn=${connectionId} uid=${f.whsScoreUid} play_date=${f.playDate}: ${f.message}`);
  }
  const heldBack = { written: 0, rejected: courseFailures.length, failures: courseFailures };

  const rows = scores
    .filter((s) => s.WHSScoreUID != null) // can't dedup without UID
    .filter((s) => !courseWriteFailed(s))
    .map((s) => ({
      connection_id: connectionId,
      upstream_score_id: s.ScoreId,
      whs_score_uid: s.WHSScoreUID,
      course_id: courseRows.get(s.Course?.CourseId ?? -1) ?? null,
      play_date: egPlayDateToLocal(s.PlayDate),
      capture_date: s.CaptureDate,
      // TotalHoles is 0 on SUMMARY-ONLY ROUNDS - club-entered totals where
      // individual hole scores were not captured. Most common on overseas
      // rounds, where players hand their card to their home club to record, but
      // the cause is the ENTRY METHOD, not the location: overseas rounds from
      // eight countries store correctly. These rounds are real and count for
      // handicap; they simply lack hole detail. Resolve from IsNineHole.
      //
      // THIS MAPPER IS THE ONLY ONE. connect-whs had a private copy that was
      // fixed here in May 2026 and not there, which left two members with no
      // working incremental sync from the day they connected.
      //
      // `?? 18` did not catch the zero, which reached the `total_holes > 0`
      // check constraint and rejected the WHOLE 30-score batch every six
      // hours. Resolve explicitly from IsNineHole, never from Holes.length.
      total_holes:
        s.TotalHoles && s.TotalHoles > 0 ? s.TotalHoles
          : (s.IsNineHole ? 9 : 18),
      is_nine_hole: s.IsNineHole ?? false,
      actual_gross: s.ActualGross,
      adjusted_gross: s.AdjustedGross,
      stableford_points: s.StablefordPoints,
      course_rating: s.CourseRating ?? s.Marker?.CourseRating ?? null,
      slope_rating: s.SlopeRating ?? s.Marker?.SlopeRating ?? null,
      pcc: s.Pcc,
      marker_name: s.Marker?.Name ?? null,
      course_handicap: s.CourseHandicap,
      handicap_differential: s.HandicapDifferential,
      handicap_index_at_time: s.HandicapIndex,
      is_counter: s.IsCounter ?? false,
      is_considered: s.IsConsidered ?? false,
      is_competition_score: s.IsCompetitionScore ?? false,
      is_penalty_score: s.IsPenaltyScore ?? false,
      is_eligible_for_handicapping: s.IsEligibleForHandicapping ?? true,
      all_holes_attempted: s.AllHolesAttempted ?? true,
      permalink_url: s.PermalinkURL,
      raw_payload: s,
    }));

  if (rows.length === 0) return heldBack;

  const existingUids = new Set<string>();
  // Stored rounds that hold a course, by uid: the feed must never blank these.
  const storedCourse = new Map<string, { id: string | null; courseId: string }>();
  {
    const { data: existing, error: exErr } = await client
      .from("whs_scores")
      .select("id, whs_score_uid, course_id")
      .eq("connection_id", connectionId)
      .in("whs_score_uid", rows.map((r) => r.whs_score_uid));
    if (exErr) throw new Error(`[eg-api] existing-uid read failed for ${connectionId}: ${exErr.message}`);
    for (const r of existing ?? []) {
      const uid = String((r as any).whs_score_uid);
      existingUids.add(uid);
      if ((r as any).course_id) storedCourse.set(uid, { id: (r as any).id ?? null, courseId: (r as any).course_id });
    }
  }
  const stampedAt = release === "now" ? new Date().toISOString() : null;
  const isOld = (row: (typeof rows)[number]) => existingUids.has(String(row.whs_score_uid));
  // An existing round the feed sent no course for: leave the column out, so the
  // stored course (if any) stays. Never send null over it.
  const withoutCourse = (row: (typeof rows)[number]) => {
    const { course_id: _leftAsStored, ...rest } = row;
    return rest;
  };
  const shape = (row: (typeof rows)[number]): Record<string, unknown> =>
    !isOld(row) ? { ...row, released_at: stampedAt }
      : row.course_id == null ? withoutCourse(row)
      : row;
  const withRelease = (row: (typeof rows)[number]) => [shape(row)];
  const oldRows = rows.filter((r) => isOld(r) && r.course_id != null).map(shape);
  const oldRowsNoCourse = rows.filter((r) => isOld(r) && r.course_id == null).map(shape);
  const newRows = rows.filter((r) => !isOld(r)).map(shape);

  // Recorded, never acted on: the feed sent nothing against a round holding a course.
  {
    const kept = rows
      .filter((r) => r.course_id == null && storedCourse.has(String(r.whs_score_uid)))
      .map((r) => storedCourse.get(String(r.whs_score_uid))!.id)
      .filter((id): id is string => !!id);
    if (kept.length > 0) {
      console.warn(`[eg-api] feed sent no course for ${kept.length} round(s) holding one, conn=${connectionId}; stored course kept`);
      try {
        const { error: logErr } = await client.rpc("whs_record_feed_course_omissions", { p_round_ids: kept });
        if (logErr) console.error("[eg-api] could not record kept courses:", logErr.message);
      } catch (err) {
        console.error("[eg-api] could not record kept courses:", (err as Error)?.message ?? err);
      }
    }
  }

  // One statement per column list so each is uniform: PostgREST nulls any
  // column missing from a row in a mixed batch, which would un-release history
  // or blank a stored course.
  let error: { message: string } | null = null;
  for (const batch of [oldRows, oldRowsNoCourse, newRows]) {
    if (batch.length === 0) continue;
    const { error: e } = await client
      .from("whs_scores")
      .upsert(batch, { onConflict: "connection_id,whs_score_uid" });
    if (e && !error) error = e;
  }

  if (!error) {
    return { written: rows.length, rejected: courseFailures.length, failures: courseFailures };
  }

  // Batch failed — one or more rows are unstorable. Retry individually so the
  // good rounds still land, and log each bad row precisely.
  console.error(
    `[eg-api] batch upsert scores failed for ${connectionId} (${rows.length} rows), retrying row by row:`,
    error.message,
  );

  let written = 0;
  const failures: ScoreUpsertRejection[] = [...courseFailures];
  for (const row of rows) {
    const { error: rowErr } = await client
      .from("whs_scores")
      .upsert(withRelease(row), { onConflict: "connection_id,whs_score_uid" });
    if (!rowErr) {
      written++;
      continue;
    }
    const constraintName =
      (rowErr as any).details?.match?.(/constraint "([^"]+)"/)?.[1] ??
      (rowErr.message ?? "").match(/constraint "([^"]+)"/)?.[1] ??
      (rowErr as any).code ??
      null;
    failures.push({
      whsScoreUid: (row.whs_score_uid as string | null) ?? null,
      playDate: (row.play_date as string | null) ?? null,
      constraint: constraintName,
      message: rowErr.message,
    });
    console.error(
      `[eg-api] score rejected conn=${connectionId} uid=${row.whs_score_uid} play_date=${row.play_date} constraint=${constraintName}: ${rowErr.message}`,
    );
  }

  return { written, rejected: failures.length, failures };
}

/**
 * Upsert friends. Updates last_seen_at on existing rows; inserts new ones.
 */
export async function upsertFriends(
  client: SupabaseClient,
  connectionId: string,
  friends: EgFriend[],
): Promise<number> {
  if (friends.length === 0) return 0;

  const now = new Date().toISOString();
  const rows = friends.map((f) => ({
    connection_id: connectionId,
    friend_passport_id: f.PassportId,
    friend_name: f.Name,
    // Gender, England Golf's photo link and England Golf's privacy setting are not
    // stored (rulings, 15 Dec 2026): nothing reads gender, the link made members'
    // devices load from England Golf, and the privacy setting does not carry across
    // (a connected member's visibility is governed by clbhouz's own settings only).
    // None of the three columns is named here, so dropping them cannot break the sync.
    friend_home_club: f.HomeClub?.Name ?? null,
    friend_handicap_index: f.HandicapIndex,
    last_round_played_at: f.LastScore?.PlayDate?.split("T")[0] ?? null,
    last_round_course_name: f.LastScore?.Course?.Name ?? null,
    last_round_adjusted_gross: f.LastScore?.AdjustedGross ?? null,
    last_seen_at: now,
  }));

  const { error } = await client
    .from("whs_friends")
    .upsert(rows, { onConflict: "connection_id,friend_passport_id" });

  if (error) {
    console.error("[eg-api] upsert friends failed:", error);
    return 0;
  }
  return rows.length;
}

/**
 * Decrypt a Vault secret to recover the user's stored password.
 * Only callable with service_role privileges.
 */
export async function decryptVaultSecret(
  client: SupabaseClient,
  vaultSecretId: string,
): Promise<string> {
  const { data, error } = await client.rpc("vault_decrypt_secret", { secret_id: vaultSecretId });
  if (error) {
    throw new Error(`Failed to decrypt vault secret ${vaultSecretId}: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Vault secret ${vaultSecretId} returned empty`);
  }
  return data as string;
}

/**
 * Destroy a stored password. supabase-js does not throw on an RPC failure, it
 * returns `error`, so a bare `await rpc()` inside try/catch reports nothing.
 * This reads the error, tries up to three times and returns whether the secret
 * is gone. A `false` is logged as `vault_delete_failed` with the secret's id
 * only (never its content) so a leftover password can be found and removed.
 */
export async function deleteVaultSecret(
  client: SupabaseClient,
  vaultSecretId: string,
  caller: string,
  attempts = 3,
): Promise<boolean> {
  let last = "";
  for (let i = 0; i < attempts; i++) {
    try {
      const { error } = await client.rpc("vault_delete_secret", { secret_id: vaultSecretId });
      if (!error) return true;
      last = error.message ?? "rpc error";
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
  }
  console.error(JSON.stringify({
    event: "vault_delete_failed", caller, vault_secret_id: vaultSecretId, attempts, detail: last.slice(0, 200),
  }));
  return false;
}

export interface HoleEnrichmentResult {
  scoreId: string;          // our internal whs_scores.id (uuid)
  upstreamScoreId: number;  // EG ScoreId
  fetched: boolean;         // did we get a clean response from EG?
  holesUpserted: number;    // how many hole rows landed (0 if EG returned no holes)
}

/**
 * For a list of internal whs_scores rows, fetch each one's hole detail from EG
 * and upsert into whs_score_holes. Marks parent rows hole_by_hole_fetched = true.
 *
 * Sequential with a small delay between calls so we look like normal app traffic.
 * 200ms delay × 30 scores = ~6s for a typical backfill.
 */
export async function enrichScoresWithHoles(
  client: SupabaseClient,
  token: string,
  scores: Array<{ id: string; upstream_score_id: number | null }>,
  delayMs: number = 200,
): Promise<HoleEnrichmentResult[]> {
  const results: HoleEnrichmentResult[] = [];

  for (const s of scores) {
    if (s.upstream_score_id == null) {
      // Can't fetch without the upstream id; mark fetched anyway to avoid retries.
      await client
        .from("whs_scores")
        .update({ hole_by_hole_fetched: true })
        .eq("id", s.id);
      results.push({
        scoreId: s.id,
        upstreamScoreId: -1,
        fetched: false,
        holesUpserted: 0,
      });
      continue;
    }

    let scorecard: EgScorecardResponse | null = null;
    try {
      scorecard = await egGetScorecard(token, s.upstream_score_id);
    } catch (err) {
      const status = err instanceof EgApiError ? err.status : 0;
      const body = err instanceof EgApiError ? (err.upstreamBody ?? "") : "";
      // Some rounds (typically overseas, club-entered for handicap only) have no
      // scorecard on EG — it 500s with "Could not find a Club with ID 0". That's
      // permanent, not transient: mark fetched so we stop retrying every sync.
      const permanent =
        status === 404 ||
        status === 400 ||
        (status === 500 && body.includes("Could not find a Club"));

      if (permanent) {
        await client
          .from("whs_scores")
          .update({ hole_by_hole_fetched: true })
          .eq("id", s.id);
        console.warn(`[enrich] score ${s.upstream_score_id}: gross-only round, no scorecard on EG — marked done`);
      } else {
        console.error(`[enrich] scorecard fetch failed (transient) for score ${s.upstream_score_id}:`, err);
      }

      results.push({
        scoreId: s.id,
        upstreamScoreId: s.upstream_score_id,
        fetched: false,
        holesUpserted: 0,
      });
      if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
      continue;
    }

    const holes = scorecard?.Score?.Holes ?? [];
    let holesUpserted = 0;

    if (holes.length > 0) {
      // Map to our schema. Drop any fields EG returns that we don't have columns for.
      const rows = holes.map((h) => ({
        score_id: s.id,
        hole_no: h.HoleNo,
        hole_alias: h.HoleAlias,
        par: h.Par,
        distance_yards: h.Distance ?? null,
        stroke_index: h.Stroke ?? null,
        strokes_allowed: h.StrokesAllowed ?? 0,
        actual_gross: h.ActualGross,
        adjusted_gross: h.AdjustedGross,
        played: h.Played ?? true,
      }));

      const { error: upsertErr } = await client
        .from("whs_score_holes")
        .upsert(rows, { onConflict: "score_id,hole_no" });

      if (upsertErr) {
        console.error(`[enrich] hole upsert failed for score ${s.id}:`, upsertErr);
      } else {
        holesUpserted = rows.length;
      }
    }

    // Mark the parent score regardless — even 0 holes means "we checked, EG had nothing".
    // This stops backfill from retrying scores that genuinely have no hole data.
    //
    // ARCHIVE THE WHOLE RESPONSE (BRIEF_EG_RAW_HOLES_V2 §2). raw_holes_payload
    // keeps the ENTIRE EgScorecardResponse — the Score envelope, Holes and
    // EnteredHoleByHole — not just the parsed holes above, because the hole
    // mapping deliberately drops every field we have no column for (HoleId
    // among them). Stored even when holes.length === 0: a response proving EG
    // had no hole data for that round is itself a fact worth keeping.
    //
    // hole_by_hole_fetched KEEPS ITS MEANING — holes were FETCHED. It is NOT
    // repurposed to mean the raw was stored: the two failure paths above still
    // set it with raw_holes_payload left NULL, and the partial index on
    // (hole_by_hole_fetched = true AND raw_holes_payload IS NULL) shows those as
    // a permanent, honest gap.
    await client
      .from("whs_scores")
      .update({ hole_by_hole_fetched: true, raw_holes_payload: scorecard })
      .eq("id", s.id);

    results.push({
      scoreId: s.id,
      upstreamScoreId: s.upstream_score_id,
      fetched: true,
      holesUpserted,
    });

    if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
  }

  return results;
}
