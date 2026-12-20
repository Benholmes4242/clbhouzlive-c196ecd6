/**
 * Ben's reply of 20 Dec 2026, 21:00.
 *  - The twelve hour lifetime is an absolute cap and is never randomised; a
 *    rung whose randomised time would fall beyond it is not scheduled at all.
 *  - A consent row written when Connect is tapped satisfies the live shape
 *    rule on whs_connection_consents.
 *  - The member wording is exactly as sent, and the engineer's lapsed-token
 *    reason cannot reach a member's screen.
 *  - A member who already has a live connection makes no fresh attempt.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  BACKGROUND_LADDER_OFFSETS_MS,
  CONNECT_SUCCESS_PUSH,
  FIRST_BACKGROUND_RUNG,
  LADDER_LIFETIME_MS,
  LAST_RUNG,
  gateBeforeRung,
  ladderEndsAt,
  nextAfterAttempt,
  rungDueAt,
} from '../../supabase/functions/_shared/whsConnectLadder';
import { writeConsentRecord } from '../../supabase/functions/_shared/whsConsent';
import { CONSENT_STATEMENT, checkConsent } from '../../supabase/functions/_shared/whsConsentRules';
import {
  CONNECT_CONNECTING,
  CONNECT_COULD_NOT,
  CONNECT_DETAILS_REFUSED,
  CONNECT_MAINTENANCE,
  CONNECT_STILL_CONNECTING,
  CONNECT_STILL_WORKING,
} from '@/lib/whs/connectCopy';

const HOUR = 3_600_000;
const T0 = Date.UTC(2026, 11, 20, 17, 0, 0);
const END = T0 + 12 * HOUR;
const read = (p: string) => readFileSync(p, 'utf8');

describe('the twelve hour cap', () => {
  it('ends twelve hours from the original attempt, exactly', () => {
    expect(LADDER_LIFETIME_MS).toBe(12 * HOUR);
    expect(ladderEndsAt(T0)).toBe(END);
  });

  it('the 12 hour rung is scheduled on or before the cap and never after it', () => {
    expect(rungDueAt(T0, LAST_RUNG, 0)).toBe(T0 + 9.6 * HOUR);
    expect(rungDueAt(T0, LAST_RUNG, 0.5)).toBe(END);
    // One step past the midpoint is already beyond twelve hours: not scheduled.
    expect(rungDueAt(T0, LAST_RUNG, 0.5 + 1e-9)).toBeNull();
    expect(rungDueAt(T0, LAST_RUNG, 0.75)).toBeNull();
    expect(rungDueAt(T0, LAST_RUNG, 1)).toBeNull();
  });

  it('no rung, at any randomisation, is ever due after twelve hours', () => {
    for (let rung = FIRST_BACKGROUND_RUNG; rung <= LAST_RUNG; rung++) {
      for (let i = 0; i <= 1000; i++) {
        const due = rungDueAt(T0, rung, i / 1000);
        if (due !== null) expect(due).toBeLessThanOrEqual(END);
      }
    }
  });

  it('every rung but the last keeps its full plus or minus 20 percent', () => {
    for (let rung = FIRST_BACKGROUND_RUNG; rung < LAST_RUNG; rung++) {
      const off = BACKGROUND_LADDER_OFFSETS_MS[rung - FIRST_BACKGROUND_RUNG];
      expect(rungDueAt(T0, rung, 0)! - T0).toBeCloseTo(off * 0.8, -1);
      expect(rungDueAt(T0, rung, 1)! - T0).toBeCloseTo(off * 1.2, -1);
    }
  });

  it('a 12 hour rung that falls beyond the cap ends the ladder instead of being scheduled', () => {
    expect(nextAfterAttempt({ kind: 'unavailable' }, 13, T0, 0.9)).toEqual({ action: 'stop', reason: 'expired' });
    expect(nextAfterAttempt({ kind: 'unavailable' }, 13, T0, 0.25)).toEqual({ action: 'retry', rung: 14, dueAt: T0 + 10.8 * HOUR });
  });

  const base = { originalAttemptAt: T0, cancelled: false, connectedElsewhere: false, erased: false, tokenLapsed: false, tokenExpectedAt: null };

  it('an attempt may run at twelve hours exactly and never a millisecond later', () => {
    expect(gateBeforeRung({ ...base, now: END })).toEqual({ action: 'run' });
    expect(gateBeforeRung({ ...base, now: END + 1 })).toEqual({ action: 'stop', reason: 'expired' });
    // The old allowance let an attempt run up to 14.4 hours.
    expect(gateBeforeRung({ ...base, now: T0 + 12.5 * HOUR })).toEqual({ action: 'stop', reason: 'expired' });
    expect(gateBeforeRung({ ...base, now: T0 + 14.4 * HOUR })).toEqual({ action: 'stop', reason: 'expired' });
  });

  it('a rung held for a fresh token is never held past twelve hours', () => {
    expect(gateBeforeRung({ ...base, now: END - 60_000, tokenLapsed: true })).toEqual({ action: 'stop', reason: 'expired' });
  });
});

describe('the consent row written at the tap', () => {
  /** whs_connection_consents_shape, as Ben pasted it. */
  const satisfiesShape = (r: Record<string, unknown>) =>
    (r.basis === 'in-app tick box' && r.ticked_at != null && r.statement_shown != null
      && Array.isArray(r.documents_shown) && r.documents_shown.length > 0)
    || (r.basis === 'verbal, obtained before connection' && r.ticked_at == null
      && r.statement_shown == null && r.documents_shown == null);

  const live = [
    { slug: 'handicap-third-party-data-policy', version_id: 'v-1' },
    { slug: 'privacy-policy', version_id: 'v-2' },
    { slug: 'privacy', version_id: 'v-3' },
    { slug: 'terms', version_id: 'v-4' },
    { slug: 'handicap-and-third-party-data-policy', version_id: 'v-5' },
  ];

  async function written() {
    const src = read('supabase/functions/_shared/whsConsentRules.ts');
    const slugs = [...(src.match(/CONSENT_DOCUMENT_SLUGS[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
    expect(slugs.length).toBeGreaterThan(0);
    const now = Date.now();
    const checked = checkConsent(
      { ticked_at: new Date(now - 1000).toISOString(), statement: CONSENT_STATEMENT },
      slugs.map((slug, i) => ({ slug, version_id: `v-${i}` })).concat(live),
      now,
    );
    if (checked.ok === false) throw new Error(checked.reason);
    let row: Record<string, unknown> = {};
    const admin = { from: () => ({ insert: (r: Record<string, unknown>) => { row = r; return { select: () => ({ single: async () => ({ data: { id: 'c1' }, error: null }) }) }; } }) };
    await writeConsentRecord(admin as never, 'u1', checked.record);
    return row;
  }

  it('carries the tick time, the sentence and a non-empty list of documents', async () => {
    const row = await written();
    expect(row.basis).toBe('in-app tick box');
    expect(typeof row.ticked_at).toBe('string');
    expect(row.statement_shown).toBe(CONSENT_STATEMENT);
    expect(Array.isArray(row.documents_shown)).toBe(true);
    expect((row.documents_shown as unknown[]).length).toBeGreaterThan(0);
    expect(satisfiesShape(row)).toBe(true);
  });

  it('starts with no connection and a consent time, as the table requires', async () => {
    const row = await written();
    expect(row.connection_id).toBeNull();
    expect(row.consented_at).toBe(row.ticked_at);
    expect(row.provider).toBe('england_golf');
    expect(row.user_id).toBe('u1');
  });

  it('a consent with a document unpublished is refused before any row is written', () => {
    const checked = checkConsent({ ticked_at: new Date().toISOString(), statement: CONSENT_STATEMENT }, [], Date.now());
    expect(checked.ok).toBe(false);
  });
});

describe('member wording, exactly as sent', () => {
  it('the six states', () => {
    expect(CONNECT_CONNECTING).toBe('Connecting your handicap…');
    expect(CONNECT_STILL_CONNECTING).toEqual({
      heading: "We're still connecting your handicap",
      body: "This is taking a little longer than usual. You can carry on using clbhouz — we'll let you know the moment it's done.",
    });
    expect(CONNECT_STILL_WORKING).toEqual({
      heading: 'Still working on your handicap',
      body: "This is taking longer than we'd like. We're still trying, and we'll let you know as soon as it's connected.",
    });
    expect(CONNECT_SUCCESS_PUSH).toEqual({ title: 'clbhouz', body: 'Your handicap is connected. Your rounds are on their way in.' });
    expect(CONNECT_COULD_NOT).toEqual({
      heading: "We couldn't connect your handicap",
      body: "Your England Golf details weren't the problem — this was at our end. Try again whenever suits you.",
    });
    expect(CONNECT_MAINTENANCE).toBe("We're doing some maintenance on the handicap connection. Please try again shortly.");
    expect(CONNECT_DETAILS_REFUSED).toBe("England Golf didn't accept those details. Check your membership number and password, then try again.");
  });

  it('the server answers the two codes with the same sentences', () => {
    const src = read('supabase/functions/connect-whs/index.ts');
    expect(src).toContain(`"${CONNECT_MAINTENANCE}"`);
    expect(src).toContain(`"${CONNECT_DETAILS_REFUSED}"`);
  });
});

describe("the engineer's lapsed-token reason never reaches a member", () => {
  const screen = read('src/components/profile/handicap/whs/WhsConnectScreen.tsx');
  const form = read('src/components/profile/handicap/whs/connect/EnglandGolfForm.tsx');
  const manage = read('src/components/profile/handicap/whs/connect/ManageScreen.tsx');

  it('the connect function records the reason and returns only the code and the member sentence', () => {
    const src = read('supabase/functions/connect-whs/index.ts');
    expect(src).toContain('return errResponse({ ok: false, error_code: errorCode, message }, status);');
    expect(src).not.toMatch(/errResponse\(\{[^}]*\breason\b/);
    expect(src).not.toMatch(/errResponse\(\{[^}]*failure_reason/);
  });

  it('the connect screen shows its own sentence for a code, never the text the server sent', () => {
    expect(screen).toContain('ERROR_MESSAGES[code] ?? ERROR_MESSAGES.internal_error');
    expect(screen).not.toContain('?? data.message');
    expect(screen).toContain('eg_connection_refreshing: CONNECT_MAINTENANCE');
    expect(screen).toContain('eg_auth_failed: CONNECT_DETAILS_REFUSED');
  });

  it('the manage screen prints no stored sync error text', () => {
    expect(manage).not.toContain('health.detail');
    expect(manage).not.toContain('last_sync_error}');
    expect(manage).toContain('{CONNECT_MAINTENANCE}');
  });

  it('no member screen carries the old refreshing wording or a token name', () => {
    for (const src of [screen, form, manage]) {
      expect(src).not.toContain('being refreshed');
      expect(src).not.toContain('PREAUTH');
      expect(src).not.toContain('preauth');
    }
    expect(form).toContain('{CONNECT_MAINTENANCE}');
  });
});

describe('already connected', () => {
  const screen = read('src/components/profile/handicap/whs/WhsConnectScreen.tsx');

  it('reads the live connection before the connect call and stops without a message', () => {
    const guard = screen.indexOf('live = await fetchWhsConnection(user.id)');
    const call = screen.indexOf('await callConnectWhs(');
    const submitted = screen.indexOf("analyticsEvents.track('whs_connect_submitted'");
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(call);
    expect(guard).toBeLessThan(submitted);
    const block = screen.slice(guard, submitted);
    expect(block).toContain('await onConnected();');
    expect(block).not.toContain('setError(');
    expect(block).not.toContain('toast');
  });

  it('signing in again on the same connection is exempt', () => {
    expect(screen).toContain('if (!reauth && user?.id) {');
  });
});
