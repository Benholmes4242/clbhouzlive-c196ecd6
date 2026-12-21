/** Brief 231: last code-scan follow-ups. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { liveFullAdmin, membershipLive } from '../../supabase/functions/_shared/adminLive';
import { checkImageBytes, MB, MEMBER_IMAGE_MAX_BYTES, MEMBER_IMAGE_TYPES } from '../../supabase/functions/_shared/uploadRules';
import { headshotCaller } from '../../supabase/functions/upload-player-headshot/headshotAuth';

const fn = (name: string) => readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');
const NOW = Date.parse('2026-12-21T12:00:00Z');
const PAST = '2026-12-20T12:00:00Z';
const FUTURE = '2027-01-20T12:00:00Z';

describe('Brief 231 item 1: expired admins, the four functions Brief 230 did not reach', () => {
  it('an expired full admin fails the shared rule; a live one passes', () => {
    expect(liveFullAdmin({ role: 'full', expires_at: PAST }, NOW)).toBe(false);
    expect(liveFullAdmin({ role: 'full', expires_at: FUTURE }, NOW)).toBe(true);
    expect(liveFullAdmin({ role: 'full', expires_at: null }, NOW)).toBe(true);
    expect(liveFullAdmin({ role: 'limited', expires_at: null }, NOW)).toBe(false);
  });
  it.each(['bypass-golfer-approval', 'verify-business-request-info'])(
    '%s reads the expiry, asks the shared rule and answers 403 before reading the request', (name) => {
      const src = fn(name);
      expect(src).toContain("import { liveFullAdmin } from '../_shared/adminLive.ts';");
      expect(src).toContain('.select("role, expires_at")');
      expect(src).toContain('return liveFullAdmin(data);');
      expect(src).not.toContain('["full", "limited"].includes(data.role)');
      expect(src).not.toContain('data.role === "full"');
      const gate = src.indexOf('(adminUserId))) {');
      expect(gate).toBeGreaterThan(-1);
      expect(src.indexOf('status: 403', gate)).toBeLessThan(src.indexOf('await req.json()'));
    });
  it('bypass-golfer-approval keeps its Brief 230 not-your-own refusal', () => {
    expect(fn('bypass-golfer-approval')).toContain('if (request.user_id === adminUserId) {');
  });
  it('verify-business-request-info still sends its result email with the internal secret', () => {
    const src = fn('verify-business-request-info');
    expect(src).toContain('x-internal-secret');
    expect(src).toContain('body: { request_id: request.id },');
  });
  it('admin-testlab-business-access: full and not expired, 403 before the request is read', () => {
    const src = fn('admin-testlab-business-access');
    expect(src).toContain(".select('role, expires_at')");
    const gate = src.indexOf('if (!liveFullAdmin(adminMembership)) {');
    expect(gate).toBeGreaterThan(-1);
    expect(src.indexOf('status: 403', gate)).toBeLessThan(src.indexOf('await req.json()'));
    expect(src).not.toContain('if (!adminMembership) {');
  });
  it('upload-player-headshot keeps every role but refuses an expired membership', () => {
    expect(membershipLive({ role: 'limited', expires_at: null }, NOW)).toBe(true);
    expect(membershipLive({ role: 'moderator', expires_at: FUTURE }, NOW)).toBe(true);
    expect(membershipLive({ role: 'full', expires_at: PAST }, NOW)).toBe(false);
    const src = fn('upload-player-headshot');
    expect(src).toContain("import { membershipLive } from '../_shared/adminLive.ts';");
    expect(src).toContain(".select('expires_at').eq('user_id', userId).maybeSingle();");
    expect(src).toContain('if (expiryError || !expiry) return false;');
    expect(src).toContain('return membershipLive({ role: adminMembership.role, expires_at: expiry.expires_at });');
    expect(src).not.toContain('return !!adminMembership;');
    expect(src.indexOf('return membershipLive(')).toBeLessThan(src.indexOf('req.formData('));
  });
  it('an expired admin gets 403 from the headshot caller check, a live one passes, no sign-in gets 401', async () => {
    const user = async (t: string) => (t === 'none' ? null : 'u1');
    const rule = (expires_at: string | null) => async () => membershipLive({ role: 'full', expires_at }, NOW);
    expect(await headshotCaller('Bearer a', user, rule(PAST))).toEqual({ ok: false, status: 403, error: 'Admin access required' });
    expect(await headshotCaller('Bearer a', user, rule(FUTURE))).toEqual({ ok: true, userId: 'u1' });
    expect(await headshotCaller(null, user, rule(null))).toEqual({ ok: false, status: 401, error: 'Unauthorized' });
  });
});

describe('Brief 231 items 2 and 3: stream-backup and audio-proxy are server-or-admin only', () => {
  it.each(['stream-backup', 'audio-proxy'])('%s checks the caller after the preflight and before any work', (name) => {
    const src = fn(name);
    expect(src).toContain("import { internalOrAdmin } from '../_shared/callerAuth.ts';");
    const body = src.slice(src.search(/\n(Deno\.)?serve\(/));
    const gate = body.indexOf('const adminDenied = await internalOrAdmin(req, corsHeaders);');
    expect(gate).toBeGreaterThan(body.indexOf('OPTIONS'));
    expect(body.indexOf('if (adminDenied) return adminDenied;')).toBeGreaterThan(gate);
    expect(gate).toBeLessThan(body.indexOf('try {'));
    expect(body.slice(gate).match(/await fetch\(/g)?.length ?? 0).toBeGreaterThan(0);
    expect(body.slice(0, gate)).not.toMatch(/fetch\(|searchParams\.get|createClient\(/);
  });
  it('the shared guard answers 401 with no valid sign-in and 403 to a signed-in non-admin', () => {
    const src = readFileSync('supabase/functions/_shared/callerAuth.ts', 'utf8');
    const either = src.slice(src.indexOf('export async function internalOrAdmin('));
    expect(either).toContain('if (isInternalOrServiceRole(req)) return null;');
    expect(either).toContain('const admin = await requireAdmin(req, corsHeaders);');
    const admin = src.slice(src.indexOf('export async function requireAdmin('), src.indexOf('export async function requireAdminRole('));
    expect(admin).toContain('if (!caller) return unauthorized(corsHeaders);');
    expect(admin).toContain('if (caller.isAnonymous || !(await isFullAdmin(caller))) return forbidden(corsHeaders);');
  });
});

describe('Brief 231 item 4: process-image checks the bytes before storing', () => {
  it('a .html file is refused with 415', () => {
    const html = new TextEncoder().encode('<!doctype html><html><body><script>alert(1)</script></body></html>');
    expect(checkImageBytes(html, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: false, status: 415, error: 'File type not allowed' });
  });
  it('a 25 MB file is refused with 413, even with a real image header', () => {
    const big = new Uint8Array(25 * MB);
    big.set([0xff, 0xd8, 0xff, 0xe0]);
    expect(checkImageBytes(big, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: false, status: 413, error: 'File too large' });
  });
  it('the six image types pass and the limit is 20 MB', () => {
    expect([...MEMBER_IMAGE_TYPES].sort()).toEqual(['image/gif', 'image/heic', 'image/heif', 'image/jpeg', 'image/png', 'image/webp']);
    expect(MEMBER_IMAGE_MAX_BYTES).toBe(20 * MB);
    const jpeg = new Uint8Array(64); jpeg.set([0xff, 0xd8, 0xff, 0xe0]);
    expect(checkImageBytes(jpeg, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: true, type: 'image/jpeg' });
  });
  it('the check sits after the allowed-address fetch and before anything is built or stored', () => {
    const src = fn('process-image');
    const check = src.indexOf('const imageCheck = checkImageBytes(new Uint8Array(imageBuffer), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES);');
    expect(check).toBeGreaterThan(src.indexOf('fetchAllowedMedia(originalUrl)'));
    expect(src.indexOf('return refuse(imageCheck.status, imageCheck.error);')).toBeGreaterThan(check);
    expect(check).toBeLessThan(src.indexOf('const base64Image = btoa('));
    expect(check).toBeLessThan(src.indexOf("method: 'PUT'"));
    expect(src).toContain('const mimeType = imageCheck.type;');
    expect(src).not.toContain("imageBlob.type || 'image/jpeg'");
    expect(src).toContain("if (!owned || (owned as any).posts?.user_id !== member.id) return refuse(403, 'Forbidden');");
    expect(src).toContain("if (!isAllowedMediaUrl(originalUrl)) return refuse(400, 'Media address not allowed');");
  });
});
