/**
 * Ben's ruling, 19 Dec 2026: every path that removes a stored England Golf
 * password reads the answer and fails loudly. Two deleted accounts had their
 * passwords left in the vault because a refused delete said nothing.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
const connect = read('supabase/functions/connect-whs/index.ts');
const disconnect = read('supabase/functions/disconnect-whs/index.ts');
const deleteData = read('supabase/functions/delete-whs-data/index.ts');
const deleteAccount = read('supabase/functions/delete-account/index.ts');

describe('a failed connection read is never treated as no connection', () => {
  it('disconnect stops with an error before saying already disconnected', () => {
    const err = disconnect.indexOf('if (connErr)');
    const none = disconnect.indexOf('if (!conn)');
    expect(err).toBeGreaterThan(-1);
    expect(err).toBeLessThan(none);
    expect(disconnect.slice(err, none)).toMatch(/status: 500/);
  });
  it('delete my handicap data stops before anything is recorded or erased', () => {
    const err = deleteData.indexOf('if (connsErr)');
    expect(err).toBeGreaterThan(-1);
    expect(err).toBeLessThan(deleteData.indexOf('recordPasswordDeletion(admin'));
    expect(err).toBeLessThan(deleteData.indexOf('eraseHandicapData(admin'));
    expect(deleteData.slice(err, err + 500)).toMatch(/status: 500/);
  });
  it('account deletion leaves the connection rows in place and tells an admin', () => {
    const err = deleteAccount.indexOf('if (connsErr)');
    const erase = deleteAccount.indexOf('eraseHandicapData(admin, targetId');
    expect(err).toBeGreaterThan(-1);
    expect(err).toBeLessThan(erase);
    const block = deleteAccount.slice(err, erase);
    expect(block).toContain("from('admin_notifications').insert");
    expect(block).toMatch(/throw new Error\(/);
  });
});

describe('a password connect could not remove is recorded for retry', () => {
  it('every one of the five clean-ups records the entry when the delete fails', () => {
    for (const caller of ['swap-rollback', 'swap-old', 'save-rollback', 'consent-rollback', 'unhandled-rollback']) {
      const at = connect.indexOf(`"connect-whs:${caller}"`);
      expect(at, caller).toBeGreaterThan(-1);
      const line = connect.slice(connect.lastIndexOf('\n', at), connect.indexOf('\n', at));
      expect(line, caller).toMatch(/if \(!\(await deleteVaultSecret\(/);
      expect(line, caller).toMatch(/recordPasswordDeletion\(admin, \{/);
    }
  });
  it('no clean-up calls the delete without reading its answer', () => {
    const bare = connect.split('\n').filter((l) => /^\s*await deleteVaultSecret\(/.test(l));
    expect(bare).toEqual([]);
  });
  it('the old password after signing in again is recorded as a swap', () => {
    expect(connect).toMatch(/"connect-whs:swap-old"\)\)\) await recordPasswordDeletion\(admin, \{ vaultSecretId: existing\.vault_secret_id as string, userId: user\.id, source: "connect-swap" \}\)/);
  });
});
