/** Brief 243: the country flag sync answers only a full admin, before it does anything. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const h = vi.hoisted(() => ({
  user: null as { id: string; is_anonymous?: boolean } | null,
  fullAdmin: false,
  adminRpcError: null as unknown,
  created: [] as string[],
  getUser: [] as string[],
  rpc: [] as string[],
  from: [] as string[],
  invoke: [] as string[],
}));

function fakeCreateClient(_url: string, key: string) {
  h.created.push(key);
  return {
    auth: { getUser: async (jwt: string) => { h.getUser.push(jwt); return { data: { user: h.user }, error: h.user ? null : { message: 'bad token' } }; } },
    rpc: async (name: string) => { h.rpc.push(name); return { data: h.fullAdmin, error: h.adminRpcError }; },
    from: (table: string) => { h.from.push(table); return { upsert: async () => ({ error: null }) }; },
    functions: { invoke: async (name: string) => { h.invoke.push(name); return { data: null, error: { message: 'not reached' } }; } },
  };
}
vi.mock('https://esm.sh/@supabase/supabase-js@2', () => ({ createClient: fakeCreateClient }));
vi.mock('https://esm.sh/@supabase/supabase-js@2.45.4', () => ({ createClient: fakeCreateClient }));

const SRC = readFileSync('supabase/functions/upload-country-flags/index.ts', 'utf8');
const ENV: Record<string, string> = { SUPABASE_URL: 'https://example.test', SUPABASE_ANON_KEY: 'public-key', SUPABASE_SERVICE_ROLE_KEY: 'service-key' };

let handler: (req: Request) => Promise<Response>;
const FUNCTION_MODULE = '../../supabase/functions/upload-country-flags/index';
const fetchSpy = vi.fn(async (..._args: unknown[]) => new Response('nope', { status: 503, statusText: 'Service Unavailable' }));

async function load() {
  vi.resetModules();
  vi.stubGlobal('Deno', { env: { get: (k: string) => ENV[k] }, serve: (fn: typeof handler) => { handler = fn; } });
  vi.stubGlobal('fetch', fetchSpy);
  // Loaded by a path held in a variable: the app's typecheck must not follow it into Deno code.
  await import(/* @vite-ignore */ FUNCTION_MODULE);
}
const call = (headers: Record<string, string> = {}, method = 'POST') =>
  handler(new Request('https://example.test/functions/v1/upload-country-flags', { method, headers }));
const nothingDone = () => {
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(h.from).toEqual([]);
  expect(h.invoke).toEqual([]);
  expect(h.created).not.toContain('service-key');
};

beforeEach(async () => {
  Object.assign(h, { user: null, fullAdmin: false, adminRpcError: null });
  for (const k of ['created', 'getUser', 'rpc', 'from', 'invoke'] as const) h[k].length = 0;
  fetchSpy.mockClear();
  await load();
});

describe('Brief 243 item 1: upload-country-flags is full-admin only', () => {
  it('no sign-in is refused with 401 before any fetch or write', async () => {
    const res = await call();
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Unauthorized' });
    expect(h.getUser).toEqual([]);
    nothingDone();
  });
  it('the public key, or any token that is not a member, is refused with 401', async () => {
    for (const token of ['public-key', 'made-up']) {
      const res = await call({ Authorization: `Bearer ${token}` });
      expect(res.status).toBe(401);
    }
    expect(h.getUser).toEqual(['public-key', 'made-up']);
    expect(h.rpc).toEqual([]);
    nothingDone();
  });
  it('a signed-in member who is not a full admin is refused with 403 before any fetch or write', async () => {
    h.user = { id: 'member-1' };
    const res = await call({ Authorization: 'Bearer member-token' });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'Forbidden' });
    expect(h.rpc).toEqual(['admin_is_full']);
    nothingDone();
  });
  it('a guest session, and a failed admin read, are refused with 403', async () => {
    h.user = { id: 'guest-1', is_anonymous: true };
    h.fullAdmin = true;
    expect((await call({ Authorization: 'Bearer guest-token' })).status).toBe(403);
    h.user = { id: 'member-1' };
    h.adminRpcError = { message: 'down' };
    expect((await call({ Authorization: 'Bearer member-token' })).status).toBe(403);
    nothingDone();
  });
  it('a full admin gets past the check and the function carries on as before', async () => {
    h.user = { id: 'admin-1' };
    h.fullAdmin = true;
    const res = await call({ Authorization: 'Bearer admin-token' });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toBe('https://api.github.com/repos/catamphetamine/country-flag-icons/contents/flags/3x2');
    expect(res.status).toBe(500); // the stand-in GitHub answer is a failure
    expect(h.from).toEqual([]);
  });
  it('the preflight still answers without a sign-in', async () => {
    const res = await call({}, 'OPTIONS');
    expect(res.status).toBe(200);
    nothingDone();
  });
  it('source: the admin check comes first, straight after the preflight', () => {
    expect(SRC).toContain("import { requireAdmin } from '../_shared/callerAuth.ts';");
    const body = SRC.slice(SRC.indexOf('Deno.serve(async'));
    const gate = body.indexOf('const adminCaller = await requireAdmin(req, corsHeaders);');
    expect(gate).toBeGreaterThan(-1);
    expect(body.indexOf('if (adminCaller instanceof Response) return adminCaller;')).toBeGreaterThan(gate);
    expect(gate).toBeGreaterThan(body.indexOf("if (req.method === 'OPTIONS')"));
    expect(gate).toBeLessThan(body.indexOf('try {'));
    expect(body.slice(0, gate)).not.toMatch(/fetch\(|createClient\(|\.from\(|\.invoke\(|\.upsert\(/);
    expect(body.match(/requireAdmin\(/g)).toHaveLength(1);
  });
});
