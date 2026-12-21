// business-invite-context
//
// Opened by the link in a team invite email, by someone who may have no
// account. The invite token in the link is the only thing it accepts, and the
// only things it gives back are those in _shared/businessInviteView.ts: the
// business, who sent the invite, the role, and whether it can still be
// accepted. It never returns an email address or an id, accepts nothing and
// changes nothing. Accepting stays with accept_business_invite, signed in.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { INVITE_ROW_COLUMNS, inviteView } from '../_shared/businessInviteView.ts';

const Body = z.object({ token: z.string().min(8).max(200).regex(/^[A-Za-z0-9_\-+/=.]+$/) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ found: false, error_code: 'method_not_allowed' }, 405);

  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch { return json({ found: false, error_code: 'invalid_request' }, 400); }
  if (!parsed.success) return json({ found: false, error_code: 'invalid_request', fields: parsed.error.flatten().fieldErrors }, 400);

  const url = Deno.env.get('SUPABASE_URL');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !service) return json({ found: false, error_code: 'unavailable' }, 500);
  const admin = createClient(url, service, { auth: { persistSession: false } });

  const { data: row, error } = await admin
    .from('business_invites')
    .select(INVITE_ROW_COLUMNS)
    .eq('token', parsed.data.token)
    .maybeSingle();
  if (error) {
    console.error('[business-invite-context] read failed', error.code ?? 'unknown');
    return json({ found: false, error_code: 'unavailable' }, 500);
  }
  if (!row) return json({ found: false });

  return json({ found: true, ...(await inviteView(admin, row, Date.now())) });
});
