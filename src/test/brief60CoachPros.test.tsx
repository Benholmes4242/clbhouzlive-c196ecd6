/** Brief 60: Find your coach includes verified teaching pros. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRef, type ReactNode } from 'react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const s = vi.hoisted(() => ({ calls: [] as [string, unknown][], data: {} as Record<string, unknown> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async (name: string, args?: unknown) => { s.calls.push([name, args]); return { data: s.data[name] ?? null, error: null }; }, from: () => { throw new Error('no direct table reads'); } } }));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: 12 }, isLoading: false, isError: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Set(['pro-1']), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(['pro-1']) }) }));

import { CoachNameSheet, YourCoachRow, searchCoaches, type CoachRowActions } from '@/features/coach/CoachSheets';
import { CoachProfileLine } from '@/features/coach/BusinessCoachCards';
import { coachRoute, coachId, type MyCoach } from '@/features/coach/contracts';

let client: QueryClient;
const Loc = () => <div data-location>{useLocation().pathname}</div>;
const mount = (ui: ReactNode) => render(<QueryClientProvider client={client}><MemoryRouter><Routes><Route path="*" element={<>{ui}<Loc /></>} /></Routes></MemoryRouter></QueryClientProvider>);
const el = (sel: string) => { const n = document.querySelector(sel); if (!n) throw new Error(`missing ${sel}`); return n as HTMLElement; };
beforeEach(() => { client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); s.calls = []; s.data = {}; });
afterEach(cleanup);
const proCoach: MyCoach = { kind: 'pro', business_id: null, coach_user_id: 'pro-1', name: 'Thomas Muchmore', logo_url: null, slug: 'thomasm', link_id: 'l', started_at: '2026-01-01', start_index: 10, current_index: 9, measured: true, change: -1, show_on_profile: true, share_name: false };
const bizCoach: MyCoach = { ...proCoach, kind: 'business', business_id: 'biz-1', coach_user_id: null, name: 'CoachTalk', slug: 'coachtalk' };

describe('Brief 60 search', () => {
  it('searchCoaches calls search_coaches with the trimmed query', async () => { await searchCoaches('Thomas'); expect(s.calls).toContainEqual(['search_coaches', { p_query: 'Thomas' }]); });
  it('the sheet passes a trimmed query and renders pro and business rows', async () => {
    s.data.coach_finder = { following: [], results: [
      { kind: 'pro', id: 'pro-1', name: 'Thomas Muchmore', avatar_url: null, slug: 'thomasm', subtitle: 'Ashford (Kent) Golf Club' },
      { kind: 'pro', id: 'pro-2', name: 'Tess Null', avatar_url: null, slug: null, subtitle: null },
      { kind: 'business', id: 'biz-1', name: 'CoachTalk', avatar_url: null, slug: 'coachtalk', subtitle: 'Coach / Instructor' },
    ].map(c => ({ ...c, relation: 'none' })) };
    const ref = createRef<CoachRowActions>(); s.data.get_my_coach = null;
    mount(<YourCoachRow ref={ref} viewerId="me" />);
    await waitFor(() => el('[data-your-coach]')); fireEvent.click(el('[data-your-coach]')); fireEvent.click(el('[data-coach-find-action]'));
    fireEvent.change(el('[data-coach-search]'), { target: { value: '  T ' } });
    await waitFor(() => el('[data-coach-picker-row="biz-1"]'));
    expect(s.calls).toContainEqual(['coach_finder', { p_query: 'T' }]);
    const ids = Array.from(document.querySelectorAll('[data-coach-picker-row]')).map(n => n.getAttribute('data-coach-picker-row'));
    expect(ids).toEqual(['pro-1', 'pro-2', 'biz-1']);
    const pro = el('[data-coach-picker-row="pro-1"]');
    expect(pro.querySelector('.pro-label')).not.toBeNull();
    expect(pro.querySelector('.member-verified-tick')).toBeNull();
    const withClub = pro.querySelector('small')!.textContent ?? '';
    const noClub = el('[data-coach-picker-row="pro-2"] small').textContent ?? '';
    expect(noClub.length).toBeGreaterThan(0); expect(withClub).toContain('Ashford (Kent) Golf Club'); expect(withClub.startsWith(noClub)).toBe(true); expect(noClub).not.toContain('·');
    const biz = el('[data-coach-picker-row="biz-1"]');
    expect(biz.querySelector('.pro-label')).toBeNull();
    expect((biz.querySelector('small')!.textContent ?? '').length).toBeGreaterThan(0);
    expect(biz.querySelector('small')!.textContent).not.toBe(noClub);
  });
});

const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; };
describe('Brief 60 naming', () => {
  it('a pro is named with p_coach_user_id only', async () => {
    mount(<CoachNameSheet business={{ kind: 'pro', id: 'pro-1', name: 'Thomas' }} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
    fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
    await waitFor(() => expect(s.calls.find(c => c[0] === 'name_coach')).toBeTruthy());
    const args = s.calls.find(c => c[0] === 'name_coach')![1] as Record<string, unknown>;
    expect(args.p_coach_user_id).toBe('pro-1'); expect(args.p_start).toBe(thisMonth()); expect('p_end' in args).toBe(false); expect('p_business_id' in args).toBe(false);
  });
  it('a business is named with p_business_id only', async () => {
    mount(<CoachNameSheet business={{ id: 'biz-1', name: 'CoachTalk' }} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
    fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
    await waitFor(() => expect(s.calls.find(c => c[0] === 'name_coach')).toBeTruthy());
    const args = s.calls.find(c => c[0] === 'name_coach')![1] as Record<string, unknown>;
    expect(args.p_business_id).toBe('biz-1'); expect(args.p_start).toBe(thisMonth()); expect('p_end' in args).toBe(false); expect('p_coach_user_id' in args).toBe(false);
  });
  it('switching between a pro and a business invalidates both coach ids', async () => {
    const spy = vi.spyOn(client, 'invalidateQueries');
    const seededKeys = ['get_coach_results', 'get_coach_golfers'].flatMap(name => [
      [name, 'pro', 'pro-1', 'me'],
      [name, 'business', 'biz-1', 'me'],
    ]);
    for (const queryKey of seededKeys) client.setQueryData(queryKey, { seeded: true });
    mount(<CoachNameSheet business={{ id: 'biz-1', name: 'CoachTalk' }} current={proCoach} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
    expect(el('[data-coach-switch-line]')).toBeInTheDocument();
    fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
    await waitFor(() => {
      for (const name of ['get_coach_results', 'get_coach_golfers']) expect(spy).toHaveBeenCalledWith({ queryKey: [name] });
      for (const queryKey of seededKeys) expect(client.getQueryState(queryKey)?.isInvalidated).toBe(true);
    });
  });
});

describe('Brief 60 routes and profile line', () => {
  it('coachRoute and coachId by kind', () => {
    expect(coachRoute(proCoach)).toBe('/profile/thomasm'); expect(coachRoute({ ...proCoach, slug: null })).toBe('/profile/pro-1');
    expect(coachRoute(bizCoach)).toBe('/business/coachtalk'); expect(coachRoute({ ...bizCoach, slug: null })).toBe('/business/biz-1');
    expect(coachId(proCoach)).toBe('pro-1'); expect(coachId(bizCoach)).toBe('biz-1');
  });
  it('a pro coach line renders the badge and opens the profile route', async () => {
    s.data.get_member_coach = proCoach;
    mount(<CoachProfileLine profileUserId="member" viewerId="me" />);
    await waitFor(() => el('[data-coach-profile]'));
    expect(el('[data-coach-profile]').querySelector('.pro-label')).not.toBeNull();
    act(() => { fireEvent.click(el('[data-coach-profile]')); });
    expect(el('[data-location]').textContent).toBe('/profile/thomasm');
  });
  it('a business coach line keeps the business route without a badge', async () => {
    s.data.get_member_coach = bizCoach;
    mount(<CoachProfileLine profileUserId="member" viewerId="me" />);
    await waitFor(() => el('[data-coach-profile]'));
    expect(el('[data-coach-profile]').querySelector('.pro-label')).toBeNull();
    fireEvent.click(el('[data-coach-profile]'));
    expect(el('[data-location]').textContent).toBe('/business/coachtalk');
  });
});
