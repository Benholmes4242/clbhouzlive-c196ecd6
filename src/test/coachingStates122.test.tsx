/** Brief 122: concrete server contracts, date rules, cache invalidation and action lifecycle. Real providers; no translated-word or snapshot assertions. */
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
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: s.current }, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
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

describe('server payload normalization', () => {
  it('keeps former current official index independently from historical change', () => { expect(normalizeCoachGolfers(golfers({ former_list: [former] }))?.former_list?.[0]).toMatchObject({ official_index: 1.9, change: -.2 }); });
  it.each([null, undefined, NaN])('missing or invalid former index %s remains absent', index => { expect(normalizeCoachGolfers(golfers({ former_list: [{ ...former, official_index: index }] }))?.former_list?.[0].official_index).toBeNull(); });
  it('keeps both historical endpoint indices', () => { expect(normalizePastCoaches([past])[0]).toMatchObject({ start_index: 10.3, end_index: 8.4 }); });
  it('drops invalid former spell dates', () => { expect(normalizePastCoaches([{ ...past, ended_at: 'bad' }])).toEqual([]); });
  it('drops invalid picker statuses and preserves server order', () => { expect(normalizeCoachGolferPicker({ results: [picker('former', 'b'), picker('none', 'a'), { ...picker(), status: 'bad' }] }).results.map(g => g.user_id)).toEqual(['b', 'a']); });
  it('hides figures from a hidden finder card', () => { expect(normalizeCoachFinder({ following: [{ ...finder(), results_hidden: true }] }).following[0]).toMatchObject({ golfers: null, avg_change: null }); });
  it('preserves reopen on every request channel', () => { const r = { link_id: 'r', name: 'Jay', reopen: true }; expect(normalizeCoachRequests({ pending: r, invites: [r], past_pending: [r] })).toMatchObject({ pending: { reopen: true }, invites: [{ reopen: true }], past_pending: [{ reopen: true }] }); });
  it.each(['pending', 'true', 1, null])('does not invent reopen from %s', reopen => { expect(normalizeCoachRequests({ pending: { link_id: 'r', name: 'Jay', reopen } })?.pending?.reopen).toBe(false); });
});

describe('reopen and endpoint rules', () => {
  it.each(['2023-08-01', '2023-09-01', '2026-12-01'])('start %s carries on through the left month', start => { expect(addBackPresentation('2023-09-01', '2026-12-07', start, true)?.resumes).toBe(true); });
  it('earlier chosen start is the opening shown for a reopened spell', () => { expect(addBackPresentation('2023-09-01', '2026-12-07', '2023-08-01', true)?.start).toBe('2023-08-01'); });
  it('later chosen start keeps the original opening in the carry-on rule', () => { expect(addBackPresentation('2023-09-01', '2026-12-07', '2024-01-01', true)?.start).toBe('2023-09-01'); });
  it('a later month is a separate spell', () => { expect(addBackPresentation('2023-09-01', '2025-03-01', '2026-10-01', true)?.resumes).toBe(false); });
  it('past spell has no carry-on note', () => { expect(addBackPresentation('2023-09-01', '2025-03-01', '2026-10-01', false)).toBeNull(); });
  it('preview computes actual historical change, not the current index', () => { expect(formerPreviewOf(past)).toEqual({ start: 10.3, end: 8.4, change: -1.9 }); });
  it.each([{ start_index: null, end_index: 8.4 }, { start_index: 10.3, end_index: null }, { start_index: NaN, end_index: 8.4 }])('missing endpoint %j has no preview', spell => { expect(formerPreviewOf(spell)).toBeNull(); });
  it.each([['none', true], ['former', true], ['golfer', false], ['invited', false], ['asked', false]] as const)('only selectable picker status %s can open', (status, expected) => expect(pickerCanChoose(status)).toBe(expected));
});

describe('picker actions', () => {
  it('search debounce is exactly 250 milliseconds', () => { expect(COACH_SEARCH_DEBOUNCE).toBe(250); });
  it('reads the dedicated picker before typing without a mentions query', async () => { add(); await idle(); expect(call('coach_golfer_picker')).toEqual({ p_business_id: null, p_coach_user_id: 'jay', p_query: null }); expect(s.calls.some(c => c[0].includes('mention'))).toBe(false); });
  it('withdraw sends only the invitation link id', async () => { add({ invites: [{ link_id: 'i', user_id: 'alfie', display_name: 'Alfie', profile_photo_url: null, requested_at: '2026-12-05', start: '2025-03-01' }] }); await idle(); click('[data-coach-picker-row="i"]'); await waitFor(() => expect(call('cancel_coach_request')).toEqual({ p_link_id: 'i' })); });
  it.each(['golfer', 'invited', 'asked'] as const)('status %s cannot start a second invitation', async status => { s.picker[''] = { following: [picker(status)] }; add(); await idle(); click('[data-coach-picker-row=oli]'); expect(call('coach_add_golfer')).toBeUndefined(); });
  it('new golfer sends an open spell from this month', async () => { s.picker[''] = { following: [picker()] }; add(); await idle(); click('[data-coach-picker-row=oli]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'oli', p_start: latestMonth() })); });
  it('add back defaults to the original start', async () => { add({ former_list: [former] }); await idle(); click('[data-coach-picker-row=ben]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'ben', p_start: '2023-09-01' })); });
  it('past add-back sends an end too', async () => { add({ former_list: [former] }); await idle(); click('[data-coach-picker-row=ben]'); click('[data-coach-still]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'ben', p_start: '2023-09-01', p_end: latestMonth() })); });
  it('business invitation includes only its own business target', async () => { s.picker[''] = { following: [picker()] }; mount(<AddGolferSheet target={business} viewerId="team" golfers={golfers()} onClose={() => {}} />); await idle(); click('[data-coach-picker-row=oli]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_business_id: 'academy', p_golfer_id: 'oli', p_start: latestMonth() })); });
  it('no official handicap still permits an invitation', async () => { s.picker[''] = { following: [{ ...picker(), official_index: null }] }; add(); await idle(); click('[data-coach-picker-row=oli]'); send(); await waitFor(() => expect(call('coach_add_golfer')?.p_golfer_id).toBe('oli')); expect(success).toHaveBeenCalledTimes(1); });
  it('search is debounced for 250ms and retains the preceding results while waiting', async () => {
    s.picker[''] = { following: [picker('none', 'old')] }; s.picker['Holmes'] = { results: [picker('none', 'new')] }; s.deferredQuery = 'Holmes'; add(); await idle();
    fireEvent.change(el('input'), { target: { value: 'Holmes' } }); expect(call('coach_golfer_picker')?.p_query).toBeNull();
    await waitFor(() => expect(call('coach_golfer_picker')?.p_query).toBe('Holmes')); expect(s.release).not.toBeNull(); expect(document.querySelector('[data-coach-picker-row=old]')).not.toBeNull();
    s.release?.(); await idle(); expect(document.querySelector('[data-coach-picker-row=new]')).not.toBeNull();
  });
});

describe('finder and naming actions', () => {
  it('uses coach_finder without a search query', async () => { mount(<CoachFindSheet viewerId="ben" current={null} onClose={() => {}} />); await idle(); expect(call('coach_finder')).toEqual({ p_query: null }); });
  it('invited finder row opens that coach page, never names automatically', async () => { s.finder[''] = { following: [finder('invited')] }; mount(<CoachFindSheet viewerId="ben" current={null} onClose={() => {}} />); await idle(); click('[data-coach-picker-row=jay]'); await waitFor(() => expect(document.querySelector('[data-profile-route]')).not.toBeNull()); expect(call('name_coach')).toBeUndefined(); });
  it.each(['current', 'asked'])('finder relation %s cannot send another request', async relation => { s.finder[''] = { following: [finder(relation)] }; mount(<CoachFindSheet viewerId="ben" current={null} onClose={() => {}} />); await idle(); click('[data-coach-picker-row=jay]'); expect(call('name_coach')).toBeUndefined(); });
  it('past Name again keeps the original start in the naming send', async () => { s.data.get_my_past_coaches = [past]; mount(<CoachFindSheet viewerId="ben" current={null} onClose={() => {}} />); await idle(); click('[data-coach-picker-row=past]'); click('[data-coach-name-action]'); send(); await waitFor(() => expect(call('name_coach')).toEqual({ p_coach_user_id: 'jay', p_show_on_profile: true, p_share_name: false, p_start: '2023-09-01' })); });
  it('both naming options are passed on final send, never on Continue', async () => { mount(<CoachNameSheet business={{ id: 'jay', kind: 'pro', name: 'Jay Kelly' }} current={null} viewerId="ben" open onClose={() => {}} onNoHandicap={() => {}} />); click('[data-coach-option=show]'); click('[data-coach-option=share]'); click('[data-coach-name-action]'); expect(call('name_coach')).toBeUndefined(); send(); await waitFor(() => expect(call('name_coach')).toMatchObject({ p_show_on_profile: false, p_share_name: true })); });
  it('connect action navigates to handicap without sending a request', async () => { mount(<CoachConnectSheet business={{ id: 'jay', kind: 'pro', name: 'Jay' }} open onClose={() => {}} />); click('[data-coach-connect-action]'); await waitFor(() => expect(document.querySelector('[data-handicap-route]')).not.toBeNull()); expect(call('name_coach')).toBeUndefined(); });
});

describe('past spell and stopping actions', () => {
  it('Coach row with no coach opens choices rather than searching immediately', async () => { mount(<YourCoachRow viewerId="ben" appearance="editProfile" />); await idle(); click('[data-your-coach]'); expect(call('coach_finder')).toBeUndefined(); click('[data-coach-find-action]'); await waitFor(() => expect(call('coach_finder')).toBeDefined()); });
  it('stop requires a second explicit confirmation', async () => { s.data.get_my_coach = mine; mount(<YourCoachRow viewerId="ben" />); await idle(); click('[data-your-coach]'); click('[data-coach-stop]'); expect(call('stop_coach')).toBeUndefined(); click('[data-coach-stop-confirm]'); await waitFor(() => expect(s.calls.some(c => c[0] === 'stop_coach')).toBe(true)); });
  it('past spell changes send start and end, never name_coach', async () => { mount(<PastSpellSheet spell={past} viewerId="ben" onClose={() => {}} />); click('[data-coach-past-dates]'); click('[data-coach-dates-send]'); await waitFor(() => expect(call('propose_coach_dates')).toEqual({ p_link_id: 'past', p_start: '2023-09-01', p_end: '2026-12-01' })); expect(call('name_coach')).toBeUndefined(); });
  it('own past proposal cancels by its link', async () => { mount(<PastSpellSheet spell={{ ...past, proposed_by: 'golfer', proposed_start: '2023-08-01', proposed_end: '2026-12-01' }} viewerId="ben" onClose={() => {}} />); click('[data-coach-cancel-change]'); await waitFor(() => expect(call('cancel_coach_dates')).toEqual({ p_link_id: 'past' })); });
  it('coach past proposal confirms by its link', async () => { s.data.respond_coach_dates = { status: 'confirmed' }; mount(<PastSpellSheet spell={{ ...past, proposed_by: 'coach', proposed_start: '2023-08-01', proposed_end: '2026-12-01' }} viewerId="ben" onClose={() => {}} />); click('[data-coach-confirm]'); await waitFor(() => expect(call('respond_coach_dates')).toEqual({ p_link_id: 'past', p_accept: true })); });
  it('former Add back carries that server spell into the picker send', async () => { mount(<CoachFormerGolfers golfers={golfers({ former_list: [former] })} target={target} viewerId="jay" />); click('[data-coach-former-golfer=ben]'); click('[data-coach-add-back]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toMatchObject({ p_golfer_id: 'ben', p_start: '2023-09-01' })); });
  it('former row navigation opens the golfer, not the coach', async () => { mount(<CoachFormerGolfers golfers={golfers({ former_list: [former] })} target={target} viewerId="jay" />); click('[data-coach-former-golfer=ben]'); click('[data-coach-former-view]'); await waitFor(() => expect(document.querySelector('[data-profile-route]')).not.toBeNull()); });
  it('former visitor does not name a coach until their action is pressed', async () => { s.data.get_my_past_coaches = [past]; mount(<CoachingSection target={target} name="Jay Kelly" viewerId="ben" isSelf={false} />); await idle(); expect(call('name_coach')).toBeUndefined(); click('[data-coach-name-again]'); click('[data-coach-name-action]'); send(); await waitFor(() => expect(call('name_coach')?.p_start).toBe('2023-09-01')); });
});

describe('error lifecycle and invalidation', () => {
  it.each(['overlap', 'no_handicap', 'waiting_on_you', 'not_a_coach', 'own_business', 'not_found', 'not_yours', 'in_future', 'before_whs', 'end_before_start', 'already_pending'])('extracts known RPC code %s', code => expect(coachErrorCode({ message: `RPC error: ${code}` })).toBe(code));
  it.each([['waiting_on_you', true], ['not_found', true], ['not_yours', true], ['overlap', false], ['no_handicap', false]] as const)('refresh policy %s is %s', (code, expected) => expect(coachErrorNeedsRefresh(code)).toBe(expected));
  it.each([null, 8])('no_handicap on confirming with current index %s connects only if absent', async current => { s.current = current; s.errors.respond_coach_link = { message: 'no_handicap' }; mount(<CoachRequestActions linkId="invite" viewerId="ben" coachId="jay" start="2023-09-01" coachTarget={{ id: 'jay', kind: 'pro', name: 'Jay' }} periods />); click('[data-coach-confirm]'); await waitFor(() => expect(errorToast).toHaveBeenCalledTimes(1)); expect(!!document.querySelector('[data-coach-connect]')).toBe(current == null); expect(success).not.toHaveBeenCalled(); });
  it('reopened confirmation is accepted without creating any new link', async () => { const settled = vi.fn(); mount(<CoachRequestActions linkId="old" viewerId="ben" periods onSettled={settled} />); click('[data-coach-confirm]'); await waitFor(() => expect(settled).toHaveBeenCalledWith('confirmed')); expect(call('respond_coach_link')).toEqual({ p_link_id: 'old', p_accept: true }); expect(call('coach_add_golfer')).toBeUndefined(); });
  it('waiting_on_you refreshes the coach date read without settling success', async () => { s.errors.propose_coach_dates = { message: 'waiting_on_you' }; const refresh = vi.fn(async () => {}); const sent = vi.fn(); mount(<CoachDatesSheet golfer={{ ...former, period_set: true }} linkId="old" business={false} onSent={sent} onBack={() => {}} onRefresh={refresh} />); click('[data-coach-dates-send]'); await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1)); expect(sent).not.toHaveBeenCalled(); });
  it('not_yours on removal refreshes without reporting success', async () => { s.errors.remove_coach_golfer = { message: 'not_yours' }; const invalidate = vi.spyOn(client, 'invalidateQueries'); mount(<CoachGolferSheet golfer={{ ...former, period_set: true }} target={target} viewerId="jay" onClose={() => {}} />); click('[data-coach-golfer-remove]'); click('.coach109-remove'); await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['get_my_past_coaches'] })); expect(success).not.toHaveBeenCalled(); });
  it('Activity confirmation errors do not mark the request answered', async () => { s.errors.respond_coach_link = { message: 'not_found' }; mount(<CoachActivityResponse status="pending" linkId="invite" viewerId="ben" coachId="jay" name="Jay" start="2023-09-01" />); click('[data-coach-confirm]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(document.querySelector('[data-coach-answer]')).toBeNull(); });
  it('all mutations refresh the three new read families', async () => { const invalidate = vi.spyOn(client, 'invalidateQueries'); function Trigger() { const refresh = useInvalidateCoach('ben'); return <button data-refresh onClick={() => void refresh('jay')} />; } mount(<Trigger />); click('[data-refresh]'); await waitFor(() => { for (const key of ['coach_golfer_picker', 'coach_finder', 'get_my_past_coaches']) expect(invalidate).toHaveBeenCalledWith({ queryKey: [key] }); }); });
});

describe('known errors never settle an action as successful', () => {
  const codes = ['overlap', 'no_handicap', 'waiting_on_you', 'not_a_coach', 'own_business', 'not_found', 'not_yours', 'in_future', 'before_whs', 'end_before_start', 'already_pending'];
  it.each(codes)('Add a golfer error %s keeps the dates open', async code => { s.errors.coach_add_golfer = { message: code }; const close = vi.fn(); mount(<AddGolferSheet target={target} viewerId="jay" golfers={golfers()} initialFormer={former} onClose={close} />); send(); await waitFor(() => expect(document.querySelector('[data-coach-add-error]')).not.toBeNull()); expect(close).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
  it.each(codes)('Coach dates error %s does not send or close', async code => { s.errors.propose_coach_dates = { message: code }; const sent = vi.fn(); mount(<CoachDatesSheet golfer={{ ...former, period_set: true }} linkId="old" business={false} onSent={sent} onBack={() => {}} />); click('[data-coach-dates-send]'); await waitFor(() => expect(document.querySelector('[data-coach-dates-error]')).not.toBeNull()); expect(sent).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
  it.each(codes)('Confirm error %s leaves the request unanswered', async code => { s.errors.respond_coach_link = { message: code }; const settled = vi.fn(); mount(<CoachRequestActions periods linkId="old" viewerId="ben" onSettled={settled} start="2023-09-01" overlapName="Jay" />); click('[data-coach-confirm]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(settled).not.toHaveBeenCalled(); });
  it.each(codes)('Decline error %s leaves the request unanswered', async code => { s.errors.respond_coach_link = { message: code }; const settled = vi.fn(); mount(<CoachRequestActions periods linkId="old" viewerId="ben" onSettled={settled} start="2023-09-01" overlapName="Jay" />); click('[data-coach-decline]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(settled).not.toHaveBeenCalled(); });
  it.each(codes)('Cancel error %s leaves the request in place', async code => { s.errors.cancel_coach_request = { message: code }; const settled = vi.fn(); mount(<CoachRequestActions cancel linkId="old" viewerId="ben" onSettled={settled} start="2023-09-01" overlapName="Jay" />); click('[data-coach-cancel]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(settled).not.toHaveBeenCalled(); });
  it.each(codes)('Date confirmation error %s leaves dates unanswered', async code => { s.errors.respond_coach_dates = { message: code }; const settled = vi.fn(); mount(<CoachRequestActions dates linkId="old" viewerId="ben" onSettled={settled} start="2023-09-01" overlapName="Jay" />); click('[data-coach-confirm]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(settled).not.toHaveBeenCalled(); });
  it.each(codes)('Activity error %s never prints a settled answer', async code => { s.errors.respond_coach_link = { message: code }; mount(<CoachActivityResponse status="pending" linkId="old" viewerId="ben" name="Jay" start="2023-09-01" />); click('[data-coach-confirm]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(document.querySelector('[data-coach-answer]')).toBeNull(); });
});
describe('staff inclusion control', () => {
  it.each([false, true])('staff %s toggles to the opposite value without changing inclusion automatically', async staff => { const change = vi.fn(); mount(<LiveLens staff={staff} onStaff={change} />); expect(change).not.toHaveBeenCalled(); click('[role=switch]'); expect(change).toHaveBeenCalledWith(!staff); });
});

describe('launch teardown' , () => {
  it('reassertRouteChrome returns without throwing when window is undefined', () => { vi.stubGlobal('window', undefined); try { expect(() => reassertRouteChrome('failsafe-250')).not.toThrow(); } finally { vi.unstubAllGlobals(); } });
});
