/**
 * Ben's note of 20 Dec 2026, 21:17: the shared sign-in helper, the System
 * notices list showing every audience, the permitted notice types, and the one
 * consent line for background retries. Source-level: structure, not wording.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ALERT_TYPES, alertSeverity } from '../../supabase/functions/_shared/adminAlertRules';
import { CONSENT_COPY } from '@/components/profile/handicap/whs/connect/consentCopy';

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('shared sign-in helper', () => {
  const src = code(read('supabase/functions/_shared/callerAuth.ts'));
  it('checks the token with getUser, which exists on the pinned client', () => {
    expect(src).toContain('client.auth.getUser(jwt)');
  });
  it('never calls getClaims, which the pinned client does not have', () => {
    expect(src).not.toContain('getClaims');
  });
  it('still refuses when the check errors or names no member', () => {
    expect(src).toContain('const sub = user?.id;');
    expect(src).toContain('if (error || !sub) return null;');
  });
});

describe('System notices list', () => {
  const src = code(read('supabase/functions/admin-alerts/index.ts'));
  it('shows every audience: the read never filters on it', () => {
    expect(src).not.toMatch(/audience/);
    expect(src).not.toMatch(/\.(eq|in|neq|filter)\(/);
  });
  it('stays full-admin only', () => {
    expect(src).toContain('requireAdmin(req, cors)');
  });
});

describe('permitted notice types', () => {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.ts$/.test(n) && !/[._]test\.ts$/.test(n) ? [p] : [];
  });
  const consts: Record<string, string> = {};
  const files = walk(join(process.cwd(), 'supabase/functions')).map((p) => readFileSync(p, 'utf8'));
  for (const s of files) for (const m of s.matchAll(/export const ([A-Z_]+_TYPE) = "([a-z_0-9]+)"/g)) consts[m[1]] = m[2];
  const written = new Set<string>();
  for (const s of files) {
    for (const m of s.matchAll(/from\(["']admin_notifications["']\)\s*\.insert\(\{\s*type:\s*("([a-z_0-9]+)"|([A-Z_]+))/g)) {
      written.add(m[2] ?? consts[m[3]]);
    }
  }
  it('finds the writers it is meant to cover', () => {
    expect(written.size).toBeGreaterThanOrEqual(6);
    expect(written.has(undefined as unknown as string)).toBe(false);
  });
  it('every type a server function writes is on the one list', () => {
    expect([...written].filter((t) => !(ALERT_TYPES as readonly string[]).includes(t))).toEqual([]);
  });
  it('the list carries the guard, sync failure and vault deletion types', () => {
    for (const t of ['definer_exposure_rose', 'whs_sync_failing', 'whs_sync_parked', 'vault_delete_failed']) {
      expect(ALERT_TYPES).toContain(t);
    }
  });
  it('every urgent type is on the list', () => {
    for (const t of ['whs_sync_failing', 'whs_sync_parked', 'vault_delete_failed', 'whs_connect_failed', 'whs_consent_failed', 'security_guard_finding']) {
      expect(alertSeverity(t)).toBe('urgent');
      expect(ALERT_TYPES).toContain(t);
    }
  });
  it('has no duplicates', () => {
    expect(new Set(ALERT_TYPES).size).toBe(ALERT_TYPES.length);
  });
});

describe('consent line for background retries', () => {
  const screen = code(read('src/components/profile/handicap/whs/connect/ConsentScreen.tsx'));
  const host = code(read('src/components/profile/handicap/whs/WhsConnectScreen.tsx'));
  it('is one non-empty line kept with the consent wording', () => {
    expect(typeof CONSENT_COPY.backgroundRetry).toBe('string');
    expect(CONSENT_COPY.backgroundRetry.length).toBeGreaterThan(0);
    expect(CONSENT_COPY.backgroundRetry).not.toContain('\n');
  });
  it('is off unless asked for, and sits after the sentence and before the links', () => {
    expect(screen).toContain('backgroundRetry = false');
    const tick = screen.indexOf('data-consent-tick');
    const line = screen.indexOf('data-consent-background-retry');
    const links = screen.indexOf('data-consent-links');
    expect(tick).toBeGreaterThan(-1);
    expect(line).toBeGreaterThan(tick);
    expect(links).toBeGreaterThan(line);
    expect(screen).toMatch(/\{backgroundRetry \? \(/);
  });
  it('nothing turns it on while background retries are not running', () => {
    expect(host).not.toContain('backgroundRetry');
  });
});
