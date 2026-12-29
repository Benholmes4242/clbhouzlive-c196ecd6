/** Brief 273: coach profile restructure - no hero tiles for teaching pros, the results card carries the golfer count and time, the relationship or invitation is the foot of the starting-handicap card, Coaching sits above the tabs. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { readFileSync } from 'node:fs';
import common from '@/locales/en/common.json';
const s = vi.hoisted(() => ({ data: {} as Record<string, unknown>, errors: {} as Record<string, unknown>, calls: [] as Array<[string, Record<string, unknown> | undefined]>, hold: null as Promise<void> | null }));
const errorToast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: errorToast } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async (name: string, args?: Record<string, unknown>) => { s.calls.push([name, args]); if (name === 'get_coach_levels' && s.hold) await s.hold; return { data: s.data[name] ?? null, error: s.errors[name] ?? null }; },
  from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'or', 'eq', 'limit', 'order', 'gte', 'in', 'not', 'maybeSingle']) q[m] = () => q; q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return q; },
} }));
vi.mock('@/lib/whs/api', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), fetchHandicapHistory: async () => [] }));
vi.mock('@/lib/whs/hooks', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: 8 }, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
import { CoachOwnerBlock, CoachingSection, CoachHowSheet } from '@/features/coach/CoachingSection';
import { BusinessCoachResults } from '@/features/coach/BusinessCoachCards';
import { CoachLevelsCard } from '@/features/coach/CoachLevelsCard';
import { normalizeCoachLevels } from '@/features/coach/readNormalization';
import { barWidth, levelsFoot, levelsLead, levelsShapes } from '@/features/coach/coachLevels123Rules';
import { COPY123 } from '@/features/coach/coach123Copy';
import { COPY122 } from '@/features/coach/coach122Copy';
import { useInvalidateCoach } from '@/features/coach/hooks';
import { useInvalidateCoachControls } from '@/features/coach/requestHooks';
import type { CoachGolfers, CoachLevelKey, CoachLevelRow, CoachResults, MyCoach } from '@/features/coach/contracts';
import { CoachResultsCard } from '@/features/coach/CoachingSection';
import { resultsCardShows, resultsStrip, shortCoached } from '@/features/coach/coachPage273Rules';
import { ProfileHero } from '@/components/profile/hero/ProfileHero';

const i18n = createInstance(); let client: QueryClient;
beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } }); });
const KEYS: CoachLevelKey[] = ['under_5', '5_10', '10_15', '15_20', '20_plus'];
const rows = (spec: Array<[number, number, number | null]>): CoachLevelRow[] => spec.map(([golfers, measured, change], i) => ({ key: KEYS[i], golfers, measured, change }));
const full = rows([[2, 2, null], [4, 3, -1.4], [5, 4, -2.7], [4, 3, -4.1], [2, 1, null]]);
const levels = (extra: Record<string, unknown> = {}) => ({ visible: true, mine: false, results_public: true, levels_public: true, enough: true, golfers: 17, needed: 3, unmeasured: 0, rows: full, viewer: null, ...extra });
const results: CoachResults = { coached: 14, n: 17, avg_change: -2.6, down: 11, level: 4, up: 2, months: [], step: 3 };
const golfers = (extra: Partial<CoachGolfers> = {}): CoachGolfers => ({ active: 3, named: [], requests: [], invites: [], former: 0, former_list: [], date_changes: [], results_public: true, ...extra });
const pro = { coachUserId: 'jay' }; const biz = { businessId: 'academy' };
beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [], past_pending: [] }, get_my_past_coaches: [], get_coach_results: results, get_coach_golfers: golfers(), get_coach_peers: { golfer: false }, get_coach_levels: levels() }; s.errors = {}; s.calls = []; s.hold = null; errorToast.mockClear(); levelsShapes.clear(); client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); });
afterEach(() => { cleanup(); client.clear(); });
function mount(ui: React.ReactNode) { return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter><Routes><Route path="/" element={ui} /></Routes></MemoryRouter></QueryClientProvider></I18nextProvider>); }
const el = (sel: string): HTMLElement => { const n = document.querySelector(sel); if (!n) throw new Error(`Missing ${sel}`); return n as HTMLElement; };
const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const idle = () => waitFor(() => expect(client.isFetching()).toBe(0));
const next = (a: string, b: string) => { const x = el(a); expect(x.nextElementSibling).toBe(el(b)); };


const mine: MyCoach = { kind: 'pro', coach_user_id: 'jay', business_id: null, name: 'Thomas Muchmore', logo_url: null, slug: 'thomas', link_id: 'l1', started_at: '2021-01-01', start_index: 8.4, current_index: 4.2, measured: true, change: -4.2, show_on_profile: true, share_name: false, period_set: true, proposed_start: null, proposed_by: null, proposed_end: null, show_to_golfers: false, past: [] } as MyCoach;
const thirteen: CoachResults = { coached: 13, n: 13, avg_change: -5.5, down: 12, level: 0, up: 1, months: [], step: 12, avg_months: 40 };
const section = (viewerId: string | undefined = 'me', isSelf = false) => mount(<CoachingSection target={pro} name="Thomas Muchmore" viewerId={viewerId} isSelf={isSelf} />);

describe('Brief 273 rules', () => {
  it('T1 shortCoached', () => {
    expect(shortCoached(40)).toBe('3y 4m'); expect(shortCoached(36)).toBe('3y'); expect(shortCoached(4)).toBe('4m'); expect(shortCoached(39.6)).toBe('3y 4m');
    expect(shortCoached(0.4)).toBeNull(); expect(shortCoached(null)).toBeNull(); expect(shortCoached(NaN)).toBeNull(); expect(shortCoached('40')).toBeNull();
  });
  it('T2 resultsStrip: visitor, owner, past golfers, one golfer, nothing to say', () => {
    expect(resultsStrip(thirteen, false)).toEqual({ golfers: 13, golfersWord: 'golfers', now: null, time: '3y 4m', timeWord: 'coached on average' });
    expect(resultsStrip(thirteen, true)).toEqual({ golfers: 13, golfersWord: 'golfers now', now: null, time: '3y 4m', timeWord: 'coached on average' });
    expect(resultsStrip({ ...thirteen, coached_ever: 20 }, false)).toEqual({ golfers: 20, golfersWord: 'golfers', now: 13, time: '3y 4m', timeWord: 'coached on average' });
    expect(resultsStrip({ ...thirteen, coached_ever: 20 }, true)?.golfersWord).toBe('golfers now');
    expect(resultsStrip({ ...thirteen, coached: 1, n: 1, avg_months: 7 }, false)).toEqual({ golfers: 1, golfersWord: 'golfer', now: null, time: '7m', timeWord: 'coached' });
    expect(resultsStrip({ ...thirteen, coached: 0, coached_ever: 4 }, false)?.golfers).toBe(4);
    expect(resultsStrip({ ...thirteen, coached: 0, coached_ever: undefined, avg_months: null }, false)).toBeNull();
  });
  it('T3 resultsCardShows matches the card', () => {
    expect(resultsCardShows(thirteen)).toBe(true); expect(resultsCardShows({ ...thirteen, hidden: true })).toBe(false);
    expect(resultsCardShows({ ...thirteen, avg_change: null })).toBe(false); expect(resultsCardShows(null)).toBe(false);
  });
});

describe('Brief 273 results card', () => {
  it('T4 the strip sits between the big figure and the split bar', () => {
    mount(<CoachResultsCard results={thirteen} name="Thomas" />);
    expect(el('[data-coach-strip-golfers]').textContent).toBe('13 golfers');
    expect(el('[data-coach-strip-time]').textContent).toBe('3y 4m coached on average');
    expect(el('.coach-big').nextElementSibling).toBe(el('[data-coach-strip]'));
    expect(el('[data-coach-strip]').nextElementSibling).toBe(el('.coach-split'));
  });
  it('T5 past golfers read "20 golfers, 13 now"; no time leaves the right side off', () => {
    mount(<CoachResultsCard results={{ ...thirteen, coached_ever: 20, avg_months: null }} name="Thomas" />);
    expect(el('[data-coach-strip-golfers]').textContent).toBe('20 golfers, 13 now');
    expect(document.querySelector('[data-coach-strip-time]')).toBeNull();
  });
});

describe('Brief 273 levels slot', () => {
  it('T6 the slot is the foot of the card, after the foot note', async () => {
    mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" slot={<p data-test-slot>x</p>} />);
    await waitFor(() => el('[data-coach-levels-slot]'));
    expect(el('[data-coach-levels-foot]').nextElementSibling).toBe(el('[data-coach-levels-slot]'));
    expect(el('[data-coach-levels-slot]').contains(el('[data-test-slot]'))).toBe(true);
  });
  it('T7 no card (not enough golfers) renders the slot on its own', async () => {
    s.data.get_coach_levels = levels({ enough: false });
    mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" slot={<p data-test-slot>x</p>} />);
    await idle(); await waitFor(() => el('[data-test-slot]'));
    expect(document.querySelector('[data-coach-levels]')).toBeNull(); expect(document.querySelector('[data-coach-levels-slot]')).toBeNull();
  });
  it('T8 hidden results render the slot on its own and never read levels', async () => {
    mount(<CoachLevelsCard target={pro} viewerId="me" results={{ ...results, hidden: true }} name="Thomas" slot={<p data-test-slot>x</p>} />);
    await idle(); el('[data-test-slot]');
    expect(s.calls.some(c => c[0] === 'get_coach_levels')).toBe(false);
  });
  it('T9 an empty slot draws no hairline', async () => {
    mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" />);
    await waitFor(() => el('[data-coach-levels]'));
    expect(document.querySelector('[data-coach-levels-slot]')).toBeNull();
  });
});

describe('Brief 273 coaching section', () => {
  it('T10 visitor: no lead, invitation inside the levels card', async () => {
    s.data.get_coach_results = thirteen; section(); await waitFor(() => el('[data-coach-levels-slot] [data-coach-invite]')); await idle();
    expect(document.querySelector('.coach108-lead')).toBeNull();
    expect(el('[data-coach-levels-slot] [data-coach-invite-action]').textContent).toBe('Name as my coach');
    expect(all('[data-coach-invite]')).toHaveLength(1);
  });
  it('T11 your coach: the confirmed box is the foot of the levels card, peers after the card', async () => {
    s.data.get_coach_results = thirteen; s.data.get_my_coach = mine; section(); await waitFor(() => el('[data-coach-levels-slot] [data-coach-relationship=confirmed]')); await idle();
    expect(document.querySelector('[data-coach-invite]')).toBeNull();
    const card = el('[data-coach-levels]'); const results = el('[data-coach-results]');
    expect(results.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('T12 no levels card: the invitation stands alone after the results', async () => {
    s.data.get_coach_results = thirteen; s.data.get_coach_levels = levels({ enough: false }); section(); await waitFor(() => el('[data-coach-invite]')); await idle();
    expect(document.querySelector('[data-coach-levels-slot]')).toBeNull();
    expect(el('[data-coach-results]').compareDocumentPosition(el('[data-coach-invite]')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('T13 hidden results keep the lead and the stand-alone action row', async () => {
    s.data.get_coach_results = { hidden: true, coached: 0, n: 0 }; section(); await waitFor(() => el('[data-coach-invite-action]')); await idle();
    expect(document.querySelector('.coach108-lead')).not.toBeNull(); expect(document.querySelector('[data-coach-levels-slot]')).toBeNull();
  });
  it('T14 owner keeps the lead and has no slot', async () => {
    s.data.get_coach_results = thirteen; section('jay', true); await waitFor(() => el('[data-coach-levels]')); await idle();
    expect(document.querySelector('.coach108-lead')).not.toBeNull(); expect(document.querySelector('[data-coach-levels-slot]')).toBeNull();
    expect(el('[data-coach-strip-golfers]').textContent).toBe('13 golfers now');
  });
  it('T15 signed out: results and levels, no lead, no slot', async () => {
    s.data.get_coach_results = thirteen; mount(<CoachingSection target={pro} name="Thomas Muchmore" isSelf={false} />); await waitFor(() => el('[data-coach-levels]')); await idle();
    expect(document.querySelector('.coach108-lead')).toBeNull(); expect(document.querySelector('[data-coach-levels-slot]')).toBeNull();
  });
});

describe('Brief 273 hero and page', () => {
  const proMember = { user_id: 'thomas', pro_kind: 'teaching_pro' as const, pro_club: null, pro_tour: null, pro_tour_code: null, pro_player_id: null };
  it('T16 hideTiles drops the hero tiles; without it the coach tiles still render', () => {
    mount(<ProfileHero userId="thomas" viewerUserId="viewer" displayName="Thomas" proMember={proMember} indexValue={null} isSelf={false} coachingResults={thirteen} hideTiles onOpenCoaching={() => {}} onStatTap={() => {}} />);
    expect(document.querySelector('[data-pf98-hero-tiles]')).toBeNull(); expect(document.querySelector('.pf98-coach-tile')).toBeNull();
    cleanup();
    mount(<ProfileHero userId="thomas" viewerUserId="viewer" displayName="Thomas" proMember={proMember} indexValue={null} isSelf={false} coachingResults={thirteen} onOpenCoaching={() => {}} onStatTap={() => {}} />);
    expect(all('.pf98-coach-tile')).toHaveLength(2);
  });
  it('T17 the page puts Coaching above the tab bar, Overview no longer renders it, and the hero wrapper is gone', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8'); const overview = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
    const at = page.indexOf('<CoachingSection target={{ coachUserId: profile.id }}'); const tabs = page.indexOf('<ProfileTabSwitcher tabs={tabs}');
    expect(at).toBeGreaterThan(0); expect(at).toBeLessThan(tabs);
    expect(page).toContain("hideTiles={proMember?.pro_kind === 'teaching_pro'}");
    expect(page).not.toContain('TeachingProHero'); expect(overview).not.toContain('<CoachingSection');
  });
  it('T18 CSS: tokens only, weights 400-700, nothing scales', () => {
    const css = readFileSync('src/features/coach/coach.css', 'utf8'); const block = css.slice(css.indexOf('/* Brief 273'));
    expect(block.replace(/var\(--[\w-]+\)/g, '')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    for (const m of block.matchAll(/font-weight:(\d+)/g)) expect([400, 500, 600, 700]).toContain(Number(m[1]));
    expect(block).not.toMatch(/scale\(|!important|amber/i);
  });
});
