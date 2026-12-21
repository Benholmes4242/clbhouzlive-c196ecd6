// whs-record-consent
//
// Called when a member taps Connect on the handicap consent screen, before any
// England Golf credential is typed and before any connection is attempted.
// Writes one consent row: who, when the box was ticked, that it was given in
// the app by ticking the box, the signed-off sentence, and the version id of
// each linked document as published at this moment. The version ids are read
// here from legal_document_versions, never taken from the app.
//
// The row stands whatever happens next. connect-whs links it to the connection
// it creates (see _shared/whsConsentRules.ts). Leaving the screen any other way
// never reaches this function, so an abandoned screen records nothing.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { readLiveConsentDocuments, writeConsentRecord } from '../_shared/whsConsent.ts';
import { checkConsent } from '../_shared/whsConsentRules.ts';
import { closeAbandonedAttempts, failConnectAttempt, noteAttemptAwaitingDetails, startConnectAttempt } from '../_shared/whsConnectAttempt.ts';

const Body = z.object({ ticked_at: z.string().min(1).max(40), statement: z.string().min(1).max(2000) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ ok: false, error_code: 'method_not_allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ') || !url || !anon || !service) return json({ ok: false, error_code: 'not_authenticated' }, 401);
  const caller = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error } = await caller.auth.getUser(auth.slice(7));
  if (error || !user) return json({ ok: false, error_code: 'not_authenticated' }, 401);

  // The attempt row is opened here, the moment the member's tap is known to be
  // theirs and before anything else can fail, so a failure in this step is
  // counted. It is closed below if this step fails and handed to connect-whs
  // if it passes. Recording it never blocks the consent write.
  const startedAt = Date.now();
  const admin = createClient(url, service, { auth: { persistSession: false } });
  const attemptId = await startConnectAttempt(admin, user.id);
  // Older rows nobody came back to are closed now, so none stays open for ever.
  await closeAbandonedAttempts(admin, startedAt);

  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch {
    await failConnectAttempt(admin, attemptId, 'invalid_request', 'malformed json body', startedAt);
    return json({ ok: false, error_code: 'invalid_request' }, 400);
  }
  if (!parsed.success) {
    await failConnectAttempt(admin, attemptId, 'invalid_request', 'tick time or sentence missing', startedAt);
    return json({ ok: false, error_code: 'invalid_request', fields: parsed.error.flatten().fieldErrors }, 400);
  }

  let live;
  try {
    live = await readLiveConsentDocuments(admin);
  } catch (err) {
    console.error(JSON.stringify({ fn: 'whs-record-consent', event: 'documents_read_failed', detail: String(err).slice(0, 300) }));
    await failConnectAttempt(admin, attemptId, 'internal_error', `documents read failed: ${String(err)}`, startedAt);
    return json({ ok: false, error_code: 'consent_documents_unavailable' }, 503);
  }

  const checked = checkConsent(parsed.data, live, Date.now());
  if (checked.ok === false) {
    console.error(JSON.stringify({ fn: 'whs-record-consent', event: 'refused', code: checked.code, reason: checked.reason }));
    await failConnectAttempt(admin, attemptId, checked.code === 'consent_required' ? 'consent_required' : 'internal_error', `refused: ${checked.reason}`, startedAt);
    return json({ ok: false, error_code: checked.code }, checked.code === 'consent_documents_unavailable' ? 503 : 400);
  }

  const written = await writeConsentRecord(admin, user.id, checked.record);
  if ('error' in written) {
    console.error(JSON.stringify({ fn: 'whs-record-consent', event: 'write_failed', detail: written.error.slice(0, 300) }));
    await failConnectAttempt(admin, attemptId, 'internal_error', `consent write failed: ${written.error}`, startedAt);
    return json({ ok: false, error_code: 'internal_error' }, 500);
  }
  await noteAttemptAwaitingDetails(admin, attemptId);
  console.log(JSON.stringify({ fn: 'whs-record-consent', event: 'recorded', consent_id: written.id, attempt_id: attemptId }));
  return json(attemptId ? { ok: true, consent_id: written.id, attempt_id: attemptId } : { ok: true, consent_id: written.id });
});
