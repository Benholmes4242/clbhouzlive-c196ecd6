// supabase/functions/_shared/whsConsent.ts
//
// Database half of the consent rules (the pure half is whsConsentRules.ts).
// Two callers: whs-consent-documents (reads the live versions for the screen)
// and connect-whs (checks them again, then writes the record).
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  CONSENT_BASIS_IN_APP,
  CONSENT_DOCUMENT_SLUGS,
  type ConsentRecordInput,
  type LiveConsentDocument,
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

/** Write one in-app consent record. Returns an error message, or null on success. */
export async function writeConsentRecord(
  admin: SupabaseClient,
  userId: string,
  connectionId: string,
  record: ConsentRecordInput,
): Promise<string | null> {
  const { error } = await admin.from("whs_connection_consents").insert({
    user_id: userId,
    connection_id: connectionId,
    provider: "england_golf",
    basis: CONSENT_BASIS_IN_APP,
    consented_at: record.ticked_at,
    ticked_at: record.ticked_at,
    documents_shown: record.documents_shown,
    statement_shown: record.statement_shown,
  });
  return error ? error.message : null;
}
