/** Brief 141: coaches suggest dates; declines are told. Structure only. Harness copied from coachRename140. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { readFileSync } from 'node:fs';
const s = vi.hoisted(() => ({ data: {} as Record<string, unknown>, errors: {} as Record<string, unknown>, calls: [] as Array<[string, Record<string, unknown> | undefined]> }));
const success = vi.hoisted(() => vi.fn()); const errorToast = vi.hoisted(() => vi.fn());
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/lib/toast', () => ({ toast: { success, error: errorToast } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async (name: string, args?: Record<string, unknown>) => { s.calls.push([name, args]); return { data: s.data[name] ?? null, error: s.errors[name] ?? null }; },
  from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'or', 'eq', 'limit', 'order', 'gte', 'in', 'not']) q[m] = () => q; q.maybeSingle = () => Promise.resolve({ data: { gender: 'male' }, error: null }); q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return q; },
} }));
vi.mock('@/lib/whs/api', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), fetchHandicapHistory: async () => [] }));
vi.mock('@/lib/errorTracking', () => ({ trackError: vi.fn() }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false, isSuccess: true }), useHandicapTrend: () => ({ data: { current: 12.3 }, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
import { CoachActivityResponse } from '@/features/coach/CoachActivityResponse';
import { CoachOwnerBlock, CoachingSection } from '@/features/coach/CoachingSection';
import { CoachDeclinedNameAgain, coachActivityMeta141, coachActivitySentence141 } from '@/features/coach/coachSuggest141';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { outgoingPushCopy } from '../../supabase/functions/process-push-queue/outgoingCopy';
import type { CoachGolfers } from '@/features/coach/contracts';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

let client: QueryClient;
const golfers = (extra: Partial<CoachGolfers> = {}): CoachGolfers => ({ active: 0, named: [], requests: [], invites: [], former: 0, former_list: [], date_changes: [], results_public: true, ...extra });
const request = { link_id: 'req', user_id: 'dylan', display_name: 'Dylan Tomkins', profile_photo_url: null, requested_at: '2026-12-09', start: '2026-12-01' };
beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [], past_pending: [] }, get_my_past_coaches: [], get_coach_results: null, get_coach_golfers: golfers(), respond_coach_link: { status: 'declined', link_id: 'req' }, suggest_coach_dates: { status: 'pending', link_id: 'req', suggested: true }, cancel_coach_suggestion: { status: 'pending', link_id: 'req', suggested: false } }; s.errors = {}; s.calls = []; success.mockClear(); errorToast.mockClear(); client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); });
afterEach(() => { cleanup(); client.clear(); });
const mount = (ui: React.ReactNode) => render(<QueryClientProvider client={client}><MemoryRouter><Routes><Route path="/" element={ui} /></Routes></MemoryRouter></QueryClientProvider>);
const el = (sel: string): HTMLElement => { const n = document.querySelector(sel); if (!n) throw new Error(`Missing ${sel}`); return n as HTMLElement; };
const click = (sel: string) => fireEvent.click(el(sel));
const call = (name: string) => s.calls.filter(c => c[0] === name).at(-1)?.[1];
const owner = (extra: Partial<CoachGolfers> = {}) => mount(<CoachOwnerBlock results={null} golfers={golfers(extra)} target={{ coachUserId: 'tm' }} viewerId="tm" />);
const activityRequest = () => mount(<CoachActivityResponse answers status="pending" linkId="req" viewerId="tm" coachId="tm" start="2026-12-01" name="Dylan" golferName="Dylan Tomkins" golferId="dylan" coachTarget={{ id: 'tm', kind: 'pro', name: 'Dylan Tomkins' }} errorSide="coach" periods />);
const row = (data: Record<string, unknown>): ActivityFeedRowV2 => ({ notif_id: 'n', notif_type: 'coach_declined', actor_display_name: 'Thomas Muchmore', actor_user_id: 'tm', actor_kind: 'personal', actor_username: 'tm', data, is_read: false, created_at: '2026-12-09' } as unknown as ActivityFeedRowV2);

describe('Brief 141 coach answers', () => {
  it('three answers on the Activity row', () => {
    activityRequest();
    expect(document.querySelectorAll('[data-coach-answers] button')).toHaveLength(3);
    expect(document.querySelector('[data-coach-suggest]')).not.toBeNull();
    expect(readFileSync('src/features/activity-v2/components/LedgerRow.tsx', 'utf8')).toContain('answers={coachRequest && coachMeta != null}');
  });
  it('three answers on the request card', () => {
    owner({ requests: [request] });
    expect(el('[data-coach-request="new"]').querySelectorAll('[data-coach-answers] button')).toHaveLength(3);
  });
  it('Suggest dates starts at the asked month and sends p_start as YYYY-MM-01', async () => {
    owner({ requests: [{ ...request, start: '2024-09-01' }] });
    click('[data-coach-suggest]');
    expect((el('[data-coach-picker-month="start"]') as HTMLSelectElement).value).toBe('8');
    expect((el('[data-coach-picker-year="start"]') as HTMLSelectElement).value).toBe('2024');
    click('[data-coach-suggest-send]');
    await waitFor(() => expect(call('suggest_coach_dates')).toEqual({ p_link_id: 'req', p_start: '2024-09-01' }));
    await waitFor(() => expect(success).toHaveBeenCalled());
  });
  it('Until sends p_end', async () => {
    owner({ requests: [{ ...request, start: '2024-09-01' }] });
    click('[data-coach-suggest]');
    fireEvent.click(el('[data-coach-still]'));
    fireEvent.change(el('[data-coach-picker-year="end"]'), { target: { value: '2025' } });
    click('[data-coach-suggest-send]');
    await waitFor(() => expect(call('suggest_coach_dates')?.p_end).toMatch(/^2025-\d{2}-01$/));
  });
  it('waiting card and Cancel suggestion', async () => {
    owner({ invites: [{ ...request, start: '2024-09-01', suggested: true, asked_start: '2026-12-01' }] });
    expect(document.querySelector('[data-coach-suggestion-waiting="req"]')).not.toBeNull();
    expect(document.querySelector('[data-coach-sent-invite="req"]')).toBeNull();
    click('[data-coach-cancel-suggestion]');
    await waitFor(() => expect(call('cancel_coach_suggestion')).toEqual({ p_link_id: 'req' }));
  });
  it('decline sheet offers Suggest dates instead, then declines with a toast', async () => {
    activityRequest();
    click('[data-coach-decline]');
    click('[data-coach-decline-suggest]');
    expect(document.querySelector('[data-coach-suggest-sheet]')).not.toBeNull();
    cleanup(); activityRequest();
    click('[data-coach-decline]');
    click('[data-coach-decline-confirm]');
    await waitFor(() => expect(call('respond_coach_link')).toEqual({ p_link_id: 'req', p_accept: false }));
    expect(success).toHaveBeenCalledTimes(1);
  });
});

describe('Brief 141 golfer side', () => {
  const invite = { link_id: 'inv', kind: 'pro', coach_user_id: 'tm', business_id: null, name: 'Thomas Muchmore', logo_url: null, slug: 'tm', requested_at: '2026-12-09', start: '2024-09-01', end: null, suggested: true, asked_start: '2026-12-01' };
  it('suggested invite copy carries the asked month', () => {
    expect(coachActivitySentence141('coach_invite', 'Thomas Muchmore', { suggested: true, start: '2024-09-01' }, 'his')).toContain('2024');
    expect(coachActivityMeta141('coach_invite', 'Thomas Muchmore', { suggested: true, start: '2024-09-01', asked_start: '2026-12-01' })).toContain('2026');
    s.data.get_my_coach_requests = { pending: null, invites: [invite], past_pending: [] };
    mount(<CoachingSection target={{ coachUserId: 'tm' }} name="Thomas Muchmore" viewerId="dylan" isSelf={false} />);
    return waitFor(() => expect(document.querySelector('[data-coach-relationship="suggested"] [data-coach-confirm]')).not.toBeNull());
  });
  for (const accept of [true, false]) it(`${accept ? 'confirm' : 'decline'} toast`, async () => {
    s.data.respond_coach_link = { status: accept ? 'confirmed' : 'declined', link_id: 'inv' };
    mount(<CoachActivityResponse suggested status="pending" linkId="inv" viewerId="dylan" coachId="tm" start="2024-09-01" name="Thomas" coachTarget={{ id: 'tm', kind: 'pro', name: 'Thomas Muchmore' }} />);
    click(accept ? '[data-coach-confirm]' : '[data-coach-decline]');
    await waitFor(() => expect(call('respond_coach_link')).toEqual({ p_link_id: 'inv', p_accept: accept }));
    await waitFor(() => expect(success).toHaveBeenCalledTimes(1));
  });
  it('coach_declined row has Name again, which opens the naming flow', async () => {
    mount(<CoachDeclinedNameAgain row={row({ status: 'declined', start: '2026-12-01', coach_user_id: 'tm' })} viewerId="dylan" />);
    click('[data-coach-name-again-activity]');
    await waitFor(() => expect(document.querySelector('[data-coach-name], [data-coach-connect]')).not.toBeNull());
  });
  it("the coach's coach_declined row copy", () => {
    expect(coachActivitySentence141('coach_declined', 'Dylan Tomkins', { suggested: true }, 'his')).not.toBeNull();
    expect(coachActivityMeta141('coach_declined', 'Dylan Tomkins', { suggested: true }, { him: 'him', his: 'his', he: 'he' })).not.toBe('');
    mount(<CoachDeclinedNameAgain row={row({ suggested: true })} viewerId="tm" />);
    expect(document.querySelector('[data-coach-name-again-activity]')).toBeNull();
  });
  it('ledger and push entries for coach_declined', () => {
    expect(resolveKind({ notif_type: 'coach_declined' } as never)).toMatchObject({ left: 'actor', right: 'none' });
    expect(getActivityLink({ notif_type: 'coach_declined', data: { coach_user_id: 'tm' } } as never)).toBe('/profile/tm?tab=overview&coaching=1');
    expect(getActivityLink({ notif_type: 'coach_declined', data: { suggested: true } } as never)).toBe('/profile?tab=overview&coaching=1');
    expect(outgoingPushCopy('x'.repeat(200), 'b', 'coach_declined').title).toBe('Coach request');
  });
});
