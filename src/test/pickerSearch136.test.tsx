/** Brief 136 — Find a course happens inside the picker (mock136). Structure only. */
import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const row = (id: string, name: string, thumbnail: string | null = `/${id}.jpg`) => ({ id, name, region: 'Surrey', subCountry: null, country: 'England', thumbnail, avg: 8.1, count: 6, mine: null, rank: null });
const h = vi.hoisted(() => ({
  idle: { data: undefined as any, isError: false }, results: { data: [] as any[], isSuccess: true, isError: false, term: '' },
  user: { id: 'member', is_anonymous: false } as any, track: vi.fn(), settled: [] as Array<() => void>, config: vi.fn(async () => ({ t100_subscore_min_ratings: 5 }) as Record<string, number>), entries: [] as Array<() => void>, request: vi.fn(),
}));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'member' } }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.user, session: null, loading: false }) }));
vi.mock('@/features/composer-flow/hooks/useReviewSuggestions', () => ({ useReviewSuggestions: () => ({ data: [{ courseId: 'chip', courseName: 'Chip Course', thumbnail: null, reason: 'Your club', reasonKind: 'club' }], isError: false }), prefetchReviewSuggestions: vi.fn() }));
vi.mock('@/features/composer-flow/hooks/useReviewCourseSearch', () => ({
  reviewCourseIdleQuery: (userId: string | null, min: number) => ({ queryKey: ['review-course-idle', userId, min], queryFn: async () => ({ recent: [], threshold: [], popular: [] }) }),
  useReviewCourseIdle: () => h.idle,
  useReviewCourseResults: (_o: boolean, _u: string | null, q: string) => ({ ...h.results, term: q.trim() }),
}));
vi.mock('@/hooks/top100/useTop100Config', () => ({ useTop100Config: () => ({ subscoreMinRatings: 5 }), top100ConfigQuery: { queryKey: ['top100-verdict-config'], queryFn: () => h.config(), staleTime: 600000 }, subscoreMinFrom: (m: Record<string, number>) => m.t100_subscore_min_ratings ?? 3 }));
vi.mock('@/components/courses/requestCourseSheetStore', () => ({ openRequestCourseSheet: h.request }));
vi.mock('@/stores/usePostStudioStore', () => ({ usePostStudioStore: (select: any) => select({ openPostStudio: vi.fn() }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/components/ui/sheetHistory', () => ({
  afterSheetHistorySettled: (fn: () => void) => { h.settled.push(fn); },
  pushSheetEntry: (close: () => void) => { h.entries.push(close); return { close }; },
  releaseSheetEntry: (e: { close: () => void } | null) => { if (!e) return; const i = h.entries.indexOf(e.close); if (i >= 0) h.entries.splice(i, 1); },
}));
vi.mock('@/features/post-v2/components/BottomSheet', () => ({ default: ({ open, children }: any) => open ? <div data-testid="bottom-sheet">{children}</div> : null }));

import ComposerFlowSheet from '@/features/composer-flow/ComposerFlowSheet';
import ReviewCourseSearchSheet from '@/features/composer-flow/ReviewCourseSearchSheet';
import { useComposerFlowStore } from '@/features/composer-flow/composerFlowStore';
import { dragFade, keyboardInset, PICKER_FLICK_PX_PER_MS, PICKER_SWIPE_PX } from '@/features/composer-flow/PostReviewPicker';

if (typeof (window as any).PointerEvent === 'undefined') {
  (window as any).PointerEvent = class extends MouseEvent { constructor(type: string, init?: MouseEventInit) { super(type, init); } };
}

let client: QueryClient;
function Host() {
  const [open, setOpen] = useState(true);
  const loc = useLocation();
  return <><output data-testid="loc">{loc.pathname}</output><button onClick={() => setOpen(true)}>reopen</button><ComposerFlowSheet open={open} onClose={() => setOpen(false)} /></>;
}
const mount = () => render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/clubhouse']}><Host /></MemoryRouter></QueryClientProvider>);
const dialog = () => screen.queryByRole('dialog', { name: 'Post or review' });
const root = () => dialog() as HTMLElement;
const expandVia = (how: 'find' | 'tile') => fireEvent.click(how === 'find' ? screen.getByRole('button', { name: 'Find a course' }) : document.querySelector('[data-tile="review"] .prp-title') as HTMLElement);
const field = () => screen.getByRole('searchbox', { name: 'Search 23,000 courses' }) as HTMLInputElement;
const flush = () => act(async () => { await Promise.resolve(); });
const settle = async () => { await waitFor(() => expect(h.settled.length).toBeGreaterThan(0)); act(() => { h.settled.splice(0).forEach(fn => fn()); }); };

beforeEach(() => {
  h.config.mockClear();
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  h.idle = { data: { recent: [row('r1', 'Royal St George')], threshold: [], popular: [row('p1', 'Sunningdale Old'), row('p2', 'Woking')] }, isError: false };
  h.results = { data: [], isSuccess: true, isError: false, term: '' };
  h.user = { id: 'member', is_anonymous: false }; h.settled = []; h.entries = [];
  useComposerFlowStore.setState({ morphCourseId: null, pickerKeyboard: false, handoff: null });
  vi.clearAllMocks();
});
afterEach(() => { cleanup(); delete (document as any).startViewTransition; delete (window as any).visualViewport; });

describe('Brief 136 expanding', () => {
  it.each(['find', 'tile'] as const)('%s expands the Review tile into the search; Post leaves; field unfocused; darker values', async how => {
    mount();
    expect(root().getAttribute('data-view')).toBe('tiles');
    expandVia(how);
    expect(root().getAttribute('data-view')).toBe('search');
    expect(dialog()).not.toBeNull();
    expect(screen.getByTestId('picker-search')).not.toHaveAttribute('aria-hidden');
    expect(document.querySelector('[data-tile="post"]')).toHaveAttribute('aria-hidden', 'true');
    await waitFor(() => expect((document.querySelector('[data-tile="post"]') as HTMLElement).style.display).toBe('none'));
    expect(h.track).toHaveBeenCalledWith('review_search_opened', {});
    expect(document.activeElement).not.toBe(field());
    expect(screen.queryByTestId('bottom-sheet')).toBeNull();
    const css = readFileSync('src/features/composer-flow/post-review-picker.css', 'utf8');
    expect(css).toContain('.prp[data-view=search] .prp-blur{background:rgba(10,10,12,calc(.80 * var(--prp-k)))}');
    expect(css).toContain('.prp[data-view=search] .prp-tile[data-tile=review]{overflow:hidden;cursor:default;background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.12)}');
  });
  it('tracks review_search_opened on every expand', () => {
    mount();
    expandVia('find'); fireEvent.click(screen.getByRole('button', { name: 'Back' })); expandVia('find');
    expect(h.track.mock.calls.filter(c => c[0] === 'review_search_opened')).toHaveLength(2);
  });
});

describe('Brief 136 collapsing', () => {
  it('the back arrow and Escape collapse and clear the query', () => {
    mount();
    expandVia('find');
    fireEvent.change(field(), { target: { value: 'sun' } });
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(root().getAttribute('data-view')).toBe('tiles');
    expect(dialog()).not.toBeNull();
    expandVia('find');
    expect(field().value).toBe('');
    fireEvent.change(field(), { target: { value: 'wok' } });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(root().getAttribute('data-view')).toBe('tiles');
    expandVia('find');
    expect(field().value).toBe('');
  });
  it('the first history back collapses, the second closes', async () => {
    mount();
    expandVia('find');
    expect(h.entries).toHaveLength(2);
    act(() => h.entries[h.entries.length - 1]());
    expect(root().getAttribute('data-view')).toBe('tiles');
    expect(h.entries).toHaveLength(1);
    act(() => h.entries[h.entries.length - 1]());
    await waitFor(() => expect(dialog()).toBeNull());
  });
  it('a backdrop tap closes the whole picker from search', async () => {
    mount();
    expandVia('find');
    fireEvent.click(screen.getByTestId('post-picker-backdrop'));
    await waitFor(() => expect(dialog()).toBeNull());
  });
});

describe('Brief 136 search content', () => {
  it('the idle lists render on glass with one eyebrow marker per real heading', () => {
    mount(); expandVia('find');
    const body = document.querySelector('.prp-x-list .rcs-body') as HTMLElement;
    expect(body.getAttribute('data-surface')).toBe('glass');
    expect([...body.querySelectorAll('section[data-list]')].map(s => s.getAttribute('data-list'))).toEqual(['recent', 'popular']);
    expect(body.querySelectorAll('[data-eyebrow="review-course-search-sheet-1"]')).toHaveLength(2);
  });
  it('the skeleton rows show under the three headings while loading', () => {
    h.idle = { data: undefined, isError: false };
    mount(); expandVia('find');
    expect([...document.querySelectorAll('[data-skeleton-list]')].map(s => s.getAttribute('data-skeleton-list'))).toEqual(['recent', 'threshold', 'popular']);
    expect(document.querySelectorAll('[data-skeleton] [data-eyebrow]')).toHaveLength(0);
  });
  it('results show the count and highlighting', () => {
    h.results = { data: [row('s1', 'Sunningdale Old')], isSuccess: true, isError: false, term: '' };
    mount(); expandVia('find');
    fireEvent.change(field(), { target: { value: 'sunn' } });
    expect(screen.getByTestId('rcs-count')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-list="search"] .rcs-hit').length).toBeGreaterThan(0);
  });
  it('no match, then ask closes the picker first and opens the request sheet with the term', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      mount(); expandVia('find');
      fireEvent.change(field(), { target: { value: 'nowhere' } });
      expect(screen.getByTestId('rcs-none').querySelector('b')?.textContent).toBe('nowhere');
      const ask = document.querySelector('.rcs-ask') as HTMLElement;
      expect(ask.getAttribute('data-alone')).toBe('true');
      fireEvent.click(ask);
      expect(h.request).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(1); });
      expect(h.request).toHaveBeenCalledWith('nowhere');
      await waitFor(() => expect(dialog()).toBeNull());
    } finally { vi.useRealTimers(); }
  });
});

describe('Brief 136 prefetch', () => {
  it('prefetches the idle lists on open with the shared key', async () => {
    const spy = vi.spyOn(QueryClient.prototype, 'prefetchQuery');
    mount();
    await waitFor(() => expect(spy).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['review-course-idle', 'member', 5] })));
    spy.mockRestore();
  });
  it('with the config uncached, the idle prefetch waits for it and uses the live min', async () => {
    let resolve!: (m: Record<string, number>) => void;
    h.config.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
    const spy = vi.spyOn(QueryClient.prototype, 'prefetchQuery');
    mount();
    await waitFor(() => expect(h.config).toHaveBeenCalledTimes(1));
    expect(spy).not.toHaveBeenCalledWith(expect.objectContaining({ queryKey: expect.arrayContaining(['review-course-idle']) }));
    await act(async () => { resolve({ t100_subscore_min_ratings: 7 }); });
    await waitFor(() => expect(spy).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['review-course-idle', 'member', 7] })));
    expect(spy).not.toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['review-course-idle', 'member', 3] }));
    spy.mockRestore();
  });
  it('with the config read failing, no idle prefetch happens', async () => {
    h.config.mockImplementationOnce(async () => { throw new Error('config down'); });
    const spy = vi.spyOn(QueryClient.prototype, 'prefetchQuery');
    mount();
    await waitFor(() => expect(h.config).toHaveBeenCalledTimes(1));
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(spy).not.toHaveBeenCalledWith(expect.objectContaining({ queryKey: expect.arrayContaining(['review-course-idle']) }));
    spy.mockRestore();
  });
  it('never for a guest', async () => {
    h.user = { id: 'guest', is_anonymous: true };
    const spy = vi.spyOn(QueryClient.prototype, 'prefetchQuery');
    const fetchSpy = vi.spyOn(QueryClient.prototype, 'fetchQuery');
    mount();
    await act(async () => { await Promise.resolve(); });
    expect(spy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(h.config).not.toHaveBeenCalled();
    spy.mockRestore(); fetchSpy.mockRestore();
  });
});

describe('Brief 136 picking', () => {
  it('seeds rv2-course only when it is empty', async () => {
    client.setQueryData(['rv2-course', 'p2'], { id: 'p2', name: 'Kept' });
    mount(); expandVia('find');
    fireEvent.click(screen.getByRole('button', { name: /Woking/ }));
    expect(client.getQueryData(['rv2-course', 'p2'])).toEqual({ id: 'p2', name: 'Kept' });
    cleanup(); h.settled = []; h.entries = [];
    mount(); expandVia('find');
    fireEvent.click(screen.getByRole('button', { name: /Sunningdale Old/ }));
    expect(client.getQueryData(['rv2-course', 'p1'])).toEqual({ id: 'p1', name: 'Sunningdale Old', thumbnail_image: '/p1.jpg', country: 'England', sub_country: null, region: 'Surrey' });
  });
  it('with view transitions: one named thumb, morphCourseId set then cleared, navigation only after the unwind', async () => {
    let named = -1; let morph: string | null = null; let run: Promise<void> = Promise.resolve();
    (document as any).startViewTransition = vi.fn((cb: () => Promise<void>) => {
      named = document.querySelectorAll('[data-vt-photo]').length;
      morph = useComposerFlowStore.getState().morphCourseId;
      run = Promise.resolve().then(cb);
      return { finished: run };
    });
    mount(); expandVia('find');
    fireEvent.click(screen.getByRole('button', { name: /Sunningdale Old/ }));
    expect((document as any).startViewTransition).toHaveBeenCalledTimes(1);
    expect(named).toBe(1);
    expect(morph).toBe('p1');
    await flush();
    await waitFor(() => expect(dialog()).toBeNull());
    expect(screen.getByTestId('loc')).toHaveTextContent('/clubhouse');
    await settle();
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/courses/p1/rate'));
    await act(async () => { await run; });
    await waitFor(() => expect(useComposerFlowStore.getState().morphCourseId).toBeNull());
  });
  it('without view transitions the black fallback is used', async () => {
    mount(); expandVia('find');
    fireEvent.click(screen.getByRole('button', { name: /Sunningdale Old/ }));
    expect(root().getAttribute('data-leave')).toBe('black');
    expect(useComposerFlowStore.getState().morphCourseId).toBeNull();
    await waitFor(() => expect(dialog()).toBeNull());
    await settle();
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/courses/p1/rate'));
  });
  it('a chip pick always takes the fallback', async () => {
    (document as any).startViewTransition = vi.fn();
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Chip Course' }));
    expect((document as any).startViewTransition).not.toHaveBeenCalled();
    expect(root().getAttribute('data-leave')).toBe('black');
    await waitFor(() => expect(dialog()).toBeNull());
    await settle();
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('/courses/chip/rate'));
  });
});

describe('Brief 136 swipe', () => {
  const col = () => screen.getByTestId('post-picker-column');
  const drag = (dy: number) => {
    fireEvent.pointerDown(col(), { clientY: 100 });
    fireEvent.pointerMove(col(), { clientY: 100 + dy });
    fireEvent.pointerUp(col(), { clientY: 100 + dy });
  };
  it('values: 80px threshold, 0.6px/ms flick, half fade at 200px', () => {
    expect(PICKER_SWIPE_PX).toBe(80); expect(PICKER_FLICK_PX_PER_MS).toBe(0.6);
    expect(dragFade(0)).toBe(1); expect(dragFade(200)).toBe(0.5);
  });
  it('a drag follows the finger; under the threshold it springs back', () => {
    mount();
    fireEvent.pointerDown(col(), { clientY: 100 });
    fireEvent.pointerMove(col(), { clientY: 120 });
    expect(root().style.getPropertyValue('--prp-dy')).toBe('20px');
    expect(root()).toHaveAttribute('data-dragging');
    fireEvent.pointerUp(col(), { clientY: 120 });
    expect(root().style.getPropertyValue('--prp-dy')).toBe('0px');
    expect(root()).toHaveAttribute('data-springing');
    expect(dialog()).not.toBeNull();
  });
  it('past the threshold it closes, from search too', async () => {
    mount(); expandVia('find');
    drag(120);
    await waitFor(() => expect(dialog()).toBeNull());
  });
  it('a quick flick closes', async () => {
    mount();
    drag(40);
    await waitFor(() => expect(dialog()).toBeNull());
  });
  it('an upward drag does nothing', () => {
    mount();
    drag(-150);
    expect(root().style.getPropertyValue('--prp-dy') || '0px').toBe('0px');
    expect(root()).not.toHaveAttribute('data-dragging');
    expect(dialog()).not.toBeNull();
  });
});

describe('Brief 136 keyboard', () => {
  it('a visualViewport resize lifts the tile and raises the keyboard flag; restoring brings it back', () => {
    const listeners: Record<string, Array<() => void>> = {};
    const vv = { height: 844, offsetTop: 0, addEventListener: (k: string, f: () => void) => { (listeners[k] ??= []).push(f); }, removeEventListener: () => {} };
    (window as any).visualViewport = vv;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });
    expect(keyboardInset(844, { height: 544, offsetTop: 0 })).toBe(300);
    mount(); expandVia('find');
    vv.height = 544; act(() => listeners.resize.forEach(f => f()));
    expect(screen.getByTestId('post-picker-column').style.bottom).toBe('312px');
    expect(useComposerFlowStore.getState().pickerKeyboard).toBe(true);
    expect(dialog()).toHaveAttribute('data-keyboard');
    vv.height = 844; act(() => listeners.resize.forEach(f => f()));
    expect(useComposerFlowStore.getState().pickerKeyboard).toBe(false);
    expect(dialog()).not.toHaveAttribute('data-keyboard');
  });
  it('the nav hides on the keyboard flag', () => {
    const src = readFileSync('src/components/GlobalBottomNavigation.tsx', 'utf8');
    expect(src).toContain("pointerEvents: createOpen && pickerKeyboard ? 'none' : 'auto'");
    expect(src).toContain('...(createOpen && pickerKeyboard ? { opacity: 0 } : null)');
  });
});

describe('Brief 136 reduce transparency and transition CSS', () => {
  it('the rules exist', () => {
    const css = readFileSync('src/features/composer-flow/post-review-picker.css', 'utf8');
    expect(css).toMatch(/@media \(prefers-reduced-transparency:reduce\)\{[\s\S]*rgba\(10,10,12,\.96\)[\s\S]*#1B1B20[\s\S]*#141418[\s\S]*\.rcs-row\{background:#1B1B20\}/);
    expect(css).toContain('::view-transition-group(review-course-photo){animation-duration:450ms');
    expect(css).toContain('::view-transition-old(root),::view-transition-new(root){animation-duration:300ms}');
  });
});

describe('Brief 136 the receipt sheet', () => {
  it("Review another's sheet renders the same body in the sheet", () => {
    render(<QueryClientProvider client={client}><ReviewCourseSearchSheet open userId="member" onClose={() => {}} onPick={() => {}} /></QueryClientProvider>);
    const sheet = screen.getByTestId('bottom-sheet');
    expect(sheet.querySelector('.rcs[data-mode="review"] .rcs-body')?.getAttribute('data-surface')).toBe('sheet');
    expect(readFileSync('src/features/review-v2/components/ReviewReceipt.tsx', 'utf8')).toContain("import ReviewCourseSearchSheet, { CourseRow } from '@/features/composer-flow/ReviewCourseSearchSheet';");
  });
});
