// Full-admin read only. Never returns raw metadata (vault ids / provider errors)
// and never grants browser access to the underlying alert table.
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsFor } from '../_shared/cors.ts';
import { requireAdmin } from '../_shared/callerAuth.ts';
import { alertSeverity } from '../_shared/adminAlertRules.ts';
serve(async req => {
  const cors = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const caller = await requireAdmin(req, cors);
  if (caller instanceof Response) return caller;
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  try {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const { data, error } = await client.from('admin_notifications')
      .select('id, created_at, type, title, message').order('created_at', { ascending: false }).order('id', { ascending: false }).limit(100);
    if (error) return reply({ error: 'Could not load alerts' }, 500);
    return reply({ alerts: (data ?? []).map(row => ({ ...row, severity: alertSeverity(row.type) })) });
  } catch { return reply({ error: 'Could not load alerts' }, 500); }
});
