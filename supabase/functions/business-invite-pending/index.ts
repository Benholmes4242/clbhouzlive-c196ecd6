// business-invite-pending
//
// The signed-in member's own team invites that are still waiting. This is what
// keeps an invite alive for someone who had no account when the email arrived:
// the invite was addressed to an email address, so once they have signed in
// with that same, confirmed address the app can find it again, whatever device
// the email was opened on.
//
// The member is taken from the verified session and from nothing in the
// request: there is no body to read. An invite is returned only when it names
// this member, or when it names nobody yet and was sent to this member's
// confirmed address. Guest sessions get an empty list. It changes nothing.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { resolveCaller } from '../_shared/callerAuth.ts';
import { exactLike, INVITE_ROW_COLUMNS, inviteView } from '../_shared/businessInviteView.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ invites: [], error_code: 'method_not_allowed' }, 405);

  const caller = await resolveCaller(req);
  if (!caller) return json({ invites: [], error_code: 'not_authenticated' }, 401);
  if (caller.isAnonymous) return json({ invites: [] });

  const url = Deno.env.get('SUPABASE_URL');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !service) return json({ invites: [], error_code: 'unavailable' }, 500);
  const admin = createClient(url, service, { auth: { persistSession: false } });

  // The address comes from the auth record, and counts only once confirmed.
  const { data: authUser } = await admin.auth.admin.getUserById(caller.id);
  const email = authUser?.user?.email_confirmed_at ? authUser.user.email ?? null : null;

  const nowIso = new Date().toISOString();
  const open = () => admin
    .from('business_invites')
    .select(INVITE_ROW_COLUMNS)
    .eq('status', 'pending')
    .gt('expires_at', nowIso)
    .order('created_at', { ascending: false })
    .limit(5);

  const [named, addressed] = await Promise.all([
    open().eq('invitee_user_id', caller.id),
    email ? open().is('invitee_user_id', null).ilike('invitee_email', exactLike(email)) : Promise.resolve({ data: [], error: null }),
  ]);
  if (named.error || addressed.error) {
    console.error('[business-invite-pending] read failed', named.error?.code ?? addressed.error?.code ?? 'unknown');
    return json({ invites: [], error_code: 'unavailable' }, 500);
  }

  const seen = new Set<string>();
  const rows = [...(named.data ?? []), ...(addressed.data ?? [])].filter((r) => !seen.has(r.id) && !!seen.add(r.id) && !!r.token);
  const now = Date.now();
  const invites = await Promise.all(rows.map(async (r) => ({ id: r.id, token: r.token, ...(await inviteView(admin, r, now)) })));
  return json({ invites });
});
