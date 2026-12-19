/**
 * Whole-day brief, 19 Dec 2026.
 *   - A password stored during a connect that fails is destroyed through the
 *     vault's own delete, never through a table delete that cannot reach it.
 *   - generate-course-mood-blurb refuses a caller without the internal secret
 *     before it reads anything.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('connect-whs never leaves a stored password behind', () => {
  const src = read('supabase/functions/connect-whs/index.ts');

  it('no clean-up goes through a table delete on the vault', () => {
    expect(src).not.toMatch(/from\("vault\.secrets"\)\s*\.delete\(/);
  });

  it('a connection that fails to save destroys the password it just stored', () => {
    const at = src.indexOf('if (insertErr || !connection)');
    expect(at).toBeGreaterThan(-1);
    expect(src.slice(at, at + 700)).toMatch(/deleteVaultSecret\(admin, vaultSecretId, "connect-whs:save-rollback"\)/);
  });

  it('an unexpected throw after the store destroys the password too', () => {
    const stored = src.indexOf('unsavedSecretId = vaultSecretId;');
    const caught = src.indexOf('deleteVaultSecret(admin, unsavedSecretId, "connect-whs:unhandled-rollback")');
    expect(stored).toBeGreaterThan(-1);
    expect(caught).toBeGreaterThan(stored);
  });

  it('the marker is cleared on every path where a connection holds the password or it was destroyed', () => {
    expect(src.match(/unsavedSecretId = null;/g)?.length).toBe(4);
  });
});

describe('generate-course-mood-blurb is internal only', () => {
  const src = read('supabase/functions/generate-course-mood-blurb/index.ts');

  it('checks the internal secret before the body is read or a client is made', () => {
    const gate = src.indexOf('requireInternalSecret(req, corsHeaders)');
    expect(gate).toBeGreaterThan(-1);
    expect(gate).toBeLessThan(src.indexOf('req.json()'));
    expect(gate).toBeLessThan(src.indexOf('createClient('));
    expect(src).toMatch(/if \(refused\) return refused;/);
  });

});
