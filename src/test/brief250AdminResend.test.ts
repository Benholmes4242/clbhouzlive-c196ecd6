/** Brief 250, Part 6: resending an admin invitation is refused once it is no longer pending. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

type Row = Record<string, unknown>;
const h = vi.hoisted(() => ({
  handler: null as ((req: Request) => Promise<Response>) | null,
  current: null as Record<string, unknown> | null,
  /** What the guarded update returns; null stands for "no row matched". */
  updated: null as Record<string, unknown> | null,
  updates: [] as { row: Record<string, unknown>; filters: [string, string, unknown][] }[],
  inserts: [] as { table: string; row: Record<string, unknown> }[],
}));

function fakeCreateClient() {
  return {
    auth: {
      getUser: async () => ({ data: { user: { id: 'admin-1', email: 'admin@clbhouz.test' } }, error: null }),
      admin: { getUserById: async () => ({ data: { user: { email: 'someone@clbhouz.test' } } }) },
    },
    from: (table: string) => {
      const read = () => {
        if (table === 'admin_memberships') return { data: { role: 'full', expires_at: null }, error: null };
        if (table === 'admin_invitations') return { data: h.current, error: null };
        if (table === 'user_profiles') return { data: { display_name: 'Ben', username: 'ben', profile_photo_url: null }, error: null };
        return { data: null, error: null };
      };
      const chain: Row = {
        select: () => chain, eq: () => chain, is: () => chain, gt: () => chain,
        maybeSingle: async () => read(),
        single: async () => read(),
        insert: async (row: Row) => { h.inserts.push({ table, row }); return { error: null }; },
        update: (row: Row) => {
          const entry = { row, filters: [] as [string, string, unknown][] };
          h.updates.push(entry);
          const u: Row = {
            eq: (c: string, v: unknown) => { entry.filters.push(['eq', c, v]); return u; },
            is: (c: string, v: unknown) => { entry.filters.push(['is', c, v]); return u; },
            select: () => u,
            maybeSingle: async () => ({ data: h.updated ? { ...h.updated, ...row } : null, error: null }),
            single: async () => (h.updated ? { data: { ...h.updated, ...row }, error: null } : { data: null, error: { message: 'no rows' } }),
          };
          return u;
        },
      };
      return chain;
    },
  };
}
vi.mock('https://esm.sh/@supabase/supabase-js@2.45.4', () => ({ createClient: fakeCreateClient }));
vi.mock('https://deno.land/std@0.224.0/http/server.ts', () => ({ serve: (fn: (req: Request) => Promise<Response>) => { h.handler = fn; } }));

const ENV: Record<string, string> = { SUPABASE_URL: 'https://example.test', SUPABASE_ANON_KEY: 'public-key', SUPABASE_SERVICE_ROLE_KEY: 'service-key', RESEND_API_KEY: 'mail-key' };
// Loaded by a path held in a variable: the app's typecheck must not follow it into Deno code.
const FUNCTION_MODULE = '../../supabase/functions/admin-invite-manage/index';
const SRC = readFileSync('supabase/functions/admin-invite-manage/index.ts', 'utf8');

const future = () => new Date(Date.now() + 86_400_000).toISOString();
const past = () => new Date(Date.now() - 86_400_000).toISOString();
const row = (over: Record<string, unknown> = {}) => ({ id: 'inv-1', email: 'new@clbhouz.test', invited_user_id: 'invitee-1', role: 'limited', token: 'tok-abc', status: 'pending', accepted_at: null, expires_at: past(), ...over });
let fetchSpy: ReturnType<typeof vi.fn>;
const resend = () => h.handler!(new Request('https://example.test/functions/v1/admin-invite-manage', {
  method: 'POST', headers: { Authorization: 'Bearer admin', 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'resend_invite', id: 'inv-1' }),
}));
const mailsSent = () => fetchSpy.mock.calls.filter(([url]) => String(url).includes('api.resend.com')).length;
const refused = async (expectUpdate: boolean) => {
  const res = await resend();
  expect(res.status).toBe(409);
  expect(await res.json()).toEqual({ error: 'This invitation is no longer pending' });
  expect(h.updates).toHaveLength(expectUpdate ? 1 : 0);
  expect(h.inserts).toEqual([]);
  expect(mailsSent()).toBe(0);
};

beforeEach(async () => {
  h.current = row(); h.updated = row();
  h.updates.length = 0; h.inserts.length = 0;
  fetchSpy = vi.fn(async () => new Response(JSON.stringify({ id: 'mail-1' }), { status: 200 }));
  vi.resetModules();
  vi.stubGlobal('Deno', { env: { get: (k: string) => ENV[k] } });
  vi.stubGlobal('fetch', fetchSpy);
  await import(/* @vite-ignore */ FUNCTION_MODULE);
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('Brief 250: resend_invite refuses an invitation that is no longer pending', () => {
  it('(a) a revoked invitation is refused with 409 and sends no email', async () => {
    h.current = row({ status: 'revoked' });
    await refused(false);
  });
  it('(b) an expired invitation is refused with 409 and sends no email', async () => {
    h.current = row({ status: 'expired' });
    await refused(false);
  });
  it('(c) a pending invitation still resends, with the same token and a new expiry', async () => {
    const before = Date.now();
    const res = await resend();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.invitation.token).toBe('tok-abc');
    expect(body.email_sent).toBe(true);
    expect(h.updates).toHaveLength(1);
    const { row: written, filters } = h.updates[0];
    expect(Object.keys(written).sort()).toEqual(['expires_at', 'updated_at']);
    const expiry = Date.parse(String(written.expires_at));
    expect(expiry).toBeGreaterThanOrEqual(before + 7 * 86_400_000);
    expect(expiry).toBeLessThanOrEqual(Date.now() + 7 * 86_400_000);
    expect(body.invitation.expires_at).toBe(written.expires_at);
    expect(filters).toEqual([['eq', 'id', 'inv-1'], ['is', 'accepted_at', null], ['eq', 'status', 'pending']]);
    expect(h.inserts.map((i) => i.table)).toEqual(['notifications']);
    expect((h.inserts[0].row.data as Record<string, unknown>).token).toBe('tok-abc');
    expect(mailsSent()).toBe(1);
    const mail = JSON.parse(String((fetchSpy.mock.calls.find(([url]) => String(url).includes('api.resend.com'))![1] as RequestInit).body));
    expect(mail.text).toContain('token=tok-abc');
  });
  it('(d) an update that returns no row gives 409 and sends no email', async () => {
    h.updated = null;
    await refused(true);
  });
  it('keeps the earlier answers: not found is 404, already accepted is 409 with its own words', async () => {
    h.current = null;
    const missing = await resend();
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: 'Invite not found' });
    h.current = row({ status: 'accepted', accepted_at: past() });
    const done = await resend();
    expect(done.status).toBe(409);
    expect(await done.json()).toEqual({ error: 'Invite already accepted' });
    expect(h.updates).toEqual([]);
    expect(mailsSent()).toBe(0);
  });
  it('the read asks for the status and the update is guarded on it', () => {
    const start = SRC.indexOf('if (action === "resend_invite")');
    const body = SRC.slice(start, SRC.indexOf('if (action === "list_invites")'));
    expect(body).toContain('.select("id, accepted_at, status")');
    expect(body).toMatch(/\.is\("accepted_at", null\)\s*\.eq\("status", "pending"\)\s*\.select\(\)\s*\.maybeSingle\(\)/);
    expect(body).not.toContain('.single()');
    expect(body.indexOf('if (!data)')).toBeLessThan(body.indexOf('notifyInvitee('));
  });
});
