/** Brief 230: code-scan follow-ups to Brief 228. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { liveFullAdmin, membershipLive } from '../../supabase/functions/_shared/adminLive';
import { ownBuckets, safeId, safeObjectName, slugName, unsafePathText } from '../../supabase/functions/_shared/storageKey';
import { domainForCode, NO_WEBSITE_ERROR, websiteDomain } from '../../supabase/functions/_shared/websiteDomain';
import { checkImageBytes, MEMBER_IMAGE_MAX_BYTES, MEMBER_IMAGE_TYPES } from '../../supabase/functions/_shared/uploadRules';
import { escapeHtml } from '../../supabase/functions/_shared/escapeHtml';

const fn = (name: string) => readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');
const NOW = Date.parse('2026-12-21T11:00:00Z');
const PAST = '2026-12-20T11:00:00Z';
const FUTURE = '2027-01-20T11:00:00Z';

describe('Brief 230 item 1: an expired admin is not an admin', () => {
  it('full and unexpired passes; expired, unreadable, limited or missing does not', () => {
    expect(liveFullAdmin({ role: 'full', expires_at: null }, NOW)).toBe(true);
    expect(liveFullAdmin({ role: 'full', expires_at: FUTURE }, NOW)).toBe(true);
    expect(liveFullAdmin({ role: 'full', expires_at: PAST }, NOW)).toBe(false);
    expect(liveFullAdmin({ role: 'full', expires_at: 'not a date' }, NOW)).toBe(false);
    expect(liveFullAdmin({ role: 'limited', expires_at: null }, NOW)).toBe(false);
    expect(liveFullAdmin(null, NOW)).toBe(false);
  });
  it.each(['request-info-course-claim', 'verify-business-reject', 'verify-business-revoke', 'verification-recheck', 'verification-document-purge'])(
    '%s reads the expiry and asks the shared rule, answering 403', (name) => {
      const src = fn(name);
      expect(src).toMatch(/\.select\("role, expires_at"\)/);
      expect(src).toContain('liveFullAdmin(');
      expect(src).not.toMatch(/role === "full"/);
      expect(src).toMatch(/error: "Forbidden" \}\)?, (\{\s*status: )?403/);
    });
  it('verification-document-purge keeps its scheduled-job secret path unchanged', () => {
    const src = fn('verification-document-purge');
    expect(src).toContain('let authorised = !!cronSecret && provided === cronSecret;');
    expect(src.indexOf('let authorised = !!cronSecret')).toBeLessThan(src.indexOf('liveFullAdmin('));
  });
  it('upload-college-logo keeps its roles but refuses an expired membership', () => {
    expect(membershipLive({ role: 'limited', expires_at: null }, NOW)).toBe(true);
    expect(membershipLive({ role: 'moderator', expires_at: FUTURE }, NOW)).toBe(true);
    expect(membershipLive({ role: 'full', expires_at: PAST }, NOW)).toBe(false);
    expect(membershipLive(null, NOW)).toBe(false);
    const src = fn('upload-college-logo');
    expect(src).toContain(".select('role, expires_at')");
    expect(src).toContain('return membershipLive(membership);');
  });
});

describe('Brief 230 item 2: the server builds the storage key', () => {
  const TRAVERSAL = ['../x', 'a/b', 'a%2Fb', 'a%2fb', '..%2Fx', '%2e%2e%2fx', 'a%252Fb', 'a\\b', 'a%5Cb', '..', 'x\u0000y', '', '   '];
  it.each(TRAVERSAL)('%j is refused as a name, as a kept name and as an id', (value) => {
    expect(unsafePathText(value)).toBe(true);
    expect(slugName(value)).toBeNull();
    expect(safeObjectName(value)).toBeNull();
    expect(safeId(value)).toBeNull();
  });
  it('a name becomes a slug of a-z, 0-9 and dashes only', () => {
    expect(slugName('Oklahoma State')).toBe('oklahoma-state');
    expect(slugName('texas_a&m')).toBe('texas-a-m');
    expect(slugName('Université de Montréal')).toBe('universite-de-montreal');
    expect(slugName('***')).toBeNull();
    for (const s of ['Oklahoma State', 'texas_a&m', "St. John's (NY)"]) expect(slugName(s)).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('an id is a UUID or digits only', () => {
    expect(safeId('3f2c1a9e-5b7d-4c8e-9a1f-0b2d4e6f8a10')).toBe('3f2c1a9e-5b7d-4c8e-9a1f-0b2d4e6f8a10');
    expect(safeId('46046')).toBe('46046');
    for (const bad of ['46046.jpg', 'abc', '12 34', '3f2c1a9e-5b7d-4c8e-9a1f-0b2d4e6f8a10/x', 12 as unknown]) expect(safeId(bad)).toBeNull();
  });
  it('a player photo name is kept as written when it is safe (photos are read back by name)', () => {
    expect(safeObjectName("Timothy O'Neal")).toBe("Timothy O'Neal");
    expect(safeObjectName('Ludvig Åberg')).toBe('Ludvig Åberg');
    expect(safeObjectName('x'.repeat(121))).toBeNull();
  });
  it('every upload path checks the name or id before any key is built', () => {
    const logo = fn('upload-college-logo');
    expect(logo.indexOf('const logoSlug = slugName(normalized_name);')).toBeLessThan(logo.indexOf('await uploadToR2(bytes, logoSlug, logoCheck.type);'));
    expect(logo).not.toContain('uploadToR2(bytes, normalized_name');
    const up = fn('upload-player-headshot');
    expect(up).toContain('safeId(rawPlayerId)');
    expect(up).toContain('safeObjectName(rawPlayerName)');
    expect(up.indexOf("error: 'Invalid player name or id'")).toBeLessThan(up.indexOf('const r2Key = `${folder}/${playerName}.webp`;'));
    expect(up.indexOf("error: 'Invalid player name or id'")).toBeLessThan(up.indexOf('const fullPath = `player-headshots/${playerId}.${fileExtension}`;'));
    const manage = fn('manage-player-headshot');
    expect(manage.match(/const playerName = safeObjectName\(rawName\);/g)).toHaveLength(2);
    expect(manage.indexOf('safeObjectName(rawName)')).toBeLessThan(manage.indexOf('objectPath(bucket, folder, playerName)'));
  });
});

describe('Brief 230 item 3: configure-r2-cors takes the project\'s own buckets only', () => {
  const env = (vars: Record<string, string>) => (name: string) => vars[name];
  it('the list comes from the existing R2 settings, with their defaults', () => {
    expect(ownBuckets(env({}))).toEqual(['clbhouz-media', 'player-headshots']);
    expect(ownBuckets(env({ R2_BUCKET: 'media-a', R2_BUCKET_NAME: 'media-b', R2_HEADSHOTS_BUCKET: 'heads' }))).toEqual(['media-a', 'media-b', 'heads']);
  });
  it('an unknown bucket is refused before Cloudflare is asked', () => {
    expect(ownBuckets(env({}))).not.toContain('someone-elses-bucket');
    const src = fn('configure-r2-cors');
    const refused = src.indexOf("error: 'Unknown bucket'");
    expect(refused).toBeGreaterThan(src.indexOf('if (adminDenied) return adminDenied;'));
    expect(refused).toBeLessThan(src.indexOf('fetch('));
    expect(src).toContain('!ownBuckets((name) => Deno.env.get(name)).includes(bucketName)');
  });
});

describe('Brief 230 item 4: r2-upload applies the image rules to the bytes', () => {
  it('an .html file is refused whatever it is called or declared as', () => {
    const html = new TextEncoder().encode('<!doctype html><html><script>alert(1)</script></html>');
    expect(checkImageBytes(html, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: false, status: 415, error: 'File type not allowed' });
  });
  it('a 25 MB file is refused, a small jpeg passes', () => {
    const big = new Uint8Array(25 * 1024 * 1024); big.set([0xff, 0xd8, 0xff]);
    expect(checkImageBytes(big, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: false, status: 413, error: 'File too large' });
    const jpeg = new Uint8Array(64); jpeg.set([0xff, 0xd8, 0xff, 0xe0]);
    expect(checkImageBytes(jpeg, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)).toEqual({ ok: true, type: 'image/jpeg' });
    expect(MEMBER_IMAGE_TYPES).toEqual(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif']);
    expect(MEMBER_IMAGE_MAX_BYTES).toBe(20 * 1024 * 1024);
  });
  it('admin-only stays first, the check runs before the upload, and the name sent is never used', () => {
    const src = fn('r2-upload');
    const guard = src.indexOf('const adminDenied = await internalOrAdmin(req, corsHeaders);');
    const check = src.indexOf('checkImageBytes(new Uint8Array(fileBuffer), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)');
    expect(guard).toBeGreaterThan(-1);
    expect(check).toBeGreaterThan(guard);
    expect(check).toBeLessThan(src.indexOf('await fetch(uploadUrl'));
    expect(src).not.toContain('file.name');
    expect(src).not.toContain("'Content-Type': file.type");
  });
});

describe('Brief 230 item 5: nobody decides their own verification', () => {
  it('verify-bulk is full admins only and skips the caller\'s own requests by name', () => {
    const src = fn('verify-bulk');
    expect(src).toContain('const isAdmin = liveFullAdmin(mem);');
    expect(src).toContain("const OWN_SKIPPED = 'your own — skipped';");
    expect(src).toContain('.select("id, business_id, status, requested_by")');
    const own = [...src.matchAll(/result\.failed\.push\(\{ id, error: OWN_SKIPPED \}\);\s+continue;/g)];
    expect(own).toHaveLength(2);
    expect(src.indexOf('if (request.requested_by === actor.id) {')).toBeLessThan(src.indexOf('status: "approved"'));
    const golfer = src.indexOf('if (request.user_id === actor.id) {');
    expect(golfer).toBeGreaterThan(src.indexOf('.from("golfer_verification_requests")'));
    expect(golfer).toBeLessThan(src.indexOf('is_verified_golfer: true'));
  });
  it('bypass-golfer-approval refuses when the target member is the caller, before any write', () => {
    const src = fn('bypass-golfer-approval');
    const refused = src.indexOf('if (request.user_id === adminUserId) {');
    expect(refused).toBeGreaterThan(-1);
    expect(src.indexOf('status: 403', refused)).toBeLessThan(src.indexOf('.update({'));
    expect(refused).toBeLessThan(src.indexOf('.update({'));
  });
});

describe('Brief 230 item 7: the two uncalled functions are server-or-admin only', () => {
  it.each(['fetch-news', 'cron-clean-attempts'])('%s checks the caller after the preflight and before any work', (name) => {
    const src = fn(name);
    const body = src.slice(src.indexOf('Deno.serve('));
    const gate = body.indexOf('const adminDenied = await internalOrAdmin(req, corsHeaders);');
    expect(gate).toBeGreaterThan(body.indexOf('OPTIONS'));
    expect(body.indexOf('if (adminDenied) return adminDenied;')).toBeGreaterThan(gate);
    for (const work of ['createClient(', '.from(', 'fetch(', 'req.json(']) {
      const at = body.indexOf(work);
      if (at >= 0) expect(gate, `${name}: before ${work}`).toBeLessThan(at);
    }
  });
});

describe('Brief 230 item 8: domain codes come from the website on record', () => {
  const free = new Set(['gmail.com']);
  it('reads the host of the website on record', () => {
    expect(websiteDomain('https://www.hartwellheath.co.uk/visit')).toBe('hartwellheath.co.uk');
    expect(websiteDomain('hartwellheath.co.uk')).toBe('hartwellheath.co.uk');
    for (const none of [null, undefined, '', '   ', 'not a site', 'localhost']) expect(websiteDomain(none)).toBeNull();
  });
  it('a business with no website is refused, with a message to contact support', () => {
    expect(domainForCode({ requestDomain: null, website: null, email: 'pro@anything.com', freeDomains: free }))
      .toEqual({ ok: false, status: 400, error: NO_WEBSITE_ERROR });
    expect(NO_WEBSITE_ERROR).toMatch(/contact support/i);
  });
  it('an address at another domain is refused; the typed address never nominates the domain', () => {
    expect(domainForCode({ requestDomain: null, website: 'https://hartwellheath.co.uk', email: 'me@elsewhere.com', freeDomains: free }))
      .toEqual({ ok: false, status: 400, error: 'Email must be from @hartwellheath.co.uk' });
    expect(domainForCode({ requestDomain: 'hartwellheath.co.uk', website: 'https://other.com', email: 'me@other.com', freeDomains: free }))
      .toEqual({ ok: false, status: 400, error: 'Email must be from @hartwellheath.co.uk' });
  });
  it('an address at the website\'s domain passes, and the free-email block stays', () => {
    expect(domainForCode({ requestDomain: null, website: 'www.hartwellheath.co.uk', email: 'Pro@HartwellHeath.co.uk', freeDomains: free }))
      .toEqual({ ok: true, domain: 'hartwellheath.co.uk', fromWebsite: true });
    expect(domainForCode({ requestDomain: null, website: 'https://gmail.com', email: 'x@gmail.com', freeDomains: free }))
      .toEqual({ ok: false, status: 400, error: 'free_provider' });
  });
  it('the function writes only the decided domain and escapes user text in the email', () => {
    const src = fn('send-domain-verification-code');
    expect(src).toContain('.update({ domain: decision.domain })');
    expect(src).not.toContain('.update({ domain: emailDomain })');
    expect(src).toContain('${escapeHtml(email)} for ${escapeHtml(businessName)}');
    expect(src.indexOf('Not authorised for this business')).toBeLessThan(src.indexOf('domainForCode({'));
  });
});

describe('Brief 230 item 9: emails and logs', () => {
  it('a name containing <script> arrives escaped', () => {
    expect(escapeHtml('<script>alert(1)</script> & "Jo"')).toBe('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;Jo&quot;');
  });
  it('the admin invitation email escapes every value it prints', () => {
    const src = fn('admin-invite-manage');
    const html = src.slice(src.indexOf('const html = `'), src.indexOf('</html>`.trim();'));
    const printed = [...html.matchAll(/\$\{([^}]+)\}/g)].map((m) => m[1]);
    expect(printed.length).toBeGreaterThan(0);
    for (const value of printed) expect(value, value).toMatch(/^escapeHtml\(/);
  });
  it('request-course and secure-admin-operations print no email address in a log line', () => {
    for (const name of ['request-course', 'secure-admin-operations']) {
      const logs = fn(name).split('\n').filter((l) => /console\.(log|info|warn|error)\(/.test(l));
      for (const line of logs) expect(line, `${name}: ${line.trim()}`).not.toMatch(/\$\{[^}]*[eE]mail[^}]*\}|,\s*\w*[eE]mail\w*\s*[,)]/);
    }
  });
});

/* ---- Item 6 (Ben's ruling, 21 Dec 2026: database first, then Cloudflare) ---- */
import { vi } from 'vitest';
import { guardedStreamLookup, streamKnownTo, streamOwnership } from '../../supabase/functions/_shared/mediaAccess';

const UID = 'a'.repeat(32);
type Rows = Record<string, unknown[]>;
/** A stand-in database: each table answers with the rows given for it. */
function fakeDb(rows: Rows) {
  return {
    from: (table: string) => {
      const q: any = { select: () => q, eq: () => q, in: () => q, limit: () => q, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: rows[table] ?? [], error: null }).then(ok) };
      return q;
    },
  };
}
const privatePostOf = (owner: string): Rows => ({ post_media: [{ posts: { user_id: owner, status: 'published', visibility: 'private', moderation_hidden: false } }] });

describe('Brief 230 item 6: ownership is settled in the database before Cloudflare is asked', () => {
  it('member A asking about member B\'s video is refused and Cloudflare is never called', async () => {
    const cloudflare = vi.fn(async () => ({ ok: true }));
    const out = await guardedStreamLookup(fakeDb(privatePostOf('member-b')), 'member-a', UID, cloudflare);
    expect(out).toEqual({ forbidden: true });
    expect(cloudflare).toHaveBeenCalledTimes(0);
  });
  it('the same holds for B\'s draft and B\'s review', async () => {
    const cloudflare = vi.fn(async () => ({ ok: true }));
    const draft = fakeDb({ post_draft_media: [{ post_drafts: { user_id: 'member-b' } }] });
    expect(await guardedStreamLookup(draft, 'member-a', UID, cloudflare)).toEqual({ forbidden: true });
    const review = fakeDb({ course_review_media: [{ owner_user_id: 'member-b' }], user_profiles: [{ id: 'member-b', is_public: false }] });
    expect(await guardedStreamLookup(review, 'member-a', UID, cloudflare)).toEqual({ forbidden: true });
    expect(cloudflare).toHaveBeenCalledTimes(0);
  });
  it('the owner, and a video on something the caller can see, go through (the Brief 228 rule)', async () => {
    const cloudflare = vi.fn(async () => 'details');
    expect(await guardedStreamLookup(fakeDb(privatePostOf('member-a')), 'member-a', UID, cloudflare)).toEqual({ forbidden: false, result: 'details' });
    const open = fakeDb({ post_media: [{ posts: { user_id: 'member-b', status: 'published', visibility: 'anyone', moderation_hidden: false } }], user_profiles: [{ id: 'member-b', is_public: true }] });
    expect(await streamKnownTo(open, 'member-a', UID)).toBe('allowed');
    expect(cloudflare).toHaveBeenCalledTimes(1);
  });
  it('only an id the database has never seen reaches Cloudflare for the uploader stamp', async () => {
    const cloudflare = vi.fn(async () => 'details');
    expect(await streamKnownTo(fakeDb({}), 'member-a', UID)).toBe('unknown');
    expect(await guardedStreamLookup(fakeDb({}), 'member-a', UID, cloudflare)).toEqual({ forbidden: false, result: 'details' });
    expect(cloudflare).toHaveBeenCalledTimes(1);
  });
  it('for deleting, the database says own, other or unknown', async () => {
    expect(await streamOwnership(fakeDb(privatePostOf('member-a')), 'member-a', UID)).toBe('own');
    expect(await streamOwnership(fakeDb(privatePostOf('member-b')), 'member-a', UID)).toBe('other');
    expect(await streamOwnership(fakeDb({}), 'member-a', UID)).toBe('unknown');
  });
  it('the three functions ask the database before any call to Cloudflare, and keep the Brief 228 check after it', () => {
    for (const name of ['cloudflare-stream-details', 'cloudflare-stream-upload']) {
      const src = fn(name);
      const gate = src.indexOf('await guardedStreamLookup(svc, member.id, videoId, () => fetch(');
      expect(gate, name).toBeGreaterThan(-1);
      expect(src.indexOf('if (looked.forbidden) {'), name).toBeGreaterThan(gate);
      expect(src.indexOf('status: 403', gate), name).toBeLessThan(src.indexOf('canAccessStream(svc, member.id, videoId,', gate));
      // No fetch of a video id outside the guarded lookup.
      expect(src.match(/\/stream\/\$\{videoId\}/g), name).toHaveLength(1);
    }
    const clean = fn('cleanup-review-media');
    const refuse = clean.indexOf("await streamOwnership(svc, user.id, item.stream_id) === 'other'");
    expect(refuse).toBeGreaterThan(-1);
    expect(refuse).toBeLessThan(clean.indexOf('const status = await cleanupOwnedItem(item, user.id, {'));
    expect(clean.indexOf("status: 'refused' as CleanupStatus", refuse)).toBeLessThan(clean.indexOf('const status = await cleanupOwnedItem('));
  });
});
