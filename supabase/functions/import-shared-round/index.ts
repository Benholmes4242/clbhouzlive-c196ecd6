// import-shared-round
//
// A member shares a score link from their home-union app into clbhouz; the app
// hands the raw URL here and this function does everything else (Ben, 1 Jan
// 2027). The app carries no parsing rule, so a change on the union's side is
// fixed here without a store release.
//
// WHO IT ACTS FOR: the member of the verified session, never anyone named in
// the request. The body carries a URL and nothing else. Guests are refused.
//
// THE SWITCH: SHARE_IMPORT_ENABLED must be exactly "true". Until Ben has run
// the storage changes (owner column, source, nullable connection, the
// owner-scoped unique), the function answers "unavailable" before it makes any
// request or write, so deploying it early stores nothing.
//
// Every rule for what is stored lives in flow.ts; this file is the session
// check, the switch, and the real network and database behind flow.ts.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { importSharedRound, SHARE_SOURCE, type ImportDeps } from './flow.ts';

const Body = z.object({ url: z.string().min(1).max(2048) }).strict();
const UPSTREAM_TIMEOUT_MS = 10_000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const likeLiteral = (s: string) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

// deno-lint-ignore no-explicit-any
function realDeps(admin: any): ImportDeps {
  return {
    async headShortLink(url) {
      const res = await fetch(url, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
      await res.body?.cancel();
      return { status: res.status, location: res.headers.get('location') };
    },
    async fetchDetails(req) {
      const res = await fetch(req.url, { ...req.init, redirect: 'error', signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
      if (!res.ok) throw new Error(`score details answered ${res.status}`);
      const text = (await res.text()).trim();
      if (!text) return null;
      return JSON.parse(text);
    },
    async findExisting(userId, upstreamScoreId) {
      const { data, error } = await admin.from('whs_scores').select('id')
        .eq('user_id', userId).eq('upstream_score_id', upstreamScoreId).limit(1);
      if (error) throw new Error(`existing read failed: ${error.message}`);
      return data?.[0]?.id ?? null;
    },
    async findCourses(courseName) {
      const first = courseName.trim().split(/[\s-]+/)[0] ?? '';
      if (!first) return [];
      const { data, error } = await admin.from('whs_courses').select('id, name')
        .ilike('name', `%${likeLiteral(first)}%`).limit(1000);
      if (error) throw new Error(`course read failed: ${error.message}`);
      return data ?? [];
    },
    async findStrokeIndexes(courseId, marker, pars) {
      const { data: cards, error } = await admin.from('whs_scores').select('id, marker_name')
        .eq('course_id', courseId).eq('total_holes', 18).eq('hole_by_hole_fetched', true)
        .neq('source', SHARE_SOURCE)
        .order('play_date', { ascending: false }).limit(20);
      if (error) throw new Error(`card read failed: ${error.message}`);
      const want = (marker ?? '').trim().toLowerCase();
      // deno-lint-ignore no-explicit-any
      const ordered = [...(cards ?? [])].sort((a: any, b: any) =>
        Number((b.marker_name ?? '').trim().toLowerCase() === want) - Number((a.marker_name ?? '').trim().toLowerCase() === want));
      for (const card of ordered) {
        const { data: holes, error: hErr } = await admin.from('whs_score_holes')
          .select('hole_no, par, stroke_index').eq('score_id', card.id).order('hole_no');
        if (hErr) throw new Error(`hole read failed: ${hErr.message}`);
        if (!holes || holes.length !== 18) continue;
        // deno-lint-ignore no-explicit-any
        if (!holes.every((h: any, i: number) => h.hole_no === i + 1 && h.par === pars[i] && h.stroke_index != null)) continue;
        // deno-lint-ignore no-explicit-any
        return holes.map((h: any) => h.stroke_index as number);
      }
      return null;
    },
    async insertScore(row) {
      const { data, error } = await admin.from('whs_scores').insert(row).select('id').single();
      if (error) {
        if (error.code === '23505') return { duplicate: true };
        throw new Error(`round write failed: ${error.code ?? ''} ${error.message}`);
      }
      return { id: data.id as string };
    },
    async insertHoles(rows) {
      const { error } = await admin.from('whs_score_holes').upsert(rows, { onConflict: 'score_id,hole_no' });
      if (error) throw new Error(`hole write failed: ${error.message}`);
    },
    now: () => new Date().toISOString(),
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ state: 'method_not_allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ') || !url || !anon || !service) return json({ state: 'not_authenticated' }, 401);
  const caller = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: { user }, error } = await caller.auth.getUser(auth.slice(7));
  if (error || !user || (user as { is_anonymous?: boolean }).is_anonymous === true) return json({ state: 'not_authenticated' }, 401);

  if (Deno.env.get('SHARE_IMPORT_ENABLED') !== 'true') return json({ state: 'unavailable' }, 503);

  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch { return json({ state: 'invalid_request' }, 400); }
  if (!parsed.success) return json({ state: 'invalid_request', fields: parsed.error.flatten().fieldErrors }, 400);

  const admin = createClient(url, service, { auth: { persistSession: false } });
  try {
    const result = await importSharedRound(realDeps(admin), user.id, parsed.data.url);
    return json(result, 200);
  } catch (err) {
    console.error(`[import-shared-round] failed for member ${user.id}:`, (err as Error)?.message ?? err);
    return json({ state: 'failed' }, 502);
  }
});
