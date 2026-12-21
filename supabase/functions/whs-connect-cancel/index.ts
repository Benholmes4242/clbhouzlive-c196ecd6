// whs-connect-cancel
//
// Called by the app when a member steps back from the handicap connect flow
// after tapping Connect on the permission screen but before sending their
// England Golf details. It closes the attempt row opened for that tap as
// 'cancelled', so the row does not stay open for ever (Ben, 21 Dec 2026).
//
// It only ever touches the caller's own row, and only while that row is still
// open: a row with a final outcome is left as it is. It makes no call to
// England Golf and changes nothing else. See _shared/whsConnectAttempt.ts.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { cancelConnectAttempt } from '../_shared/whsConnectAttempt.ts';

const Body = z.object({ attempt_id: z.string().uuid() });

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

  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch { return json({ ok: false, error_code: 'invalid_request' }, 400); }
  if (!parsed.success) return json({ ok: false, error_code: 'invalid_request', fields: parsed.error.flatten().fieldErrors }, 400);

  const admin = createClient(url, service, { auth: { persistSession: false } });
  await cancelConnectAttempt(admin, user.id, parsed.data.attempt_id);
  return json({ ok: true });
});
