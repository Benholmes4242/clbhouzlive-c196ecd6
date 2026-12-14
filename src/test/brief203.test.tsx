/** Brief 203 — rejected-listing card wording by role. The owner keeps the
 * sentence that mentions deleting; anyone canDeleteBusiness is false for reads
 * the short sentence. The reviewer's quoted note comes first in both. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import profileEn from '../../src/locales/en/profile.json';
import profileXa from '../../src/locales/en-XA/profile.json';

const h = vi.hoisted(() => ({ note: 'Wrong domain.' as string | null }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'eq', 'order', 'limit']) chain[k] = () => chain;
  chain.maybeSingle = async () => ({ data: h.note == null ? null : { admin_note: h.note, created_at: '2026-11-20' }, error: null });
  return { supabase: { from: () => chain, rpc: vi.fn() } };
});
vi.mock('@/components/business/ClaimYourCourseSheet', () => ({ ClaimYourCourseSheet: () => null }));

import { ListingStatusPanel } from '@/features/business-listing/ListingStatusPanel';
import { ListingStatusCard } from '@/features/business-listing/ListingStatusCard';
import { CLBHOUZ_BUSINESS_ID } from '@/lib/business/clbhouzAccount';

const i18n = createInstance();
await i18n.init({ lng: 'en', resources: { en: { profile: profileEn } }, defaultNS: 'profile', interpolation: { escapeValue: false } });
afterEach(() => { cleanup(); vi.clearAllMocks(); h.note = 'Wrong domain.'; });

const OWNER = 'Fix your details and send it again, or delete the profile.';
const SHORT = 'Fix your details and send it again.';
function wrap(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider></I18nextProvider>);
}
const panel = (role: string | null | undefined, businessId = 'biz-7') =>
  wrap(<ListingStatusPanel status="rejected" businessId={businessId} businessName="Club" userId="me" role={role} onDelete={vi.fn()} />);
const body = () => screen.getByTestId('listing-status-body').textContent;

describe('Brief 203 — rejected-listing sentence by role', () => {
  it('the owner sees the delete sentence after the note, with the button', async () => {
    panel('owner');
    await waitFor(() => expect(body()).toBe(`\u201CWrong domain.\u201D ${OWNER}`));
    expect(screen.getByTestId('listing-delete')).toBeInTheDocument();
  });
  it.each(['admin', 'editor'])('%s sees the short sentence with the note before it, and no button', async (role) => {
    panel(role);
    await waitFor(() => expect(body()).toBe(`\u201CWrong domain.\u201D ${SHORT}`));
    expect(body()).not.toContain('delete');
    expect(screen.queryByTestId('listing-delete')).toBeNull();
  });
  it.each([null, undefined, 'analyst'])('role %s reads the short sentence', async (role) => {
    panel(role);
    await waitFor(() => expect(body()).toBe(`\u201CWrong domain.\u201D ${SHORT}`));
  });
  it("the app's own account reads the short sentence even for its owner", async () => {
    panel('owner', CLBHOUZ_BUSINESS_ID);
    await waitFor(() => expect(body()).toBe(`\u201CWrong domain.\u201D ${SHORT}`));
  });
  it('without a note each sentence stands alone', async () => {
    h.note = null;
    panel('owner');
    await waitFor(() => expect(body()).toBe(OWNER));
    cleanup();
    panel('editor');
    await waitFor(() => expect(body()).toBe(SHORT));
  });
  it('the card alone follows onDelete: sentence and button agree', () => {
    wrap(<ListingStatusCard status="rejected" businessId="b" onFix={vi.fn()} />);
    expect(body()).toContain(SHORT);
    expect(body()).not.toContain('delete');
    cleanup();
    wrap(<ListingStatusCard status="rejected" businessId="b" onFix={vi.fn()} onDelete={vi.fn()} />);
    expect(body()).toContain(OWNER);
  });
  it('the pending card is unchanged for every role', () => {
    wrap(<ListingStatusPanel status="pending" businessId="b" businessName="Club" userId="me" role="editor" onDelete={vi.fn()} />);
    expect(body()).toBe("Only you can see this profile until it's approved. We'll message you as soon as it is.");
  });
});

describe('Brief 203 — copy files', () => {
  it('en holds both sentences', () => {
    const p = (profileEn as { businessPending: Record<string, string> }).businessPending;
    expect(p.cardRejectedBody).toBe(OWNER);
    expect(p.cardRejectedBodyNoDelete).toBe(SHORT);
  });
  it('en-XA holds the new key in its neighbours\' form', () => {
    const p = (profileXa as { businessPending: Record<string, string> }).businessPending;
    expect(p.cardRejectedBodyNoDelete).toBe('[~~Ƒíẋ ýőúř đéţáíļš áñđ šéñđ íţ áĝáíñ.~~]');
    expect(p.cardRejectedBody).toBe('[~~Ƒíẋ ýőúř đéţáíļš áñđ šéñđ íţ áĝáíñ, őř đéļéţé ţĥé ƥřőƒíļé.~~]');
  });
});
