/** Brief 135 — Post or review full-screen picker. Structure only. */
import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({ suggestions: [] as any[], error: false, track: vi.fn(), begin: vi.fn(), openPost: vi.fn(), settled: vi.fn(), entries: [] as Array<() => void>, released: 0 }));
const session = vi.hoisted(() => ({ user: null as any }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: session.user, session: null, loading: false }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'member' } }) }));
vi.mock('@/features/composer-flow/hooks/useReviewSuggestions', () => ({ useReviewSuggestions: () => ({ data: h.suggestions, isError: h.error }), prefetchReviewSuggestions: vi.fn() }));
vi.mock('@/stores/usePostStudioStore', () => ({ usePostStudioStore: (select: any) => select({ openPostStudio: h.openPost }) }));
vi.mock('@/features/composer-flow/composerFlowStore', () => ({ useComposerFlowStore: (select: any) => select({ beginHandoff: h.begin }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/components/ui/sheetHistory', () => ({
  afterSheetHistorySettled: (fn: () => void) => { h.settled(fn); },
  pushSheetEntry: (close: () => void) => { h.entries.push(close); return { close }; },
  releaseSheetEntry: () => { h.released += 1; },
}));
vi.mock('@/features/composer-flow/ReviewCourseSearchBody', () => ({ default: (p: any) => <div data-testid="search-body" data-surface={p.surface} /> }));
vi.mock('@/features/composer-flow/ReviewCourseSearchSheet', () => ({ default: (p: any) => p.open ? <div data-testid="course-search"><button onClick={p.onClose}>close-search</button></div> : null }));

vi.mock('@/contexts/BottomNavigationContext', () => ({ useBottomNavigation: () => ({ isVisible: true }) }));
vi.mock('@/contexts/ModalContext', () => ({ useModalContext: () => ({ shouldHideHeader: false }) }));
vi.mock('@/hooks/useAppPrefetch', () => ({ useAppPrefetch: () => ({ triggerPrefetch: vi.fn() }) }));
vi.mock('@/components/bottom-navigation/useNavigationHandlers', () => ({ useNavigationHandlers: () => ({ activeTab: 'clubhouse', handleTabClick: vi.fn(), handlePrefetch: vi.fn() }) }));
vi.mock('@/stores/discoverNewStore', () => ({ useDiscoverNewTotal: () => 0 }));
vi.mock('@/hooks/useNavTheme', () => ({ useNavTheme: () => 'dark' }));
vi.mock('@/features/tourhub/hooks/useAnyTourLive', () => ({ useAnyTourLive: () => false }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ gateGuestActionNow: () => false }));

import GlobalBottomNavigation from '@/components/GlobalBottomNavigation';
import ComposerFlowSheet from '@/features/composer-flow/ComposerFlowSheet';
import { pickerTileTight, PICKER_TIGHT_TILE_PX } from '@/features/composer-flow/PostReviewPicker';
import { Z } from '@/config/zIndex';

function Host() {
  const [open, setOpen] = useState(true);
  const loc = useLocation();
  return <><output data-testid="loc">{loc.pathname}</output><button onClick={() => setOpen(true)}>reopen</button><ComposerFlowSheet open={open} onClose={() => setOpen(false)} /></>;
}
const mount = () => render(<MemoryRouter initialEntries={['/clubhouse']}><Host /></MemoryRouter>);
const dialog = () => screen.queryByRole('dialog', { name: 'Post or review' });
const gone = () => waitFor(() => expect(dialog()).toBeNull());
const sugg = (id: string, name: string, reasonKind = 'club') => ({ courseId: id, courseName: name, thumbnail: '/t.jpg', reason: 'Your club', reasonKind });

beforeEach(() => { h.suggestions = []; h.error = false; h.entries = []; h.released = 0; vi.clearAllMocks(); });
afterEach(cleanup);

describe('Brief 135 picker structure', () => {
  it('renders a modal dialog with exactly two tiles, Review first, each with one disc, a title, a line and its buttons', () => {
    mount();
    const d = dialog();
    expect(d).toHaveAttribute('aria-modal', 'true');
    const tiles = [...document.querySelectorAll('[data-tile]')];
    expect(tiles.map(t => t.getAttribute('data-tile'))).toEqual(['review', 'post']);
    for (const t of tiles) {
      expect(t.querySelectorAll('.prp-disc')).toHaveLength(1);
      expect(t.querySelectorAll('h2.prp-title')).toHaveLength(1);
      expect(t.querySelectorAll('p.prp-line')).toHaveLength(1);
    }
    expect([...tiles[0].querySelectorAll('.prp-actions button')].map(b => b.textContent)).toEqual(['Find a course']);
    expect([...tiles[1].querySelectorAll('.prp-actions button')].map(b => b.textContent)).toEqual(['Library', 'Camera']);
    expect(tiles[0].querySelector('.prp-actions button')).toHaveAttribute('data-filled');
    expect(tiles[1].querySelectorAll('.prp-actions button')[1]).not.toHaveAttribute('data-filled');
    expect(document.activeElement).toBe(tiles[0]);
  });
  it('two suggestions render two short-name chips; a chip tracks its reason and follows the close-first route', async () => {
    h.suggestions = [sugg('a', 'The Berkshire (Blue)'), sugg('b', 'Worplesdon', 'played')];
    mount();
    const chips = [...document.querySelectorAll('.prp-chip')];
    expect(chips.map(c => c.textContent)).toEqual(['The Berkshire', 'Worplesdon']);
    expect(chips[0].querySelector('img')).toBeNull();
    fireEvent.click(chips[0]);
    expect(h.track).toHaveBeenCalledWith('composer_course_source', { source: 'suggested', reason: 'club' });
    expect(screen.queryByTestId('course-search')).toBeNull();
    await gone();
    await waitFor(() => expect(h.settled).toHaveBeenCalledTimes(1));
    act(() => h.settled.mock.calls[0][0]());
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/courses/a/rate'));
  });
  it('a failed read renders no chips', () => {
    h.error = true; h.suggestions = [sugg('a', 'Cached')];
    mount();
    expect(document.querySelector('.prp-chips')).toBeNull();
  });
  it('suggestions not loaded at open never appear while the picker stays open', () => {
    const { rerender } = mount();
    expect(document.querySelector('.prp-chips')).toBeNull();
    h.suggestions = [sugg('a', 'Late')];
    rerender(<MemoryRouter initialEntries={['/clubhouse']}><Host /></MemoryRouter>);
    expect(document.querySelector('.prp-chips')).toBeNull();
  });
  it('the Review tile expands into the course search inside the picker; the back arrow returns', async () => {
    mount();
    fireEvent.click(document.querySelector('[data-tile="review"]') as HTMLElement);
    expect(screen.queryByTestId('course-search')).toBeNull();
    expect(dialog()).not.toBeNull();
    expect((dialog() as HTMLElement).getAttribute('data-view')).toBe('search');
    expect(screen.getByTestId('search-body')).toHaveAttribute('data-surface', 'glass');
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect((dialog() as HTMLElement).getAttribute('data-view')).toBe('tiles');
    expect(dialog()).not.toBeNull();
  });
  it('the Post tile and Library use the library input, Camera the capture input; exactly two anchored inputs', () => {
    mount();
    const inputs = document.querySelectorAll<HTMLInputElement>('[role=dialog] input[type=file].pw-anchored-input');
    expect(inputs).toHaveLength(2);
    const lib = document.querySelector<HTMLInputElement>('input[type=file][multiple]')!;
    const cam = document.querySelector<HTMLInputElement>('input[capture="environment"]')!;
    const l = vi.spyOn(lib, 'click').mockImplementation(() => {}); const c = vi.spyOn(cam, 'click').mockImplementation(() => {});
    fireEvent.click(document.querySelector('[data-tile="post"]') as HTMLElement);
    expect(l).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(l).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Camera' }));
    expect(c).toHaveBeenCalledTimes(1); expect(l).toHaveBeenCalledTimes(2);
    expect(lib.closest('button')?.textContent).toContain('Library');
    expect(cam.closest('button')?.textContent).toContain('Camera');
  });
  it('a backdrop tap, Escape and the history back close it; a tap inside a tile does not', async () => {
    mount();
    // A tap inside a tile is that tile's action, never a close.
    fireEvent.click(document.querySelector('[data-tile="review"] .prp-title') as HTMLElement);
    expect((dialog() as HTMLElement).getAttribute('data-view')).toBe('search');
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(dialog()).not.toBeNull();
    fireEvent.click(screen.getByTestId('post-picker-backdrop'));
    await gone();
    fireEvent.click(screen.getByRole('button', { name: 'reopen' }));
    expect(dialog()).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    await gone();
    fireEvent.click(screen.getByRole('button', { name: 'reopen' }));
    act(() => h.entries[h.entries.length - 1]());
    await gone();
  });
  it('the tile line hides under 250px', () => {
    expect(PICKER_TIGHT_TILE_PX).toBe(250);
    expect(pickerTileTight(249)).toBe(true);
    expect(pickerTileTight(250)).toBe(false);
    expect(readFileSync('src/features/composer-flow/post-review-picker.css', 'utf8')).toMatch(/\.prp-tile\[data-tight\] \.prp-line\{display:none\}/);
  });
  it('Z.postPicker sits above the header and below the sheet backdrop; the nav rises above it while open', () => {
    expect(Z.postPicker).toBeGreaterThan(Z.header);
    expect(Z.postPicker).toBeLessThan(Z.sheetBackdrop);
    mount();
    expect(Number((dialog() as HTMLElement).style.zIndex)).toBe(Z.postPicker);
    expect(readFileSync('src/components/GlobalBottomNavigation.tsx', 'utf8')).toContain('createOpen ? Z.postPicker + 1');
  });
});

describe('Brief 135 nav centre slot', () => {
  const navMount = () => render(<MemoryRouter initialEntries={['/clubhouse']}><GlobalBottomNavigation /></MemoryRouter>);
  it('renders post / camera / review in the dim ink, never amber, with no arrows', () => {
    navMount();
    const slot = screen.getByRole('button', { name: 'Post or review' });
    expect([...slot.querySelectorAll('[data-post-review-row]')].map(e => e.getAttribute('data-post-review-row'))).toEqual(['post', 'camera', 'review']);
    expect(slot.querySelector('[data-post-review-row="arrows"]')).toBeNull();
    const other = screen.getByRole('button', { name: 'Courses' });
    expect(slot.style.color).toBe(other.style.color);
    expect(slot.style.color).not.toMatch(/247, ?147, ?30/);
    expect(readFileSync('src/components/GlobalBottomNavigation.tsx', 'utf8')).not.toContain("rgba(247,147,30,0.72)");
  });
  it('open: X and Close, aria-expanded, other items inert; tapping it closes', async () => {
    navMount();
    fireEvent.click(screen.getByRole('button', { name: 'Post or review' }));
    const close = screen.getByRole('button', { name: 'Close', expanded: true });
    expect(close.querySelector('[data-post-review-row="close-icon"]')).not.toBeNull();
    expect(close.querySelector('[data-post-review-row="close"]')?.textContent).toBe('Close');
    const inert = [...document.querySelectorAll('[data-nav-slot]')].filter(li => li.getAttribute('data-nav-slot') !== 'post') as HTMLElement[];
    expect(inert.length).toBeGreaterThan(0);
    for (const li of inert) {
      expect(li.style.opacity).toBe('0.28'); expect(li.style.pointerEvents).toBe('none');
      expect(li.querySelector('button')).toHaveAttribute('tabindex', '-1');
    }
    fireEvent.click(close);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Post or review' })).toBeInTheDocument());
    expect(document.querySelector('[data-nav-slot][data-inert]')).toBeNull();
  });
  it('a guest session pointerdown on the centre slot makes no suggestions request', async () => {
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query');
    const { prefetchReviewSuggestions } = await import('@/features/composer-flow/hooks/useReviewSuggestions');
    session.user = { id: 'guest', is_anonymous: true };
    try {
      render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={['/clubhouse']}><GlobalBottomNavigation /></MemoryRouter></QueryClientProvider>);
      fireEvent.pointerDown(screen.getByRole('button', { name: 'Post or review' }));
      expect(prefetchReviewSuggestions).not.toHaveBeenCalled();
    } finally { session.user = null; }
  });
});
