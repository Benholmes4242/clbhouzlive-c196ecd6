// supabase/functions/_shared/whsConsent.ts
//
// Database half of the consent rules (the pure half is whsConsentRules.ts).
// Callers: whs-record-consent (reads the live versions and writes the record
// when Connect is tapped) and connect-whs (reads the record back and links it
// to the connection it creates).
// Only what these helpers use, so the app's own checks can load this file too
// (they cannot resolve a remote import).
// deno-lint-ignore no-explicit-any
type SupabaseClient = { from: (table: string) => any };
import {
  CONSENT_BASIS_IN_APP,
  CONSENT_DOCUMENT_SLUGS,
  type ConsentRecordInput,
  type LiveConsentDocument,
  type StoredConsentRow,
  consentRowRefusal,
} from "./whsConsentRules.ts";

/** The published version of each consent document. Throws if the read fails. */
export async function readLiveConsentDocuments(admin: SupabaseClient): Promise<LiveConsentDocument[]> {
  const { data, error } = await admin
    .from("legal_document_versions")
    .select("id, slug, title, effective_date")
    .in("slug", [...CONSENT_DOCUMENT_SLUGS])
    .is("superseded_at", null);
  if (error) throw new Error(`consent documents read failed: ${error.message}`);
  return (data ?? []).map((r: { id: string; slug: string; title: string; effective_date: string | null }) => ({
    slug: r.slug, version_id: r.id, title: r.title, effective_date: r.effective_date,
  }));
}

/**
 * Write one in-app consent record, at the moment Connect is tapped. No
 * connection exists yet, so the row starts without one; linkConsentRecord ties
 * it to the connection when one is made. The row stands either way.
 */
export async function writeConsentRecord(
  admin: SupabaseClient,
  userId: string,
  record: ConsentRecordInput,
): Promise<{ id: string } | { error: string }> {
  const { data, error } = await admin.from("whs_connection_consents").insert({
    user_id: userId,
    connection_id: null,
    provider: "england_golf",
    basis: CONSENT_BASIS_IN_APP,
    consented_at: record.ticked_at,
    ticked_at: record.ticked_at,
    documents_shown: record.documents_shown,
    statement_shown: record.statement_shown,
  }).select("id").single();
  if (error || !data) return { error: error?.message ?? "no row returned" };
  return { id: (data as { id: string }).id };
}

/** Read a consent record back by id. Null when it does not exist or the read fails. */
export async function readConsentRecord(admin: SupabaseClient, consentId: string): Promise<StoredConsentRow | null> {
  const { data, error } = await admin
    .from("whs_connection_consents")
    .select("id, user_id, basis, connection_id, connection_ended_at, consented_at")
    .eq("id", consentId)
    .maybeSingle();
  if (error || !data) return null;
  return data as StoredConsentRow;
}

/** Tie a recorded consent to the connection it now covers. Returns an error message, or null. */
export async function linkConsentRecord(
  admin: SupabaseClient,
  consentId: string,
  userId: string,
  connectionId: string,
): Promise<string | null> {
  const { data, error } = await admin
    .from("whs_connection_consents")
    .update({ connection_id: connectionId })
    .eq("id", consentId)
    .eq("user_id", userId)
    .is("connection_id", null)
    .select("id");
  if (error) return error.message;
  if (!data || data.length !== 1) return "consent record was not linked";
  return null;
}

/**
 * The member's own consent that is still waiting for a connection: given in the
 * app, tied to nothing, not ended and recent enough to start one (the same test
 * a named row has to pass). Used when a new connection is made and the request
 * named no row, so a recorded consent is never left unlinked because the app
 * lost its id between the two screens. Null when there is none.
 */
export async function findPendingConsent(admin: SupabaseClient, userId: string, nowMs: number): Promise<string | null> {
  const { data, error } = await admin
    .from("whs_connection_consents")
    .select("id, user_id, basis, connection_id, connection_ended_at, consented_at")
    .eq("user_id", userId)
    .eq("basis", CONSENT_BASIS_IN_APP)
    .is("connection_id", null)
    .is("connection_ended_at", null)
    .order("consented_at", { ascending: false })
    .limit(1);
  if (error || !data || data.length === 0) return null;
  const row = data[0] as StoredConsentRow;
  return consentRowRefusal(row, userId, nowMs) === null ? row.id : null;
}
