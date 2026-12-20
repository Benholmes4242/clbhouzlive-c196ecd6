// supabase/functions/_shared/whsConsentRules.ts
//
// THE consent rules for a handicap connection. Pure: no imports, no clock, no
// database, so the server and the app's checks read one definition.
//
// Signed-off screen (Ben, 17 Dec 2026): the member ticks one box on a screen of
// its own, BEFORE any credential is typed, and taps Connect. That tap records
// the consent row at once (whs-record-consent), before any connection is
// attempted, and the row stands whether or not the connection then succeeds.
// The version ids are read by the server from the published documents at that
// moment, never taken from the app. connect-whs then links the row to the
// connection it creates, and with WHS_CONSENT_REQUIRED=1 refuses a new
// connection that has no such row.

/** The two documents the consent screen links, in the order shown. */
export const CONSENT_DOCUMENT_SLUGS = ["handicap-data", "privacy"] as const;

export const CONSENT_BASIS_IN_APP = "in-app tick box";
export const CONSENT_BASIS_VERBAL = "verbal, obtained before connection";

/** The sentence beside the tick box. Ben's wording, exact; the only sentence
 *  the server will record. The app shows this same constant. */
export const CONSENT_STATEMENT =
  "I'm giving clbhouz permission to sign in to England Golf as me and keep my handicap up to date.";

/** Ben, 20 Dec 2026. One line under the sentence, on screen ONLY when the
 *  background retries are in play. Ben's wording, exact. */
export const CONSENT_BACKGROUND_RETRY_LINE =
  "If England Golf is slow to respond we'll hold your details securely while we keep trying, and remove them if it doesn't connect.";

/** What the member was shown beside and under the tick box, as one text: the
 *  sentence alone, or the sentence and the extra line on its own line. The app
 *  builds this from what it rendered; the server accepts exactly these two and
 *  records the one it was sent, so the record never says more or less than the
 *  screen did (Ben, 20 Dec 2026, 21:41). */
export function consentStatementShown(backgroundLineShown: boolean): string {
  return backgroundLineShown ? `${CONSENT_STATEMENT}\n${CONSENT_BACKGROUND_RETRY_LINE}` : CONSENT_STATEMENT;
}

/** A tick older than this must be given again, and a recorded consent older
 *  than this can no longer be used to start a new connection. */
export const CONSENT_MAX_AGE_MS = 60 * 60 * 1000;
/** Tolerance for a device clock that runs ahead. */
export const CONSENT_CLOCK_SKEW_MS = 2 * 60 * 1000;

export interface LiveConsentDocument { slug: string; version_id: string; title?: string; effective_date?: string | null }
export interface ConsentShown { slug: string; version_id: string }
export interface ConsentRecordInput { ticked_at: string; documents_shown: ConsentShown[]; statement_shown: string }

export type ConsentCheck =
  | { ok: true; record: ConsentRecordInput }
  | { ok: false; code: "consent_required" | "consent_documents_unavailable"; reason: string };

/**
 * Decide whether what the app sent is a recordable consent. The app sends the
 * tick time and the sentence it showed; `live` is the version of each document
 * published right now, read by the server, and is what gets recorded.
 */
export function checkConsent(raw: unknown, live: LiveConsentDocument[], nowMs: number): ConsentCheck {
  const no = (reason: string): ConsentCheck => ({ ok: false, code: "consent_required", reason });
  if (raw == null || typeof raw !== "object") return no("no consent sent");
  const c = raw as { ticked_at?: unknown; statement?: unknown };

  if (c.statement !== consentStatementShown(false) && c.statement !== consentStatementShown(true)) {
    return no("consent sentence is not the signed-off sentence");
  }
  const statementShown = c.statement as string;

  if (typeof c.ticked_at !== "string") return no("tick time missing");
  const ticked = Date.parse(c.ticked_at);
  if (!Number.isFinite(ticked)) return no("tick time unreadable");
  if (ticked > nowMs + CONSENT_CLOCK_SKEW_MS) return no("tick time is in the future");
  if (ticked < nowMs - CONSENT_MAX_AGE_MS) return no("tick is too old");

  const shown: ConsentShown[] = [];
  for (const slug of CONSENT_DOCUMENT_SLUGS) {
    const current = live.find((d) => d.slug === slug);
    if (!current || typeof current.version_id !== "string" || current.version_id.length === 0) {
      return { ok: false, code: "consent_documents_unavailable", reason: `document ${slug} is not published` };
    }
    shown.push({ slug, version_id: current.version_id });
  }

  return { ok: true, record: { ticked_at: new Date(ticked).toISOString(), documents_shown: shown, statement_shown: statementShown } };
}

/** A stored consent row, as connect-whs reads it back. */
export interface StoredConsentRow {
  id: string; user_id: string; basis: string; connection_id: string | null;
  connection_ended_at: string | null; consented_at: string;
}

/**
 * May this recorded consent start a new connection for this member? It must be
 * theirs, given in the app, not yet tied to a connection, and recent.
 * Returns the reason it may not, or null when it may.
 */
export function consentRowRefusal(row: StoredConsentRow | null, userId: string, nowMs: number): string | null {
  if (!row) return "no such consent record";
  if (row.user_id !== userId) return "consent record belongs to another member";
  if (row.basis !== CONSENT_BASIS_IN_APP) return "consent record was not given in the app";
  if (row.connection_id !== null) return "consent record already covers a connection";
  if (row.connection_ended_at !== null) return "consent record has ended";
  const at = Date.parse(row.consented_at);
  if (!Number.isFinite(at) || at < nowMs - CONSENT_MAX_AGE_MS) return "consent record is too old";
  return null;
}

// ── Expiry (Ben's ruling, 16 Dec 2026) ───────────────────────────────────────
// A consent record is valid for two years from consented_at, for both kinds of
// record. The database stores the same answer in whs_connection_consents.expires_at
// (a column the database works out itself, see
// .lovable/reports/consent-expiry/sql/01-consent-expires-at.sql), so this
// function and that column must always agree. Nothing renders or acts on expiry
// yet: the refresh sheet, Settings row and paused syncing are deferred to 2027
// (.lovable/reports/consent-expiry/report.md records why and the constraints).

/** How long a consent record stays valid, in calendar years. */
export const CONSENT_VALID_YEARS = 2;

/**
 * The moment a consent given at `consentedAt` stops being valid: the same UTC
 * calendar date and time, CONSENT_VALID_YEARS later. A 29 February lands on
 * 28 February, as the database does. Returns null for an unreadable date.
 */
export function consentExpiresAt(consentedAt: string): string | null {
  const t = Date.parse(consentedAt);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t);
  const month = d.getUTCMonth();
  const out = new Date(t);
  out.setUTCFullYear(d.getUTCFullYear() + CONSENT_VALID_YEARS);
  if (out.getUTCMonth() !== month) out.setUTCDate(0); // 29 Feb into a non-leap year
  return out.toISOString();
}

/** True once the record's two years have run out. An unreadable date counts as expired. */
export function isConsentExpired(consentedAt: string, nowMs: number): boolean {
  const expires = consentExpiresAt(consentedAt);
  return expires === null || nowMs >= Date.parse(expires);
}
