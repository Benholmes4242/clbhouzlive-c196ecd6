/** Brief 249: accepting an admin invitation is refused once it, or its sender, is no longer good. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

type Row = Record<string, unknown>;
const h = vi.hoisted(() => ({
  handler: null as ((req: Request) => Promise<Response>) | null,
  actor: { id: 'invitee-1', email: 'new@clbhouz.test' } as { id: string; email: string } | null,
  invitation: null as Record<string, unknown> | null,
  senderMembership: null as Record<string, unknown> | null,
  senderProfile: null as Record<string, unknown> | null,
  membershipError: null as unknown,
  profileError: null as unknown,
  upserts: [] as { table: string; row: Record<string, unknown> }[],
  updates: [] as { table: string; row: Record<string, unknown> }[],
}));

function fakeCreateClient() {
  return {
    auth: { getUser: async () => ({ data: { user: h.actor }, error: h.actor ? null : { message: 'no session' } }) },
    from: (table: string) => {
      const read = () => {
        if (table === 'admin_invitations') return { data: h.invitation, error: null };
        if (table === 'admin_memberships') return { data: h.senderMembership, error: h.membershipError };
        if (table === 'user_profiles') return { data: h.senderProfile, error: h.profileError };
        return { data: null, error: null };
      };
      const chain: Row = {
        select: () => chain, eq: () => chain, gt: () => chain, is: () => chain,
        maybeSingle: async () => read(),
        upsert: async (row: Row) => { h.upserts.push({ table, row }); return { error: null }; },
        update: (row: Row) => { h.updates.push({ table, row }); return { eq: async () => ({ error: null }) }; },
      };
      return chain;
    },
  };
}
vi.mock('https://esm.sh/@supabase/supabase-js@2.45.4', () => ({ createClient: fakeCreateClient }));
vi.mock('https://deno.land/std@0.224.0/http/server.ts', () => ({ serve: (fn: (req: Request) => Promise<Response>) => { h.handler = fn; } }));

const ENV: Record<string, string> = { SUPABASE_URL: 'https://example.test', SUPABASE_ANON_KEY: 'public-key', SUPABASE_SERVICE_ROLE_KEY: 'service-key' };
// Loaded by a path held in a variable: the app's typecheck must not follow it into Deno code.
const FUNCTION_MODULE = '../../supabase/functions/admin-invite-manage/index';
const SRC = readFileSync('supabase/functions/admin-invite-manage/index.ts', 'utf8');

const future = () => new Date(Date.now() + 86_400_000).toISOString();
const past = () => new Date(Date.now() - 86_400_000).toISOString();
const accept = () => h.handler!(new Request('https://example.test/functions/v1/admin-invite-manage', {
  method: 'POST', headers: { Authorization: 'Bearer member', 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'accept_invite', token: 'tok' }),
}));
const refused = async () => {
  const res = await accept();
  expect(res.status).toBe(410);
  expect(await res.json()).toEqual({ error: 'This invitation is no longer valid' });
  expect(h.upserts).toEqual([]);
  expect(h.updates).toEqual([]);
};

beforeEach(async () => {
  Object.assign(h, {
    actor: { id: 'invitee-1', email: 'new@clbhouz.test' },
    invitation: { id: 'inv-1', token: 'tok', status: 'pending', role: 'limited', invited_by: 'sender-1', invited_user_id: 'invitee-1', email: null, accepted_at: null, expires_at: future() },
    senderMembership: { role: 'full', expires_at: null },
    senderProfile: { is_suspended: false, suspended_until: null },
    membershipError: null, profileError: null,
  });
  h.upserts.length = 0; h.updates.length = 0;
  vi.resetModules();
  vi.stubGlobal('Deno', { env: { get: (k: string) => ENV[k] } });
  await import(/* @vite-ignore */ FUNCTION_MODULE);
});

describe('Brief 249: accept_invite checks the invitation and its sender', () => {
  it('accepts a pending invitation from a current full admin and marks it accepted', async () => {
    const res = await accept();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, role: 'limited' });
    expect(h.upserts).toHaveLength(1);
    expect(h.upserts[0].table).toBe('admin_memberships');
    expect(h.upserts[0].row).toMatchObject({ user_id: 'invitee-1', role: 'limited', granted_by: 'sender-1' });
    expect(h.updates).toHaveLength(1);
    expect(h.updates[0].table).toBe('admin_invitations');
    expect(h.updates[0].row.status).toBe('accepted');
    expect(typeof h.updates[0].row.accepted_at).toBe('string');
  });
  it('a full admin sender whose membership ends in the future still counts', async () => {
    h.senderMembership = { role: 'full', expires_at: future() };
    expect((await accept()).status).toBe(200);
  });
  it('a suspension that has already ended does not block', async () => {
    h.senderProfile = { is_suspended: true, suspended_until: past() };
    expect((await accept()).status).toBe(200);
  });
  it('a sender with no profile row is not treated as suspended', async () => {
    h.senderProfile = null;
    expect((await accept()).status).toBe(200);
  });

  it.each(['revoked', 'cancelled', 'expired', ''])('refuses an invitation whose status is %j', async (status) => {
    h.invitation!.status = status;
    await refused();
  });
  it('refuses when the sender is now a limited admin', async () => {
    h.senderMembership = { role: 'limited', expires_at: null };
    await refused();
  });
  it('refuses when the sender\'s full membership has expired', async () => {
    h.senderMembership = { role: 'full', expires_at: past() };
    await refused();
  });
  it('refuses when the sender has no membership', async () => {
    h.senderMembership = null;
    await refused();
  });
  it('refuses when the sender is suspended with no end date', async () => {
    h.senderProfile = { is_suspended: true, suspended_until: null };
    await refused();
  });
  it('refuses when the sender is suspended until a future date', async () => {
    h.senderProfile = { is_suspended: true, suspended_until: future() };
    await refused();
  });
  it('refuses when either sender read fails', async () => {
    h.membershipError = { message: 'down' };
    await refused();
    h.membershipError = null; h.profileError = { message: 'down' };
    await refused();
  });

  it('keeps the existing checks: no invitation, already accepted, another account', async () => {
    h.invitation = null;
    expect((await accept()).status).toBe(404);
    h.invitation = { id: 'inv-1', status: 'accepted', role: 'limited', invited_by: 'sender-1', invited_user_id: 'invitee-1', accepted_at: past(), expires_at: future() };
    const again = await accept();
    expect(again.status).toBe(400);
    expect(await again.json()).toEqual({ error: 'Invitation already accepted' });
    h.invitation = { id: 'inv-1', status: 'pending', role: 'limited', invited_by: 'sender-1', invited_user_id: 'someone-else', accepted_at: null, expires_at: future() };
    expect((await accept()).status).toBe(403);
    expect(h.upserts).toEqual([]);
  });
  it('the sender checks sit before the role is granted, and expiry is still read', () => {
    const start = SRC.indexOf('if (action === "accept_invite")');
    const body = SRC.slice(start);
    expect(body.indexOf('inv.status !== "pending"')).toBeGreaterThan(0);
    expect(body.indexOf('inv.status !== "pending"')).toBeLessThan(body.indexOf('.upsert('));
    expect(body.indexOf('is_suspended')).toBeLessThan(body.indexOf('.upsert('));
    expect(body).toContain('.gt("expires_at"');
  });
});
