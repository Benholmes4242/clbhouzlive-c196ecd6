// Security brief, 24 Dec 2026: items 4 and 5 (the two that are app code).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { REDACTED, redactLongRuns } from '../../supabase/functions/sync-whs-one/operator';
import { CONNECT_FAIL_CODES, connectFailReason } from '@/lib/whs/connectFailReason';

const read = (p: string) => readFileSync(p, 'utf8');
const hex64 = Array.from({ length: 64 }, (_, i) => '0123456789abcdef'[i % 16]).join('');
const b64 = Array.from({ length: 44 }, (_, i) => 'Ab3+/Zx9'[i % 8]).join('') + '=';

describe('item 4: the operator log never stores a long unbroken string', () => {
  it('a 64-character hex string is replaced whole', () => {
    expect(redactLongRuns(hex64)).toBe(REDACTED);
    expect(redactLongRuns(`"${hex64}"`)).toBe(`"${REDACTED}"`);
  });
  it('a base64 string is replaced whole', () => {
    expect(redactLongRuns(b64)).toBe(REDACTED);
  });
  it('a secret inside other text goes, the rest stays', () => {
    expect(redactLongRuns(`{"user_id":"${hex64}","x":1}`)).toBe(`{"user_id":"${REDACTED}","x":1}`);
  });
  it('a 20-character run goes and a 19-character run stays', () => {
    expect(redactLongRuns('a'.repeat(20))).toBe(REDACTED);
    expect(redactLongRuns('a'.repeat(19))).toBe('a'.repeat(19));
  });
  it.each(['not-an-id', '(none)', '42', '11111111-2222-4333-8444-55555555555', 'ben@example.com'])(
    'a mistyped member id is kept as sent: %s',
    (sent) => expect(redactLongRuns(sent)).toBe(sent),
  );
  it('the stored detail passes through the redaction before the length cap', () => {
    const src = read('supabase/functions/sync-whs-one/operator.ts');
    expect(src).toContain('detail: redactLongRuns(String(sent)).slice(0, 200)');
    expect(src).not.toMatch(/detail: String\(sent\)/);
  });
});

describe('item 5: whs_connect_failed carries a reason from a closed list', () => {
  it.each([...CONNECT_FAIL_CODES])('the server code %s is its own reason', (code) => {
    expect(connectFailReason(code, null)).toBe(code);
  });
  it('mistyped details and a fault read differently', () => {
    expect(connectFailReason('eg_auth_failed', null)).toBe('eg_auth_failed');
    expect(connectFailReason('internal_error', null)).toBe('internal_error');
    expect(connectFailReason('eg_unavailable', null)).toBe('eg_unavailable');
  });
  it('a code that is not listed is never passed through', () => {
    expect(connectFailReason('Passport 1234567 refused', null)).toBe('unlisted_code');
    expect(connectFailReason('', null)).toBe('unlisted_code');
  });
  it('a handicap linked to another account says so', () => {
    expect(connectFailReason('internal_error', null, true)).toBe('linked_elsewhere');
  });
  it('a thrown error gives its kind, never its message', () => {
    const abort = new Error('membership 1234567'); abort.name = 'AbortError';
    expect(connectFailReason(null, abort)).toBe('timeout');
    expect(connectFailReason(null, new TypeError('Failed to fetch 1234567'))).toBe('network');
    expect(connectFailReason(null, new Error('password hunter2'))).toBe('client_error');
    expect(connectFailReason(null, 'a string')).toBe('client_error');
  });
  it('every whs_connect_failed event in the connect screen sends a reason', () => {
    const src = read('src/components/profile/handicap/whs/WhsConnectScreen.tsx');
    const events = src.split("analyticsEvents.track('whs_connect_failed'").slice(1).map((s) => s.slice(0, s.indexOf('});')));
    expect(events).toHaveLength(4);
    for (const e of events) {
      expect(e).toContain('reason: connectFailReason(');
      expect(e).not.toMatch(/membership|password|passport|message/i);
    }
  });
});

describe('item 1: the friends leaderboard is read as the member wherever a member is signed in', () => {
  it('handicap insights reads it with the member sign-in, not the service role', () => {
    const src = read('supabase/functions/generate-handicap-insights/index.ts');
    expect(src).toContain("userClient.rpc('get_friend_leaderboard'");
    expect(src).not.toContain("admin.rpc('get_friend_leaderboard'");
  });
});
