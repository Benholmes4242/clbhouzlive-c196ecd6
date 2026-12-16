// supabase/functions/_shared/whsConsentRules.ts
//
// THE consent rules for a handicap connection (Phase 2, step 2, 16 Dec 2026).
// Pure: no imports, no clock, no database, so the server and the app's checks
// read one definition. connect-whs owns reading the live versions and writing
// the record; whs-consent-documents owns serving the versions to the screen.
//
// A member consents on a screen of its own BEFORE any credential is typed. The
// screen links three documents; the record names the exact version of each that
// was live, the moment the box was ticked, and the sentence beside the box.

/** The three documents the consent screen links, in the order shown. */
export const CONSENT_DOCUMENT_SLUGS = ["privacy", "terms", "handicap-data"] as const;

export const CONSENT_BASIS_IN_APP = "in-app tick box";
export const CONSENT_BASIS_VERBAL = "verbal, obtained before connection";

/** A tick older than this must be given again. */
export const CONSENT_MAX_AGE_MS = 60 * 60 * 1000;
/** Tolerance for a device clock that runs ahead. */
export const CONSENT_CLOCK_SKEW_MS = 2 * 60 * 1000;
/** Placeholder wording is never recorded as what a member agreed to. */
export const CONSENT_PLACEHOLDER_MARK = "[Placeholder";

export interface LiveConsentDocument { slug: string; version_id: string; title?: string; effective_date?: string | null }
export interface ConsentShown { slug: string; version_id: string }
export interface ConsentRecordInput { ticked_at: string; documents_shown: ConsentShown[]; statement_shown: string }

export type ConsentCheck =
  | { ok: true; record: ConsentRecordInput }
  | { ok: false; code: "consent_required" | "consent_documents_changed"; reason: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Decide whether what the app sent is a recordable consent.
 * `live` is the version of each document that is published right now.
 */
export function checkConsent(raw: unknown, live: LiveConsentDocument[], nowMs: number): ConsentCheck {
  const no = (reason: string): ConsentCheck => ({ ok: false, code: "consent_required", reason });
  if (raw == null || typeof raw !== "object") return no("no consent sent");
  const c = raw as { ticked_at?: unknown; documents?: unknown; statement?: unknown };

  if (typeof c.statement !== "string" || c.statement.trim().length === 0 || c.statement.length > 2000) {
    return no("consent sentence missing");
  }
  if (c.statement.includes(CONSENT_PLACEHOLDER_MARK)) return no("consent sentence is placeholder wording");

  if (typeof c.ticked_at !== "string") return no("tick time missing");
  const ticked = Date.parse(c.ticked_at);
  if (!Number.isFinite(ticked)) return no("tick time unreadable");
  if (ticked > nowMs + CONSENT_CLOCK_SKEW_MS) return no("tick time is in the future");
  if (ticked < nowMs - CONSENT_MAX_AGE_MS) return no("tick is too old");

  if (!Array.isArray(c.documents)) return no("documents missing");
  const shown: ConsentShown[] = [];
  for (const slug of CONSENT_DOCUMENT_SLUGS) {
    const sent = (c.documents as Array<{ slug?: unknown; version_id?: unknown }>).find((d) => d && d.slug === slug);
    if (!sent || typeof sent.version_id !== "string" || !UUID.test(sent.version_id)) return no(`document ${slug} not shown`);
    const current = live.find((d) => d.slug === slug);
    if (!current) return { ok: false, code: "consent_documents_changed", reason: `document ${slug} is not published` };
    if (current.version_id !== sent.version_id) {
      return { ok: false, code: "consent_documents_changed", reason: `document ${slug} changed after it was shown` };
    }
    shown.push({ slug, version_id: sent.version_id });
  }

  return { ok: true, record: { ticked_at: new Date(ticked).toISOString(), documents_shown: shown, statement_shown: c.statement } };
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
