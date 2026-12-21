import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* Ben, 21 Dec 2026: stale connect attempts are closed by a nightly job, and
   neither the job nor the cancel step takes the member from the request. */
const read = (p: string) => readFileSync(p, 'utf8');
const sweep = read('supabase/functions/whs-connect-sweep/index.ts');
const cancel = read('supabase/functions/whs-connect-cancel/index.ts');
const helper = read('supabase/functions/_shared/whsConnectAttempt.ts');
const code = (s: string) => s.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');

describe('the nightly close of abandoned connect attempts', () => {
  it('refuses any caller without the scheduled job secret before doing anything', () => {
    const body = code(sweep);
    expect(body.indexOf('cronAuthFailure(req)')).toBeGreaterThan(-1);
    expect(body.indexOf('if (denied) return denied')).toBeLessThan(body.indexOf('closeAbandonedAttempts('));
  });

  it('runs the one shared close and reads nothing from the request', () => {
    const body = code(sweep);
    expect(body).toContain('closeAbandonedAttempts(adminClient(), Date.now())');
    expect(body).not.toMatch(/req\.(json|text|formData)|searchParams|\.from\(/);
  });

  it('chooses rows by age and open state only', () => {
    const fn = helper.slice(helper.indexOf('export async function closeAbandonedAttempts'), helper.indexOf('export async function adoptConnectAttempt'));
    expect(fn).toContain('.eq("outcome", ATTEMPT_STARTED)');
    expect(fn).toContain('.lt("created_at", new Date(nowMs - ATTEMPT_ADOPT_WINDOW_MS).toISOString())');
    expect(fn).not.toMatch(/user_id|\.eq\("id"/);
  });
});

describe('who the cancel step acts for', () => {
  it('takes the member from the verified session, never from the request body', () => {
    const body = code(cancel);
    expect(body).toContain('caller.auth.getUser(auth.slice(7))');
    expect(body).toContain('cancelConnectAttempt(admin, user.id, parsed.data.attempt_id)');
    expect(body).toContain("z.object({ attempt_id: z.string().uuid() })");
    expect(body).not.toMatch(/user_id|userId/);
  });

  it('closes a row only when it belongs to that member and is still open', () => {
    const fn = helper.slice(helper.indexOf('async function closeOpenAttempt'), helper.indexOf('export async function cancelConnectAttempt'));
    expect(fn).toContain('.eq("id", attemptId)');
    expect(fn).toContain('.eq("user_id", userId)');
    expect(fn).toContain('.eq("outcome", ATTEMPT_STARTED)');
  });
});
