/** Brief 121: coach-proposed dates with optional end, golfer confirmation surfaces and opt-in peers. Server contract from the brief; no SQL or network writes. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import common from '@/locales/en/common.json';
const s = vi.hoisted(() => ({ data: {} as Record<string, unknown>, errors: {} as Record<string, unknown>, calls: [] as Array<[string, unknown]>, history: [] as Array<{ observed_at: string; handicap_index: number }> }));
const success = vi.hoisted(() => vi.fn()); const errorToast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/toast', () => ({ toast: { success, error: errorToast } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async (name: string, args?: unknown) => { s.calls.push([name, args]); return { data: s.data[name] ?? null, error: s.errors[name] ?? null }; },
  from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'or', 'eq', 'limit', 'order', 'gte', 'in', 'not', 'maybeSingle']) q[m] = () => q; q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return q; },
} }));
vi.mock('@/lib/whs/api', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), fetchHandicapHistory: async () => s.history }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: 8 }, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
import { CoachingSection, CoachOwnerBlock } from '@/features/coach/CoachingSection';
import { CoachGolferSheet, CoachDatesSheet } from '@/features/coach/CoachGolferSheet';
import { CoachNameSheet, ChangeDatesSheet, PastCoachSheet, YourCoachRow, CoachOptions } from '@/features/coach/CoachSheets';
import { CoachPeersCard } from '@/features/coach/CoachPeersCard';
import { coachActivityMeta113, coachActivitySentence113 } from '@/features/coach/coaching108Rules';
import { COPY121, peersFooter121 } from '@/features/coach/coach121Copy';
import { coachPeriodOf, normalizeCoachPeers } from '@/features/coach/readNormalization';
import { latestMonth } from '@/features/coach/coachPeriodRules';
import type { CoachGolfer, CoachGolfers, MyCoach } from '@/features/coach/contracts';

const i18n = createInstance(); let client: QueryClient;
beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } }); });
const mine: MyCoach = { kind: 'pro', coach_user_id: 'thomas', business_id: null, name: 'Thomas Muchmore', logo_url: null, slug: 'thomas', link_id: 'l1', started_at: '2021-01-01', start_index: 8.4, current_index: 4.2, measured: true, change: -4.2, show_on_profile: true, share_name: false, period_set: true, proposed_start: null, proposed_by: null, proposed_end: null, show_to_golfers: false, past: [] };
const billy: CoachGolfer = { link_id: 'g1', user_id: 'billy', display_name: 'Billy Horschel', profile_photo_url: null, started_at: '2024-06-01', change: -1.2, period_set: true };
const golfers = (named: CoachGolfer[] = [billy], extra: Partial<CoachGolfers> = {}): CoachGolfers => ({ active: named.length, named, requests: [], invites: [], former: 0, date_changes: [], results_public: true, ...extra });
const history = [{ observed_at: '2024-01-15', handicap_index: 9.1 }, { observed_at: '2024-03-01', handicap_index: 8.6 }, { observed_at: '2025-10-01', handicap_index: 6.4 }, { observed_at: '2026-11-30', handicap_index: 5.2 }];
beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [], past_pending: [] }, get_coach_results: null, get_coach_golfers: golfers(), get_coach_peers: { golfer: false } }; s.errors = {}; s.calls = []; s.history = history; success.mockClear(); errorToast.mockClear(); client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); });
afterEach(() => { cleanup(); client.clear(); });
const mount = (ui: React.ReactNode) => render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter initialEntries={['/']}><Routes><Route path="/" element={ui} /><Route path="/profile/:id" element={<div data-profile-route />} /></Routes></MemoryRouter></QueryClientProvider></I18nextProvider>);
const el = (sel: string) => { const n = document.querySelector(sel); if (!n) throw new Error(`Missing ${sel}`); return n as HTMLElement; };
const none = (sel: string) => expect(document.querySelector(sel)).toBeNull();
const ready = () => waitFor(() => expect(client.isFetching()).toBe(0));
const call = (name: string) => s.calls.find(c => c[0] === name)?.[1] as Record<string, unknown> | undefined;
const thisMonth = latestMonth(new Date());
const sheet = (g: CoachGolfer, extra: Record<string, unknown> = {}) => mount(<CoachGolferSheet golfer={g} target={{ coachUserId: 'thomas' }} viewerId="thomas" onClose={() => {}} {...extra} />);
const section = (target: { coachUserId: string } | { businessId: string } = { coachUserId: 'thomas' }, name = 'Thomas Muchmore') => mount(<CoachingSection target={target} name={name} gender="male" viewerId="billy" isSelf={false} />);

describe('coach golfer sheet', () => {
  it('shows Change dates between the header and View profile', () => {
    sheet(billy);
    const rows = Array.from(document.querySelectorAll('.coach109-sheet-row')).map(r => r.getAttribute('data-coach-golfer-dates') != null ? 'dates' : r.hasAttribute('data-coach-golfer-view') ? 'view' : 'remove');
    expect(rows).toEqual(['dates', 'view', 'remove']);
    expect(el('[data-coach-golfer-dates]').tagName).toBe('BUTTON');
  });
  it('hides Change dates and shows the waiting block with Cancel change while the coach waits', async () => {
    sheet({ ...billy, proposed_by: 'coach', proposed_start: '2024-03-01' });
    none('[data-coach-golfer-dates]');
    expect(el('[data-coach-golfer-waiting=coach]').textContent).toContain('You changed their start to March 2024. Until they confirm, their progress counts from June 2024.');
    expect(el('[data-coach-golfer-waiting=coach] .coach121-kick').textContent).toBe('Waiting for Billy');
    fireEvent.click(el('[data-coach-cancel-change]'));
    await waitFor(() => expect(call('cancel_coach_dates')).toEqual({ p_link_id: 'g1' }));
    expect(document.querySelector('[data-coach-golfer-sheet]')).not.toBeNull();
  });
  it('waiting block uses the end sentence when an end is proposed', () => {
    sheet({ ...billy, proposed_by: 'coach', proposed_start: '2024-03-01', proposed_end: '2025-10-01' });
    expect(el('[data-coach-golfer-waiting=coach] p').textContent).toBe('You changed their dates to March 2024 to October 2025. Until they confirm, their current dates stand.');
  });
  it('shows "asked first" with Confirm dates / Decline when the golfer proposed', () => {
    sheet({ ...billy, proposed_by: 'golfer', proposed_start: '2024-03-01' }, { dateChange: { link_id: 'g1', user_id: 'billy', display_name: 'Billy Horschel', profile_photo_url: null, proposed_at: '2026-12-01', start: '2024-03-01', was_start: '2024-06-01', start_index: 8.6, end_index: 5.2 } });
    none('[data-coach-golfer-dates]');
    expect(el('[data-coach-golfer-waiting=golfer] .coach121-kick').textContent).toBe('Billy asked first');
    expect(el('[data-coach-golfer-waiting=golfer] p').textContent).toBe('Billy changed when you started coaching them to March 2024 (was June 2024). Index then 8.6, now 5.2.');
    expect(el('[data-coach-confirm][data-coach-dates]').textContent).toBe('Confirm dates');
    expect(el('[data-coach-decline]').textContent).toBe('Decline');
  });
  it('asked-first end wording', () => {
    sheet(billy, { dateChange: { link_id: 'g1', user_id: 'billy', display_name: 'Billy Horschel', profile_photo_url: null, proposed_at: '2026-12-01', start: '2024-03-01', end: '2025-10-01', was_start: '2024-06-01', start_index: 8.6, end_index: 6.4 } });
    expect(el('[data-coach-golfer-waiting=golfer] p').textContent).toBe('Billy changed your coaching dates to March 2024 to October 2025 (was from June 2024). Index 8.6 to 6.4.');
  });
});

describe('coach Change dates sheet', () => {
  const dates = (business = false) => mount(<CoachDatesSheet golfer={billy} linkId="g1" business={business} onSent={() => {}} onBack={() => {}} />);
  it('switch on: Since, the switch and the floor note', () => {
    dates();
    expect(el('#coach121-dates-title').textContent).toBe('Which dates have you coached Billy?');
    expect(el('[data-coach-dates-body] b').textContent).toBe('June 2024');
    expect(el('[data-coach-picker=start] .coach113-plab').textContent).toBe('Since');
    expect(el('[data-coach-still]').getAttribute('aria-label')).toBe('I still coach Billy');
    el('[data-coach-floor-note]'); none('[data-coach-picker=end]'); none('[data-coach-preview]');
  });
  it('switch off: From, Until and the end note replacing the floor note', () => {
    dates(); fireEvent.click(el('[data-coach-still]'));
    expect(el('[data-coach-picker=start] .coach113-plab').textContent).toBe('From');
    expect(el('[data-coach-picker=end] .coach113-plab').textContent).toBe('Until');
    none('[data-coach-floor-note]');
    expect(el('[data-coach-end-note]').textContent).toMatch(/^Once Billy confirms, they move to your former golfers\. Their time with you, June 2024 to .+, still counts towards your results\.$/);
  });
  it('business wording is "We still coach"', () => { dates(true); expect(el('[data-coach-still]').getAttribute('aria-label')).toBe('We still coach Billy'); });
  it('sends without an end while the switch is on', async () => {
    dates(); fireEvent.click(el('[data-coach-dates-send]'));
    await waitFor(() => expect(call('propose_coach_dates')).toEqual({ p_link_id: 'g1', p_start: '2024-06-01' }));
    expect(success).toHaveBeenCalledWith('Sent. Billy will be asked to confirm June 2024.');
  });
  it('sends an end with the switch off', async () => {
    dates(); fireEvent.click(el('[data-coach-still]')); fireEvent.click(el('[data-coach-dates-send]'));
    await waitFor(() => expect(call('propose_coach_dates')).toEqual({ p_link_id: 'g1', p_start: '2024-06-01', p_end: thisMonth }));
    expect(success.mock.calls[0][0]).toMatch(/^Sent\. Billy will be asked to confirm June 2024 to .+\.$/);
  });
  it('overlap copy is inline, never names the other coach, and Send stays enabled', async () => {
    s.errors.propose_coach_dates = { message: 'overlap' }; dates(); fireEvent.click(el('[data-coach-dates-send]'));
    await waitFor(() => expect(el('[data-coach-dates-error]').textContent).toBe('That overlaps time Billy has with another coach. Choose a later month, or ask Billy to check their past coaches.'));
    expect(el('[data-coach-dates-send]')).not.toBeDisabled();
  });
  it('no_handicap copy', async () => {
    s.errors.propose_coach_dates = { message: 'no_handicap' }; dates(); fireEvent.click(el('[data-coach-dates-send]'));
    await waitFor(() => expect(el('[data-coach-dates-error]').textContent).toBe("Billy's handicap record doesn't go back to June 2024. Choose a later month."));
  });
});

describe('owner list waiting line', () => {
  const owner = (g: CoachGolfer) => mount(<CoachOwnerBlock results={null} golfers={golfers([g])} target={{ coachUserId: 'thomas' }} viewerId="thomas" />);
  it('adds the waiting line under Since', () => { owner({ ...billy, proposed_by: 'coach', proposed_start: '2024-03-01' }); expect(el('[data-coach-owner-waiting]').textContent).toBe('Waiting for Billy: Mar 2024'); });
  it('with an end', () => { owner({ ...billy, proposed_by: 'coach', proposed_start: '2024-03-01', proposed_end: '2025-10-01' }); expect(el('[data-coach-owner-waiting]').textContent).toBe('Waiting for Billy: Mar 2024 – Oct 2025'); });
  it('golfer-proposed rows are unchanged', () => { owner({ ...billy, proposed_by: 'golfer', proposed_start: '2024-03-01' }); none('[data-coach-owner-waiting]'); });
  it('Waiting for you date change uses the end wording', () => {
    mount(<CoachOwnerBlock results={null} golfers={golfers([billy], { date_changes: [{ link_id: 'g1', user_id: 'billy', display_name: 'Billy Horschel', profile_photo_url: null, proposed_at: '2026-12-01', start: '2024-03-01', end: '2025-10-01', was_start: '2024-06-01', start_index: 8.6, end_index: 6.4 }] })} target={{ coachUserId: 'thomas' }} viewerId="thomas" />);
    expect(el('[data-coach-date-change-end]').textContent).toBe('Changed your coaching dates to March 2024 to October 2025 (was from June 2024). Index 8.6 to 6.4.');
  });
});

describe('golfer waiting surfaces', () => {
  const proposed = (end: string | null = null): MyCoach => ({ ...mine, proposed_by: 'coach', proposed_start: '2024-03-01', proposed_end: end });
  it('normalises proposed_end only beside a valid proposed start', () => { expect(coachPeriodOf(proposed('2025-10-01')).proposedEnd).toBe('2025-10-01'); expect(coachPeriodOf({ ...mine, proposed_end: '2025-10-01' }).proposedEnd).toBeNull(); });
  it('Edit profile shows the block above the Coach row with the preview and buttons', async () => {
    s.data.get_my_coach = proposed(); mount(<YourCoachRow viewerId="billy" appearance="editProfile" />); await ready();
    const block = el('[data-coach-golfer-waiting=editProfile]');
    expect(block.compareDocumentPosition(el('[data-your-coach]')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(block.querySelector('.coach121-kick')!.textContent).toBe('Waiting for you');
    expect(el('[data-coach-waiting-text]').textContent).toBe('Thomas changed when they started coaching you to March 2024. It was January 2021.');
    await waitFor(() => expect(Array.from(el('[data-coach-preview]').querySelectorAll('span')).map(x => x.textContent)).toEqual(['Mar 2024', 'Now', 'Change']));
    expect(el('[data-coach-preview-change]').textContent).toBe('−3.4');
    el('[data-coach-confirm][data-coach-dates]');
  });
  it('Edit profile end sentence and end-month preview', async () => {
    s.data.get_my_coach = proposed('2025-10-01'); mount(<YourCoachRow viewerId="billy" appearance="editProfile" />); await ready();
    expect(el('[data-coach-waiting-text]').textContent).toBe('Thomas changed your dates to March 2024 to October 2025. Once you confirm, they become a past coach and your results count over those dates.');
    await waitFor(() => expect(el('[data-coach-preview-end]').querySelectorAll('span')[1].textContent).toBe('Oct 2025'));
    expect(el('[data-coach-preview-change]').textContent).toBe('−2.2');
  });
  it('no block without a coach proposal', async () => { s.data.get_my_coach = mine; mount(<YourCoachRow viewerId="billy" appearance="editProfile" />); await ready(); none('[data-coach-golfer-waiting]'); });
  it('Your coach box becomes the waiting card, confirms with a toast', async () => {
    s.data.get_my_coach = proposed(); s.data.respond_coach_dates = { status: 'confirmed' }; section(); await ready();
    expect(el('[data-coach-relationship=coach-dates-waiting] .coach108-kicker').textContent).toBe('Waiting for you');
    expect(el('[data-coach-waiting-text]').textContent).toBe('Thomas changed when he started coaching you to March 2024. Until you confirm, your progress counts from January 2021.');
    none('[data-coach-relationship=confirmed]'); el('[data-coach-relationship=coach-dates-waiting] [data-coach-preview]');
    fireEvent.click(el('[data-coach-confirm]'));
    await waitFor(() => expect(success).toHaveBeenCalledWith('Dates confirmed. Your progress counts from March 2024.'));
    expect(call('respond_coach_dates')).toEqual({ p_link_id: 'l1', p_accept: true });
  });
  it('box end sentence, end toast and decline toast', async () => {
    s.data.get_my_coach = proposed('2025-10-01'); s.data.respond_coach_dates = { status: 'confirmed' }; section(); await ready();
    expect(el('[data-coach-waiting-text]').textContent).toBe('Thomas changed your dates to March 2024 to October 2025. Once you confirm, he becomes a past coach and your results count over those dates.');
    fireEvent.click(el('[data-coach-confirm]'));
    await waitFor(() => expect(success).toHaveBeenCalledWith('Dates confirmed. Thomas is now a past coach.'));
  });
  it('decline toast keeps the start', async () => {
    s.data.get_my_coach = proposed(); s.data.respond_coach_dates = { status: 'declined' }; section(); await ready();
    fireEvent.click(el('[data-coach-decline]'));
    await waitFor(() => expect(success).toHaveBeenCalledWith('Declined. Your start stays January 2021.'));
  });
  it('confirm overlap error toast', async () => {
    s.data.get_my_coach = proposed(); s.errors.respond_coach_dates = { message: 'overlap' }; section(); await ready();
    fireEvent.click(el('[data-coach-confirm]'));
    await waitFor(() => expect(errorToast).toHaveBeenCalledWith('These dates now overlap another coach. Ask Thomas to send new dates.'));
  });
  it("the golfer's own waiting proposal with an end", async () => {
    s.data.get_my_coach = { ...mine, proposed_by: 'golfer', proposed_start: '2024-03-01', proposed_end: '2025-10-01' }; section(); await ready();
    expect(el('[data-coach-own-end]').textContent).toBe('You changed your dates to March 2024 to October 2025. Until Thomas confirms, your current dates stand.');
  });
  it('manage sheet waiting block replaces Change dates', async () => {
    s.data.get_my_coach = proposed(); mount(<YourCoachRow viewerId="billy" />); await ready(); fireEvent.click(el('[data-your-coach]'));
    none('[data-coach-manage-row=dates]');
    expect(el('[data-coach-golfer-waiting=manage] [data-coach-waiting-text]').textContent).toBe('Thomas changed your start to March 2024. Answer it above the Coach row, or here.');
    const order = Array.from(el('[data-coach-manage]').querySelectorAll('[data-coach-golfer-waiting],[data-coach-manage-row]')).map(n => n.getAttribute('data-coach-manage-row') ?? 'waiting');
    expect(order).toEqual(['waiting', 'past', 'show', 'share', 'change', 'stop']);
  });
  it('manage sheet waiting end sentence', async () => {
    s.data.get_my_coach = proposed('2025-10-01'); mount(<YourCoachRow viewerId="billy" />); await ready(); fireEvent.click(el('[data-your-coach]'));
    expect(el('[data-coach-golfer-waiting=manage] [data-coach-waiting-text]').textContent).toBe('Thomas changed your dates to March 2024 to October 2025. Answer it above the Coach row, or here.');
  });
});

describe("golfer's own Change dates", () => {
  it('switch off reveals From / Until, the preview follows, and sends the end', async () => {
    mount(<ChangeDatesSheet coach={mine} viewerId="billy" first="Thomas" onClose={() => {}} />); await ready();
    expect(el('#coach113-dates-title').textContent).toBe('Which dates has Thomas coached you?');
    expect(el('[data-coach-still]').getAttribute('aria-label')).toBe('Thomas still coaches me');
    await waitFor(() => expect(el('[data-coach-preview]').querySelectorAll('span')[1].textContent).toBe('Now'));
    fireEvent.click(el('[data-coach-still]'));
    expect(el('[data-coach-picker=start] .coach113-plab').textContent).toBe('From'); el('[data-coach-picker=end]');
    await waitFor(() => expect(el('[data-coach-preview-end]')).toBeTruthy());
    fireEvent.click(el('[data-coach-dates-send]'));
    await waitFor(() => expect(call('propose_coach_dates')).toEqual({ p_link_id: 'l1', p_start: '2021-01-01', p_end: thisMonth }));
  });
});

describe('activity', () => {
  const d = (x: Record<string, unknown>) => ({ start: '2024-03-01', was_start: '2021-01-01', ...x });
  it('coach-proposed sentence (pro and business)', () => {
    expect(coachActivitySentence113('coach_dates', 'Thomas Muchmore', d({ proposed_by: 'coach' }), 'male')).toBe('Thomas Muchmore changed when he started coaching you to March 2024.');
    expect(coachActivitySentence113('coach_dates', 'Acme Golf', d({ proposed_by: 'coach' }), null, true)).toBe('Acme Golf changed when they started coaching you to March 2024.');
  });
  it('end sentence both ways; golfer-proposed no-end unchanged', () => {
    expect(coachActivitySentence113('coach_dates', 'Thomas Muchmore', d({ proposed_by: 'coach', end: '2025-10-01' }), 'male')).toBe('Thomas Muchmore changed your coaching dates to March 2024 to October 2025.');
    expect(coachActivitySentence113('coach_dates', 'Billy Horschel', d({ proposed_by: 'golfer', end: '2025-10-01' }), 'male')).toBe('Billy Horschel changed your coaching dates to March 2024 to October 2025.');
    expect(coachActivitySentence113('coach_dates', 'Billy Horschel', d({ proposed_by: 'golfer' }), 'male')).toBe('Billy Horschel changed when you started coaching him to March 2024.');
  });
  it('coach-proposed meta pending and confirmed', () => {
    expect(coachActivityMeta113('coach_dates', 'Thomas', d({ proposed_by: 'coach', status: 'pending' }))).toBe('It was January 2021. Confirm if that’s right.');
    expect(coachActivityMeta113('coach_dates', 'Thomas', d({ proposed_by: 'coach', status: 'confirmed' }))).toBe('You confirmed. Your progress counts from March 2024');
    expect(coachActivityMeta113('coach_dates', 'Thomas', d({ proposed_by: 'coach', status: 'confirmed', end: '2025-10-01' }))).toBe('You confirmed. Your results count over those dates');
  });
  it('was label carries "to now" or the was end when an end is set', () => {
    expect(coachActivityMeta113('coach_dates', 'Thomas', d({ proposed_by: 'coach', status: 'pending', end: '2025-10-01' }))).toBe('It was January 2021 to now. Confirm if that’s right.');
    expect(coachActivityMeta113('coach_dates', 'Billy', d({ proposed_by: 'golfer', end: '2025-10-01', was_end: '2025-06-01' }))).toBe('It was January 2021 to June 2025.');
  });
});

const peersOf = (target: { coachUserId: string } | { businessId: string } = { coachUserId: 'thomas' }, first = 'Thomas', business = false) => mount(<CoachPeersCard target={target} viewerId="billy" first={first} business={business} />);
const peer = (id: string, name: string, start: string) => ({ user_id: id, display_name: name, username: id, profile_photo_url: null, started_at: start });
describe('peers', () => {
  it('hidden when golfer:false', async () => { peersOf(); await ready(); none('[data-coach-peers]'); });
  it('hidden when others is 0', async () => { s.data.get_coach_peers = { golfer: true, sharing: false, link_id: 'l1', others: 0 }; peersOf(); await ready(); none('[data-coach-peers]'); });
  it('malformed payload reads as not a golfer', () => expect(normalizeCoachPeers({ golfer: true })).toEqual({ golfer: false }));
  it('prompt, and its button calls set_coach_options(null, true) then refetches', async () => {
    s.data.get_coach_peers = { golfer: true, sharing: false, link_id: 'l1', others: 3 }; peersOf(); await ready();
    expect(el('[data-coach-peers=prompt] b').textContent).toBe('See who else Thomas coaches?');
    expect(el('[data-coach-peers=prompt] p').textContent).toBe('Show your name to Thomas’s other golfers, and see the ones who do the same. Visitors still never see names.');
    const before = s.calls.filter(c => c[0] === 'get_coach_peers').length;
    fireEvent.click(el('[data-coach-peers-optin]'));
    await waitFor(() => expect(call('set_coach_options')).toEqual({ p_show_on_profile: null, p_share_name: true }));
    await waitFor(() => expect(s.calls.filter(c => c[0] === 'get_coach_peers').length).toBeGreaterThan(before));
  });
  it('list in server order with count, native rows navigating to the profile', async () => {
    s.data.get_coach_peers = { golfer: true, sharing: true, link_id: 'l1', others: 3, peers: [peer('p2', 'Zed Old', '2022-02-01'), peer('p1', 'Amy New', '2025-05-01')], hidden: 1 }; peersOf(); await ready();
    expect(el('.coach121-peers-head span').textContent).toBe('Also coached by Thomas');
    expect(el('[data-coach-peers-count]').textContent).toBe('2');
    expect(Array.from(document.querySelectorAll('[data-coach-peer] b')).map(b => b.textContent)).toEqual(['Zed Old', 'Amy New']);
    expect(el('[data-coach-peer=p2] small').textContent).toBe('Since Feb 2022');
    expect(el('[data-coach-peer=p2]').tagName).toBe('BUTTON');
    expect(el('[data-coach-peers=list]').textContent).not.toMatch(/\d+\.\d/);
    fireEvent.click(el('[data-coach-peer=p2]')); el('[data-profile-route]');
  });
  it.each([[0, 'Only golfers who show their own name see this list.'], [1, '1 more of Thomas’s golfers keeps their name private. Only golfers who show their own name see this list.'], [4, '4 more of Thomas’s golfers keep their names private. Only golfers who show their own name see this list.']])('hidden footer %i', (n, text) => expect(peersFooter121(n, 'Thomas')).toBe(text));
  it('empty state', async () => {
    s.data.get_coach_peers = { golfer: true, sharing: true, link_id: 'l1', others: 2, peers: [], hidden: 2 }; peersOf(); await ready();
    none('[data-coach-peers-count]');
    expect(el('[data-coach-peers=empty] [data-coach-peers-foot]').textContent).toBe('None of Thomas’s other golfers show their names yet. They’ll appear here when they do.');
  });
  it('business wording', async () => {
    s.data.get_coach_peers = { golfer: true, sharing: true, link_id: 'l1', others: 2, peers: [peer('p1', 'Amy', '2025-05-01')], hidden: 0 }; peersOf({ businessId: 'acme' }, 'Acme Golf', true); await ready();
    expect(el('.coach121-peers-head span').textContent).toBe('Also coached at Acme Golf');
    expect(call('get_coach_peers')).toEqual({ p_business_id: 'acme', p_coach_user_id: null });
  });
  it('sits under the Your coach box for a current golfer only', async () => {
    s.data.get_my_coach = mine; s.data.get_coach_peers = { golfer: true, sharing: false, link_id: 'l1', others: 2 }; section(); await ready();
    expect(el('[data-coach-relationship=confirmed]').nextElementSibling?.getAttribute('data-coach-peers')).toBe('prompt');
  });
  it('a non-golfer visitor sees nothing new and never reads peers', async () => { section(); await ready(); none('[data-coach-peers]'); expect(call('get_coach_peers')).toBeUndefined(); });
});

describe('manage switches and naming', () => {
  it.each([['show', { p_show_on_profile: false, p_share_name: null }], ['share', { p_show_on_profile: null, p_share_name: true }]] as const)('manage %s switch calls set_coach_options', async (name, args) => {
    s.data.get_my_coach = mine; mount(<YourCoachRow viewerId="billy" />); await ready(); fireEvent.click(el('[data-your-coach]'));
    expect(el('[data-coach-manage-row=share] b').textContent).toBe('Show me to Thomas’s golfers');
    expect(el('[data-coach-manage-row=share] small').textContent).toBe('Your name, photo and start month. You see theirs too.');
    fireEvent.click(el(`[data-coach-option=${name}]`));
    await waitFor(() => expect(call('set_coach_options')).toEqual(args));
  });
  it('manage switch reverts on error', async () => {
    s.data.get_my_coach = mine; s.errors.set_coach_options = { message: 'x' }; mount(<YourCoachRow viewerId="billy" />); await ready(); fireEvent.click(el('[data-your-coach]'));
    fireEvent.click(el('[data-coach-option=share]'));
    await waitFor(() => expect(errorToast).toHaveBeenCalled());
    expect(el('[data-coach-option=share]').getAttribute('aria-checked')).toBe('false');
  });
  it('the old On/Off text row is gone', async () => { s.data.get_my_coach = mine; mount(<YourCoachRow viewerId="billy" />); await ready(); fireEvent.click(el('[data-your-coach]')); none('.coach113-on'); });
  it('naming sheet: share switch defaults off and name_coach receives p_share_name', async () => {
    mount(<CoachNameSheet business={{ kind: 'pro', id: 'thomas', name: 'Thomas Muchmore' }} current={null} viewerId="billy" open onClose={() => {}} onNoHandicap={() => {}} />);
    expect(el('[data-coach-option=share]').getAttribute('aria-checked')).toBe('false');
    expect(el('[data-coach-option-row=share] small').textContent).toBe('Off to start. You see theirs once yours is on.');
    fireEvent.click(el('[data-coach-option=share]')); fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
    await waitFor(() => expect(call('name_coach')?.p_share_name).toBe(true));
  });
  it('past coach passes p_share_name false', async () => {
    mount(<PastCoachSheet coach={{ kind: 'pro', id: 'jim', name: 'Jim' }} mine={null} viewerId="billy" onChange={() => {}} onClose={() => {}} />);
    fireEvent.click(el('[data-coach-period-send]'));
    await waitFor(() => expect(call('name_coach')?.p_share_name).toBe(false));
  });
  it('step 3 copy', () => expect(common.coach.steps['3'].body).toBe('Their page shows the average change across everyone they coach. Your handicap is in that total. Only {{coach}} sees your name, unless you show it to their other golfers below.'));
  it('without onShare CoachOptions keeps the single row', () => { mount(<CoachOptions name="Thomas" kind="pro" show onShow={() => {}} />); none('[data-coach-option=share]'); });
  it('every Brief 121 string is in common.json under coach.c121', () => expect((common.coach as unknown as { c121: Record<string, string> }).c121).toEqual(COPY121));
});
