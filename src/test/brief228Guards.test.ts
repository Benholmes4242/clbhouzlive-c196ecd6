/** Brief 228: the shared guards every server function calls. Pure modules are
 * imported directly; expected values come from the brief's own words. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { requireInternalOrServiceRole, isInternalOrServiceRole, requireInternalSecret } from '../../supabase/functions/_shared/internalAuth';
import { escapeHtml } from '../../supabase/functions/_shared/escapeHtml';
import { isAllowedMediaUrl, fetchAllowedMedia, MediaUrlRefused, R2_MEDIA_HOSTS } from '../../supabase/functions/_shared/mediaUrl';
import { checkImageBytes, sniffImageType, ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES, MB } from '../../supabase/functions/_shared/uploadRules';
import { postVisibleTo, ownerVisibleTo, type Relation } from '../../supabase/functions/_shared/mediaAccess';

const cors = { 'Access-Control-Allow-Origin': '*' };
const env: Record<string, string | undefined> = {};
const req = (headers: Record<string, string> = {}) => new Request('https://x.test/fn', { method: 'POST', headers });

beforeEach(() => {
  env.INTERNAL_FN_SECRET = 'internal-value';
  env.SUPABASE_SERVICE_ROLE_KEY = 'service-value';
  env.SUPABASE_URL = 'https://project.supabase.co';
  delete env.R2_PUBLIC_BASE_URL;
  (globalThis as any).Deno = { env: { get: (k: string) => env[k] } };
});
afterEach(() => { delete (globalThis as any).Deno; });

describe('1a requireInternalOrServiceRole', () => {
  it('passes on the internal secret', () => {
    expect(requireInternalOrServiceRole(req({ 'x-internal-secret': 'internal-value' }), cors)).toBeNull();
  });
  it('passes on the service-role key as the Bearer token', () => {
    expect(requireInternalOrServiceRole(req({ Authorization: 'Bearer service-value' }), cors)).toBeNull();
  });
  it.each([
    ['no Authorization header', {}],
    ['the public app key', { Authorization: 'Bearer public-app-key', apikey: 'public-app-key' }],
    ['a member token', { Authorization: 'Bearer member.jwt.value' }],
    ['a wrong internal secret', { 'x-internal-secret': 'guess' }],
    ['an empty internal secret', { 'x-internal-secret': '' }],
    ['the internal secret sent as a Bearer token', { Authorization: 'Bearer internal-value' }],
    ['the service key sent as the internal secret', { 'x-internal-secret': 'service-value' }],
  ])('refuses %s with 401', (_name, headers) => {
    const res = requireInternalOrServiceRole(req(headers as Record<string, string>), cors);
    expect(res?.status).toBe(401);
    expect(isInternalOrServiceRole(req(headers as Record<string, string>))).toBe(false);
  });
  it('fails closed with 500 when the internal secret is not configured, even with the service key', () => {
    delete env.INTERNAL_FN_SECRET;
    expect(requireInternalOrServiceRole(req({ Authorization: 'Bearer service-value' }), cors)?.status).toBe(500);
    expect(requireInternalOrServiceRole(req({ 'x-internal-secret': '' }), cors)?.status).toBe(500);
  });
  it('never puts either value in a refusal', async () => {
    const res = requireInternalOrServiceRole(req({ 'x-internal-secret': 'guess' }), cors)!;
    const text = await res.text();
    expect(text).not.toContain('internal-value');
    expect(text).not.toContain('service-value');
  });
  it('the original guard is unchanged: the service key alone does not pass it', () => {
    expect(requireInternalSecret(req({ Authorization: 'Bearer service-value' }), cors)?.status).toBe(401);
    expect(requireInternalSecret(req({ 'x-internal-secret': 'internal-value' }), cors)).toBeNull();
  });
  it('the guard file logs nothing', () => {
    expect(readFileSync('supabase/functions/_shared/internalAuth.ts', 'utf8')).not.toMatch(/console\./);
  });
});

describe('1e escapeHtml', () => {
  it('a business name containing <script> arrives escaped (7e)', () => {
    expect(escapeHtml('<script>alert("x")</script> & Sons')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; Sons');
  });
  it('escapes quotes that would break out of an attribute, and tolerates nothing', () => {
    expect(escapeHtml(`a' onmouseover='x`)).toBe('a&#39; onmouseover=&#39;x');
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(12)).toBe('12');
  });
});

describe('1f isAllowedMediaUrl (7b)', () => {
  it.each([
    'http://169.254.169.254/',
    'https://169.254.169.254/latest/meta-data/',
    'http://localhost/',
    'https://localhost/x.jpg',
    'https://10.0.0.5/x.jpg',
    'https://192.168.1.10/x.jpg',
    'https://127.0.0.1/x.jpg',
    'https://[::1]/x.jpg',
    'https://2130706433/x.jpg',
    'https://0x7f000001/x.jpg',
    'https://example.com/photo.jpg',
    'http://media.clbhouz.co.uk/a.jpg',
    'https://media.clbhouz.co.uk.evil.example/a.jpg',
    'https://evil.example/?u=https://media.clbhouz.co.uk/a.jpg',
    'https://user:pass@media.clbhouz.co.uk/a.jpg',
    'https://media.clbhouz.co.uk:8443/a.jpg',
    'https://project.supabase.co/rest/v1/user_profiles',
    'https://other.supabase.co/storage/v1/object/public/a.jpg',
    'file:///etc/passwd',
    'not a url',
    '',
  ])('refuses %s', (url) => {
    expect(isAllowedMediaUrl(url)).toBe(false);
  });
  it('refuses a value that is not text', () => {
    expect(isAllowedMediaUrl(undefined)).toBe(false);
    expect(isAllowedMediaUrl({ href: 'https://media.clbhouz.co.uk/a.jpg' })).toBe(false);
  });
  it('allows our own media hosts over https only', () => {
    for (const host of R2_MEDIA_HOSTS) expect(isAllowedMediaUrl(`https://${host}/u/1/a.jpg`)).toBe(true);
    expect(isAllowedMediaUrl('https://project.supabase.co/storage/v1/object/public/avatars/a.jpg')).toBe(true);
  });
  it('allows the configured R2 public domain', () => {
    env.R2_PUBLIC_BASE_URL = 'https://cdn.example.org';
    expect(isAllowedMediaUrl('https://cdn.example.org/a.jpg')).toBe(true);
  });
  it('does not follow a redirect to another host', async () => {
    const real = globalThis.fetch;
    const calls: string[] = [];
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      calls.push(String(url));
      expect(init.redirect).toBe('manual');
      return new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } });
    }) as typeof fetch;
    try {
      await expect(fetchAllowedMedia('https://media.clbhouz.co.uk/a.jpg')).rejects.toBeInstanceOf(MediaUrlRefused);
      expect(calls).toEqual(['https://media.clbhouz.co.uk/a.jpg']);
    } finally { globalThis.fetch = real; }
  });
  it('never requests an address that is not allowed', async () => {
    const real = globalThis.fetch;
    let called = false;
    globalThis.fetch = (async () => { called = true; return new Response('x'); }) as typeof fetch;
    try {
      await expect(fetchAllowedMedia('http://localhost/')).rejects.toBeInstanceOf(MediaUrlRefused);
      expect(called).toBe(false);
    } finally { globalThis.fetch = real; }
  });
});

const jpeg = (size: number) => { const b = new Uint8Array(size); b.set([0xff, 0xd8, 0xff, 0xe0]); return b; };
const png = () => { const b = new Uint8Array(64); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); return b; };
const text = (s: string) => { const b = new Uint8Array(Math.max(64, s.length)); b.set(new TextEncoder().encode(s)); return b; };

describe('upload rules (7c)', () => {
  it('a 25 MB file is refused by the member photo upload', () => {
    expect(checkImageBytes(jpeg(25 * MB), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: false, status: 413, error: 'File too large' });
  });
  it('a 20 MB photo is accepted and one byte more is not', () => {
    expect(checkImageBytes(jpeg(20 * MB), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES).ok).toBe(true);
    expect(checkImageBytes(jpeg(20 * MB + 1), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES).ok).toBe(false);
  });
  it('an .html file is refused whatever type it declares', () => {
    expect(checkImageBytes(text('<!DOCTYPE html><html><script>alert(1)</script></html>'), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES))
      .toEqual({ ok: false, status: 415, error: 'File type not allowed' });
  });
  it('an .exe is refused by the headshot and logo uploaders', () => {
    const exe = text('MZ\u0090\u0000\u0003\u0000\u0000\u0000\u0004\u0000\u0000\u0000');
    expect(checkImageBytes(exe, ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES)).toEqual({ ok: false, status: 415, error: 'File type not allowed' });
  });
  it('the admin uploaders take jpeg, png and webp only, 5 MB at most', () => {
    expect([...ADMIN_IMAGE_TYPES]).toEqual(['image/jpeg', 'image/png', 'image/webp']);
    expect(ADMIN_IMAGE_MAX_BYTES).toBe(5 * MB);
    expect(checkImageBytes(png(), ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES)).toEqual({ ok: true, type: 'image/png' });
    expect(checkImageBytes(jpeg(5 * MB + 1), ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES).ok).toBe(false);
    const gif = text('GIF89a');
    expect(sniffImageType(gif)).toBe('image/gif');
    expect(checkImageBytes(gif, ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES).ok).toBe(false);
    expect(checkImageBytes(text('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES).ok).toBe(false);
  });
  it('member photos are jpeg, png, webp, heic, heif and gif, 20 MB at most', () => {
    expect([...MEMBER_IMAGE_TYPES].sort()).toEqual(['image/gif', 'image/heic', 'image/heif', 'image/jpeg', 'image/png', 'image/webp']);
    expect(MEMBER_IMAGE_MAX_BYTES).toBe(20 * MB);
    const heic = new Uint8Array(32); heic.set([0, 0, 0, 0x18]); heic.set(new TextEncoder().encode('ftypheic'), 4);
    expect(sniffImageType(heic)).toBe('image/heic');
    const webp = new Uint8Array(32); webp.set(new TextEncoder().encode('RIFF'), 0); webp.set(new TextEncoder().encode('WEBP'), 8);
    expect(sniffImageType(webp)).toBe('image/webp');
    const mp4 = new Uint8Array(32); mp4.set(new TextEncoder().encode('ftypisom'), 4);
    expect(sniffImageType(mp4)).toBeNull();
  });
});

describe('5b who may see a member\'s media', () => {
  const A = 'member-a';
  const B = 'member-b';
  const rel = (o: Partial<Record<keyof Relation, string[]>> = {}): Relation => ({
    friends: new Set(o.friends ?? []), following: new Set(o.following ?? []), friendsOnly: new Set(o.friendsOnly ?? []),
  });
  const post = (o: Partial<{ status: string; visibility: string; moderation_hidden: boolean }> = {}) =>
    ({ user_id: B, status: 'published', visibility: 'anyone', moderation_hidden: false, ...o });

  it('a published post open to everyone is seen by a stranger', () => {
    expect(postVisibleTo(post(), A, rel())).toBe(true);
  });
  it('a friends-only member\'s media is dropped for a stranger and kept for an accepted friend', () => {
    expect(postVisibleTo(post(), A, rel({ friendsOnly: [B] }))).toBe(false);
    expect(postVisibleTo(post(), A, rel({ friendsOnly: [B], friends: [B] }))).toBe(true);
    expect(ownerVisibleTo(B, A, rel({ friendsOnly: [B] }))).toBe(false);
    expect(ownerVisibleTo(B, A, rel({ friendsOnly: [B], friends: [B] }))).toBe(true);
  });
  it('the owner always sees their own, whatever its state', () => {
    expect(postVisibleTo({ ...post({ status: 'draft', visibility: 'friends' }), user_id: A }, A, rel({ friendsOnly: [A] }))).toBe(true);
    expect(ownerVisibleTo(A, A, rel({ friendsOnly: [A] }))).toBe(true);
  });
  it('an unpublished or hidden post is never seen by anyone else', () => {
    expect(postVisibleTo(post({ status: 'draft' }), A, rel({ friends: [B] }))).toBe(false);
    expect(postVisibleTo(post({ status: 'scheduled' }), A, rel())).toBe(false);
    expect(postVisibleTo(post({ moderation_hidden: true }), A, rel({ friends: [B] }))).toBe(false);
  });
  it('a followers-only post needs the caller to follow the owner', () => {
    expect(postVisibleTo(post({ visibility: 'followers' }), A, rel())).toBe(false);
    expect(postVisibleTo(post({ visibility: 'followers' }), A, rel({ following: [B] }))).toBe(true);
  });
  it('a friends post needs an accepted friend; following is not enough', () => {
    expect(postVisibleTo(post({ visibility: 'friends' }), A, rel({ following: [B] }))).toBe(false);
    expect(postVisibleTo(post({ visibility: 'friends' }), A, rel({ friends: [B] }))).toBe(true);
  });
  it('an unknown audience value is closed', () => {
    expect(postVisibleTo(post({ visibility: 'private' }), A, rel({ following: [B] }))).toBe(false);
  });
});
