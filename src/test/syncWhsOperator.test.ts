/**
 * sync-whs-one: a vault-held secret as an alternative to a member session
 * (Ben, 23 Dec 2026). The operator path is run for real against a stand-in
 * database; index.ts is checked by its source because it needs Deno.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  LOG_TABLE, SECRET_HEADER, SECRET_READ, operatorSync, sameSecret, type SyncRunResult,
} from '../../supabase/functions/sync-whs-one/operator';

const SECRET = ['test', 'only', 'value'].join('-');
const MEMBER = '11111111-2222-4333-8444-555555555555';
const OTHER = '99999999-2222-4333-8444-555555555555';

interface Conn { id: string; user_id: string; deleted_at: string | null; last_sync_status: string | null; [k: string]: unknown }
interface World {
  secret: string | null;
  secretError?: boolean;
  connections: Conn[];
  logs: Array<Record<string, unknown>>;
  logInsertFails?: boolean;
  rpcCalls: string[];
  tablesTouched: string[];
}

function fakeAdmin(w: World) {
  return {
    rpc: async (name: string) => {
      w.rpcCalls.push(name);
      if (w.secretError) return { data: null, error: { message: 'x' } };
      return { data: w.secret, error: null };
    },
    from(table: string) {
      w.tablesTouched.push(table);
      const filters: Array<(r: Record<string, unknown>) => boolean> = [];
      let mode: 'select' | 'insert' | 'update' = 'select';
      let payload: Record<string, unknown> = {};
      const rows = (): Array<Record<string, unknown>> => (table === LOG_TABLE ? w.logs : w.connections.map((c) => Object.assign(c, { provider: c.provider ?? 'england_golf' }))).filter((r) => filters.every((f) => f(r)));
      const run = () => {
        if (mode === 'insert') {
          if (w.logInsertFails) return { data: null, error: { message: 'x' } };
          const row = { id: `log-${w.logs.length + 1}`, ...payload };
          w.logs.push(row);
          return { data: row, error: null };
        }
        if (mode === 'update') {
          for (const r of rows()) Object.assign(r, payload);
          return { data: null, error: null };
        }
        return { data: rows(), error: null };
      };
      const b: Record<string, unknown> = {
        select: () => b,
        insert: (v: Record<string, unknown>) => { mode = 'insert'; payload = v; return b; },
        update: (v: Record<string, unknown>) => { mode = 'update'; payload = v; return b; },
        eq: (c: string, v: unknown) => { filters.push((r) => r[c] === v); return b; },
        is: (c: string, v: unknown) => { filters.push((r) => (r[c] ?? null) === v); return b; },
        not: (c: string, _op: string, v: unknown) => { filters.push((r) => (r[c] ?? null) !== v); return b; },
        limit: () => b,
        single: async () => run(),
        maybeSingle: async () => { const r = run(); return { data: Array.isArray(r.data) ? r.data[0] ?? null : r.data, error: r.error }; },
        then: (ok: (v: unknown) => unknown) => Promise.resolve(run()).then(ok),
      };
      return b;
    },
  };
}

const world = (over: Partial<World> = {}): World => ({
  secret: SECRET,
  connections: [{ id: 'conn-1', user_id: MEMBER, deleted_at: null, last_sync_status: 'ok' }],
  logs: [], rpcCalls: [], tablesTouched: [], ...over,
});
const request = (headers: Record<string, string>, body?: unknown) =>
  new Request('https://x.test/sync-whs-one', { method: 'POST', headers, body: body === undefined ? undefined : JSON.stringify(body) });
const ok = (n: number): SyncRunResult => ({ status: 200, body: { ok: true }, newRounds: n });

async function call(w: World, headers: Record<string, string>, body?: unknown, run = vi.fn(async () => ok(0))) {
  const res = await operatorSync(request(headers, body), () => fakeAdmin(w), run);
  return { res, run, json: res ? JSON.parse(await res.text()) : null };
}

beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); });

describe('who counts as the operator', () => {
  it('no secret header: not an operator, and nothing is read or written', async () => {
    const w = world();
    const { res, run } = await call(w, {}, { user_id: MEMBER });
    expect(res).toBeNull();
    expect(w.rpcCalls).toEqual([]);
    expect(w.tablesTouched).toEqual([]);
    expect(run).not.toHaveBeenCalled();
  });

  it.each([
    ['a prefix of the secret', SECRET.slice(0, -1)],
    ['the secret with more after it', `${SECRET}x`],
    ['an empty value', ''],
    ['a different case', SECRET.toUpperCase()],
  ])('%s is refused: no record, no sync, one log line without the value', async (_n, sent) => {
    const w = world();
    const { res, run } = await call(w, { [SECRET_HEADER]: sent }, { user_id: MEMBER });
    expect(res).toBeNull();
    expect(w.logs).toEqual([]);
    expect(w.tablesTouched).toEqual([]);
    expect(run).not.toHaveBeenCalled();
    const lines = (console.warn as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) => String(c[0]));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain('secret_refused');
    expect(lines[0]).not.toContain(SECRET);
    if (sent) expect(lines[0]).not.toContain(sent);
  });

  it('the comparison is whole-string', () => {
    expect(sameSecret(SECRET, SECRET)).toBe(true);
    expect(sameSecret(SECRET.slice(0, 5), SECRET)).toBe(false);
    expect(sameSecret(`${SECRET} `, SECRET)).toBe(false);
  });

  it.each([
    ['the vault read fails', { secretError: true }],
    ['the vault holds nothing', { secret: null }],
    ['the vault holds an empty value', { secret: '' }],
  ])('%s: refused for everyone, even an empty header', async (_n, over) => {
    for (const sent of [SECRET, '']) {
      const w = world(over as Partial<World>);
      const { res, run, json } = await call(w, { [SECRET_HEADER]: sent }, { user_id: MEMBER });
      expect(res?.status).toBe(500);
      expect(json.ran).toBe(false);
      expect(w.tablesTouched).toEqual([]);
      expect(run).not.toHaveBeenCalled();
    }
  });

  it('the secret is read from the vault function on every call', async () => {
    const w = world();
    await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect(w.rpcCalls).toEqual([SECRET_READ, SECRET_READ]);
    expect(SECRET_READ).toBe('get_sync_whs_one_secret');
  });
});

describe('a valid secret syncs the named member', () => {
  it('runs the sync for that member\'s live connection and reports it', async () => {
    const w = world({ connections: [
      { id: 'conn-other', user_id: OTHER, deleted_at: null, last_sync_status: 'ok' },
      { id: 'conn-1', user_id: MEMBER, deleted_at: null, last_sync_status: 'error' },
    ] });
    const run = vi.fn(async (_a: unknown, conn: Conn) => { conn.last_sync_status = 'ok'; return ok(3); });
    const { res, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER }, run as never);
    expect(res?.status).toBe(200);
    expect(run).toHaveBeenCalledTimes(1);
    expect(run.mock.calls[0][1].id).toBe('conn-1');
    expect(json).toEqual({ ran: true, new_rounds: 3, last_sync_status: 'ok', outcome: 'synced', message: 'Sync ran. 3 new rounds.' });
  });

  it('there is no one-hour rule: a connection attempted a minute ago still runs', async () => {
    const w = world({ connections: [{ id: 'conn-1', user_id: MEMBER, deleted_at: null, last_sync_status: 'ok',
      last_attempted_at: new Date(Date.now() - 60_000).toISOString(), last_synced_at: new Date(Date.now() - 60_000).toISOString() }] });
    const { run, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect(run).toHaveBeenCalledTimes(1);
    expect(json.ran).toBe(true);
  });

  it('the record is opened before the sync and closed with the result', async () => {
    const w = world();
    const run = vi.fn(async () => { expect(w.logs).toHaveLength(1); expect(w.logs[0].outcome).toBe('started'); return ok(1); });
    await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER }, run);
    expect(w.logs).toHaveLength(1);
    expect(w.logs[0]).toMatchObject({ requested_user_id: MEMBER, outcome: 'synced', new_rounds: 1, last_sync_status: 'ok', connection_id: 'conn-1' });
    expect(typeof w.logs[0].finished_at).toBe('string');
  });

  it('no record, no sync', async () => {
    const w = world({ logInsertFails: true });
    const { res, run, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect(res?.status).toBe(500);
    expect(json.ran).toBe(false);
    expect(run).not.toHaveBeenCalled();
    expect(w.tablesTouched).toEqual([LOG_TABLE]);
  });

  it.each([
    ['eg_connection_refreshing', 503, 'token_refreshing'],
    ['credentials_invalid', 401, 'credentials_invalid'],
    ['eg_unavailable', 503, 'eg_unavailable'],
    ['decrypt_failed', 500, 'decrypt_failed'],
    ['sync_failed', 500, 'sync_failed'],
  ])('a sync that ends %s is reported and recorded as it ended', async (error, status, outcome) => {
    const w = world();
    const run = vi.fn(async (): Promise<SyncRunResult> => ({ status, body: { ok: false, error }, newRounds: null }));
    const { res, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER }, run);
    expect(res?.status).toBe(status);
    expect(json).toMatchObject({ ran: false, new_rounds: null, outcome });
    expect(json.message.length).toBeGreaterThan(0);
    expect(w.logs[0]).toMatchObject({ outcome, connection_id: 'conn-1' });
  });

  it('a sync that throws is closed as failed, never left started', async () => {
    const w = world();
    const { res } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER }, vi.fn(async () => { throw new Error('x'); }));
    expect(res?.status).toBe(500);
    expect(w.logs[0].outcome).toBe('sync_failed');
  });
});

describe('connections that must not be fetched', () => {
  it('parked: says so, recorded, no sync', async () => {
    const w = world({ connections: [{ id: 'conn-1', user_id: MEMBER, deleted_at: null, last_sync_status: 'parked' }] });
    const { res, run, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect(res?.status).toBe(409);
    expect(json).toMatchObject({ ran: false, outcome: 'parked', last_sync_status: 'parked' });
    expect(json.message).toMatch(/parked/);
    expect(run).not.toHaveBeenCalled();
    expect(w.logs[0]).toMatchObject({ outcome: 'parked', connection_id: 'conn-1' });
  });

  it('deleted: says so, recorded, no sync', async () => {
    const w = world({ connections: [{ id: 'conn-1', user_id: MEMBER, deleted_at: '2026-12-01T00:00:00Z', last_sync_status: 'ok' }] });
    const { res, run, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect(res?.status).toBe(409);
    expect(json.outcome).toBe('deleted');
    expect(json.message).toMatch(/deleted/);
    expect(run).not.toHaveBeenCalled();
    expect(w.logs[0].outcome).toBe('deleted');
  });

  it('a live connection is used even when an older deleted one exists', async () => {
    const w = world({ connections: [
      { id: 'conn-old', user_id: MEMBER, deleted_at: '2026-12-01T00:00:00Z', last_sync_status: 'ok' },
      { id: 'conn-1', user_id: MEMBER, deleted_at: null, last_sync_status: 'ok' },
    ] });
    const { run } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect((run.mock.calls[0] as unknown[])[1]).toMatchObject({ id: 'conn-1' });
  });

  it('no connection at all: says so, recorded, no sync', async () => {
    const w = world({ connections: [] });
    const { res, run, json } = await call(w, { [SECRET_HEADER]: SECRET }, { user_id: MEMBER });
    expect(res?.status).toBe(404);
    expect(json.outcome).toBe('no_connection');
    expect(run).not.toHaveBeenCalled();
  });

  it.each([
    ['a malformed id', { user_id: 'not-an-id' }, 'not-an-id'],
    ['no id', {}, '(none)'],
    ['a number', { user_id: 42 }, '42'],
  ])('%s: refused, with what was sent kept in detail', async (_n, body, detail) => {
    const w = world();
    const { res, run, json } = await call(w, { [SECRET_HEADER]: SECRET }, body);
    expect(res?.status).toBe(400);
    expect(json.outcome).toBe('invalid_user_id');
    expect(run).not.toHaveBeenCalled();
    expect(w.logs[0]).toMatchObject({ requested_user_id: null, outcome: 'invalid_user_id', detail });
    expect(w.tablesTouched).toEqual([LOG_TABLE, LOG_TABLE]);
  });

  it('no body at all is the same refusal', async () => {
    const w = world();
    const { res } = await call(w, { [SECRET_HEADER]: SECRET });
    expect(res?.status).toBe(400);
    expect(w.logs[0].detail).toBe('(none)');
  });
});

describe('the member path is the one that was there', () => {
  const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const index = strip(readFileSync('supabase/functions/sync-whs-one/index.ts', 'utf8'));
  const operator = strip(readFileSync('supabase/functions/sync-whs-one/operator.ts', 'utf8'));
  const handler = index.slice(index.indexOf('Deno.serve('));

  it('the operator path is reached only when no member session is established', () => {
    expect(handler.match(/operatorSync\(/g)).toHaveLength(1);
    const guard = handler.indexOf('if (!user) {');
    const callAt = handler.indexOf('operatorSync(req, adminClient, runSync)');
    const refuse = handler.indexOf('not_authenticated');
    expect(guard).toBeGreaterThan(-1);
    expect(callAt).toBeGreaterThan(guard);
    expect(refuse).toBeGreaterThan(callAt);
    // The block ends in a return, so a signed-in member never falls into it.
    expect(handler.slice(guard, handler.indexOf('const admin = adminClient();'))).toMatch(/return reply\(\{ ok: false, error: "not_authenticated" \}, 401\);\s*\}\s*$/);
  });

  it('index.ts never looks at the secret header or the body', () => {
    expect(index).not.toMatch(/req\.(?:json|text|formData)\(/);
    expect(index).not.toContain('x-sync-secret');
    expect(index).not.toContain('SECRET_HEADER');
    expect(index).not.toMatch(/\.rpc\(/);
  });

  it('a browser cannot send the secret header', () => {
    const cors = index.slice(index.indexOf('const CORS_HEADERS'), index.indexOf('function reply'));
    expect(cors).not.toMatch(/sync-secret/i);
  });

  it('both paths run the one sync', () => {
    expect(index.match(/async function runSync\(/g)).toHaveLength(1);
    expect(index.match(/await fetchAndUpsertRounds\(/g)).toHaveLength(1);
    expect(index.match(/await egAuth\(/g)).toHaveLength(1);
    expect(handler).toContain('const result = await runSync(admin, conn);');
    expect(operator).not.toMatch(/egAuth|fetchAndUpsertRounds|decryptVaultSecret/);
  });

  it('the operator file reads the body once, after the secret is accepted, and the secret from nowhere but the vault', () => {
    expect(operator.match(/req\.(?:json|text|formData)\(/g)).toHaveLength(1);
    expect(operator.indexOf('req.json(')).toBeGreaterThan(operator.indexOf('if (!sameSecret(provided, expected))'));
    expect(operator).not.toMatch(/Deno\.env|process\.env|startsWith|substring|provided\.slice|expected\.slice|===\s*expected|expected\s*===/);
    expect(operator).toContain('timingSafeEqual(');
    expect(operator).toContain('isParked(conn.last_sync_status)');
  });

  it('the operator path never touches the cooldown', () => {
    expect(operator).not.toMatch(/last_attempted_at\.lt|openRefreshDecision|OPEN_REFRESH_AFTER_MS|x-whs-trigger/);
  });
});
