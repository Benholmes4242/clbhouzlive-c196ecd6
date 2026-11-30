// Unscheduled: Ben schedules it (every 15 minutes) with SQL he runs himself.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsFor } from '../_shared/cors.ts';
import { requireInternalSecret } from '../_shared/internalAuth.ts';
import { reconcile, type StreamState, type Table, type VideoRow } from './logic.ts';

const INITIAL_KEY = 'reconcile_course_videos_initial_done';
const TABLES: Table[] = ['course_hole_media', 'course_place_media'];

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const denied = requireInternalSecret(req, cors);
  if (denied) return denied;
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const account = Deno.env.get('CLOUDFLARE_ACCOUNT_ID') ?? Deno.env.get('CF_ACCOUNT_ID') ?? Deno.env.get('CLOUDFLARE_ACCOUNT_ID_V2');
  const token = Deno.env.get('CLOUDFLARE_STREAM_API_TOKEN') || Deno.env.get('CLOUDFLARE_API_TOKEN');
  if (!account || !token) return new Response(JSON.stringify({ error: 'Stream not configured' }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } });
  const names = new Map<string, string>();
  try {
    const result = await reconcile({
      now: () => Date.now(),
      initialDone: async () => { const { data } = await db.from('app_config').select('value').eq('key', INITIAL_KEY).maybeSingle(); return data?.value === 'true'; },
      markInitialDone: async () => { await db.from('app_config').upsert({ key: INITIAL_KEY, value: 'true' }); },
      loadRows: async (initial, olderThan) => {
        const out: VideoRow[] = [];
        for (const table of TABLES) {
          const cols = `id,user_id,course_id,stream_id,created_at,duration_seconds,width,height,status,${table === 'course_hole_media' ? 'hole_no' : 'place'}`;
          for (let from = 0; ; from += 500) {
            let q = db.from(table).select(cols).eq('media_type', 'video').neq('status', 'rejected').order('id').range(from, from + 499);
            if (!initial) q = q.is('duration_seconds', null).lt('created_at', olderThan);
            const { data, error } = await q;
            if (error) throw error;
            out.push(...((data ?? []) as unknown as Omit<VideoRow, 'table'>[]).map(row => ({ ...row, table })));
            if ((data ?? []).length < 500) break;
          }
        }
        return out;
      },
      stream: async (uid): Promise<StreamState | null> => {
        const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/stream/${uid}`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 404) return { readyToStream: false, state: 'error', errorReasonCode: 'not_found', duration: null, width: null, height: null };
        if (!res.ok) throw new Error(`stream ${res.status}`);
        const r = (await res.json()).result ?? {};
        return { readyToStream: !!r.readyToStream, state: r.status?.state ?? null, errorReasonCode: r.status?.errorReasonCode || null, duration: typeof r.duration === 'number' && r.duration > 0 ? r.duration : null, width: r.input?.width ?? null, height: r.input?.height ?? null };
      },
      writeReady: async (row, patch) => { const { error } = await db.from(row.table).update(patch).eq('id', row.id).is('duration_seconds', null); if (error) throw error; },
      reject: async (row) => {
        const { data, error } = await db.from(row.table).update({ status: 'rejected', reject_reason: 'video_failed' }).eq('id', row.id).neq('status', 'rejected').select('id');
        if (error) throw error; return (data ?? []).length > 0;
      },
      alreadyNotified: async (row) => { const { data } = await db.from('notifications').select('id').eq('type', 'course_video_failed').eq('entity_id', row.id).limit(1); return (data ?? []).length > 0; },
      courseName: async (id) => { if (!names.has(id)) { const { data } = await db.from('golf_courses').select('name').eq('id', id).maybeSingle(); names.set(id, data?.name ?? 'course'); } return names.get(id)!; },
      notify: async (row, title, message) => {
        const { error } = await db.from('notifications').insert({ user_id: row.user_id, type: 'course_video_failed', title, message, entity_id: row.id, entity_type: row.table,
          actor_type: 'system', actor_id: null, recipient_actor_type: 'personal', recipient_actor_id: row.user_id, data: { course_id: row.course_id, hole_no: row.hole_no ?? null, place: row.place ?? null } });
        if (error) throw error;
      },
      log: line => console.log(line),
    });
    return new Response(JSON.stringify(result), { headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error('[reconcile-course-videos] failed', e);
    return new Response(JSON.stringify({ error: 'reconcile failed' }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
});
