/**
 * Phase 2, step 2 (16 Dec 2026): consent at the connect screen.
 * Conformed 17 Dec 2026 to the signed-off screen brief: its own screen before
 * any credential is typed; the box is never pre-ticked; Connect is inert until
 * it is ticked; the screen links the Handicap and Third-Party Data Policy and
 * the Privacy Policy; tapping Connect records the consent before any connection
 * is attempted, and the server reads the document versions at that moment.
 * Wording is Ben's and is asserted nowhere here.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import {
  checkConsent,
  CONSENT_DOCUMENT_SLUGS,
  CONSENT_BASIS_IN_APP,
  CONSENT_BASIS_VERBAL,
  CONSENT_MAX_AGE_MS,
  CONSENT_STATEMENT,
} from '../../supabase/functions/_shared/whsConsentRules';

const DOCS = [
  { slug: 'privacy', title: 'Privacy Policy', version_id: '11111111-1111-4111-8111-111111111111', effective_date: null },
  { slug: 'terms', title: 'Terms of Service', version_id: '22222222-2222-4222-8222-222222222222', effective_date: null },
  { slug: 'handicap-data', title: 'Handicap and Third-Party Data Policy', version_id: '33333333-3333-4333-8333-333333333333', effective_date: null },
];

const fetchConsentDocuments = vi.fn();
const recordConsent = vi.fn();
vi.mock('@/lib/whs/api', () => ({
  fetchConsentDocuments: () => fetchConsentDocuments(),
  recordConsent: (...a: unknown[]) => recordConsent(...a),
}));
vi.mock('@/hooks/useLegalDocuments', () => ({ useLegalDocument: () => ({ data: null, isFetched: false, isError: false }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import ConsentScreen from '@/components/profile/handicap/whs/connect/ConsentScreen';

function mount(onConsent = vi.fn()) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><ConsentScreen onConsent={onConsent} /></QueryClientProvider>);
  return onConsent;
}

const connectButton = () => screen.getByRole('button', { name: /^Connect$/ });
const inert = () => connectButton().getAttribute('aria-disabled') === 'true';

const NOW = Date.parse('2026-12-16T12:00:00Z');
const sent = (over: Record<string, unknown> = {}) => ({
  ticked_at: new Date(NOW - 60_000).toISOString(),
  documents: DOCS.map((d) => ({ slug: d.slug, version_id: d.version_id })),
  statement: 'I agree.',
  ...over,
});
/** The two documents the signed-off screen links, in the order shown, at their live versions. */
const liveTwo = (live = DOCS) => CONSENT_DOCUMENT_SLUGS.map((slug) => ({ slug, version_id: live.find((d) => d.slug === slug)!.version_id }));

describe('consent screen', () => {
  beforeEach(() => {
    fetchConsentDocuments.mockReset();
    recordConsent.mockReset();
    recordConsent.mockResolvedValue({ consent_id: 'c-1' });
  });

  it('the box starts unticked and Connect is inert', () => {
    mount();
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
    expect(inert()).toBe(true);
  });

  it('links the two documents, in the order shown', () => {
    mount();
    expect(Array.from(document.querySelectorAll('[data-consent-link]')).map((n) => n.getAttribute('data-consent-link')))
      .toEqual(['handicap-data', 'privacy']);
  });

  it('Connect hands over nothing until the box is ticked, then the id of the consent recorded at the tap', async () => {
    const onConsent = mount();
    fireEvent.click(connectButton());
    expect(recordConsent).not.toHaveBeenCalled();
    expect(onConsent).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(connectButton());
    await waitFor(() => expect(onConsent).toHaveBeenCalledTimes(1));
    expect(onConsent.mock.calls[0][0]).toEqual({ consent_id: 'c-1' });
    expect(recordConsent).toHaveBeenCalledTimes(1);
    const [tickedAt, statement] = recordConsent.mock.calls[0];
    expect(Number.isFinite(Date.parse(tickedAt as string))).toBe(true);
    expect(statement).toBe(CONSENT_STATEMENT);
  });

  it('unticking makes Connect inert again', () => {
    mount();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(inert()).toBe(false);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(inert()).toBe(true);
    fireEvent.click(connectButton());
    expect(recordConsent).not.toHaveBeenCalled();
  });

  it('a tick cannot continue when the consent could not be recorded', async () => {
    recordConsent.mockRejectedValue(new Error('record_failed'));
    const onConsent = mount();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(connectButton());
    await waitFor(() => expect(recordConsent).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(connectButton().getAttribute('aria-busy')).toBeNull());
    expect(onConsent).not.toHaveBeenCalled();
  });

  it('the explanation comes before the tick box, and the tick box before the links', () => {
    mount();
    const order = ['[data-consent-rows]', '[data-consent-qualifier]', '[data-consent-tick]', '[data-consent-links]'].map((s) => document.querySelector(s)!);
    for (let i = 0; i < order.length - 1; i++) {
      expect(order[i].compareDocumentPosition(order[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(document.querySelector('input[type="password"]')).toBeNull();
  });
});

describe('consent rules on the server', () => {
  it('names exactly the two documents', () => {
    expect([...CONSENT_DOCUMENT_SLUGS]).toEqual(['handicap-data', 'privacy']);
  });

  it('accepts a tick against the live version of every document', () => {
    const r = checkConsent(sent({ statement: CONSENT_STATEMENT }), DOCS, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.record.documents_shown).toEqual(liveTwo());
  });

  it('refuses when nothing was sent', () => {
    expect(checkConsent(undefined, DOCS, NOW)).toMatchObject({ ok: false, code: 'consent_required' });
  });

  it('refuses when one of the three documents was not shown', () => {
    const r = checkConsent(sent({ documents: sent().documents.slice(0, 2) }), DOCS, NOW);
    expect(r).toMatchObject({ ok: false, code: 'consent_required' });
  });

  it('records the version published at that moment, never the one the app sent', () => {
    const live = DOCS.map((d) => (d.slug === 'privacy' ? { ...d, version_id: '44444444-4444-4444-8444-444444444444' } : d));
    const r = checkConsent(sent({ statement: CONSENT_STATEMENT }), live, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.record.documents_shown).toEqual(liveTwo(live));
    expect(checkConsent(sent({ statement: CONSENT_STATEMENT }), live.filter((d) => d.slug !== 'privacy'), NOW))
      .toMatchObject({ ok: false, code: 'consent_documents_unavailable' });
  });

  it('refuses a tick from the future and a tick older than the limit', () => {
    expect(checkConsent(sent({ ticked_at: new Date(NOW + 10 * 60_000).toISOString() }), DOCS, NOW).ok).toBe(false);
    expect(checkConsent(sent({ ticked_at: new Date(NOW - CONSENT_MAX_AGE_MS - 1000).toISOString() }), DOCS, NOW).ok).toBe(false);
  });

  it('never records placeholder wording as what a member agreed to', () => {
    expect(checkConsent(sent({ statement: '[Placeholder consent sentence beside the tick box.]' }), DOCS, NOW))
      .toMatchObject({ ok: false, code: 'consent_required' });
  });

  it('the two kinds of record keep different names', () => {
    expect(CONSENT_BASIS_IN_APP).toBe('in-app tick box');
    expect(CONSENT_BASIS_VERBAL).toBe('verbal, obtained before connection');
    const sql = readFileSync('.lovable/reports/legal-consent/sql/03-connection-consents.sql', 'utf8');
    expect(sql).toContain(`'${CONSENT_BASIS_IN_APP}'`);
    expect(sql).toContain(`'${CONSENT_BASIS_VERBAL}'`);
  });
});

describe('connect function', () => {
  const src = readFileSync('supabase/functions/connect-whs/index.ts', 'utf8');

  it('checks consent before the password is sent to England Golf', () => {
    const check = src.indexOf('consentRowRefusal(await readConsentRecord(admin, sentId), user.id, Date.now())');
    expect(check).toBeGreaterThan(-1);
    expect(check).toBeLessThan(src.indexOf('egAuth(body.membership_number, body.password)'));
  });

  it('ties the recorded consent to the connection before anything is fetched, and undoes the connection if that fails', () => {
    const link = src.indexOf('linkConsentRecord(admin, consentId, user.id, connection.id)');
    expect(link).toBeGreaterThan(-1);
    expect(link).toBeLessThan(src.indexOf('syncResult = await runInitialSync('));
    expect(src).toContain('"connect-whs:consent-rollback"');
    const recorder = readFileSync('supabase/functions/whs-record-consent/index.ts', 'utf8');
    expect(recorder).toContain('checkConsent(parsed.data, live, Date.now())');
  });
});
