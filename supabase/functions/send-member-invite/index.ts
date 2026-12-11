/** Brief 163: caller identity precedes the service-only invite record mechanism.
 * A send reservation is rolled back on any delivery failure; raw provider text never escapes.
 */
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { resolveCaller } from '../_shared/callerAuth.ts';
import { inviteEmail } from './inviteEmail.ts';
const Body = z.union([
  z.object({ invite_id: z.string().uuid() }).strict(),
  z.object({ email: z.string().email().max(320), first_name: z.string().max(40).optional().default('') }).strict(),
]);
Deno.serve(async req => {
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ ok: false, error: 'invalid_request' }, 405);
  const caller = await resolveCaller(req);
  if (!caller) return json({ ok: false, error: 'not_authenticated' }, 401);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE')!, { auth: { persistSession: false } });
  let sendId: string | undefined;
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ ok: false, error: 'invalid_contact', fields: parsed.error.flatten().fieldErrors }, 400);
    const body = parsed.data;
    const { data: record, error } = await admin.rpc('member_invite_record_for', {
      p_uid: caller.id, p_channel: 'email', p_contact: 'email' in body ? body.email : '',
      p_first_name: 'first_name' in body ? body.first_name : '', p_invite_id: 'invite_id' in body ? body.invite_id : null,
    });
    if (error || !record) return json({ ok: false, error: 'send_failed' });
    if (!record.ok) return json(record);
    sendId = record.send_id;
    const { data: isMember, error: memberError } = await admin.rpc('invite_email_is_member', { p_email: record.contact });
    if (memberError) throw new Error('member check failed');
    const optout = `${Deno.env.get('SUPABASE_URL')}/functions/v1/invite-optout?t=${encodeURIComponent(record.optout_token)}`;
    const pageUrl = `https://clbhouz.co.uk/stop-invites?t=${encodeURIComponent(record.optout_token)}`;
    const email = inviteEmail(record, isMember === true, optout, pageUrl);
    const key = Deno.env.get('RESEND_API_KEY');
    if (!key) throw new Error('email unavailable');
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(email),
    });
    if (!response.ok) throw new Error('delivery failed');
    return json({ ok: true, first_name: record.first_name, channel: 'email', is_reminder: record.is_reminder });
  } catch {
    if (sendId) { try { await admin.rpc('rollback_member_invite_send', { p_send_id: sendId }); } catch { console.error('[send-member-invite] rollback failed'); } }
    return json({ ok: false, error: 'send_failed' });
  }
});
