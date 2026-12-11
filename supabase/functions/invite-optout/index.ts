/** Public bearer-capability endpoint: GET is inert; only POST consumes the opaque token.
 * Mail scanners must never opt out a contact. Body content is deliberately ignored.
 * optoutPage owns HTML only; never disclose addresses, membership or provider errors.
 */
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { optoutPage } from './optoutPage.ts';
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { ...corsHeaders, 'Cache-Control': 'no-store' } });
  const headers = { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' };
  const parsed = z.string().uuid().safeParse(new URL(req.url).searchParams.get('t'));
  if (req.method === 'GET') {
    return new Response(null, { status: 302, headers: { ...corsHeaders, 'Cache-Control': 'no-store', Location: `https://clbhouz.co.uk/stop-invites${parsed.success ? `?t=${encodeURIComponent(parsed.data)}` : ''}` } });
  }
  if (req.method === 'POST') {
    let ok = false;
    if (parsed.success) {
      try {
        const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE')!, { auth: { persistSession: false } });
        const { data, error } = await admin.rpc('invite_optout', { p_token: parsed.data });
        ok = !error && data === true;
      } catch { /* Same expired page for every refusal. */ }
    }
    if (req.headers.get('Accept')?.includes('application/json')) {
      return new Response(JSON.stringify({ ok }), { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } });
    }
    return new Response(optoutPage(ok ? 'done' : 'expired'), { status: 200, headers });
  }
  return new Response(optoutPage('expired'), { status: 405, headers });
});
