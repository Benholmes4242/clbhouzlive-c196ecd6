/**
 * Ben's five rulings, 20 Dec 2026, 21:41: the consent record holds what was
 * shown, retry rows carry retry_of / ladder / rung, a tap opens a pending row,
 * and the notices list knows all three audiences. Structure, not wording.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  CONSENT_BACKGROUND_RETRY_LINE, CONSENT_STATEMENT, checkConsent, consentStatementShown,
} from '../../supabase/functions/_shared/whsConsentRules';
import {
  BACKGROUND_LADDER_OFFSETS_MS, FIRST_BACKGROUND_RUNG, LADDER_BACKGROUND, LADDER_IN_SESSION, LAST_RUNG,
  RUNG_LABELS, ladderOf, rungLabel,
} from '../../supabase/functions/_shared/whsConnectLadder';
import { FIRST_BACKGROUND_RUNG_NUMBER } from '../../supabase/functions/_shared/whsConnectRungs';
import { SESSION_LADDER_GAPS_MS } from '../../supabase/functions/connect-whs/attemptRules';
import { ATTEMPT_PENDING, ATTEMPT_STARTED, noteAttemptReachedDetails } from '../../supabase/functions/_shared/whsConnectAttempt';
import { ALERT_AUDIENCES, ALERT_TYPES, DATABASE_ALERT_TYPES_INFERRED, alertSeverity } from '../../supabase/functions/_shared/adminAlertRules';

const NOW = Date.parse('2026-12-20T21:41:00Z');
const LIVE = [{ slug: 'handicap-data', version_id: 'v-h' }, { slug: 'privacy', version_id: 'v-p' }];
const sent = (statement: string) => ({ ticked_at: new Date(NOW - 1000).toISOString(), statement });

describe('the consent record holds what the member was shown', () => {
  it('without the extra line the recorded text is the sentence alone', () => {
    const r = checkConsent(sent(consentStatementShown(false)), LIVE, NOW);
    expect(r.ok && r.record.statement_shown).toBe(CONSENT_STATEMENT);
    expect(r.ok && r.record.statement_shown.includes(CONSENT_BACKGROUND_RETRY_LINE)).toBe(false);
  });
  it('with the extra line shown the recorded text contains it', () => {
    const r = checkConsent(sent(consentStatementShown(true)), LIVE, NOW);
    expect(r.ok && r.record.statement_shown).toBe(`${CONSENT_STATEMENT}\n${CONSENT_BACKGROUND_RETRY_LINE}`);
  });
  it('any other text is refused, the extra line on its own included', () => {
    expect(checkConsent(sent(CONSENT_BACKGROUND_RETRY_LINE), LIVE, NOW).ok).toBe(false);
    expect(checkConsent(sent(`${CONSENT_STATEMENT} `), LIVE, NOW).ok).toBe(false);
  });
  it('an in-app record carries a tick time, the text and a non-empty documents array', () => {
    const r = checkConsent(sent(consentStatementShown(true)), LIVE, NOW);
    if (!r.ok) throw new Error('expected a record');
    expect(Number.isFinite(Date.parse(r.record.ticked_at))).toBe(true);
    expect(r.record.statement_shown.length).toBeGreaterThan(0);
    expect(Array.isArray(r.record.documents_shown)).toBe(true);
    expect(r.record.documents_shown.length).toBeGreaterThan(0);
  });
  it('the screen sends the text it rendered, not a constant', () => {
    const src = readFileSync('src/components/profile/handicap/whs/connect/ConsentScreen.tsx', 'utf8');
    expect(src).toContain('[statementRef.current?.textContent, extraLineRef.current?.textContent]');
    expect(src).toContain('data-consent-statement ref={statementRef}');
    expect(src).toContain('data-consent-background-retry ref={extraLineRef}');
    expect(src).not.toContain('recordConsent(tickedAt, CONSENT_COPY.statement)');
  });
});

describe('retry rows', () => {
  it('fourteen labels, in order, exactly as ruled', () => {
    expect([...RUNG_LABELS]).toEqual(['2s', '7s', '22s', '47s', '2.5min', '5min', '10min', '20min', '30min', '1hr', '3hr', '6hr', '9hr', '12hr']);
    expect(RUNG_LABELS.length).toBe(SESSION_LADDER_GAPS_MS.length + BACKGROUND_LADDER_OFFSETS_MS.length);
    expect(RUNG_LABELS.length).toBe(LAST_RUNG);
  });
  it('the in-session labels are the elapsed times of the waits', () => {
    let elapsed = 0;
    const labels = SESSION_LADDER_GAPS_MS.map((gap) => { elapsed += gap; return `${elapsed / 1000}s`; });
    expect(labels).toEqual(RUNG_LABELS.slice(0, SESSION_LADDER_GAPS_MS.length));
  });
  it('rungs 1 to 4 are in_session and 5 to 14 are background', () => {
    expect(LADDER_IN_SESSION).toBe('in_session');
    expect(LADDER_BACKGROUND).toBe('background');
    expect(FIRST_BACKGROUND_RUNG_NUMBER).toBe(FIRST_BACKGROUND_RUNG);
    for (let r = 1; r < FIRST_BACKGROUND_RUNG; r++) expect(ladderOf(r)).toBe('in_session');
    for (let r = FIRST_BACKGROUND_RUNG; r <= LAST_RUNG; r++) expect(ladderOf(r)).toBe('background');
  });
  it('no label outside the ladder', () => {
    expect(rungLabel(0)).toBeNull();
    expect(rungLabel(15)).toBeNull();
    expect(rungLabel(1.5)).toBeNull();
    expect(rungLabel(1)).toBe('2s');
    expect(rungLabel(14)).toBe('12hr');
  });
  it('a first tap carries none of the three columns', () => {
    const src = readFileSync('supabase/functions/connect-whs/index.ts', 'utf8');
    const own = src.match(/: \{ user_id: userId, provider: "england_golf", outcome: "started" \};/);
    expect(own).not.toBeNull();
    expect(src.match(/retry_of/g)?.length).toBe(1);
  });
});

describe('the row opened at tap time', () => {
  it('reads pending, then started once the details arrive', async () => {
    expect(ATTEMPT_PENDING).toBe('pending');
    expect(ATTEMPT_STARTED).toBe('started');
    const updates: unknown[] = [];
    const db = { from: () => ({ update: (v: unknown) => { updates.push(v); return { eq: () => Promise.resolve({ error: null }) }; } }) };
    await noteAttemptReachedDetails(db, 'row-1');
    expect(updates).toEqual([{ outcome: 'started', failure_reason: null }]);
  });
  it('does nothing without a row and never throws when the write is refused', async () => {
    let touched = false;
    await noteAttemptReachedDetails({ from: () => { touched = true; return {}; } }, null);
    expect(touched).toBe(false);
    const refused = { from: () => ({ update: () => ({ eq: () => Promise.resolve({ error: { message: 'no' } }) }) }) };
    await expect(noteAttemptReachedDetails(refused, 'row-1')).resolves.toBeUndefined();
  });
  it('the consent step opens it before reading the request or the documents', () => {
    const src = readFileSync('supabase/functions/whs-record-consent/index.ts', 'utf8');
    const open = src.indexOf('startConnectAttempt(admin, user.id)');
    expect(open).toBeGreaterThan(-1);
    expect(open).toBeLessThan(src.indexOf('req.json()'));
    expect(open).toBeLessThan(src.indexOf('readLiveConsentDocuments(admin)'));
    expect(open).toBeLessThan(src.indexOf('writeConsentRecord(admin'));
  });
});

describe('System notices audiences and stored types', () => {
  it('knows all three audiences', () => {
    expect([...ALERT_AUDIENCES].sort()).toEqual(['all', 'full', 'moderators']);
  });
  it('the eight database-written types are listed apart and do not overlap the edge list', () => {
    expect(DATABASE_ALERT_TYPES_INFERRED.length).toBe(8);
    for (const t of DATABASE_ALERT_TYPES_INFERRED) expect((ALERT_TYPES as readonly string[]).includes(t)).toBe(false);
    expect(new Set([...ALERT_TYPES, ...DATABASE_ALERT_TYPES_INFERRED]).size).toBe(19);
  });
  it('none of the eight pushes until Ben says so', () => {
    for (const t of DATABASE_ALERT_TYPES_INFERRED) expect(alertSeverity(t)).toBe('routine');
  });
});
