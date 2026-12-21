/** Brief 236: the six fixes for the 15:21 code scan (functions only). */
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadRecentAdminReply, SUPPORT_REPLY_MAX_CHARS, SUPPORT_REPLY_WINDOW_MS } from '../../supabase/functions/_shared/supportReply';
import { cutDecisionText, DECISION_TEXT_MAX_CHARS } from '../../supabase/functions/_shared/decisionNote';
import { uploadDetails, UPLOAD_DETAIL_KEYS } from '../../supabase/functions/_shared/uploadDetails';
import { creatorMetadata } from '../../supabase/functions/_shared/reviewMediaOwnership';
import { unknownTournament } from '../../supabase/functions/_shared/knownTournament';
import { handleProxy } from '../../supabase/functions/course-image-proxy/handler';
import { isAllowedMediaUrl } from '../../supabase/functions/_shared/mediaUrl';

const fn = (name: string, file = 'index.ts') => readFileSync(`supabase/functions/${name}/${file}`, 'utf8');
/** Every console call in a file, each as the text of its argument list. */
const consoleCalls = (src: string) => src.match(/console\.\w+\((?:[^()]|\([^()]*\))*\)/g) ?? [];

/** A stand-in for the database client that records each step of one read. */
function fakeDb(result: { data: unknown; error: unknown }) {
  const calls: Array<[string, ...unknown[]]> = [];
  const chain: any = {};
  for (const m of ['from', 'select', 'eq', 'gte', 'order', 'limit']) {
    chain[m] = (...args: unknown[]) => { calls.push([m, ...args]); return chain; };
  }
  chain.maybeSingle = async () => { calls.push(['maybeSingle']); return result; };
  return { db: chain, calls };
}

describe('Brief 236 item 1: support reply email', () => {
  const src = fn('support-reply-notify');
  it('never reads messageBody from the request', () => {
    expect(src).not.toContain('messageBody');
    expect(src).toContain('const { ticketId } = (await req.json().catch(() => ({}))) as { ticketId?: string };');
    expect(src).toContain('${escapeHtml(replyBody)}');
  });
  it('loads the reply for the calling admin and refuses with 409 before any email is built', () => {
    const load = src.indexOf('await loadRecentAdminReply(supabaseAdmin, ticket.id, adminCaller.id)');
    const refuse = src.indexOf('error: "No reply to send"');
    expect(load).toBeGreaterThan(src.indexOf('.eq("id", ticketId)'));
    expect(refuse).toBeGreaterThan(load);
    expect(src.slice(refuse, refuse + 80)).toContain('status: 409');
    expect(refuse).toBeLessThan(src.indexOf('api.resend.com'));
    expect(refuse).toBeLessThan(src.indexOf('getUserById'));
  });
  it('reads the newest admin message by that admin on that ticket from the last ten minutes', async () => {
    const now = Date.parse('2026-12-21T16:00:00Z');
    const { db, calls } = fakeDb({ data: { body: 'Thanks, sorted.', created_at: '2026-12-21T15:58:00Z' }, error: null });
    expect(await loadRecentAdminReply(db, 'ticket-1', 'admin-1', now)).toBe('Thanks, sorted.');
    expect(SUPPORT_REPLY_WINDOW_MS).toBe(600_000);
    expect(calls).toEqual([
      ['from', 'support_messages'],
      ['select', 'body, created_at'],
      ['eq', 'ticket_id', 'ticket-1'],
      ['eq', 'sender_role', 'admin'],
      ['eq', 'sender_id', 'admin-1'],
      ['gte', 'created_at', '2026-12-21T15:50:00.000Z'],
      ['order', 'created_at', { ascending: false }],
      ['limit', 1],
      ['maybeSingle'],
    ]);
  });
  it('gives nothing to send when there is no such row, the read fails or the body is empty', async () => {
    expect(await loadRecentAdminReply(fakeDb({ data: null, error: null }).db, 't', 'a')).toBeNull();
    expect(await loadRecentAdminReply(fakeDb({ data: { body: 'x' }, error: { message: 'down' } }).db, 't', 'a')).toBeNull();
    expect(await loadRecentAdminReply(fakeDb({ data: { body: '' }, error: null }).db, 't', 'a')).toBeNull();
  });
  it('cuts the stored reply to 4,000 characters', async () => {
    const body = 'a'.repeat(4500);
    const out = await loadRecentAdminReply(fakeDb({ data: { body }, error: null }).db, 't', 'a');
    expect(SUPPORT_REPLY_MAX_CHARS).toBe(4000);
    expect(out).toHaveLength(4000);
  });
});

describe('Brief 236 item 2: decision note and reason length', () => {
  it('trims and cuts to 1,000 characters; empty or non-text becomes nothing', () => {
    expect(DECISION_TEXT_MAX_CHARS).toBe(1000);
    expect(cutDecisionText(`  ${'n'.repeat(1500)}  `)).toHaveLength(1000);
    expect(cutDecisionText('  Wrong club.  ')).toBe('Wrong club.');
    expect(cutDecisionText('   ')).toBeNull();
    expect(cutDecisionText(undefined)).toBeNull();
    expect(cutDecisionText({ a: 1 })).toBeNull();
  });
  it('the function cuts both before either is used anywhere', () => {
    const src = fn('verify-golfer-decision');
    const reason = src.indexOf('const reason = cutDecisionText(input.reason);');
    const note = src.indexOf('const admin_note = cutDecisionText(input.admin_note);');
    expect(reason).toBeGreaterThan(-1);
    expect(note).toBeGreaterThan(reason);
    const rest = src.slice(src.indexOf('const input = await req.json();'));
    expect(rest.match(/input\.(reason|admin_note)/g)).toHaveLength(2);
    for (const use of ['p_note: admin_note ?? null', 'p_reason: reason ?? null', 'notifyGolfer(golferId, decision, isPro, reason ?? null, admin_note ?? null']) {
      expect(src.indexOf(use)).toBeGreaterThan(note);
    }
  });
});

describe('Brief 236 item 3: invite request log', () => {
  const src = fn('invite-request');
  it('no console call carries the IP', () => {
    const calls = consoleCalls(src);
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) {
      expect(call).not.toMatch(/\bip\b/);
      expect(call).not.toMatch(/\bIP\b/);
    }
  });
  it('the IP stays where it is used: the bot check and the stored hash', () => {
    expect(src).toContain('await verifyTurnstile(turnstileToken, turnstileSecret, ip)');
    expect(src).toContain('ip_hash: await hashIP(ip),');
  });
});

describe('Brief 236 item 4: video upload details', () => {
  it('only name, filename, filetype and postId pass, and userId is the signed-in member', () => {
    expect(UPLOAD_DETAIL_KEYS).toEqual(['name', 'filename', 'filetype', 'postId']);
    const out = uploadDetails({
      name: 'clip.mov', filename: 'clip.mov', filetype: 'video/quicktime', postId: 'post-1',
      userId: 'someone-else', requireSignedURLs: 'false', allowedOrigins: '*', caption: 'day',
    }, 'member-1');
    expect(out).toEqual({ name: 'clip.mov', filename: 'clip.mov', filetype: 'video/quicktime', postId: 'post-1', userId: 'member-1' });
  });
  it('userId is set even when the request sends none, after the existing creator filter', () => {
    expect(uploadDetails(creatorMetadata({ name: 'a.mp4', creator: 'x', owner_user_id: 'y' }), 'member-2')).toEqual({ name: 'a.mp4', userId: 'member-2' });
  });
  it('the function passes the request details only through that rule', () => {
    const src = fn('cloudflare-stream-tus-endpoint');
    expect(src).toContain('...uploadDetails(creatorMetadata(metadata), user.id),');
    expect(src).not.toContain('...creatorMetadata(metadata),');
    expect(src.match(/\.\.\.\w*[mM]etadata/g) ?? []).toEqual([]);
  });
});

describe('Brief 236 item 5: Sportradar tournament id', () => {
  const src = fn('sportradar-sync');
  it('an id that is not in sr_tournaments is unknown, for the three actions', async () => {
    for (const action of ['leaderboard', 'summary', 'scorecards']) {
      const { db, calls } = fakeDb({ data: null, error: null });
      expect(await unknownTournament(db, action, 'sr:tournament:999')).toBe(true);
      expect(calls).toEqual([['from', 'sr_tournaments'], ['select', 'id'], ['eq', 'sr_id', 'sr:tournament:999'], ['maybeSingle']]);
    }
  });
  it('a known id passes; a failed read or a non-text id is refused; no id and other actions are untouched', async () => {
    expect(await unknownTournament(fakeDb({ data: { id: 'row' }, error: null }).db, 'leaderboard', 'abc')).toBe(false);
    expect(await unknownTournament(fakeDb({ data: { id: 'row' }, error: { message: 'down' } }).db, 'summary', 'abc')).toBe(true);
    expect(await unknownTournament(fakeDb({ data: { id: 'row' }, error: null }).db, 'scorecards', { a: 1 })).toBe(true);
    const none = fakeDb({ data: null, error: null });
    expect(await unknownTournament(none.db, 'leaderboard', undefined)).toBe(false);
    expect(await unknownTournament(none.db, 'schedule', 'abc')).toBe(false);
    expect(none.calls).toEqual([]);
  });
  it('the function refuses with 400 before the sync log, the action switch and any Sportradar request', () => {
    const check = src.indexOf('if (await unknownTournament(supabase, action, tournamentId)) {');
    expect(check).toBeGreaterThan(-1);
    const refusal = src.slice(check, check + 260);
    expect(refusal).toContain("{ error: 'Unknown tournament' }");
    expect(refusal).toContain('status: 400');
    expect(check).toBeLessThan(src.indexOf(".from('sr_sync_log')"));
    expect(check).toBeLessThan(src.indexOf('switch (action) {'));
    expect(check).toBeLessThan(src.indexOf('await fetch('));
    expect(check).toBeLessThan(src.indexOf('fetchSportradar('));
  });
});

describe('Brief 236 item 6: course image proxy', () => {
  const id = '11111111-1111-4111-8111-111111111111';
  const req = () => new Request(`https://x/functions/v1/course-image-proxy?course_id=${id}`);
  const ours = { supabaseUrl: 'https://project.supabase.co' };
  const isAllowed = (u: string) => isAllowedMediaUrl(u, ours);
  it('a host outside the allowed list is the same as no picture, and nothing is fetched', async () => {
    const fetchImpl = vi.fn();
    for (const src of ['https://images.unsplash.com/photo-1.jpg', 'http://media.clbhouz.co.uk/a.jpg', 'https://169.254.169.254/latest', 'https://localhost/a.jpg']) {
      const res = await handleProxy(req(), { lookupThumbnail: async () => src, fetchImpl: fetchImpl as never, isAllowed });
      expect(res.status, src).toBe(404);
      expect(await res.json()).toEqual({ error: 'no thumbnail_image' });
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it('our own hosts still serve the picture', async () => {
    for (const src of ['https://media.clbhouz.co.uk/courses/a.jpg', 'https://courses.clbhouz.co.uk/a.jpg', 'https://project.supabase.co/storage/v1/object/public/courses/a.jpg']) {
      const fetchImpl = vi.fn(async () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/jpeg' } }));
      const res = await handleProxy(req(), { lookupThumbnail: async () => src, fetchImpl: fetchImpl as never, isAllowed });
      expect(res.status, src).toBe(200);
      expect(fetchImpl).toHaveBeenCalledWith(src, expect.anything());
    }
  });
  it('index.ts wires the allowed-host check and the fetch that cannot leave our hosts', () => {
    const src = fn('course-image-proxy');
    expect(src).toContain("import { fetchAllowedMedia, isAllowedMediaUrl } from '../_shared/mediaUrl.ts';");
    expect(src).toContain("isAllowed: (u) => isAllowedMediaUrl(u, { supabaseUrl: Deno.env.get('SUPABASE_URL') }),");
    expect(src).toContain('fetchImpl: fetchAllowedMedia as typeof fetch,');
    expect(src).not.toContain('fetchImpl: fetch,');
  });
});
