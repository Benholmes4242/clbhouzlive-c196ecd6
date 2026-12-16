// whs-consent-documents — the published version of each document the connect
// consent screen links. Public: the documents themselves are public pages, and
// this returns only their slug, title, effective date and version id.
// The screen sends the version ids back with the connect request; connect-whs
// checks them again and records them (see _shared/whsConsentRules.ts).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsFor } from "../_shared/cors.ts";
import { readLiveConsentDocuments } from "../_shared/whsConsent.ts";
import { CONSENT_DOCUMENT_SLUGS } from "../_shared/whsConsentRules.ts";

Deno.serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get("Origin"));
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const live = await readLiveConsentDocuments(admin);
    const documents = CONSENT_DOCUMENT_SLUGS.map((slug) => live.find((d) => d.slug === slug) ?? null);
    if (documents.some((d) => d === null)) {
      console.error(JSON.stringify({ fn: "whs-consent-documents", event: "document_missing" }));
      return json({ ok: false, error: "documents_unavailable" }, 503);
    }
    return json({ ok: true, documents });
  } catch (err) {
    console.error(JSON.stringify({ fn: "whs-consent-documents", event: "read_failed", detail: String(err).slice(0, 300) }));
    return json({ ok: false, error: "documents_unavailable" }, 503);
  }
});
