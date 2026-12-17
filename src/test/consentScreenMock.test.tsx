/**
 * Handicap consent screen, built to Ben's signed-off mock (17 Dec 2026).
 * The wording is legally operative, so every string is asserted exactly as the
 * brief gives it. Rules: the box is never pre-ticked; Connect is inert until it
 * is ticked; Connect records the consent row before any connection; Not now and
 * back record nothing; the server reads the document versions itself; with the
 * flag on, no new connection is created without a row.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import {
  checkConsent, consentRowRefusal, CONSENT_DOCUMENT_SLUGS, CONSENT_STATEMENT, CONSENT_MAX_AGE_MS, CONSENT_BASIS_IN_APP, CONSENT_BASIS_VERBAL,
} from '../../supabase/functions/_shared/whsConsentRules';

const recordConsent = vi.fn();
const toastError = vi.fn();
vi.mock('@/lib/whs/api', () => ({ recordConsent: (...a: unknown[]) => recordConsent(...a) }));
vi.mock('sonner', () => ({ toast: { error: (...a: unknown[]) => toastError(...a), success: vi.fn() } }));
vi.mock('@/hooks/useLegalDocuments', () => ({ useLegalDocument: () => ({ data: null, isFetched: false, isError: false }) }));

import ConsentScreen from '@/components/profile/handicap/whs/connect/ConsentScreen';
import { CONSENT_COPY } from '@/components/profile/handicap/whs/connect/consentCopy';

const mount = (props: Partial<React.ComponentProps<typeof ConsentScreen>> = {}) => {
  const onConsent = vi.fn();
  const onNotNow = vi.fn();
  render(<ConsentScreen onConsent={onConsent} onNotNow={onNotNow} {...props} />);
  return { onConsent, onNotNow };
};
const connectButton = () => screen.getByRole('button', { name: 'Connect' });
const text = (sel: string) => (document.querySelector(sel)?.textContent ?? '').replace(/\s+/g, ' ').trim();

beforeEach(() => { recordConsent.mockReset(); toastError.mockReset(); });

describe('consent screen wording, exact', () => {
  it('title is two lines with a hard break', () => {
    mount();
    const title = document.querySelector('[data-consent-title]')!;
    expect(title.innerHTML).toBe('Permission to connect<br>England Golf');
  });

  it('lede, four rows in order, qualifier, sentence, links line and buttons', () => {
    mount();
    expect(screen.getByText('To keep your handicap current, clbhouz signs in to England Golf as you. Here is exactly what that involves.')).toBeTruthy();
    const rows = Array.from(document.querySelectorAll('[data-consent-row]')).map((r) => Array.from(r.querySelectorAll('span')).map((s) => s.childNodes[0]?.textContent ?? ''));
    expect(rows).toEqual([
      ['We store', 'Your England Golf sign-in details', 'Encrypted. Never shown to anyone, including us.'],
      ['We take', 'Your handicap record, your rounds, your England Golf profile and your England Golf friends list'],
      ['How often', 'Up to four times a day', 'Whether or not the app is open.'],
      ['Stopping', 'Any time, in Manage handicap', 'Disconnect, or remove your handicap data as well.'],
    ]);
    expect(text('[data-consent-qualifier]')).toBe('From your England Golf friends list we keep only golfers who are already clbhouz members and have connected their own handicap. Everyone else is discarded the moment it reaches us.');
    expect(document.querySelector('[data-consent-qualifier] strong')!.textContent).toBe('only golfers who are already clbhouz members');
    expect(text('.consent-m-label')).toBe("I'm giving clbhouz permission to sign in to England Golf as me and keep my handicap up to date.");
    expect(text('[data-consent-links]')).toBe('Read the Handicap and Third-Party Data Policy and the Privacy Policy.');
    expect(connectButton().textContent).toBe('Connect');
    expect(screen.getByRole('button', { name: 'Not now' })).toBeTruthy();
  });

  it('the sentence shown is the one sentence the server records', () => {
    expect(CONSENT_COPY.statement).toBe(CONSENT_STATEMENT);
    expect(CONSENT_STATEMENT).toBe("I'm giving clbhouz permission to sign in to England Golf as me and keep my handicap up to date.");
  });

  it('both titles are links, in the order shown, and open the document in the app', () => {
    mount();
    const links = Array.from(document.querySelectorAll('[data-consent-link]'));
    expect(links.map((l) => l.getAttribute('data-consent-link'))).toEqual(['handicap-data', 'privacy']);
    expect(links.every((l) => l.tagName === 'BUTTON')).toBe(true);
    expect(document.querySelector('[data-connect-consent] a[href]')).toBeNull();
  });

  it('carries no step counter, icon or illustration, and one tick box only', () => {
    mount();
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(document.querySelector('[data-connect-consent] img')).toBeNull();
    expect(document.querySelector('[data-connect-consent] [role="progressbar"]')).toBeNull();
    expect(document.querySelectorAll('[data-connect-consent] svg')).toHaveLength(0);
  });
});

describe('consent screen behaviour', () => {
  it('the box is empty on arrival, and again on every return', () => {
    mount();
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole('checkbox'));
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
    cleanup();
    mount();
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
  });

  it('Connect is present but inert until the box is ticked: tapping it does nothing and shows nothing', () => {
    const { onConsent } = mount();
    expect(connectButton().getAttribute('data-on')).toBe('false');
    expect(connectButton().getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(connectButton());
    expect(recordConsent).not.toHaveBeenCalled();
    expect(onConsent).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
  });

  it('ticking makes Connect live and unticking makes it inert again', () => {
    mount();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(connectButton().getAttribute('data-on')).toBe('true');
    expect(document.querySelector('[data-consent-tick]')!.getAttribute('data-on')).toBe('true');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(connectButton().getAttribute('data-on')).toBe('false');
  });

  it('the whole consent row is the tap target', () => {
    mount();
    const row = document.querySelector('[data-consent-tick]')!;
    expect(row.tagName).toBe('LABEL');
    expect(row.contains(screen.getByRole('checkbox'))).toBe(true);
  });

  it('Connect records the consent first, then hands its id on', async () => {
    recordConsent.mockResolvedValue({ consent_id: 'c1' });
    const { onConsent } = mount();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(connectButton());
    await waitFor(() => expect(onConsent).toHaveBeenCalledWith({ consent_id: 'c1' }));
    expect(recordConsent).toHaveBeenCalledTimes(1);
    const [tickedAt, statement] = recordConsent.mock.calls[0];
    expect(Number.isFinite(Date.parse(tickedAt as string))).toBe(true);
    expect(statement).toBe(CONSENT_STATEMENT);
  });

  it('if the record cannot be written the member goes no further', async () => {
    recordConsent.mockRejectedValue(new Error('consent_not_recorded'));
    const { onConsent } = mount();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(connectButton());
    await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
    expect(onConsent).not.toHaveBeenCalled();
  });

  it('Not now leaves and records nothing, ticked or not', () => {
    const { onNotNow, onConsent } = mount();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(onNotNow).toHaveBeenCalledTimes(1);
    expect(recordConsent).not.toHaveBeenCalled();
    expect(onConsent).not.toHaveBeenCalled();
  });
});

describe('consent screen paint', () => {
  const css = readFileSync('src/components/profile/handicap/whs/connect/connect-seat.css', 'utf8');
  const rules = css.split('\n').filter((l) => l.startsWith('.consent-m'));

  it('nothing changes size when pressed: opacity only', () => {
    expect(rules.some((l) => /(^|[^-])transform\s*:|scale\(/.test(l))).toBe(false);
    expect(rules.filter((l) => l.includes(':active')).every((l) => /opacity: (\.9|1)/.test(l))).toBe(true);
  });

  it('the mock amber is the only colour', () => {
    const colours = new Set(rules.join('\n').match(/#[0-9A-Fa-f]{3,6}\b/g));
    const grey = (h: string) => { const x = h.length === 4 ? h.slice(1).split('').map((c) => c + c).join('') : h.slice(1); const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); return Math.max(r, g, b) - Math.min(r, g, b) <= 6; };
    expect([...colours].filter((c) => !grey(c))).toEqual(['#E3A33B']);
  });

  it('weights stay within 400, 500, 600 and 700', () => {
    const weights = rules.join('\n').match(/font-weight: (\d+)/g) ?? [];
    expect(weights.every((w) => ['400', '500', '600', '700'].includes(w.replace('font-weight: ', '')))).toBe(true);
  });
});

describe('consent rules on the server', () => {
  const NOW = Date.parse('2026-12-17T12:00:00Z');
  const LIVE = [
    { slug: 'handicap-data', version_id: 'v-handicap' },
    { slug: 'privacy', version_id: 'v-privacy' },
    { slug: 'terms', version_id: 'v-terms' },
  ];
  const sent = (over: Record<string, unknown> = {}) => ({ ticked_at: new Date(NOW - 60_000).toISOString(), statement: CONSENT_STATEMENT, ...over });

  it('names exactly the two documents the screen links', () => {
    expect([...CONSENT_DOCUMENT_SLUGS]).toEqual(['handicap-data', 'privacy']);
  });

  it('records the versions the server read, never anything the app sent', () => {
    const r = checkConsent({ ...sent(), documents: [{ slug: 'privacy', version_id: 'forged' }] }, LIVE, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.record.documents_shown).toEqual([{ slug: 'handicap-data', version_id: 'v-handicap' }, { slug: 'privacy', version_id: 'v-privacy' }]);
      expect(r.record.statement_shown).toBe(CONSENT_STATEMENT);
    }
  });

  it('refuses any sentence but the signed-off one, and a missing or stale tick', () => {
    expect(checkConsent(sent({ statement: 'I agree.' }), LIVE, NOW)).toMatchObject({ ok: false, code: 'consent_required' });
    expect(checkConsent(undefined, LIVE, NOW)).toMatchObject({ ok: false, code: 'consent_required' });
    expect(checkConsent(sent({ ticked_at: new Date(NOW + 10 * 60_000).toISOString() }), LIVE, NOW).ok).toBe(false);
    expect(checkConsent(sent({ ticked_at: new Date(NOW - CONSENT_MAX_AGE_MS - 1000).toISOString() }), LIVE, NOW).ok).toBe(false);
  });

  it('records nothing when a linked document has no published version', () => {
    expect(checkConsent(sent(), LIVE.filter((d) => d.slug !== 'privacy'), NOW)).toMatchObject({ ok: false, code: 'consent_documents_unavailable' });
  });

  it('a recorded consent starts a connection only for its own member, once, while recent', () => {
    const row = { id: 'c1', user_id: 'u1', basis: CONSENT_BASIS_IN_APP, connection_id: null, connection_ended_at: null, consented_at: new Date(NOW - 60_000).toISOString() };
    expect(consentRowRefusal(row, 'u1', NOW)).toBeNull();
    expect(consentRowRefusal(null, 'u1', NOW)).not.toBeNull();
    expect(consentRowRefusal(row, 'u2', NOW)).not.toBeNull();
    expect(consentRowRefusal({ ...row, basis: CONSENT_BASIS_VERBAL }, 'u1', NOW)).not.toBeNull();
    expect(consentRowRefusal({ ...row, connection_id: 'x' }, 'u1', NOW)).not.toBeNull();
    expect(consentRowRefusal({ ...row, connection_ended_at: new Date(NOW).toISOString() }, 'u1', NOW)).not.toBeNull();
    expect(consentRowRefusal({ ...row, consented_at: new Date(NOW - CONSENT_MAX_AGE_MS - 1000).toISOString() }, 'u1', NOW)).not.toBeNull();
  });
});

describe('server functions', () => {
  const record = readFileSync('supabase/functions/whs-record-consent/index.ts', 'utf8');
  const shared = readFileSync('supabase/functions/_shared/whsConsent.ts', 'utf8');
  const connect = readFileSync('supabase/functions/connect-whs/index.ts', 'utf8');

  it('the record is written by a signed-in member only, with versions read from the version history', () => {
    expect(record).toContain('caller.auth.getUser(');
    expect(record.indexOf('caller.auth.getUser(')).toBeLessThan(record.indexOf('writeConsentRecord('));
    expect(record).toContain('readLiveConsentDocuments(admin)');
    expect(shared).toContain('.from("legal_document_versions")');
    expect(shared).toContain('connection_id: null');
  });

  it('with the flag on, the server refuses a new connection that has no consent row, before the password goes anywhere', () => {
    const guard = connect.indexOf('consentRowRefusal(await readConsentRecord(admin, sentId), user.id, Date.now())');
    expect(guard).toBeGreaterThan(-1);
    expect(connect).toContain('Deno.env.get("WHS_CONSENT_REQUIRED") === "1"');
    expect(connect).toContain('"consent refused: none recorded"');
    expect(guard).toBeLessThan(connect.indexOf('egAuth(body.membership_number, body.password)'));
  });

  it('the row is tied to the connection before anything is fetched, and a failed connection never removes it', () => {
    const link = connect.indexOf('linkConsentRecord(admin, consentId, user.id, connection.id)');
    expect(link).toBeGreaterThan(-1);
    expect(link).toBeLessThan(connect.indexOf('syncResult = await runInitialSync('));
    expect(connect).not.toContain('from("whs_connection_consents")');
    expect(shared).not.toMatch(/whs_connection_consents"\)\s*\.delete/);
  });
});
