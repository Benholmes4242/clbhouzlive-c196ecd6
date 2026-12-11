import React from 'react';
import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import handicapEnglish from '@/locales/en/handicap.json';
import profileEnglish from '@/locales/en/profile.json';
import type { PersonSuggestion, BusinessSuggestion } from '@/features/find-people/findPeopleRules';

const f = vi.hoisted(() => ({
  history: [] as { observed_at: string; handicap_index: number | null }[],
  last: null as null | { play_date: string; is_counter: boolean | null; adjusted_gross: number; course_par: number },
  people: [] as PersonSuggestion[], businesses: [] as BusinessSuggestion[], decline: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => {
  const result = { data: [], error: null };
  const chain: Record<string, unknown> = {};
  for (const method of ['select', 'insert', 'update', 'delete', 'eq', 'in', 'order', 'limit', 'range', 'maybeSingle', 'single']) chain[method] = vi.fn(() => chain);
  chain.then = (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve);
  return { SUPABASE_URL: 'https://example.invalid', supabase: {
    from: vi.fn(() => chain), rpc: vi.fn(async () => result),
    auth: { getSession: vi.fn(async () => ({ data: { session: null }, error: null })), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })) },
    storage: { from: vi.fn(() => ({ getPublicUrl: () => ({ data: { publicUrl: '' } }) })) },
  } };
});
vi.mock('@/lib/whs/hooks', () => ({ useHandicapHistory: () => ({ data: f.history }), useLastRound: () => ({ data: f.last }) }));
vi.mock('@/lib/whs/lastFive', () => ({ useLastFiveChartRounds: () => [] }));
vi.mock('@/lib/whs/useDeclineHandicapChip', () => ({ useDeclineHandicapChip: () => f.decline }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutateAsync: vi.fn(), isPending: false }) }));
vi.mock('@/features/find-people/usePeopleSuggestions', () => ({ usePeopleSuggestions: () => ({ data: f.people }), useBusinessSuggestions: () => ({ data: f.businesses }) }));
vi.mock('@/features/find-people/usePeopleToFollowByKind', () => ({ usePeopleToFollowByKind: () => ({ data: [] }) }));
vi.mock('@/features/find-people/useFollowTileMedia', () => ({ useFollowTileMedia: () => ({ media: new Map(), settled: true }) }));
vi.mock('@/features/find-people/useSuggestionCovers', () => ({ useSuggestionCoversQuery: () => ({ covers: new Map(), settled: true }) }));
vi.mock('@/features/find-people/useRecentActivity', () => ({ useRecentActivity: () => new Map() }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

import { IndexGlance, glanceNinetyDayText } from '@/features/chrome-v2/IndexGlance';
import { ConnectGlance } from '@/features/chrome-v2/ConnectGlance';
import AccountGlance from '@/features/chrome-v2/AccountGlance';
import { HeroConnectExample } from '@/components/profile/hero/HeroConnectExample';
import { WhoToFollowRail, resetWhoToFollowRailSessionForTests } from '@/features/find-people/WhoToFollowRail';
import { beginRailVisit, railVisitSeed, orderForVisit, readRailLead, writeRailLead, lastRailLead } from '@/features/find-people/railOrder';

const i18n = createInstance();
beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { handicap: handicapEnglish, profile: profileEnglish } }, interpolation: { escapeValue: false } }); });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-12-11T12:00:00Z'));
  f.history = [{ observed_at: '2026-09-01', handicap_index: 1.3 }, { observed_at: '2026-12-09', handicap_index: 1.9 }];
  f.last = { play_date: '2026-12-03', is_counter: true, adjusted_gross: 82, course_par: 71 };
  resetWhoToFollowRailSessionForTests(); f.decline.mockClear();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });
function wrap(ui: React.ReactNode) {
  return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider></I18nextProvider>);
}
function index() {
  const ref = React.createRef<HTMLButtonElement>();
  wrap(<><button ref={ref}>Index</button><IndexGlance anchorRef={ref} onClose={() => {}} connectionId="c" currentIndex={1.9} move={{ direction: 'none', size: null, movedAt: null }} /></>);
  return screen.getByRole('dialog');
}
const css = readFileSync('src/features/chrome-v2/index-glance.css', 'utf8');
const profileCss = readFileSync('src/components/profile/overview/profile98.css', 'utf8');
const accountCss = readFileSync('src/features/chrome-v2/account-glance.css', 'utf8');
const rule = (text: string, selector: string) => text.slice(text.indexOf(selector), text.indexOf('}', text.indexOf(selector)) + 1);

describe('Brief 153 connected glance', () => {
  it('uses the 11px eyebrow and 40px tabular index', () => {
    const dialog = index();
    expect(dialog.querySelector<HTMLElement>('[data-eyebrow="index-glance-1"]')?.style.fontSize).toBe('11px');
    expect(screen.getByText('1.9').style.fontSize).toBe('40px');
    expect(screen.getByText('1.9').style.fontVariantNumeric).toBe('tabular-nums');
  });
  it('uses the window wording and equal three-column band', () => {
    const dialog = index();
    expect(glanceNinetyDayText(0.6).text).toBe('▲ 0.6 in 90 days');
    const stats = dialog.querySelector<HTMLElement>('[data-glance-stats]');
    expect(stats?.style.display).toBe('grid'); expect(stats?.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
    expect([...stats?.children ?? []].map(cell => cell.lastElementChild?.textContent)).toEqual(['Year low', 'Last round', 'vs par']);
    expect(screen.getByRole('button', { name: 'Open your handicap' }).style.height).toBe('44px');
  });
  it.each([
    [true, false, 'Your last round on 3 Dec counts towards your index.', true],
    [false, false, "Your last round on 3 Dec doesn't count towards your index.", false],
    [true, true, 'Your first round on 3 Dec counts towards your index.', true],
    [false, true, "Your last round on 3 Dec doesn't count towards your index.", false],
  ])('last-round rule counter=%s first=%s', (counter, first, expected, green) => {
    if (f.last) f.last.is_counter = counter;
    if (first) f.history = f.history.slice(1);
    const line = index().querySelector('[data-glance-last-round]');
    expect(line?.textContent).toBe(expected);
    expect(line?.firstElementChild?.classList.contains('index-glance-round-dot-counts')).toBe(green);
    expect(screen.queryByTestId('index-glance-chart') != null).toBe(!first);
  });
  it.each(['absent', 'null'] as const)('omits the line when %s', state => {
    if (state === 'absent') f.last = null; else if (f.last) f.last.is_counter = null;
    expect(index().querySelector('[data-glance-last-round]')).toBeNull();
  });
  it('adds the year only for a prior-year round', () => {
    if (f.last) f.last.play_date = '2025-12-03';
    expect(index().querySelector('[data-glance-last-round]')?.textContent).toBe('Your last round on 3 Dec 2025 counts towards your index.');
  });
  it('keeps a flat 90-day chart for two full-history observations older than 90 days', () => {
    f.history = [{ observed_at: '2026-01-01', handicap_index: 1.3 }, { observed_at: '2026-02-01', handicap_index: 1.9 }];
    const dialog = index();
    expect(screen.queryByTestId('index-glance-chart')).not.toBeNull();
    expect(dialog.querySelector('[data-glance-move]')?.textContent).toBe('Level in 90 days');
    expect(dialog.querySelector('[data-glance-last-round]')?.textContent).toBe('Your last round on 3 Dec counts towards your index.');
  });
  it('does not count invalid times, null indices or non-finite indices as observations', () => {
    f.history = [
      { observed_at: '2026-12-09', handicap_index: 1.9 },
      { observed_at: 'not-a-date', handicap_index: 1.3 },
      { observed_at: '2026-12-08', handicap_index: null },
      { observed_at: '2026-12-07', handicap_index: Number.NaN },
      { observed_at: '2026-12-06', handicap_index: Number.POSITIVE_INFINITY },
    ];
    const dialog = index();
    expect(screen.queryByTestId('index-glance-chart')).toBeNull();
    expect(dialog.querySelector('[data-glance-move]')).toBeNull();
    expect(dialog.querySelector('[data-glance-last-round]')?.textContent).toBe('Your first round on 3 Dec counts towards your index.');
  });
  it('falls back to the existing last-move text when the chart is hidden', () => {
    f.history = f.history.slice(1);
    const ref = React.createRef<HTMLButtonElement>();
    wrap(<><button ref={ref}>Index</button><IndexGlance anchorRef={ref} onClose={() => {}} connectionId="c" currentIndex={1.9} move={{ direction: 'improving', size: 0.6, movedAt: new Date('2026-12-03').getTime() }} /></>);
    expect(screen.queryByTestId('index-glance-chart')).toBeNull();
    expect(screen.getByRole('dialog').querySelector('[data-glance-move]')?.textContent).toBe('▾ 0.6 this month');
  });
});

describe('Brief 153 disconnected glance and account', () => {
  it('renders the single-line title, body and three identical ghost slots', () => {
    const ref = React.createRef<HTMLButtonElement>();
    wrap(<><button ref={ref}>Anchor</button><ConnectGlance anchorRef={ref} onClose={() => {}} userId="viewer" /></>);
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('.connect-glance-headline')?.textContent).toBe('Connect your handicap');
    expect(rule(css, '.connect-glance-headline')).toContain('white-space: nowrap');
    expect(dialog.querySelector('.connect-glance-body')?.textContent).toBe('Your index, your form and every round you play, synced from England Golf and the other unions.');
    expect(dialog.querySelectorAll('.connect-glance-slot')).toHaveLength(3);
    expect([...dialog.querySelectorAll('.connect-glance-stat-label')].map(n => n.textContent)).toEqual(['Year low', 'Last round', 'vs par']);
    expect(rule(css, '.connect-glance-slot')).toContain('width: 30px; height: 19px');
    expect(rule(css, '.connect-glance-slot')).toContain('1.5px dashed');
    expect(screen.getByRole('button', { name: 'Connect your handicap' }).style.height).toBe('52px');
    const decline = screen.getByRole('button', { name: "I don't hold an official handicap" });
    expect(decline.style.textTransform).toBe('none');
  });
  it('keeps sign-out confirmation and the 11px admin label', () => {
    const ref = React.createRef<HTMLButtonElement>(); const navigate = vi.fn();
    wrap(<><button ref={ref}>Anchor</button><AccountGlance open anchorRef={ref} onClose={() => {}} currentActor={{ id: 'viewer', type: 'personal', name: 'Ben' }} profiles={[]} onSwitchProfile={() => {}} onNavigate={navigate} viewProfileRoute="/profile" settingsRoute="/settings" isAdmin countFor={() => 0} unreadMessages={0} unreadNotifications={0} onOpenCourses={() => {}} onInviteFriends={() => {}} /></>);
    expect(rule(accountCss, '.account-admin')).toContain('font-size: 11px');
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' })); expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Tap again to confirm' })); expect(navigate).toHaveBeenCalledWith('/logout');
  });
  it('puts Hide then Connect in the right-aligned actions row without changing handlers', () => {
    const connect = vi.fn(); wrap(<HeroConnectExample t={i18n.getFixedT('en', 'profile')} onConnect={connect} />);
    const actions = screen.getByTestId('hero-connect-panel').querySelector('.pf98-connect-actions');
    expect([...actions?.children ?? []].map(n => n.textContent)).toEqual(['Hide', 'Connect']);
    expect(rule(profileCss, '.pf98-connect-actions')).toContain('justify-content:flex-end');
    fireEvent.click(screen.getByRole('button', { name: 'Hide this' })); expect(f.decline).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Connect' })); expect(connect).toHaveBeenCalledOnce();
  });
});

const items = Array.from({ length: 20 }, (_, i) => String(i));
describe('Brief 153 visit order', () => {
  it('keeps server order while no Clubhouse visit has begun', () => {
    expect(railVisitSeed()).toBeNull();
    const selected = railVisitSeed() == null ? items : orderForVisit(items, id => id, 1, new Set());
    expect(selected).toEqual(items);
  });
  it('is deterministic and does not mutate its input', () => {
    expect(orderForVisit(items, id => id, 12, new Set())).toEqual(orderForVisit(items, id => id, 12, new Set()));
    expect(items).toEqual(Array.from({ length: 20 }, (_, i) => String(i)));
  });
  it('changes order with a different seed on twenty items', () => {
    expect(orderForVisit(items, id => id, 12, new Set())).not.toEqual(orderForVisit(items, id => id, 13, new Set()));
  });
  it('penalises the last lead over two hundred seeds', () => {
    let before = 0; let after = 0;
    for (let seed = 0; seed < 200; seed++) {
      before += orderForVisit(items, id => id, seed, new Set()).indexOf('0');
      after += orderForVisit(items, id => id, seed, new Set(['0'])).indexOf('0');
    }
    expect(after / 200).toBeGreaterThan(before / 200);
  });
  it('keeps per-rail storage separate and snapshots it for the whole visit', () => {
    writeRailLead('who', ['p:1', 'p:2', 'p:3', 'p:4']); writeRailLead('pros', ['p:pro']); beginRailVisit();
    expect([...readRailLead('who')]).toEqual(['p:1', 'p:2', 'p:3']);
    writeRailLead('who', ['p:next']); expect([...lastRailLead('who')]).toEqual(['p:1', 'p:2', 'p:3']);
    expect([...readRailLead('pros')]).toEqual(['p:pro']);
  });
  it('survives throwing storage reads and writes', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(() => { beginRailVisit(); writeRailLead('who', ['a']); }).not.toThrow();
    expect([...readRailLead('who')]).toEqual([]);
    expect(orderForVisit(items, id => id, 3, lastRailLead('who'))).toHaveLength(20);
  });
  it('shares a stable order across both slots, without duplicates, and puts your club in the first four', () => {
    localStorage.clear(); vi.spyOn(Math, 'random').mockReturnValue(0.2); beginRailVisit();
    f.people = Array.from({ length: 30 }, (_, i) => ({ user_id: `u${i}`, display_name: `Golfer ${i}`, username: `u${i}`, profile_photo_url: null, reason_type: 'popular', reason_club_name: null, reason_course_name: null, reason_date: null, mutual_count: null, recent_rounds: null, rounds_total: 5, handicap_index: null, is_verified: false }));
    f.businesses = [{ business_id: 'club', name: 'Your Club', slug: 'club', logo_url: null, category: 'Golf Club', city: null, is_verified: true, followers: 5, reason_type: 'your_club', distance_miles: null }];
    const view = wrap(<><WhoToFollowRail slot={1} /><WhoToFollowRail slot={2} /></>);
    const names = (slot: number) => [...screen.getByTestId(`who-to-follow-rail-${slot}`).querySelectorAll('.follow-tile-name')].map(n => n.textContent);
    const first = names(1); const second = names(2);
    expect(first).toHaveLength(10); expect(second).toHaveLength(10);
    expect(new Set([...first, ...second]).size).toBe(20);
    expect(first.indexOf('Your Club')).toBeGreaterThanOrEqual(0); expect(first.indexOf('Your Club')).toBeLessThan(4);
    expect([...readRailLead('who')]).toHaveLength(3);
    // Independent slot remount uses the same prior-lead snapshot after slot 1 wrote storage.
    view.unmount(); wrap(<WhoToFollowRail slot={2} />); expect(names(2)).toEqual(second);
  });
});
