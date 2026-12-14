/** Brief 190 — Business Reviews page fixes, phase one (part 2). */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { BusinessReview, BusinessReviewsResult } from '@/hooks/useBusinessReviews';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const state = vi.hoisted(() => ({ rpc: vi.fn() }));

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: state.rpc, from: vi.fn() } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ session: { user: { id: 'u1' } }, user: { id: 'u1' }, loading: false }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: { canManage: true } }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { club_id: 'club', name: 'Hartwell Heath Golf Club' }, isLoading: false }) }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ DARK_HAIRLINE: 'rgba(255,255,255,0.1)', SquircleAvatar: () => <div data-avatar="" /> }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/i18n/format', () => ({ formatRelativeMonths: (iso: string) => iso }));

import BusinessReviewsPage, { ReviewCard } from '@/pages/BusinessReviewsPage';
import { useBusinessReviews } from '@/hooks/useBusinessReviews';

const CREATED = '2026-12-13T12:00:00.000Z';
const UPDATED = '2026-12-14T10:00:00.000Z';
const EDITED = '2026-12-14T11:00:00.000Z';

const review = (o: Partial<BusinessReview> = {}): BusinessReview => ({
  id: 'r1', rating: 8.6, review: 'Greens were quick and true.', title: null,
  review_date: '2026-12-12T12:00:00.000Z',
  design_score: null, condition_score: null, clubhouse_score: null, facilities_score: null,
  course_id: 'e', course_name: 'Hartwell Golf Club (East Course)',
  reviewer: { id: 'g', display_name: 'Thomas Holmes', username: 'th', profile_photo_url: null, handicap: null },
  response: null, has_media: false, ...o,
});
const reply = (o: Partial<NonNullable<BusinessReview['response']>> = {}): NonNullable<BusinessReview['response']> => ({
  id: 'x', response_text: 'Thank you.', responded_by: 'u1', created_at: CREATED,
  updated_at: CREATED, edited_at: null, ...o,
});
const result = (o: Partial<BusinessReviewsResult> = {}): BusinessReviewsResult => ({
  reviews: [review()],
  summary: {
    count: 9, avg: 8.42, awaiting_reply: 3, reply_rate: 75, this_period: 4,
    distribution: [1, 2, 3, 4, 5].map((bucket) => ({ bucket, count: bucket })),
  },
  courses: [], ...o,
});

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const withClient = (children: React.ReactNode) => <QueryClientProvider client={client()}>{children}</QueryClientProvider>;
const open = () => render(withClient(
  <MemoryRouter initialEntries={['/business/b1/reviews']}><Routes><Route path="/business/:id/reviews" element={<BusinessReviewsPage />} /></Routes></MemoryRouter>,
));
const card = (response: BusinessReview['response']) => render(
  <MemoryRouter><ReviewCard r={review({ response })} currentUserId="u1" canReply businessName="Hartwell Heath Golf Club" onReply={() => {}} onEdit={() => {}} onDelete={() => {}} /></MemoryRouter>,
);
const header = () => document.querySelector('[data-reply-header]')!;

beforeEach(() => {
  state.rpc.mockReset();
  state.rpc.mockResolvedValue({ data: result(), error: null });
});
afterEach(cleanup);

describe('Brief 190 §1 edited only when edited', () => {
  it('edited_at null shows the written time and no edited marker', () => {
    card(reply({ updated_at: CREATED, edited_at: null }));
    expect(header().textContent).toBe(`You replied · ${CREATED}`);
    expect(header().textContent).not.toContain('edited');
  });

  it('edited_at set appends its own time after the written time', () => {
    card(reply({ updated_at: UPDATED, edited_at: EDITED }));
    expect(header().textContent).toBe(`You replied · ${CREATED} · edited ${EDITED}`);
  });

  it('updated_at alone never produces an edited marker', () => {
    card(reply({ updated_at: UPDATED, edited_at: null }));
    expect(header().textContent).toBe(`You replied · ${CREATED}`);
    expect(header().textContent).not.toContain('edited');
    expect(header().textContent).not.toContain(UPDATED);
  });

  it('the read parses an absent edited_at as null', async () => {
    const raw = result({ reviews: [review({ response: reply() })] }) as any;
    delete raw.reviews[0].response.edited_at;
    state.rpc.mockResolvedValue({ data: raw, error: null });
    const { result: hook } = renderHook(() => useBusinessReviews('b1'), {
      wrapper: ({ children }) => withClient(children),
    });
    await waitFor(() => expect(hook.current.data?.reviews[0].response?.edited_at).toBeNull());
  });
});

describe('Brief 190 §2 rolling period label', () => {
  it('the third stat reads Last 30 days and keeps the server figure', async () => {
    open();
    const label = await screen.findByText('Last 30 days');
    expect(label.parentElement?.firstElementChild?.textContent).toBe('4');
    expect(screen.queryByText('This month')).toBeNull();
  });
});

describe('Brief 190 §3 exact score band labels', () => {
  it('shows all five labels in server order in a 40px one-line column', async () => {
    open();
    const names = ['9–10', '7–8.9', '5–6.9', '3–4.9', '0–2.9'];
    await screen.findByText(names[0]);
    const labels = names.map((name) => screen.getByText(name));
    for (let i = 0; i < labels.length - 1; i += 1) {
      expect(labels[i].compareDocumentPosition(labels[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    for (const label of labels) {
      expect(label.className).toContain('w-10');
      expect(label.className).toContain('whitespace-nowrap');
      expect(label.className).not.toContain('w-8');
    }
  });
});
