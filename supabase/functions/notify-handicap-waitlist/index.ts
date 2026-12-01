/**
 * NOTIFY HANDICAP WAITLIST — Brief 77E. Nightly (Ben schedules it).
 * Auth: x-internal-secret (INTERNAL_FN_SECRET), fail closed.
 * For each waitlist row in a live country with notified_live = false:
 * claim it (notified_live false -> true, conditional), insert one
 * handicap_country_live notification, send one Resend email. Claiming first
 * makes re-runs and overlapping runs unable to send twice; if the in-app
 * insert fails the claim is released so the next run retries. One row's
 * failure never stops the batch.
 */
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requireInternalSecret } from '../_shared/internalAuth.ts';
import { LIVE_COUNTRY_IDS, NOTIF_TYPE, copyFor, selectPending, type WaitlistRow } from './selection.ts';

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

async function sendEmail(to: string, copy: NonNullable<ReturnType<typeof copyFor>>): Promise<string | null> {
  const apiKey = Deno.env.get('RESEND_API_KEY');
  if (!apiKey) return 'no_api_key';
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#15171F;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#E7E9EE">
  <p style="font-size:15px;line-height:1.55;margin:0 0 20px">${esc(copy.message)}</p>
  <p style="margin:0"><a href="${copy.link}" style="display:inline-block;padding:11px 18px;border-radius:8px;background:#F7931E;color:#15171F;font-size:13px;font-weight:700;text-decoration:none">Connect your handicap</a></p>
</body></html>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'clbhouz <noreply@clbhouz.co.uk>', to, subject: copy.subject, text: `${copy.message}\n\n${copy.link}`, html }),
  });
  if (!res.ok) return `[${res.status}] ${await res.text()}`;
  await res.text();
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const denied = requireInternalSecret(req, corsHeaders);
  if (denied) return denied;
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    const { data, error } = await sb.from('handicap_authority_waitlist')
      .select('id, user_id, country_id, notified_live')
      .in('country_id', [...LIVE_COUNTRY_IDS]).eq('notified_live', false).limit(1000);
    if (error) throw error;
    const rows = selectPending((data ?? []) as WaitlistRow[]);
    let notified = 0, emailed = 0, failed = 0;
    for (const r of rows) {
      try {
        const copy = copyFor(r.country_id);
        if (!copy) continue;
        const { data: claimed, error: cErr } = await sb.from('handicap_authority_waitlist')
          .update({ notified_live: true }).eq('id', r.id).eq('notified_live', false).select('id');
        if (cErr || !claimed?.length) continue; // already claimed by another run
        const { error: nErr } = await sb.from('notifications').insert({
          user_id: r.user_id, type: NOTIF_TYPE, title: copy.title, message: copy.message,
          actor_type: 'system', actor_id: null, recipient_actor_type: 'personal', recipient_actor_id: r.user_id,
          entity_type: 'handicap_connect', entity_id: null, read: false, is_read: false,
          data: { country_id: r.country_id, country_name: copy.country.name, body_name: copy.country.body, link: '/manage/handicap' },
        });
        if (nErr) {
          console.error('[notify-handicap-waitlist] notification failed', r.id, nErr.message);
          await sb.from('handicap_authority_waitlist').update({ notified_live: false }).eq('id', r.id);
          failed += 1;
          continue;
        }
        notified += 1;
        const { data: u } = await sb.auth.admin.getUserById(r.user_id);
        const email = u?.user?.email;
        if (email) {
          const err = await sendEmail(email, copy);
          if (err) console.error('[notify-handicap-waitlist] email failed', r.id, err);
          else emailed += 1;
        }
      } catch (e) {
        failed += 1;
        console.error('[notify-handicap-waitlist] row failed', r.id, e);
      }
    }
    console.log(`[notify-handicap-waitlist] candidates=${rows.length} notified=${notified} emailed=${emailed} failed=${failed}`);
    return json({ success: true, candidates: rows.length, notified, emailed, failed });
  } catch (e) {
    console.error('[notify-handicap-waitlist] failed', e);
    return json({ success: false, error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
