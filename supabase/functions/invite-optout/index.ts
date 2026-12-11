/** Public bearer-capability endpoint: only a valid opaque token can opt out its contact.
 * Never disclose addresses, membership or provider errors in this response.
 */
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  let ok = false;
  if (req.method === 'GET') {
    const parsed = z.string().uuid().safeParse(new URL(req.url).searchParams.get('t'));
    if (parsed.success) {
      try {
        const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE')!, { auth: { persistSession: false } });
        const { data, error } = await admin.rpc('invite_optout', { p_token: parsed.data });
        ok = !error && data === true;
      } catch { /* Same expired page for every refusal. */ }
    }
  }
  return new Response(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#F8FAFC;color:#0F172A;font-family:system-ui;padding:32px"><p>${ok ? "Done. You won't get any more invites from clbhouz members." : 'That link has expired.'}</p></body></html>`, { status: req.method === 'GET' ? 200 : 405, headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
});
