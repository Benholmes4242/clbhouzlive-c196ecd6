/**
 * Phase 2, step 2 (16 Dec 2026): consent at the connect screen.
 * Ben's rules: its own screen before any credential is typed; the box is never
 * pre-ticked; Continue stays disabled until it is ticked; the screen links the
 * Privacy Policy, the Terms and the Handicap and Third-Party Data Policy; the
 * record names the version of each document shown and when the box was ticked.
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
} from '../../supabase/functions/_shared/whsConsentRules';

const DOCS = [
  { slug: 'privacy', title: 'Privacy Policy', version_id: '11111111-1111-4111-8111-111111111111', effective_date: null },
  { slug: 'terms', title: 'Terms of Service', version_id: '22222222-2222-4222-8222-222222222222', effective_date: null },
  { slug: 'handicap-data', title: 'Handicap and Third-Party Data Policy', version_id: '33333333-3333-4333-8333-333333333333', effective_date: null },
];

const fetchConsentDocuments = vi.fn();
vi.mock('@/lib/whs/api', () => ({ fetchConsentDocuments: () => fetchConsentDocuments() }));
vi.mock('@/hooks/useLegalDocuments', () => ({ useLegalDocument: () => ({ data: null, isFetched: false, isError: false }) }));

import ConsentScreen from '@/components/profile/handicap/whs/connect/ConsentScreen';

function mount(onConsent = vi.fn()) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><ConsentScreen onConsent={onConsent} /></QueryClientProvider>);
  return onConsent;
}

const NOW = Date.parse('2026-12-16T12:00:00Z');
const sent = (over: Record<string, unknown> = {}) => ({
  ticked_at: new Date(NOW - 60_000).toISOString(),
  documents: DOCS.map((d) => ({ slug: d.slug, version_id: d.version_id })),
  statement: 'I agree.',
  ...over,
});

describe('consent screen', () => {
  beforeEach(() => { fetchConsentDocuments.mockReset(); });

  it('the box starts unticked and Continue is disabled', async () => {
    fetchConsentDocuments.mockResolvedValue(DOCS);
    mount();
    await screen.findByRole('button', { name: 'Privacy Policy' });
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
    expect((screen.getByRole('button', { name: 'Continue' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('links all three documents', async () => {
    fetchConsentDocuments.mockResolvedValue(DOCS);
    mount();
    await screen.findByRole('button', { name: 'Privacy Policy' });
    expect(Array.from(document.querySelectorAll('[data-consent-link]')).map((n) => n.getAttribute('data-consent-link')))
      .toEqual(['privacy', 'terms', 'handicap-data']);
  });

  it('Continue hands over nothing until the box is ticked, then the versions shown and the tick time', async () => {
    fetchConsentDocuments.mockResolvedValue(DOCS);
    const onConsent = mount();
    await screen.findByRole('button', { name: 'Privacy Policy' });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onConsent).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onConsent).toHaveBeenCalledTimes(1);
    const given = onConsent.mock.calls[0][0];
    expect(given.documents).toEqual(DOCS.map((d) => ({ slug: d.slug, version_id: d.version_id })));
    expect(Number.isFinite(Date.parse(given.ticked_at))).toBe(true);
  });

  it('unticking disables Continue again', async () => {
    fetchConsentDocuments.mockResolvedValue(DOCS);
    mount();
    await screen.findByRole('button', { name: 'Privacy Policy' });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('checkbox'));
    expect((screen.getByRole('button', { name: 'Continue' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('a tick cannot continue when the documents failed to load', async () => {
    fetchConsentDocuments.mockRejectedValue(new Error('documents_unavailable'));
    const onConsent = mount();
    await waitFor(() => expect(document.querySelector('[data-consent-error]')).not.toBeNull());
    fireEvent.click(screen.getByRole('checkbox'));
    expect((screen.getByRole('button', { name: 'Continue' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onConsent).not.toHaveBeenCalled();
  });

  it('the explanation comes before the links, and the links before the tick box', async () => {
    fetchConsentDocuments.mockResolvedValue(DOCS);
    mount();
    await screen.findByRole('button', { name: 'Privacy Policy' });
    const order = ['[data-consent-body]', '[data-consent-links]', '[data-consent-tick]'].map((s) => document.querySelector(s)!);
    expect(order[0].compareDocumentPosition(order[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(order[1].compareDocumentPosition(order[2]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelector('input[type="password"]')).toBeNull();
  });
});

describe('consent rules on the server', () => {
  it('names exactly the three documents', () => {
    expect([...CONSENT_DOCUMENT_SLUGS]).toEqual(['privacy', 'terms', 'handicap-data']);
  });

  it('accepts a tick against the live version of every document', () => {
    const r = checkConsent(sent(), DOCS, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.record.documents_shown).toEqual(DOCS.map((d) => ({ slug: d.slug, version_id: d.version_id })));
  });

  it('refuses when nothing was sent', () => {
    expect(checkConsent(undefined, DOCS, NOW)).toMatchObject({ ok: false, code: 'consent_required' });
  });

  it('refuses when one of the three documents was not shown', () => {
    const r = checkConsent(sent({ documents: sent().documents.slice(0, 2) }), DOCS, NOW);
    expect(r).toMatchObject({ ok: false, code: 'consent_required' });
  });

  it('refuses when a document changed after it was shown', () => {
    const live = DOCS.map((d) => (d.slug === 'terms' ? { ...d, version_id: '44444444-4444-4444-8444-444444444444' } : d));
    expect(checkConsent(sent(), live, NOW)).toMatchObject({ ok: false, code: 'consent_documents_changed' });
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
    expect(src.indexOf('checkConsent(body.consent')).toBeGreaterThan(-1);
    expect(src.indexOf('checkConsent(body.consent')).toBeLessThan(src.indexOf('egAuth(body.membership_number, body.password)'));
  });

  it('writes the record before anything is fetched, and undoes the connection if the write fails', () => {
    const write = src.indexOf('writeConsentRecord(admin, user.id, connection.id, consentRecord)');
    expect(write).toBeGreaterThan(-1);
    expect(write).toBeLessThan(src.indexOf('syncResult = await runInitialSync('));
    expect(src).toContain('"connect-whs:consent-rollback"');
  });
});
