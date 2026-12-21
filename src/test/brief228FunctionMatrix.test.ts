/** Brief 228: every named server function checks who is calling, straight
 * after the CORS preflight and before any read, write or outbound call.
 * The live six-way status table is in the brief's report; this pins the code. */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'supabase/functions';
const read = (name: string, file = 'index.ts') => readFileSync(join(ROOT, name, file), 'utf8');

/** The handler's text: from where the function starts serving requests. */
function handler(src: string): string {
  const at = [src.indexOf('Deno.serve('), src.indexOf('\nserve('), src.indexOf('export async function handler(')].filter((i) => i >= 0);
  expect(at.length).toBeGreaterThan(0);
  return src.slice(Math.min(...at));
}
const WORK = ['req.json(', 'req.formData(', 'req.text(', '.from(', '.rpc(', 'fetch(', 'createClient('];
function firstWork(body: string): number {
  const hits = WORK.map((w) => body.indexOf(w)).filter((i) => i >= 0);
  return hits.length ? Math.min(...hits) : Number.MAX_SAFE_INTEGER;
}
function expectGuardFirst(name: string, guard: string, refusal: string) {
  const body = handler(read(name));
  const preflight = body.indexOf('OPTIONS');
  const gate = body.indexOf(guard);
  expect(preflight, `${name}: preflight`).toBeGreaterThan(-1);
  expect(gate, `${name}: ${guard}`).toBeGreaterThan(preflight);
  expect(body.indexOf(refusal, gate), `${name}: refusal returned`).toBeGreaterThan(gate);
  expect(gate, `${name}: guard before any work`).toBeLessThan(firstWork(body));
}

const INTERNAL_ONLY = [
  'auto-map-tournament-venues', 'backfill-video-metadata', 'cleanup-open-to-play', 'daily-editorial-generation',
  'daily-schedule-sync', 'gam-course-mapping-echo', 'gam-notifications-dispatcher', 'tourhub-sync',
  'tourhub-sync-enrich', 'tournament-live-sync', 'tournament-round-complete', 'validate-prediction-field-status',
  'scrape-season-rankings', 'scrape-tour-rankings', 'schedule-predictions', 'score-predictions', 'build-course-dna',
  'tourhub-slashgolf', 'notify-friend-review', 'generate-editorial-cards', 'send-golfer-verification-result-email',
  'send-course-claim-result-email', 'send-business-verification-result-email',
];
/** Guarded before this brief by the internal secret alone, and left exactly so. */
const INTERNAL_SECRET_ALREADY = ['gam-course-mapping-orchestrator', 'reconcile-course-videos', 'select-review-of-week', 'weather-backfill-rounds'];
const FULL_ADMIN_OR_INTERNAL = [
  'configure-r2-cors', 'scrape-golf-courses', 'update-media-urls-to-r2', 'smart-media-compression', 'image-optimization',
  'r2-upload', 'video-compression', 'smart-compilation', 'reset-weekly-challenge-ladders', 'generate-weekly-challenges',
  'generate-champion-narratives', 'generate-progress-motivation', 'generate-stat-of-week-copy', 'tourhub-map-slashgolf',
  'tourhub-livegolf', 'location-search', 'update-mobile-crop', 'backfill-whs-course-mapping', 'sportradar-sync',
];
const MEMBER = [
  'geocode-club', 'upsert-live-tournament-post', 'business-access-request-decide', 'send-business-verification-email',
  'process-image', 'get-club-media', 'cloudflare-r2-upload', 'cloudflare-stream-upload', 'cloudflare-stream-details',
  'address-search', 'generate-course-quote',
];
const NO_GUESTS = ['business-access-request-decide', 'send-business-verification-email', 'address-search'];

describe('Step 2: internal only', () => {
  it.each(INTERNAL_ONLY)('%s takes the internal secret or the service-role key before any work', (name) => {
    expectGuardFirst(name, 'const internalDenied = requireInternalOrServiceRole(req, corsHeaders);', 'if (internalDenied) return internalDenied;');
  });
  it.each(INTERNAL_SECRET_ALREADY)('%s keeps its internal-secret check', (name) => {
    expect(read(name)).toMatch(/requireInternalSecret\(req, (corsHeaders|cors)\)/);
  });
  it('gam-course-mapping-echo keeps its own secret check after the new one', () => {
    const src = read('gam-course-mapping-echo');
    expect(src.indexOf('Deno.env.get("GAM_INTERNAL_SECRET")')).toBeGreaterThan(src.indexOf('requireInternalOrServiceRole(req, corsHeaders)'));
    expect(src).toContain('if (presented !== requiredSecret)');
  });
  it('the three with an admin button keep internal, service-role and admin callers, and nobody else', () => {
    const played = read('geocode-played-clubs');
    expect(played).toContain("if (req.headers.has('x-internal-secret')) return requireInternalSecret(req, corsHeaders);");
    expect(played).toContain('if (isInternalOrServiceRole(req)) return null;');
    expect(played).toContain("scoped.rpc('is_admin')");
    const wagr = readFileSync(join(ROOT, '_shared/wagrAuth.ts'), 'utf8');
    expect(wagr).toContain("if (req.headers.has('x-internal-secret')) return requireInternalSecret(req, headers);");
    expect(wagr).toContain("scoped.rpc('is_admin')");
    expect(read('sync-amateur-rankings')).toContain('await syncAuth(req, corsHeaders, factory)');
    expect(read('sync-pro-world-rankings')).toContain('authenticateSyncRequest(req, corsHeaders');
  });
});

describe('Step 2: every caller sends the internal secret', () => {
  const targets = [...INTERNAL_ONLY, ...INTERNAL_SECRET_ALREADY, 'gam-evaluator', 'sportradar-sync', 'generate-predictions', 'backfill-whs-course-mapping'];
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (path.endsWith('.ts') && !/_test\.ts$|\.test\.ts$/.test(path)) files.push(path);
    }
  };
  walk(ROOT);

  it('no function calls one of them by name without the secret header', () => {
    const missing: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, 'utf8');
      for (const target of targets) {
        if (file.startsWith(join(ROOT, target) + '/')) continue;
        const patterns = [new RegExp(`\\.invoke\\(\\s*['"]${target}['"]`, 'g'), new RegExp(`/functions/v1/${target}[\`'"]`, 'g')];
        for (const pattern of patterns) {
          for (const match of src.matchAll(pattern)) {
            const near = src.slice(match.index!, match.index! + 900);
            // The orchestrator's Tier 4 call carries its own secret and the service-role key.
            if (target === 'gam-course-mapping-echo') { if (!near.includes('echoHeaders')) missing.push(`${file} -> ${target}`); continue; }
            if (!/x-internal-secret/.test(near)) missing.push(`${file} -> ${target}`);
          }
        }
      }
    }
    expect(missing.join('\n')).toBe('');
  });
  it('the shared helpers that call by a variable name send it too', () => {
    for (const name of ['tourhub-resolver', 'tourhub-sync-enrich']) {
      const src = read(name);
      const at = src.indexOf('async function callFn(');
      expect(src.slice(at, at + 700)).toContain('"x-internal-secret": Deno.env.get("INTERNAL_FN_SECRET")');
    }
    const orchestrator = read('gam-course-mapping-orchestrator');
    const at = orchestrator.indexOf('async function invokeFn(');
    expect(orchestrator.slice(at, at + 700)).toContain('"x-internal-secret": Deno.env.get("INTERNAL_FN_SECRET")');
    expect(readFileSync(join(ROOT, '_shared/courseMappingTrigger.ts'), 'utf8')).toContain("'x-internal-secret': secret");
  });
});

describe('Steps 3 and 4: admin only', () => {
  it.each(FULL_ADMIN_OR_INTERNAL)('%s takes a full admin or the internal secret before any work', (name) => {
    const guard = name === 'sportradar-sync' ? 'const callerDenied = await internalOrAdmin(req, corsHeaders);' : 'const adminDenied = await internalOrAdmin(req, corsHeaders);';
    expectGuardFirst(name, guard, name === 'sportradar-sync' ? 'if (callerDenied) return callerDenied;' : 'if (adminDenied) return adminDenied;');
  });
  it('the admin check is the project\'s own full-admin check, asked as the caller', () => {
    const src = readFileSync(join(ROOT, '_shared/callerAuth.ts'), 'utf8');
    const full = src.slice(src.indexOf('export async function isFullAdmin('), src.indexOf('export async function requireAdmin('));
    expect(full).toContain('scoped.rpc("admin_is_full")');
    expect(full).toContain('Authorization: `Bearer ${caller.jwt}`');
    expect(full).toContain('return !error && data === true;');
    const admin = src.slice(src.indexOf('export async function requireAdmin('), src.indexOf('export async function requireAdminRole('));
    expect(admin).toContain('if (!caller) return unauthorized(corsHeaders);');
    expect(admin).toContain('if (caller.isAnonymous || !(await isFullAdmin(caller))) return forbidden(corsHeaders);');
    const either = src.slice(src.indexOf('export async function internalOrAdmin('));
    expect(either).toContain('if (isInternalOrServiceRole(req)) return null;');
    expect(either).toContain('await requireAdmin(req, corsHeaders)');
  });
  it('support replies accept the roles the admin inbox accepts, and load the ticket by id', () => {
    const src = read('support-reply-notify');
    expectGuardFirst('support-reply-notify', 'await requireAdminRole(req, corsHeaders, ["full", "limited", "moderator"]);', 'if (adminCaller instanceof Response) return adminCaller;');
    expect(src).toContain('.eq("id", ticketId)');
    expect(src).toContain('supabaseAdmin.auth.admin.getUserById(ticket.user_id)');
    expect(src).not.toMatch(/toEmail\s*=\s*(body|payload)/);
  });
  it('the three image uploaders keep their admin check and add type and size limits on every mode', () => {
    for (const name of ['upload-college-logo', 'manage-player-headshot', 'upload-player-headshot']) {
      const src = read(name);
      expect(src, name).toContain("from('admin_memberships')");
      expect(src, name).toContain('ADMIN_IMAGE_TYPES, ADMIN_IMAGE_MAX_BYTES)');
    }
    expect(read('upload-player-headshot').match(/checkImageBytes\(/g)).toHaveLength(2);
    const manage = read('manage-player-headshot');
    expect(manage.indexOf('checkImageBytes(')).toBeLessThan(manage.indexOf("method: 'DELETE', headers: delHeaders"));
  });
  it('the two image functions and image processing fetch only our own media hosts', () => {
    for (const name of ['smart-media-compression', 'image-optimization', 'process-image']) {
      const src = read(name);
      expect(src, name).toContain('isAllowedMediaUrl(');
      expect(src, name).not.toMatch(/await fetch\((mediaUrl|imageUrl|originalUrl)\)/);
    }
  });
  it('tourhub-livegolf accepts only an event id made of letters, digits and dashes', () => {
    expect(read('tourhub-livegolf')).toContain("if (eventId && !/^[A-Za-z0-9-]{1,64}$/.test(eventId)) return jsonResponse({ error: 'Invalid event id' }, 400);");
  });
});

describe('Steps 3 and 5: member functions', () => {
  it.each(MEMBER)('%s identifies a signed-in member before any work', (name) => {
    const body = handler(read(name));
    const gate = body.search(/const (member|user) = await requireMember\(req, corsHeaders/);
    expect(gate, name).toBeGreaterThan(body.indexOf('OPTIONS'));
    expect(body.slice(gate)).toMatch(/if \((member|user) instanceof Response\) return (member|user);?/);
    expect(gate, `${name}: before any work`).toBeLessThan(firstWork(body));
  });
  it.each(NO_GUESTS)('%s refuses guest sessions', (name) => {
    expect(read(name)).toMatch(/requireMember\(req, corsHeaders, \{ allowGuest: false \}\)/);
  });
  it('a guest is recognised from the is_anonymous claim, and the public app key is not a member', () => {
    const src = readFileSync(join(ROOT, '_shared/callerAuth.ts'), 'utf8');
    expect(src).toContain('?.is_anonymous === true');
    expect(src).toContain('if (opts.allowGuest === false && caller.isAnonymous) return unauthorized(corsHeaders);');
    expect(src).toContain('if (error || !sub) return null;');
  });
  it('gam-evaluator: the member id is the caller\'s, and every other action is server or full admin only', () => {
    const src = read('gam-evaluator');
    const body = handler(src);
    expect(body.indexOf('const trusted = isInternalOrServiceRole(req);')).toBeLessThan(firstWork(body));
    const memberPath = body.slice(body.indexOf('if (member) {'), body.indexOf('// Ping'));
    expect(memberPath).toContain('await processTop100Only(member.id)');
    expect(memberPath).not.toContain('body.user_id');
    expect(memberPath).toContain('if (!(await isFullAdmin(member))) return forbidden(corsHeaders);');
    expect(body.indexOf('if (member) {')).toBeLessThan(body.indexOf('gam_reset_user'));
    expect(body.indexOf('if (member) {')).toBeLessThan(body.indexOf('processSingle(body.whs_score_id)'));
  });
  it('generate-predictions: a member only reads what is stored and can never start a generation', () => {
    const body = handler(read('generate-predictions'));
    const memberPath = body.slice(body.indexOf('if (!trusted) {'), body.indexOf("if (!Deno.env.get('ANTHROPIC_API_KEY'))"));
    expect(memberPath).toContain('if (!(await isFullAdmin(member))) {');
    expect(memberPath).toContain(".from('ai_predictions')");
    expect(memberPath).toContain('predictions: stored ? formatStoredPredictions(stored) : null');
    expect(memberPath).not.toMatch(/\.(insert|upsert|update)\(/);
    expect(memberPath).not.toContain('fetch(');
  });
  it('geocode-club never overwrites existing coordinates', () => {
    expect(read('geocode-club')).toContain(".is('latitude', null).is('longitude', null)");
  });
  it('the Tour slot post takes only the tournament id and is built from the tournament record', () => {
    const src = read('upsert-live-tournament-post');
    expect(src).toContain('const { tournamentId } = await req.json();');
    expect(src).not.toContain('tournamentName');
    expect(src).toContain(".from('sr_tournaments')");
    expect(src).toContain('SLOT_STATUSES.includes(tournament.status as string)');
    expect(src).toContain("const SLOT_STATUSES = ['scheduled', 'inprogress', 'closed', 'complete'];");
    expect(src).toContain('content:       tournament.id,');
  });
  it('business access: the caller\'s rights are checked before any request detail is read', () => {
    const src = read('business-access-request-decide');
    const scope = src.indexOf('.select("business_id")');
    const rights = src.indexOf('!allowedRoles.includes(membership.role)) return refused();');
    const details = src.indexOf('requester:user_profiles!');
    expect(scope).toBeGreaterThan(-1);
    expect(rights).toBeGreaterThan(scope);
    expect(details).toBeGreaterThan(rights);
    expect(src.indexOf('already_resolved: true')).toBeGreaterThan(rights);
  });
  it('process-image: only a media row whose post is the caller\'s', () => {
    const src = read('process-image');
    const owned = src.indexOf("if (!owned || (owned as any).posts?.user_id !== member.id) return refuse(403, 'Forbidden');");
    expect(owned).toBeGreaterThan(-1);
    expect(owned).toBeLessThan(src.indexOf("processing_status: 'skipped'"));
    expect(src.indexOf("if (!isAllowedMediaUrl(originalUrl)) return refuse(400, 'Media address not allowed');")).toBeLessThan(src.indexOf('fetchAllowedMedia(originalUrl)'));
  });
  it('get-club-media drops what the caller may not see, decided from the database', () => {
    const src = read('get-club-media');
    expect(src).toContain('status,\n          visibility,\n          moderation_hidden');
    expect(src).toContain('postVisibleTo((item as any).posts, member.id, relation)');
    expect(src).toContain('ownerVisibleTo((item as any).course_ratings.user_id, member.id, relation)');
    const access = readFileSync(join(ROOT, '_shared/mediaAccess.ts'), 'utf8');
    expect(access).toContain(".from('user_friends').select('friend_id').eq('user_id', callerId).eq('status', 'accepted')");
    expect(access).toContain(".from('user_friends').select('user_id').eq('friend_id', callerId).eq('status', 'accepted')");
    expect(access).toContain(".from('user_profiles').select('id, is_public')");
  });
  it('photo upload: bytes checked, key built by the server under the caller\'s own folder', () => {
    const src = read('cloudflare-r2-upload');
    expect(src).toContain('checkImageBytes(new Uint8Array(fileContent), MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)');
    expect(src).toContain('const fullPath = `${user.id}/${safeBucketType}/${uniqueFileName}`;');
    expect(src).toContain('const user = { id: member.id };');
    expect(src).toContain("const fileExtension = EXTENSION_FOR[imageCheck.type] ?? 'jpg';");
    expect(src).not.toContain("fileName.split('.').pop()");
    expect(src).not.toContain('file.type ||');
  });
  it('video upload: the app\'s own limits on the server, videos only, and the uploader stamped', () => {
    const tus = read('cloudflare-stream-tus-endpoint');
    expect(tus).toContain('const MAX_VIDEO_SIZE_BYTES = 4 * 1024 * 1024 * 1024;');
    expect(tus).toContain('const MAX_VIDEO_DURATION_SECONDS = 7200;');
    expect(tus).toContain('if (fileSizeBytes > MAX_VIDEO_SIZE_BYTES || maxDurationSeconds > MAX_VIDEO_DURATION_SECONDS) {');
    expect(tus).toContain("declaredType.startsWith('video/')");
    expect(tus).toContain('"Upload-Creator": user.id,');
    const limits = readFileSync('src/constants/postLimits.ts', 'utf8');
    expect(limits).toContain('MAX_VIDEO_SIZE_BYTES: 4 * 1024 * 1024 * 1024,');
    expect(limits).toContain('MAX_VIDEO_DURATION_SECONDS: 7200,');
    expect(read('cloudflare-stream-upload')).toContain('creator: member.id,');
  });
  it('video details and deletes: only for the uploader or something the caller can see', () => {
    for (const name of ['cloudflare-stream-upload', 'cloudflare-stream-details']) {
      const src = read(name);
      expect(src, name).toMatch(/if \(!\(await canAccessStream\(svc, member\.id, videoId, [^)]+\)\)\) \{/);
      expect(src, name).toContain('STREAM_UID.test(videoId)');
    }
    const del = read('cloudflare-stream-delete');
    const proof = del.indexOf('if (typeof creator !== "string" || creator !== user.id) {');
    expect(proof).toBeGreaterThan(-1);
    expect(proof).toBeLessThan(del.indexOf('method: "DELETE"'));
  });
  it('photo deletes: only keys under the caller\'s own drafts folder', () => {
    const src = read('cloudflare-r2-delete');
    expect(src).toContain('const ownDrafts = `${user.id}/drafts/`;');
    expect(src).toContain('!key.startsWith(ownDrafts)');
    expect(src.indexOf('invalidKeys.length > 0')).toBeLessThan(src.indexOf('method: "DELETE"'));
  });
  it('voice notes: the hint is fixed on the server and the request\'s prompt is ignored', () => {
    const src = read('voice-to-text');
    expect(src).toContain('const { audio, mimeType, courseId } = await req.json();');
    expect(src).toContain('const hint = whisperPrompt(FIXED_HINT);');
    expect(src).toContain('const MAX_AUDIO_BYTES = 25 * 1024 * 1024;');
  });
  it('address search never logs the query', () => {
    expect(read('address-search')).not.toMatch(/console\.\w+\([^)]*\bquery\b/);
  });
});

describe('emails', () => {
  it('the three result emails read a decision from the request row by id', () => {
    expect(read('send-course-claim-result-email')).toContain('.from("course_claim_requests")\n      .select("business_id, status, admin_note")\n      .eq("id", request_id)');
    expect(read('send-business-verification-result-email')).toContain('.select("business_id, status, admin_note, review_reason")\n        .eq("id", input.request_id)');
    expect(read('send-golfer-verification-result-email')).toContain('.select("user_id, status, review_reason, admin_note, kind")\n        .eq("id", input.request_id)');
    for (const name of ['approve-course-claim', 'reject-course-claim', 'request-info-course-claim', 'verify-business-approve', 'verify-business-reject', 'verify-business-request-info']) {
      expect(read(name), name).toContain('body: { request_id: request.id },');
    }
  });
  it('only a removal or a revocation passes its note, and a revocation is sent only once the badge is gone', () => {
    expect(read('verify-business-revoke')).toContain('revocation: true,');
    expect(read('send-business-verification-result-email')).toContain('if (state.is_verified) return reply({ ok: true, skipped: "still_verified" }, 200);');
    expect(read('verify-golfer-decision')).toContain(': { user_id: userId, removal: true, reason, admin_note: note },');
  });
  it('no email function logs an address', () => {
    for (const name of ['send-golfer-verification-result-email', 'send-business-verification-result-email', 'send-course-claim-result-email', 'send-business-verification-email', 'invite-request']) {
      // Log labels are text; what matters is that no address VALUE is passed.
      const src = read(name)
        .replace(/"[^"\n]*"|'[^'\n]*'/g, '""')
        .replace(/`[^`]*`/g, (t) => (t.match(/\$\{[^}]*\}/g) ?? []).join(' '));
      expect(src, name).not.toMatch(/console\.\w+\([^;]*\b(recipient|adminEmail|toEmail|email)\b[^;]*\);/);
    }
  });
  it('user text in an email is escaped', () => {
    expect(read('send-business-invite')).toContain('<strong>${escapeHtml(inviterName)}</strong> invited you to join <strong>${escapeHtml(businessName)}</strong>');
    expect(read('request-course-claim')).toContain('${escapeHtml(proof_note)}</p>');
    expect(read('request-course-claim')).toContain('<strong>${escapeHtml(businessName)}</strong>');
    expect(read('send-business-verification-email')).toContain("${escapeHtml(businessName || 'Not provided')}");
    for (const name of ['send-course-claim-result-email', 'send-business-verification-result-email']) {
      expect(read(name), name).not.toContain('<strong>${businessName}</strong>');
    }
  });
  it('the verification request email is sent only for a business the caller belongs to', () => {
    const src = read('send-business-verification-email');
    const membership = src.indexOf(".eq('user_profile_id', member.id)");
    expect(membership).toBeGreaterThan(-1);
    expect(src.indexOf('if (memberErr || !membership) return forbidden(corsHeaders);')).toBeLessThan(src.indexOf('api.resend.com'));
    expect(readFileSync('src/components/business/verification/VerificationFlowSheet.tsx', 'utf8')).toContain('            businessId,\n');
  });
});

describe('Step 6', () => {
  it('the Discover trace switch works only in development builds', () => {
    const src = readFileSync('src/utils/discoverTimeline.ts', 'utf8');
    const at = src.indexOf('const DEBUG_ENABLED = () => {');
    expect(src.slice(at, at + 200)).toContain('if (!import.meta.env.DEV) return false;');
  });
});
