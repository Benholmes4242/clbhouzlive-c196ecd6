/** Brief 140: a failed coach read never removes the action; only a known-absent connection opens the connect sheet; coach write failures are tracked. Harness copied from coachingStates122. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import common from '@/locales/en/common.json';
const s = vi.hoisted(() => ({ data: {} as Record<string, unknown>, errors: {} as Record<string, unknown>, calls: [] as Array<[string, Record<string, unknown> | undefined]>, current: 8 as number | null, picker: {} as Record<string, unknown>, finder: {} as Record<string, unknown>, deferredQuery: '', release: null as (() => void) | null }));
const success = vi.hoisted(() => vi.fn()); const errorToast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/toast', () => ({ toast: { success, error: errorToast } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async (name: string, args?: Record<string, unknown>) => {
    s.calls.push([name, args]);
    if (args?.p_query && args.p_query === s.deferredQuery) await new Promise<void>(resolve => { s.release = resolve; });
    const query = String(args?.p_query ?? '');
    return { data: name === 'coach_golfer_picker' ? s.picker[query] ?? { following: [], results: [] } : name === 'coach_finder' ? s.finder[query] ?? { following: [], results: [] } : s.data[name] ?? null, error: s.errors[name] ?? null };
  },
  from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'or', 'eq', 'limit', 'order', 'gte', 'in', 'not', 'maybeSingle']) q[m] = () => q; q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return q; },
} }));
vi.mock('@/lib/whs/api', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), fetchHandicapHistory: async () => [] }));
const hc = vi.hoisted(() => ({ conn: { data: { id: 'conn' } as unknown, isLoading: false, isError: false, isSuccess: true }, trendError: false }));
const tracked = vi.hoisted(() => vi.fn());
vi.mock('@/lib/errorTracking', () => ({ trackError: tracked }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => hc.conn, useHandicapTrend: () => ({ data: hc.trendError ? undefined : { current: s.current }, isLoading: false, isError: hc.trendError }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/admin/hooks/useAnalyticsLenses', () => ({ useAnalyticsLive: () => ({ data: { now: 1, today: 2, peak: 3, peak_at: null, same_time_last_week: null, last_week_day: null, staff_now: 0, people: [], views_30m: 0, bars: [], tops: [] }, isLoading: false, isError: false, isFetching: false, refetch: vi.fn() }) }));
import LiveLens from '@/features/admin/components/analytics/LiveLens';
import { AddGolferSheet } from '@/features/coach/AddGolferSheet';
import { CoachFindSheet, CoachNameSheet, CoachConnectSheet, CoachRequestActions, YourCoachRow, PastSpellSheet } from '@/features/coach/CoachSheets';
import { CoachFormerGolfers } from '@/features/coach/CoachFormerGolfers';
import { CoachOwnerBlock, CoachingSection, FormerCoachCard } from '@/features/coach/CoachingSection';
import { CoachGolferSheet, CoachDatesSheet } from '@/features/coach/CoachGolferSheet';
import { CoachActivityResponse } from '@/features/coach/CoachActivityResponse';
import { coachErrorCode, coachErrorNeedsRefresh, latestMonth } from '@/features/coach/coachPeriodRules';
import { normalizeCoachFinder, normalizeCoachGolfers, normalizeCoachGolferPicker, normalizeCoachRequests, normalizePastCoaches } from '@/features/coach/readNormalization';
import { addBackPresentation, formerPreviewOf, pickerCanChoose } from '@/features/coach/coachingStates122Rules';
import { COACH_SEARCH_DEBOUNCE, useInvalidateCoach } from '@/features/coach/hooks';
import { reassertRouteChrome } from '@/lib/routeChrome';
import type { CoachGolfers, CoachPickerGolfer, FormerGolfer, MyCoach, PastCoach } from '@/features/coach/contracts';

const i18n = createInstance(); let client: QueryClient;
beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } }); });
const target = { coachUserId: 'jay' }; const business = { businessId: 'academy' };
const former: FormerGolfer = { link_id: 'old', user_id: 'ben', display_name: 'Benjamin Holmes', profile_photo_url: null, started_at: '2023-09-01', ended_at: '2026-12-07', change: -.2, official_index: 1.9 };
const past: PastCoach = { link_id: 'past', kind: 'pro', coach_user_id: 'jay', business_id: null, name: 'Jay Kelly', logo_url: null, slug: 'jay', started_at: '2023-09-01', ended_at: '2026-12-07', start_index: 10.3, end_index: 8.4, change: -1.9 };
const mine: MyCoach = { kind: 'pro', coach_user_id: 'jay', business_id: null, name: 'Jay Kelly', logo_url: null, slug: 'jay', link_id: 'current', started_at: '2024-06-01', start_index: 8.4, current_index: 6.5, measured: true, change: -1.9, show_on_profile: true, share_name: false, period_set: true };
const golfers = (extra: Partial<CoachGolfers> = {}): CoachGolfers => ({ active: 0, named: [], requests: [], invites: [], former: 0, former_list: [], date_changes: [], results_public: true, ...extra });
const picker = (status: CoachPickerGolfer['status'] = 'none', id = 'oli'): CoachPickerGolfer => ({ user_id: id, display_name: `Golfer ${id}`, username: id, profile_photo_url: null, home_club: 'Sundridge Park', official_index: 6.4, status, link_id: status === 'none' ? undefined : id, started_at: '2023-09-01', ended_at: '2026-12-01', requested_at: '2026-12-05' });
const finder = (relation = 'none', id = 'jay') => ({ kind: 'pro', id, name: 'Jay Kelly', avatar_url: null, slug: id, subtitle: 'JK Coaching', results_hidden: false, golfers: 3, avg_change: -.6, relation });
beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [], past_pending: [] }, get_my_past_coaches: [], get_coach_results: null, get_coach_golfers: golfers(), get_coach_peers: { golfer: false }, coach_add_golfer: { status: 'pending', link_id: 'new' }, respond_coach_link: { status: 'confirmed', link_id: 'old', reopened: true } }; s.errors = {}; s.calls = []; s.picker = {}; s.finder = {}; s.current = 8; s.deferredQuery = ''; s.release = null; success.mockClear(); errorToast.mockClear(); client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); });
afterEach(() => { s.release?.(); cleanup(); client.clear(); vi.unstubAllGlobals(); });
function mount(ui: React.ReactNode) { return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter><Routes><Route path="/" element={ui} /><Route path="/profile/:id" element={<div data-profile-route />} /><Route path="/business/:id" element={<div data-business-route />} /><Route path="/manage/handicap" element={<div data-handicap-route />} /></Routes></MemoryRouter></QueryClientProvider></I18nextProvider>); }
const el = (selector: string): HTMLElement => { const n = document.querySelector(selector); if (!n) throw new Error(`Missing ${selector}`); return n as HTMLElement; };
const click = (selector: string) => fireEvent.click(el(selector));
const call = (name: string) => s.calls.filter(c => c[0] === name).at(-1)?.[1];
const idle = () => waitFor(() => expect(client.isFetching()).toBe(0));
const add = (extra: Partial<CoachGolfers> = {}) => mount(<AddGolferSheet target={target} viewerId="jay" golfers={golfers(extra)} onClose={() => {}} />);
const send = () => click('[data-coach-period-send]');


const page = () => mount(<CoachingSection target={{ coachUserId: 'tm' }} name="Thomas Muchmore" viewerId="dylan" isSelf={false} />);
const results = { n: 3, coached: 3, avg_change: -0.6, down: 2, level: 1, up: 0, hidden: false, months: [] };
beforeEach(() => { hc.conn = { data: { id: 'conn' }, isLoading: false, isError: false, isSuccess: true }; hc.trendError = false; tracked.mockClear(); s.data.get_coach_results = results; s.current = 12.3; });

describe('Brief 140 coach page reads', () => {
  for (const read of ['get_my_coach', 'get_my_coach_requests', 'get_my_past_coaches']) it(`${read} failing still shows the action with a retry`, async () => {
    s.errors[read] = { message: 'boom' };
    page(); await idle();
    expect(document.querySelector('[data-coach-invite-action]')).not.toBeNull();
    expect(document.querySelector('[data-coach-read-retry]')).not.toBeNull();
    const before = s.calls.filter(c => c[0] === read).length;
    s.errors = {}; click('[data-coach-read-retry]');
    await waitFor(() => expect(s.calls.filter(c => c[0] === read).length).toBe(before + 1));
    await idle(); expect(document.querySelector('[data-coach-read-retry]')).toBeNull();
    expect(document.querySelector('[data-coach-invite-action]')).not.toBeNull();
  });
  it('a pending request that loads replaces the fallback action', async () => {
    s.errors.get_my_past_coaches = { message: 'boom' };
    s.data.get_my_coach_requests = { pending: { link_id: 'p', kind: 'pro', coach_user_id: 'tm', business_id: null, name: 'Thomas Muchmore', requested_at: '2026-12-01T00:00:00Z', start: '2024-09-01' }, invites: [], past_pending: [] };
    page(); await idle();
    expect(document.querySelector('[data-coach-relationship="pending"]')).not.toBeNull();
    expect(document.querySelector('[data-coach-read-fallback]')).toBeNull();
  });
  it('declined state: September 2024 sends p_start 2024-09-01 with no p_end', async () => {
    page(); await waitFor(() => el('[data-coach-invite-action]'));
    click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]');
    await waitFor(() => el('[data-coach-picker-year="start"]'));
    fireEvent.change(el('[data-coach-picker-year="start"]'), { target: { value: '2024' } });
    fireEvent.change(el('[data-coach-picker-month="start"]'), { target: { value: '8' } });
    send(); await waitFor(() => expect(call('name_coach')).toBeTruthy());
    expect(call('name_coach')?.p_start).toBe('2024-09-01'); expect(call('name_coach')).not.toHaveProperty('p_end');
  });
});

describe('Brief 140 handicap gate', () => {
  const openFlow = async () => { page(); await waitFor(() => el('[data-coach-invite-action]')); click('[data-coach-invite-action]'); await idle(); };
  it('a failed connection read goes to the dates flow', async () => { hc.conn = { data: undefined, isLoading: false, isError: true, isSuccess: false }; await openFlow(); expect(document.querySelector('[data-coach-name]')).not.toBeNull(); expect(document.querySelector('[data-coach-connect]')).toBeNull(); });
  it('a failed trend read goes to the dates flow', async () => { hc.trendError = true; await openFlow(); expect(document.querySelector('[data-coach-name]')).not.toBeNull(); expect(document.querySelector('[data-coach-connect]')).toBeNull(); });
  it('an unknown current index goes to the dates flow', async () => { s.current = null; await openFlow(); expect(document.querySelector('[data-coach-name]')).not.toBeNull(); expect(document.querySelector('[data-coach-connect]')).toBeNull(); });
  it('a known missing connection still opens the connect sheet', async () => { hc.conn = { data: null, isLoading: false, isError: false, isSuccess: true }; await openFlow(); expect(document.querySelector('[data-coach-connect]')).not.toBeNull(); });
});

describe('Brief 140 write tracking', () => {
  it('a failed name_coach is tracked with its RPC name and code', async () => {
    s.errors.name_coach = { message: 'P0001: in_future' };
    page(); await waitFor(() => el('[data-coach-invite-action]'));
    click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]');
    await waitFor(() => el('[data-coach-period-send]')); send();
    await waitFor(() => expect(tracked).toHaveBeenCalled());
    expect(String(tracked.mock.calls[0][0].message)).toContain('name_coach'); expect(String(tracked.mock.calls[0][0].message)).toContain('in_future');
    expect(errorToast).toHaveBeenCalled();
  });
  it('a failed read is not tracked as a write', async () => { s.errors.get_my_coach = { message: 'boom' }; page(); await idle(); expect(tracked).not.toHaveBeenCalled(); });
});
