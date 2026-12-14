import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor, act } from '@testing-library/react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const state = {
  businesses: [] as BusinessMembership[] | undefined,
  isLoading: false,
  error: null as unknown,
  refetch: vi.fn(),
  actor: { type: 'personal', id: 'me', name: 'Me' } as { type: string; id: string; name: string },
  verification: {} as Record<string, unknown>,
  vLoading: false,
  claim: {} as Record<string, unknown>,
};

vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@/hooks/useMyBusinesses', () => ({
  useMyBusinesses: () => ({ data: state.businesses, isLoading: state.isLoading, error: state.error, refetch: state.refetch }),
}));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: state.actor }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessVerificationRequest', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/useBusinessVerificationRequest')>('@/hooks/useBusinessVerificationRequest');
  return { ...actual, useBusinessVerificationRequest: (id: string) => ({ data: state.verification[id] ?? null, isLoading: state.vLoading }) };
});
vi.mock('@/hooks/useBusinessCourseClaim', () => ({
  useBusinessCourseClaim: (id: string) => ({ data: state.claim[id] ?? null, isLoading: false }),
}));
vi.mock('@/components/business/home/BusinessHomeSections', () => ({ BusinessHomeSections: ({ membership }: { membership: { business: { id: string } } }) => <div data-body-for={membership.business.id} /> })); // Each section is tested in its own files: cb67BusinessWeek.test.tsx, cb67BusinessWeekPlacement.test.tsx, cb68DoNext.test.tsx, cb68DoNextPlacement.test.tsx.
vi.mock('@/components/business/ClaimYourCourseSheet', () => ({
  ClaimYourCourseSheet: ({ open }: { open: boolean }) => (open ? <div data-claim-sheet="" /> : null),
}));
vi.mock('@/components/business/DeleteBusinessDialog', () => ({ DeleteBusinessDialog: () => <div data-delete-dialog="" /> }));
vi.mock('@/components/business/BusinessEmptyState', () => ({ BusinessEmptyState: () => <div data-empty-state="" /> }));
vi.mock('@/components/manage/ManagePageShell', () => ({
  ManagePageShell: ({ title, children }: { title: string; children: React.ReactNode }) => <div><h1>{title}</h1>{children}</div>,
}));

/* Brief 183 additions to the copied setup: the backend, toast, and the
 * settings/step-2 leaves that read it. */
const db = vi.hoisted(() => {
  const rpc = vi.fn(async () => ({ data: null, error: null }));
  const chain = () => {
    const c: Record<string, unknown> = {};
    for (const k of ['select', 'eq', 'in', 'limit', 'order', 'ilike']) c[k] = () => c;
    c.maybeSingle = async () => ({ data: null, error: null });
    c.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok);
    return c;
  };
  return { rpc, chain };
});
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: db.rpc, from: () => db.chain() } }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn(), warning: vi.fn() }) }));
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessInvites: () => ({ data: [] }), useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));
vi.mock('@/components/business/editor/NotificationsSection', () => ({ NotificationsSection: () => null }));
vi.mock('@/hooks/useClubSearch', () => ({ useClubSearch: () => ({ data: [], loading: false, error: null }) }));
vi.mock('@/hooks/useNearbyCourseStats', () => ({ useNearbyCourseStats: () => ({ data: undefined, isError: false }) }));
vi.mock('@/components/business/RequestClubModal', () => ({ RequestClubModal: () => null }));
vi.mock('@/components/business/RequestAccessModal', () => ({ RequestAccessModal: () => null }));

import MyBusinessesPage, { selectionStorageKey } from '@/pages/MyBusinessesPage';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { shortBusinessName } from '@/components/business/home/BusinessHomeHeader';

const biz = (id: string, name: string, role: BusinessMembership['role'], extra: Partial<BusinessMembership['business']> = {}): BusinessMembership => ({
  id: `m-${id}`,
  role,
  business: {
    id, name, slug: null, category: 'Club Fitter', location: null, city: 'Leeds', region: null, country: 'England',
    logo_url: null, is_verified: false, is_deleted: false, club_id: null, ...extra,
  },
  clubCourses: [],
});

const page = () => render(<MemoryRouter><MyBusinessesPage /></MemoryRouter>);
const q = (sel: string) => document.querySelector(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll(sel));

beforeEach(() => {
  cleanup();
  window.localStorage.clear();
  state.businesses = [];
  state.isLoading = false;
  state.error = null;
  state.refetch = vi.fn();
  state.actor = { type: 'personal', id: 'me', name: 'Me' };
  state.verification = {};
  state.vLoading = false;
  state.claim = {};
});

import { BusinessEditSettings } from '@/components/business/editor/BusinessEditSettings';
import { useDeleteBusiness } from '@/hooks/useDeleteBusiness';
import { CLBHOUZ_BUSINESS_ID, isProtectedBusiness } from '@/lib/business/clbhouzAccount';
import { Step2Club } from '@/features/business-create/Step2Club';
import { initialDraft, type BusinessCreateDraft } from '@/features/business-create/createRules';

const withClient = (node: React.ReactNode) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
    <MemoryRouter>{node}</MemoryRouter>
  </QueryClientProvider>
);

const menuItems = async () => {
  const trigger = q('[data-header-menu]') as HTMLElement;
  fireEvent.keyDown(trigger, { key: 'Enter' });
  return (await screen.findAllByRole('menuitem')).map((el) => el.getAttribute('data-menu-item'));
};

describe('Brief 183 §1 the clbhouz account is never offered for deletion', () => {
  it('the protected id is the clbhouz account and nothing else', () => {
    expect(CLBHOUZ_BUSINESS_ID).toBe('b54c35bf-caa8-4d4f-bd38-e0de8c80ecd7');
    expect(isProtectedBusiness(CLBHOUZ_BUSINESS_ID)).toBe(true);
    expect(isProtectedBusiness('b1')).toBe(false);
    expect(isProtectedBusiness(null)).toBe(false);
    expect(isProtectedBusiness(undefined)).toBe(false);
  });

  it('header menu for the clbhouz id as owner: Share present, Delete absent', async () => {
    state.businesses = [biz(CLBHOUZ_BUSINESS_ID, 'clbhouz', 'owner')];
    page();
    expect(await menuItems()).toEqual(['share']);
  });

  it('header menu for any other business as owner: Share and Delete', async () => {
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'owner')];
    page();
    expect(await menuItems()).toEqual(['share', 'delete']);
  });

  it('header menu as admin has no Delete, for either business', async () => {
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'admin')];
    page();
    expect(await menuItems()).toEqual(['share']);
    cleanup();
    state.businesses = [biz(CLBHOUZ_BUSINESS_ID, 'clbhouz', 'admin')];
    page();
    expect(await menuItems()).toEqual(['share']);
  });

  it('Edit profile settings for the clbhouz id as owner has no Delete business row', () => {
    const v = render(withClient(<BusinessEditSettings business={{ id: CLBHOUZ_BUSINESS_ID, name: 'clbhouz' }} role="owner" userId="u1" />));
    expect(v.container.querySelector('.be1-delete')).toBeNull();
    expect(v.container.querySelector('[data-delete-dialog]')).toBeNull();
    expect(v.container.querySelector('.ep-settings-end')).toBeNull();
  });

  it('Edit profile settings for another business as owner keeps the Delete business row', () => {
    const v = render(withClient(<BusinessEditSettings business={{ id: 'b1', name: 'Fairway' }} role="owner" userId="u1" />));
    expect(v.container.querySelector('.be1-delete')).not.toBeNull();
    expect(v.container.querySelector('[data-delete-dialog]')).not.toBeNull();
  });

  it('Edit profile settings as admin has no Delete business row (unchanged)', () => {
    const v = render(withClient(<BusinessEditSettings business={{ id: 'b1', name: 'Fairway' }} role="admin" userId="u1" />));
    expect(v.container.querySelector('.be1-delete')).toBeNull();
  });

  it('useDeleteBusiness rejects the clbhouz id without calling the rpc', async () => {
    db.rpc.mockClear();
    const { result } = renderHook(() => useDeleteBusiness(), { wrapper: ({ children }) => withClient(children) });
    let rejected: unknown = null;
    await act(async () => {
      await result.current.mutateAsync({ businessId: CLBHOUZ_BUSINESS_ID, userId: 'u1' }).catch((e) => { rejected = e; });
    });
    expect(rejected).toBeInstanceOf(Error);
    expect(db.rpc).not.toHaveBeenCalled();
  });

  it('useDeleteBusiness still calls soft_delete_business for any other id', async () => {
    db.rpc.mockClear();
    const { result } = renderHook(() => useDeleteBusiness(), { wrapper: ({ children }) => withClient(children) });
    await act(async () => { await result.current.mutateAsync({ businessId: 'b1', userId: 'u1' }); });
    expect(db.rpc).toHaveBeenCalledTimes(1);
    expect(db.rpc).toHaveBeenCalledWith('soft_delete_business', { _business_id: 'b1' });
  });
});

describe('Brief 183 §2 verified tick sits on the name line', () => {
  it('the badge wrapper has self-center and not self-start', () => {
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'owner', { is_verified: true })];
    page();
    const badge = q('[data-verified-badge]') as HTMLElement;
    expect(badge).not.toBeNull();
    expect(badge.classList.contains('self-center')).toBe(true);
    expect(badge.classList.contains('self-start')).toBe(false);
    expect(badge.classList.contains('inline-flex')).toBe(true);
    expect(badge.classList.contains('shrink-0')).toBe(true);
  });
});

describe('Brief 183 §3 Golf Club location fields', () => {
  type Club = NonNullable<BusinessCreateDraft['selectedClub']>;
  const addressFor = async (geo: Partial<Club>) => {
    let draft: BusinessCreateDraft = {
      ...initialDraft(new URLSearchParams()),
      category: 'Golf Club',
      selectedClub: { id: 'k1', name: 'Park Golf Club', country: null, region: null, sub_country: null, club_key: null, latitude: 51.4, longitude: 0.03, ...geo } as Club,
    };
    const setDraft = (fn: (d: BusinessCreateDraft) => BusinessCreateDraft) => { draft = fn(draft); };
    render(withClient(<Step2Club draft={draft} setDraft={setDraft} userId="u1" onContinue={() => {}} />));
    await waitFor(() => expect(draft.address).not.toBeNull());
    return draft.address!;
  };

  it('an English club: no city, the county as region, United Kingdom, GB', async () => {
    const a = await addressFor({ region: 'Kent', sub_country: 'England', country: 'Britain & Ireland' });
    expect(a.city).toBe('');
    expect(a.region).toBe('Kent');
    expect(a.country).toBe('United Kingdom');
    expect(a.countryCode).toBe('GB');
    expect(a.label).toBe('Kent, United Kingdom');
    expect(a.lat).toBe(51.4);
    expect(a.lng).toBe(0.03);
    expect(a.precision).toBe('city');
  });

  it('an Irish club: Ireland and "Leinster, Ireland"', async () => {
    const a = await addressFor({ sub_country: 'Ireland', region: 'Leinster' });
    expect(a.country).toBe('Ireland');
    expect(a.countryCode).toBe('IE');
    expect(a.city).toBe('');
    expect(a.label).toBe('Leinster, Ireland');
  });

  it('no resolvable code: country is empty, never the region group', async () => {
    const a = await addressFor({ region: 'Kent', sub_country: null, country: 'Britain & Ireland' });
    expect(a.countryCode).toBe('');
    expect(a.country).toBe('');
    expect(a.city).toBe('');
    expect(a.label).toBe('Kent');
    expect(JSON.stringify(a)).not.toContain('Britain & Ireland');
  });

  it('no resolvable code with a continental group: never "Continental Europe"', async () => {
    const a = await addressFor({ region: null, sub_country: null, country: 'Continental Europe' });
    expect(a.country).toBe('');
    expect(a.label).toBe('');
    expect(JSON.stringify(a)).not.toContain('Continental Europe');
  });
});
