// Brief 286 — the guest's right island leads with the members' search glyph (signed-off mock
// guest_feed_card_and_search_mock.html, section 2) and folds it away with Log in.
import React from 'react';
import { afterEach, afterAll, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null, isLoading: false }) }));
vi.mock('@/hooks/useActorUnreadCounts', () => ({ useActorUnreadCounts: () => ({ countFor: () => 0 }) }));
vi.mock('@/hooks/useUserProfile', () => ({ useUserProfile: () => ({ data: undefined, isFetched: false, isError: false }) }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({ useHandicapChipState: () => ({ connected: false, settled: true, connection: null, trend: null, anyError: false }) }));
vi.mock('@/lib/whs/hooks', () => ({ useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => null }));
vi.mock('@/features/search-v2/LazySearchOverlayV2', () => ({ LazySearchOverlayV2: ({ isOpen }: { isOpen: boolean }) => (isOpen ? <div data-testid="search-open" /> : null), useWarmSearch: () => () => {}, default: () => null }));
vi.mock('@/components/header/PostingAsMenu', () => ({ PostingAsMenu: () => null }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => true }));

import { ChromeIsland } from '@/features/chrome-v2/ChromeIsland';
import { registerNavScroller, resetToExpanded } from '@/hooks/useScrollDirection';

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
afterEach(() => { cleanup(); resetToExpanded(); });
afterAll(() => vi.unstubAllGlobals());

describe('Brief 286 — guest search in the top island', () => {
  it('I1 the magnifier leads the guest island, before Log in and Join free, and opens search', () => {
    render(<QueryClientProvider client={client()}><MemoryRouter initialEntries={['/']}><ChromeIsland /></MemoryRouter></QueryClientProvider>);
    const island = document.querySelector<HTMLElement>('[data-guest-island]')!;
    const buttons = Array.from(island.querySelectorAll('button')).map((b) => b.getAttribute('aria-label') ?? b.textContent);
    expect(buttons).toEqual(['Search', 'Log in', 'Join free']);
    const glyph = island.querySelector('[data-guest-search] svg')!;
    expect(glyph.getAttribute('width')).toBe('19');
    expect(glyph.getAttribute('stroke-width')).toBe('1.9');
    expect(island.style.padding).toBe('0px 6px 0px 16px');
    expect(screen.queryByTestId('search-open')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByTestId('search-open')).toBeTruthy();
  });
  it('I2 on a condensing route it folds away with Log in; Join free stays', async () => {
    resetToExpanded();
    const el = document.createElement('div'); document.body.appendChild(el);
    const off = registerNavScroller(el);
    try {
      render(<QueryClientProvider client={client()}><MemoryRouter initialEntries={['/']}><ChromeIsland /></MemoryRouter></QueryClientProvider>);
      const search = document.querySelector<HTMLElement>('[data-guest-search]')!;
      expect(search).not.toBeDisabled();
      el.scrollTop = 150;
      await act(async () => { fireEvent.scroll(el); await new Promise((r) => requestAnimationFrame(() => r(null))); });
      expect(search).toBeDisabled();
      expect(search).toHaveAttribute('aria-hidden', 'true');
      expect(['0', '0px']).toContain(search.style.maxWidth);
      expect(Array.from(document.querySelectorAll('[data-guest-island] button')).find((b) => b.textContent === 'Log in')).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Join free' })).not.toBeDisabled();
    } finally { off(); el.remove(); }
  });
});
