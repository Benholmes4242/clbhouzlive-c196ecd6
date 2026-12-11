import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const fixtures = vi.hoisted(() => ({
  guest: false, visible: true, theme: 'dark' as 'dark' | 'light', compact: false,
  linked: true, connected: true, slot: false,
  from: vi.fn(), rpc: vi.fn(), fetch: vi.fn(),
}));
// Full client-module replacement: both exports are supplied and every read
// stays local. No real client is imported by this test or its dependencies.
vi.mock('@/integrations/supabase/client', () => {
  const result = { data: [], error: null };
  const query: Record<string, unknown> = {};
  for (const method of ['select', 'eq', 'neq', 'in', 'is', 'order', 'limit', 'range', 'single', 'maybeSingle', 'update', 'insert', 'delete']) {
    query[method] = vi.fn(() => query);
  }
  query.then = (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve);
  fixtures.from.mockReturnValue(query);
  fixtures.rpc.mockResolvedValue(result);
  return {
    SUPABASE_URL: 'https://supabase.test',
    supabase: {
      from: fixtures.from, rpc: fixtures.rpc,
      auth: { getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }), getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })), signOut: vi.fn() },
      storage: { from: vi.fn(() => ({ getPublicUrl: vi.fn(() => ({ data: { publicUrl: '' } })) })) },
      functions: { invoke: vi.fn().mockResolvedValue(result) },
      channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis(), unsubscribe: vi.fn() })),
      removeChannel: vi.fn(),
    },
  };
});
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'member', name: 'Ben', avatarUrl: null }, isLoading: false }) }));
vi.mock('@/hooks/useActorUnreadCounts', () => ({ useActorUnreadCounts: () => ({ countFor: () => 1 }) }));
vi.mock('@/hooks/useUserProfile', () => ({ useUserProfile: () => ({ data: { hide_handicap_chip: false }, isFetched: true, isError: false }) }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => ({ linked: fixtures.linked, connected: fixtures.connected, settled: true, connection: { id: 'connection' }, trend: { current: 1.9 }, anyError: false, pro: false, proPending: false }) }));
vi.mock('@/lib/whs/hooks', () => ({ useHandicapHistory: () => ({ data: [] }), useLastRound: () => ({ data: null }), useAllScores: () => ({ data: [] }) }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <div data-test-avatar /> }));
vi.mock('@/components/header/PostingAsMenu', () => ({ PostingAsMenu: () => null }));
vi.mock('@/features/search-v2/LazySearchOverlayV2', () => ({ LazySearchOverlayV2: () => null, useWarmSearch: () => vi.fn() }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => fixtures.guest, isGuestUser: () => false }));
vi.mock('@/features/chrome-v2/leftOverride', () => ({ useChromeLeftOverride: () => null, useChromeLeftSlot: () => fixtures.slot ? <div data-test-slot /> : null, useChromeSuppressed: () => false }));
vi.mock('@/features/chrome-v2/registry', async importOriginal => {
  const original = await importOriginal<typeof import('@/features/chrome-v2/registry')>();
  return { ...original, resolveChrome: (path: string, search: URLSearchParams) => ({ ...original.resolveChrome(path, search), ...(path === '/non-condense' ? { condense: false } : {}) }) };
});
vi.mock('@/contexts/BottomNavigationContext', () => ({ useBottomNavigation: () => ({ isVisible: fixtures.visible }) }));
vi.mock('@/contexts/ModalContext', () => ({ useModalContext: () => ({ shouldHideHeader: false }) }));
vi.mock('@/hooks/useAppPrefetch', () => ({ useAppPrefetch: () => ({ triggerPrefetch: vi.fn() }) }));
vi.mock('@/hooks/useNavTheme', () => ({ useNavTheme: () => fixtures.theme }));
vi.mock('@/stores/discoverNewStore', () => ({ useDiscoverNewTotal: () => 0 }));
vi.mock('@/features/tourhub/hooks/useAnyTourLive', () => ({ useAnyTourLive: () => false }));
vi.mock('@/features/composer-flow/ComposerFlowSheet', () => ({ default: () => null }));
vi.mock('@/components/bottom-navigation/useNavigationHandlers', () => ({ useNavigationHandlers: () => ({ activeTab: 'clubhouse', handleTabClick: vi.fn(), handlePrefetch: vi.fn() }) }));

import { useIslandsCondensed, useIslandsSolid } from '@/features/chrome-v2/useIslandsCondensed';
import { ChromeIsland, HcpCell } from '@/features/chrome-v2/ChromeIsland';
import { IslandBackCapsule } from '@/features/chrome-v2/IslandBackCapsule';
import GlobalBottomNavigation from '@/components/GlobalBottomNavigation';
import { registerNavScroller, resetToExpanded } from '@/hooks/useScrollDirection';
import { Z } from '@/config/zIndex';

let scroller: HTMLDivElement;
let unregister: () => void;
let queryClient: QueryClient;
beforeEach(() => {
  resetToExpanded();
  Object.assign(fixtures, { guest: false, visible: true, theme: 'dark', compact: false, linked: true, connected: true, slot: false });
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  scroller = document.createElement('div'); document.body.append(scroller);
  unregister = registerNavScroller(scroller);
  vi.stubGlobal('fetch', fixtures.fetch);
  fixtures.fetch.mockClear();
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({ matches: fixtures.compact && query === '(max-width: 340px)', media: query, onchange: null, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: () => false }));
});
afterEach(() => { cleanup(); unregister(); scroller.remove(); queryClient.clear(); resetToExpanded(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function mount(node: React.ReactNode, path = '/') {
  return render(<QueryClientProvider client={queryClient}><MemoryRouter initialEntries={[path]}>{node}</MemoryRouter></QueryClientProvider>);
}
function wrapper(path = '/') {
  return ({ children }: { children: React.ReactNode }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>;
}
async function scrollTo(top: number) {
  scroller.scrollTop = top;
  await act(async () => { fireEvent.scroll(scroller); await new Promise(resolve => requestAnimationFrame(() => resolve(null))); });
}
function element(selector: string): HTMLElement {
  const node = document.querySelector<HTMLElement>(selector);
  if (!node) throw new Error(`Missing ${selector}`);
  return node;
}

describe('Brief 154 solid material and independent folding', () => {
  it('is not solid at the top of a condense route', () => {
    const { result } = renderHook(useIslandsSolid, { wrapper: wrapper('/clubhouse') });
    expect(result.current).toBe(false);
  });
  it('becomes solid past 24px without condensing in the top zone', async () => {
    const { result } = renderHook(() => ({ solid: useIslandsSolid(), condensed: useIslandsCondensed() }), { wrapper: wrapper('/clubhouse') });
    await scrollTo(24); expect(result.current).toEqual({ solid: false, condensed: false });
    await scrollTo(25); expect(result.current).toEqual({ solid: true, condensed: false });
  });
  it('is solid while condensed', async () => {
    const { result } = renderHook(() => ({ solid: useIslandsSolid(), condensed: useIslandsCondensed() }), { wrapper: wrapper() });
    await scrollTo(150); expect(result.current).toEqual({ solid: true, condensed: true });
  });
  it('is never solid on a non-condense route', async () => {
    const { result } = renderHook(useIslandsSolid, { wrapper: wrapper('/non-condense') });
    await scrollTo(150); expect(result.current).toBe(false);
  });
  it('is false without a router even after scrolling', async () => {
    const { result } = renderHook(useIslandsSolid);
    await scrollTo(150); expect(result.current).toBe(false);
  });
  it.each(['/', '/clubhouse'])('solid unfolded logo and right islands preserve their controls on %s', async path => {
    mount(<ChromeIsland />, path);
    const logo = screen.getByRole('button', { name: 'Go to home' });
    const search = screen.getByRole('button', { name: 'Search' });
    const wordmark = logo.querySelector<HTMLImageElement>('img[src*="wordmark"]');
    await scrollTo(25);
    expect(logo.style.background).toBe('rgba(14, 14, 16, 0.84)');
    expect(element('[data-island-right]').style.background).toBe('rgba(14, 14, 16, 0.84)');
    expect(wordmark?.style.maxWidth).toBe('64px'); expect(wordmark?.style.opacity).toBe('1');
    expect(search).not.toHaveAttribute('aria-hidden'); expect(search.style.maxWidth).toBe('19px'); expect(search.style.opacity).toBe('1');
    expect(element('[data-island-divider]').style.maxWidth).toBe('1px');
    expect(fixtures.fetch).not.toHaveBeenCalled();
  });
  it('left slots use solid glass without changing their inset', async () => {
    fixtures.slot = true; mount(<ChromeIsland />, '/tourhub');
    const left = element('[data-island-left]'); const padding = left.style.padding;
    await scrollTo(25); expect(left.style.background).toBe('rgba(14, 14, 16, 0.84)'); expect(left.style.padding).toBe(padding);
  });
  it('guest glass becomes solid while Log in remains unfolded', async () => {
    fixtures.guest = true; mount(<ChromeIsland />);
    const login = screen.getByRole('button', { name: 'Log in' });
    await scrollTo(25);
    expect(element('[data-guest-island]').style.background).toBe('rgba(14, 14, 16, 0.84)');
    expect(login).toBeEnabled(); expect(login).not.toHaveAttribute('aria-hidden'); expect(login.style.maxWidth).toBe('80px');
    expect(element('[data-guest-island]').style.gap).toBe('12px');
  });
  it('narrow right island remains compact at the top while the logo stays expanded', () => {
    fixtures.compact = true; mount(<ChromeIsland />);
    expect(element('[data-island-right]').style.background).toBe('rgba(14, 14, 16, 0.84)');
    expect(screen.getByRole('button', { name: 'Go to home' }).style.background).toBe('rgba(14, 14, 16, 0.55)');
    expect(screen.queryByRole('button', { name: 'Search' })).toBeNull();
  });
  it('back capsule carries data-solid without folding its static name', async () => {
    mount(<IslandBackCapsule onBack={vi.fn()} label="Go back" staticTitle="Courses" />, '/courses/course');
    const back = screen.getByRole('button'); expect(back).toHaveAttribute('data-solid', 'false');
    await scrollTo(25); expect(back).toHaveAttribute('data-solid', 'true'); expect(back).toHaveAttribute('data-condensed', 'false'); expect(back).toHaveAttribute('data-named', 'true');
  });
  it('back CSS has the solid rule and retains its condensed rule', () => {
    const css = readFileSync('src/features/chrome-v2/island-back.css', 'utf8');
    expect(css).toContain('.island-back[data-solid="true"].island-back { background:var(--island-dock-glass); }');
    expect(css).toContain('.island-back[data-condensed="true"].island-back { background:var(--island-dock-glass); }');
  });
});

describe('Brief 154 top fade and island labels', () => {
  it.each(['/', '/clubhouse'])('top fade follows scrolling before folding on %s', async path => {
    mount(<ChromeIsland />, path); const fade = element('[data-chrome="island-scrim-soft"]');
    expect(fade.style.opacity).toBe('0'); await scrollTo(25); expect(fade.style.opacity).toBe('1');
    await scrollTo(0); expect(fade.style.opacity).toBe('0');
  });
  it('find-people still waits for condensation instead of scrolling alone', async () => {
    mount(<ChromeIsland />, '/find-people'); const fade = element('[data-chrome="island-scrim-soft"]');
    await scrollTo(25); expect(fade.style.opacity).toBe('0'); await scrollTo(150); expect(fade.style.opacity).toBe('1');
  });
  it('non-bleed routes retain the always-visible top fade', async () => {
    mount(<ChromeIsland />, '/unmatched-page'); const fade = element('[data-chrome="island-scrim-soft"]');
    expect(fade.style.opacity).toBe('1'); await scrollTo(25); expect(fade.style.opacity).toBe('1');
  });
  it.each([
    { linked: false, connected: false, caption: 'HANDICAP' },
    { linked: true, connected: false, caption: 'INDEX' },
    { linked: true, connected: true, caption: 'INDEX' },
  ])('caption geometry for linked=$linked connected=$connected', state => {
    Object.assign(fixtures, state); mount(<HcpCell tone="dark" dividerColor="rgba(255,255,255,0.14)" />);
    const caption = screen.getByText(state.caption);
    expect(caption.style.fontSize).toBe('9px'); expect(caption.style.letterSpacing).toBe('0.13em'); expect(caption.style.fontWeight).toBe('700');
  });
  it('search has the full 46px tap height and unchanged glyph', () => {
    mount(<ChromeIsland />); const search = screen.getByRole('button', { name: 'Search' });
    expect(search.style.height).toBe('46px'); expect(search.style.alignSelf).toBe('stretch'); expect(search.style.width).toBe('19px');
    expect(search.querySelector('svg')).toHaveAttribute('width', '19'); expect(search.querySelector('svg')).toHaveAttribute('stroke-width', '1.9');
  });
});

describe('Brief 154 nav material, width and floor fade', () => {
  it('dark nav shares island glass, 150% saturation and the 0.35 shadow', () => {
    const view = mount(<GlobalBottomNavigation />); const pill = element('[data-chrome="bottom-nav"]');
    expect(pill.style.background).toBe('rgba(14, 14, 16, 0.84)');
    expect(pill.style.boxShadow).toBe('inset 0 1px 0 rgba(255,255,255,0.14), 0 10px 30px rgba(0,0,0,0.35)');
    const css = view.container.querySelector('style')?.textContent ?? '';
    const dark = css.match(/data-theme='dark'\]\s*\{([^}]+)\}/)?.[1];
    const light = css.match(/data-theme='light'\]\s*\{([^}]+)\}/)?.[1];
    expect(dark).toContain('background: rgba(14,14,16,0.84) !important'); expect(dark).toContain('backdrop-filter: blur(22px) saturate(150%)'); expect(dark).toContain('-webkit-backdrop-filter: blur(22px) saturate(150%)');
    expect(light).toContain('background: rgba(250,251,253,0.66) !important'); expect(light).toContain('saturate(180%)');
    expect(fixtures.fetch).not.toHaveBeenCalled();
  });
  it('light nav keeps its fill and shadow', () => {
    fixtures.theme = 'light'; mount(<GlobalBottomNavigation />); const pill = element('[data-chrome="bottom-nav"]');
    expect(pill.style.background).toBe('rgba(250, 251, 253, 0.88)'); expect(pill.style.boxShadow).toBe('inset 0 1px 0 rgba(255,255,255,0.70), 0 10px 30px rgba(15,23,42,0.16)');
  });
  it('expanded nav aligns at 12px and folded width remains 324px', async () => {
    mount(<GlobalBottomNavigation />); const pill = element('[data-chrome="bottom-nav"]');
    expect(pill.style.maxWidth).toContain('456px'); expect(pill.style.maxWidth).toContain('100vw - 24px');
    await scrollTo(150); expect(pill.style.maxWidth).toBe('min(324px, 100vw - 36px)');
  });
  it('all five tab buttons have 14px corners and remain 46px tall', () => {
    mount(<GlobalBottomNavigation />); const buttons = screen.getByRole('navigation').querySelectorAll('button');
    expect(buttons).toHaveLength(5);
    for (const button of buttons) { expect(button.style.borderRadius).toBe('14px'); expect(button.style.height).toBe('46px'); }
    expect(screen.getByRole('button', { name: 'Post or review' }).querySelectorAll('[data-post-review-row]')).toHaveLength(3);
  });
  it.each(['/', '/clubhouse'])('dark Clubhouse floor fade renders without intercepting taps on %s', async path => {
    mount(<GlobalBottomNavigation />, path); const fade = element('[data-chrome="nav-fade"]');
    expect(fade).toHaveAttribute('aria-hidden', 'true'); expect(fade.style.pointerEvents).toBe('none'); expect(fade.style.position).toBe('fixed');
    expect(fade.style.height).toBe('128px'); expect(fade.style.bottom).toBe('0px'); expect(fade.style.zIndex).toBe(String(Z.bottomNav - 1));
    await scrollTo(150); expect(element('[data-chrome="nav-fade"]')).toBe(fade); expect(fade.style.bottom).toBe('0px');
  });
  it('floor gradient and animation are exactly the brief values', () => {
    const source = readFileSync('src/components/GlobalBottomNavigation.tsx', 'utf8');
    const fade = source.slice(source.indexOf('key="nav-fade"'), source.indexOf('{showNavigation && ('));
    expect(fade).toContain("background: 'linear-gradient(180deg, rgba(10,10,12,0) 0%, rgba(10,10,12,0.55) 45%, rgba(10,10,12,0.88) 100%)'");
    expect(fade).toContain('initial={{ opacity: 0 }}'); expect(fade).toContain('animate={{ opacity: 1 }}'); expect(fade).toContain('exit={{ opacity: 0 }}'); expect(fade).toContain('transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}');
  });
  it('floor fade is absent on courses', () => {
    mount(<GlobalBottomNavigation />, '/courses'); expect(document.querySelector('[data-chrome="nav-fade"]')).toBeNull();
  });
  it('floor fade is absent on light Clubhouse nav', () => {
    fixtures.theme = 'light'; mount(<GlobalBottomNavigation />, '/clubhouse'); expect(document.querySelector('[data-chrome="nav-fade"]')).toBeNull();
  });
  it('floor fade is absent when navigation visibility is false', () => {
    fixtures.visible = false; mount(<GlobalBottomNavigation />); expect(document.querySelector('[data-chrome="nav-fade"]')).toBeNull(); expect(document.querySelector('[data-chrome="bottom-nav"]')).toBeNull();
  });
  it('floor fade is absent on hidden navigation routes', () => {
    mount(<GlobalBottomNavigation />, '/auth'); expect(document.querySelector('[data-chrome="nav-fade"]')).toBeNull(); expect(document.querySelector('[data-chrome="bottom-nav"]')).toBeNull();
  });
});