/**
 * Ben's ruling, 16 Dec 2026: a stored England Golf password that will not
 * delete. Disconnect first and regardless; retry in the background until it
 * is gone; tell the member in the app when it is; alert an admin when the
 * first retry cycle fails. Never lose track of the vault entry.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  destroyVaultSecret, recordPasswordDeletion, tryPasswordDeletion, retryPendingPasswordDeletions,
  isDueForRetry, memberIsOwedGoneNotice, VAULT_DELETE_ATTEMPTS, VAULT_RETRY_MIN_GAP_MS,
  PASSWORD_GONE_NOTIF_TYPE, PASSWORD_GONE_NOTICE, type PendingRow,
} from '../../supabase/functions/_shared/vaultDeletion';
import { PASSWORD_NOT_YET_REMOVED, passwordStillStored } from '@/components/profile/handicap/whs/connect/passwordRemovalCopy';

const NOW = Date.parse('2026-12-16T12:00:00Z');
const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');

/** A stand-in database: records every write, and a vault that fails N times. */
function fakeClient(opts: { vaultFailures?: number; rows?: PendingRow[]; tableMissing?: boolean; rpcThrows?: boolean; exists?: boolean | 'error'; deleteError?: string } = {}) {
  let failuresLeft = opts.vaultFailures ?? 0;
  const calls = { rpc: 0, inserts: [] as { table: string; row: any }[], updates: [] as { table: string; patch: any; where: [string, unknown] }[], upserts: [] as any[] };
  const client = {
    calls,
    rpc: async (name: string, _args: unknown) => {
      // The existence question. Absent from the stand-in unless a check sets it,
      // which is the state before Ben's statement has run.
      if (name === 'whs_vault_secret_exists') {
        if (opts.exists === undefined || opts.exists === 'error') return { data: null, error: { message: 'function does not exist' } };
        return { data: opts.exists, error: null };
      }
      calls.rpc++;
      if (opts.deleteError) return { error: { message: opts.deleteError } };
      if (opts.rpcThrows) throw new Error('network down');
      if (failuresLeft > 0) { failuresLeft--; return { error: { message: 'vault refused' } }; }
      return { error: null };
    },
    from: (table: string) => ({
      upsert: async (row: any) => { calls.upserts.push(row); return { error: opts.tableMissing ? { message: 'relation does not exist' } : null }; },
      insert: async (row: any) => { calls.inserts.push({ table, row }); return { error: null }; },
      update: (patch: any) => ({ eq: async (col: string, val: unknown) => { calls.updates.push({ table, patch, where: [col, val] }); return { error: null }; } }),
      select: () => ({ is: () => ({ order: () => ({ limit: async () => (opts.tableMissing ? { data: null, error: { message: 'relation does not exist' } } : { data: opts.rows ?? [], error: null }) }) }) }),
    }),
  };
  return client;
}

const row = (over: Partial<PendingRow> = {}): PendingRow => ({
  id: 'd1', vault_secret_id: 's1', user_id: 'u1', source: 'disconnect', attempts: 3, retry_cycles: 0,
  last_attempt_at: new Date(NOW - VAULT_RETRY_MIN_GAP_MS).toISOString(),
  member_told_pending: true, member_told_gone_at: null, admin_alerted_at: null, ...over,
});

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'warn').mockImplementation(() => {}); vi.spyOn(console, 'log').mockImplementation(() => {}); });

describe('one delete: it retries and reads the result', () => {
  it('a refused delete is tried three times and reported as not gone', async () => {
    const c = fakeClient({ vaultFailures: 99 });
    const r = await destroyVaultSecret(c, 's1', 'test');
    expect(VAULT_DELETE_ATTEMPTS).toBe(3);
    expect(c.calls.rpc).toBe(3);
    expect(r).toEqual({ gone: false, attempts: 3, error: 'vault refused' });
  });
  it('a delete that succeeds on the second try is gone', async () => {
    const c = fakeClient({ vaultFailures: 1 });
    expect(await destroyVaultSecret(c, 's1', 'test')).toEqual({ gone: true, attempts: 2, error: null });
  });
  it('a thrown error counts as a failure, not a success', async () => {
    const r = await destroyVaultSecret(fakeClient({ rpcThrows: true }), 's1', 'test');
    expect(r.gone).toBe(false);
  });
  it('the failure log carries the entry id and never a secret', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    await destroyVaultSecret(fakeClient({ vaultFailures: 99 }), 's1', 'test');
    const logged = JSON.parse(spy.mock.calls[0][0] as string);
    expect(Object.keys(logged).sort()).toEqual(['attempts', 'caller', 'detail', 'event', 'vault_secret_id']);
    expect(logged.event).toBe('vault_delete_failed');
  });
});

describe('already absent is done', () => {
  it('a delete that errors on a missing entry counts as gone, on the first call', async () => {
    const c = fakeClient({ deleteError: 'secret not found', exists: false });
    expect(await destroyVaultSecret(c, 's1', 'test')).toEqual({ gone: true, attempts: 1, error: null });
    expect(c.calls.rpc).toBe(1);
  });
  it('a delete that throws on a missing entry counts as gone', async () => {
    expect((await destroyVaultSecret(fakeClient({ rpcThrows: true, exists: false }), 's1', 'test')).gone).toBe(true);
  });
  it('the background retry terminates on an absent entry: gone, member told, no admin alert', async () => {
    const c = fakeClient({ rows: [row()], deleteError: 'secret not found', exists: false });
    const out = await retryPendingPasswordDeletions(c, NOW);
    expect(out).toMatchObject({ gone: 1, stillFailing: 0, membersTold: 1, adminsAlerted: 0 });
    expect(c.calls.updates[0].patch.gone_at).toBe(new Date(NOW).toISOString());
  });
  it('a delete that reports no error while the entry is still there is NOT gone', async () => {
    const c = fakeClient({ exists: true });
    const r = await destroyVaultSecret(c, 's1', 'test');
    expect(r.gone).toBe(false);
    expect(c.calls.rpc).toBe(3);
  });
  it('when existence cannot be read, the delete\'s own answer stands', async () => {
    expect((await destroyVaultSecret(fakeClient({ exists: 'error' }), 's1', 'test')).gone).toBe(true);
    expect((await destroyVaultSecret(fakeClient({ exists: 'error', deleteError: 'refused' }), 's1', 'test')).gone).toBe(false);
  });
  it('the existence question never asks for the secret itself', () => {
    const src = read('supabase/functions/_shared/vaultDeletion.ts');
    expect(src).not.toMatch(/vault_decrypt_secret|decrypted_secret/);
    const sql = read('.lovable/reports/vault-delete/sql/01-pending-password-deletions.sql');
    expect(sql).toMatch(/select exists \(select 1 from vault\.secrets s where s\.id = secret_id\)/);
    expect(sql).not.toMatch(/decrypted_secrets|\bs\.secret\b/);
  });
});

describe('the record', () => {
  it('holds the entry id, the member and the source', async () => {
    const c = fakeClient();
    expect(await recordPasswordDeletion(c, { vaultSecretId: 's1', userId: 'u1', source: 'disconnect' })).toBe(true);
    expect(c.calls.upserts).toEqual([{ vault_secret_id: 's1', user_id: 'u1', source: 'disconnect' }]);
  });
  it('a missing table returns false and does not throw, so the disconnect goes on', async () => {
    await expect(recordPasswordDeletion(fakeClient({ tableMissing: true }), { vaultSecretId: 's1', userId: 'u1', source: 'disconnect' })).resolves.toBe(false);
  });
  it('a first try that works marks it gone', async () => {
    const c = fakeClient();
    expect(await tryPasswordDeletion(c, { vaultSecretId: 's1', caller: 't', tellMember: true }, NOW)).toBe(true);
    expect(c.calls.updates[0].patch.gone_at).toBe(new Date(NOW).toISOString());
  });
  it('a first try that fails leaves it outstanding and notes the member was told', async () => {
    const c = fakeClient({ vaultFailures: 99 });
    expect(await tryPasswordDeletion(c, { vaultSecretId: 's1', caller: 't', tellMember: true }, NOW)).toBe(false);
    const patch = c.calls.updates[0].patch;
    expect(patch.gone_at).toBeUndefined();
    expect(patch).toMatchObject({ attempts: 3, last_error: 'vault refused', member_told_pending: true });
  });
});

describe('the background retry', () => {
  it('an entry tried within the last half hour is left alone', () => {
    expect(isDueForRetry({ last_attempt_at: new Date(NOW - VAULT_RETRY_MIN_GAP_MS + 1000).toISOString() }, NOW)).toBe(false);
    expect(isDueForRetry({ last_attempt_at: new Date(NOW - VAULT_RETRY_MIN_GAP_MS).toISOString() }, NOW)).toBe(true);
    expect(isDueForRetry({ last_attempt_at: null }, NOW)).toBe(true);
  });
  it('when it finally goes, the member is told in the app, once', async () => {
    const c = fakeClient({ rows: [row()] });
    const out = await retryPendingPasswordDeletions(c, NOW);
    expect(out).toMatchObject({ due: 1, gone: 1, stillFailing: 0, membersTold: 1, adminsAlerted: 0 });
    const notice = c.calls.inserts.find((i) => i.table === 'notifications')!.row;
    expect(notice).toMatchObject({ user_id: 'u1', type: PASSWORD_GONE_NOTIF_TYPE, title: PASSWORD_GONE_NOTICE.title, message: PASSWORD_GONE_NOTICE.message });
    expect(c.calls.updates[0].patch).toMatchObject({ gone_at: new Date(NOW).toISOString(), member_told_gone_at: new Date(NOW).toISOString(), retry_cycles: 1 });
  });
  it('a member who was never told it was pending gets no notice', () => {
    expect(memberIsOwedGoneNotice(row({ member_told_pending: false }))).toBe(false);
    expect(memberIsOwedGoneNotice(row({ member_told_gone_at: 'x' }))).toBe(false);
    expect(memberIsOwedGoneNotice(row({ source: 'delete-account' }))).toBe(false);
    expect(memberIsOwedGoneNotice(row({ user_id: null }))).toBe(false);
    expect(memberIsOwedGoneNotice(row())).toBe(true);
  });
  it('the first failed retry cycle alerts an admin and stays outstanding', async () => {
    const c = fakeClient({ rows: [row()], vaultFailures: 99 });
    const out = await retryPendingPasswordDeletions(c, NOW);
    expect(out).toMatchObject({ gone: 0, stillFailing: 1, membersTold: 0, adminsAlerted: 1 });
    const alert = c.calls.inserts.find((i) => i.table === 'admin_notifications')!.row;
    expect(alert.type).toBe('vault_delete_failed');
    expect(alert.metadata).toMatchObject({ vault_secret_id: 's1', source: 'disconnect' });
    expect(c.calls.inserts.some((i) => i.table === 'notifications')).toBe(false);
    const patch = c.calls.updates[0].patch;
    expect(patch.gone_at).toBeUndefined();
    expect(patch).toMatchObject({ attempts: 6, retry_cycles: 1, admin_alerted_at: new Date(NOW).toISOString() });
  });
  it('later failed cycles keep retrying without alerting again', async () => {
    const c = fakeClient({ rows: [row({ admin_alerted_at: 'earlier', retry_cycles: 4, attempts: 15 })], vaultFailures: 99 });
    const out = await retryPendingPasswordDeletions(c, NOW);
    expect(out.adminsAlerted).toBe(0);
    expect(c.calls.rpc).toBe(3);
    expect(c.calls.updates[0].patch).toMatchObject({ attempts: 18, retry_cycles: 5 });
  });
  it('a missing table or a fault never throws into the sync run', async () => {
    await expect(retryPendingPasswordDeletions(fakeClient({ tableMissing: true }), NOW)).resolves.toMatchObject({ due: 0 });
    await expect(retryPendingPasswordDeletions({ from: () => { throw new Error('boom'); } }, NOW)).resolves.toMatchObject({ due: 0 });
  });
});

describe('every removal path follows the order', () => {
  const paths: [string, string][] = [
    ['supabase/functions/disconnect-whs/index.ts', 'vault_secret_id: null'],
    // The connection rows are now removed by the shared erasure rule (rulings 1 and 2).
    ['supabase/functions/delete-whs-data/index.ts', 'eraseHandicapData(admin'],
    ['supabase/functions/delete-account/index.ts', 'eraseHandicapData(admin'],
  ];
  it.each(paths)('%s records first, forgets second, deletes third', (file, forget) => {
    const src = read(file);
    const record = src.indexOf('recordPasswordDeletion(admin');
    const forgets = src.indexOf(forget);
    const tries = src.indexOf('tryPasswordDeletion(admin');
    expect(record).toBeGreaterThan(-1);
    expect(forgets).toBeGreaterThan(record);
    expect(tries).toBeGreaterThan(forgets);
  });
  it.each(paths)('%s no longer calls the vault delete directly', (file) => {
    expect(read(file)).not.toMatch(/vault_delete_secret/);
  });
  it('disconnect and delete-data tell the app whether the password is gone', () => {
    expect(read('supabase/functions/disconnect-whs/index.ts')).toMatch(/password_removed: passwordRemoved/);
    expect(read('supabase/functions/delete-whs-data/index.ts')).toMatch(/password_removed: passwordRemoved/);
  });
  it.each(['supabase/functions/whs-sync-worker/index.ts', 'supabase/functions/sync-whs-due/index.ts'])('%s retries outstanding deletions before it can return early', (file) => {
    const src = read(file);
    const sweep = src.indexOf('await retryPendingPasswordDeletions(admin)');
    expect(sweep).toBeGreaterThan(-1);
    expect(sweep).toBeLessThan(src.indexOf('preAuthTokenProblem()'));
  });
});

describe('what the member is told', () => {
  it('only an explicit false means the password is still stored', () => {
    expect(passwordStillStored({ password_removed: false })).toBe(true);
    expect(passwordStillStored({ password_removed: true })).toBe(false);
    expect(passwordStillStored({})).toBe(false);
  });
  it('every member-facing line is still a placeholder for Ben to replace', () => {
    for (const s of [PASSWORD_NOT_YET_REMOVED, PASSWORD_GONE_NOTICE.title, PASSWORD_GONE_NOTICE.message]) expect(s.startsWith('[Placeholder')).toBe(true);
  });
});
