/** Brief 233: expired admins in eight more functions, two log leaks, the course quote. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { liveFullAdmin, membershipLive } from '../../supabase/functions/_shared/adminLive';

const fn = (name: string) => readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');
const NOW = Date.parse('2026-12-21T12:00:00Z');
const PAST = '2026-12-20T12:00:00Z';
const FUTURE = '2027-01-20T12:00:00Z';
/** Every console call in a file, each as the text of its argument list. */
const consoleCalls = (src: string) => src.match(/console\.\w+\((?:[^()]|\([^()]*\))*\)/g) ?? [];

describe('Brief 233 item 1: expired admins', () => {
  it('the shared rules refuse an expired row whatever its role', () => {
    for (const role of ['full', 'limited', 'moderator']) {
      expect(membershipLive({ role, expires_at: PAST }, NOW)).toBe(false);
      expect(membershipLive({ role, expires_at: FUTURE }, NOW)).toBe(true);
      expect(membershipLive({ role, expires_at: null }, NOW)).toBe(true);
    }
    expect(liveFullAdmin({ role: 'full', expires_at: PAST }, NOW)).toBe(false);
    expect(liveFullAdmin({ role: 'full', expires_at: null }, NOW)).toBe(true);
    expect(liveFullAdmin({ role: 'limited', expires_at: null }, NOW)).toBe(false);
    expect(membershipLive(null, NOW)).toBe(false);
  });
  it.each(['approve-course-claim', 'reject-course-claim', 'verify-business-approve', 'bypass-second-approval'])(
    '%s: full only, read with the expiry, 403 before the request is read', (name) => {
      const src = fn(name);
      expect(src).toContain("import { liveFullAdmin } from '../_shared/adminLive.ts';");
      expect(src).toContain('.select("role, expires_at")');
      expect(src).toContain('return liveFullAdmin(data);');
      expect(src).not.toContain('data.role === "full"');
      expect(src).not.toMatch(/super_admin|"moderator"/);
      const gate = src.indexOf('(adminUserId))) {');
      expect(gate).toBeGreaterThan(-1);
      expect(src.indexOf('status: 403', gate)).toBeLessThan(src.indexOf('await req.json()'));
    });
  it('message-media-sweep: the admin path is full and not expired; the internal secret path stays', () => {
    const src = fn('message-media-sweep');
    expect(src).toContain('.select("role, expires_at")');
    expect(src).toContain('return liveFullAdmin(m);');
    expect(src).not.toContain('m.role === "full"');
    expect(src).toContain('requireInternalSecret');
  });
  it('verify-golfer-decision: full or limited as before, and not expired', () => {
    const src = fn('verify-golfer-decision');
    expect(src).toContain('.select("role, expires_at")');
    expect(src).toContain("return membershipLive(data) && ['full', 'limited'].includes(data.role);");
    expect(src).toContain('if (!(await isAdmin(adminUserId))) return json({ ok: false, error: "Forbidden" }, 403);');
  });
  it('manage-player-headshot and fetch-college-logos: any role as before, and not expired', () => {
    const manage = fn('manage-player-headshot');
    expect(manage).toContain("from('admin_memberships')");
    expect(manage).toContain(".select('role, expires_at')");
    expect(manage).toContain("if (!membershipLive(membership)) throw new Error('Forbidden: admin access required');");
    expect(manage).not.toContain('if (!membership) throw');
    const logos = fn('fetch-college-logos');
    expect(logos).toContain(".select('role, expires_at')");
    expect(logos).toContain('return membershipLive(membership);');
    expect(logos).not.toContain('return !!membership;');
  });
  it('none of the eight still reads the role alone', () => {
    for (const name of ['approve-course-claim', 'reject-course-claim', 'verify-business-approve', 'message-media-sweep',
      'verify-golfer-decision', 'manage-player-headshot', 'fetch-college-logos', 'bypass-second-approval']) {
      expect(fn(name), name).not.toMatch(/\.select\((['"])role\1\)/);
    }
  });
});

describe('Brief 233 item 2: the old role names are gone from the shared check', () => {
  it('isPanelAdmin no longer exists', () => {
    const src = readFileSync('supabase/functions/_shared/callerAuth.ts', 'utf8');
    expect(src).not.toContain('isPanelAdmin');
    expect(src).not.toContain('super_admin');
  });
  it('both former users ask the database full-admin check as the caller', () => {
    const lookup = fn('lookup-user-by-email');
    expect(lookup).not.toContain('isPanelAdmin');
    expect(lookup).toContain('if (!(await isFullAdmin(caller))) {');
    expect(lookup.indexOf('isFullAdmin(caller)')).toBeLessThan(lookup.indexOf('req.json()'));
    const wrap = fn('generate-season-wrap');
    expect(wrap).not.toContain('isPanelAdmin');
    expect(wrap).toContain('if (caller.id !== userId && !(await isFullAdmin(caller))) {');
  });
});

describe('Brief 233 item 3: the domain code never reaches the log', () => {
  const src = fn('send-domain-verification-code');
  it('no console call is passed the code', () => {
    const calls = consoleCalls(src);
    expect(calls.length).toBeGreaterThan(0);
    // Fixed label text is allowed to contain the word; a value named code is not.
    for (const call of calls) expect(call.replace(/"[^"]*"|'[^']*'/g, '""')).not.toMatch(/\bcode\b|codeHash/);
    expect(src).not.toContain('code for testing');
  });
  it('a missing email key logs one fixed line and answers 503', () => {
    expect(src).toContain('console.error("[send-domain-verification-code] email key not set");');
    expect(src).toContain('return json(503, { error: "Email unavailable, try again later" });');
    expect(src.indexOf('email key not set')).toBeLessThan(src.indexOf('JSON.stringify({ success: true, verificationId: verification.id })'));
  });
});

describe('Brief 233 item 4: no visitor address in the site gate log', () => {
  const src = fn('secure-site-access');
  it('no console call names clientIP', () => {
    for (const call of consoleCalls(src)) expect(call).not.toContain('clientIP');
    expect(src).not.toMatch(/console\.[^\n]*clientIP/);
  });
  it('the attempt limits still use it, and domain, rid and the count are still logged', () => {
    expect(src.match(/\.eq\("ip", clientIP\)/g)).toHaveLength(2);
    expect(src).toContain('ip: clientIP,');
    expect(src).toContain('failures: ${failCount}');
    expect(src).toContain('domain: ${domain}, rid: ${rid}');
  });
});

describe('Brief 233 item 5: the course quote is full admins only for now', () => {
  it('the full-admin check sits after the member check and before the body is read', () => {
    const src = fn('generate-course-quote');
    const body = src.slice(src.indexOf('\nserve('));
    const member = body.indexOf('if (member instanceof Response) return member;');
    const gate = body.indexOf('if (!(await isFullAdmin(member))) return forbidden(corsHeaders);');
    expect(member).toBeGreaterThan(-1);
    expect(gate).toBeGreaterThan(member);
    expect(gate).toBeLessThan(body.indexOf('req.json('));
    expect(src).toContain("import { forbidden, isFullAdmin, requireMember } from '../_shared/callerAuth.ts';");
  });
});
