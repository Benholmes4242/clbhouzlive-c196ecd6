import { describe, it, expect, vi, beforeEach } from 'vitest';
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

import MyBusinessesPage, { selectionStorageKey } from '@/pages/MyBusinessesPage';
import { usePostStudioStore } from '@/stores/usePostStudioStore';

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

describe('CB72 business home identity category', () => {
  it('Other renders location alone with no leading separator', () => {
    state.businesses = [biz('b1', 'Business', 'analyst', { category: 'Other', city: 'London', country: 'United Kingdom' })];
    page();
    expect(q('[data-subline]')?.textContent).toBe('London, United Kingdom');
  });

  it('empty category renders location alone with no leading separator', () => {
    state.businesses = [biz('b1', 'Business', 'analyst', { category: '', city: 'London', country: 'United Kingdom' })];
    page();
    expect(q('[data-subline]')?.textContent).toBe('London, United Kingdom');
  });

  it('other categories keep the existing category and location line', () => {
    state.businesses = [biz('b1', 'Business', 'analyst', { category: 'Club Fitter', city: 'London', country: 'United Kingdom' })];
    page();
    expect(q('[data-subline]')?.textContent).toBe('Club Fitter · London, United Kingdom');
  });
});

describe('CB75.1 role line', () => {
  it('owner reads the owner line', () => {
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'owner')];
    page();
    expect(q('[data-role-line]')?.textContent).toBe("You're the owner");
  });

  it('admin reads the admin line', () => {
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'admin')];
    page();
    expect(q('[data-role-line]')?.textContent).toBe("You're an admin");
  });
});

describe('CB66 role matrix', () => {
  const cases: Array<[BusinessMembership['role'], boolean, string[]]> = [
    ['owner', true, ['share', 'delete']],
    ['admin', true, ['share']],
    ['editor', true, []],
    ['analyst', false, []],
  ];
  for (const [role, post, menu] of cases) {
    it(`${role}: post ${post}, menu [${menu.join(',')}]`, async () => {
      state.businesses = [biz('b1', 'Fairway Fitting Co.', role)];
      page();
      expect(!!q('[data-cta="post"]')).toBe(post);
      expect(!!q('[data-cta="view"]')).toBe(true);
      const trigger = q('[data-header-menu]') as HTMLElement | null;
      expect(!!trigger).toBe(menu.length > 0);
      if (trigger) {
        fireEvent.keyDown(trigger, { key: 'Enter' });
        const items = (await screen.findAllByRole('menuitem')).map((el) => el.getAttribute('data-menu-item'));
        expect(items).toEqual(menu);
      }
    });
  }

  it('analyst gets View profile alone', () => {
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'analyst')];
    page();
    expect(qa('[data-cta]').map((el) => el.getAttribute('data-cta'))).toEqual(['view']);
  });
});

describe('CB66 switcher selection', () => {
  const three = () => [biz('a', 'Alpha', 'owner'), biz('b', 'Bravo', 'owner'), biz('c', 'Charlie', 'owner')];
  const chips = () => qa('[data-chip]').map((el) => el.getAttribute('data-chip'));
  const selected = () => q('[data-chip][aria-pressed="true"]')?.getAttribute('data-chip');

  it('falls back to the first A-Z', () => {
    state.businesses = three();
    page();
    expect(selected()).toBe('a');
    expect(chips()).toEqual(['a', 'b', 'c']);
  });
  it('falls back to the active actor business', () => {
    state.businesses = three();
    state.actor = { type: 'business', id: 'c', name: 'Charlie' };
    page();
    expect(selected()).toBe('c');
    expect(chips()).toEqual(['c', 'a', 'b']);
  });
  it('persists a tap and restores it, without reshuffling on tap', () => {
    state.businesses = three();
    page();
    fireEvent.click(q('[data-chip="b"]') as HTMLElement);
    expect(selected()).toBe('b');
    expect(chips()).toEqual(['a', 'b', 'c']);
    expect(q('[data-body-for="b"]')).not.toBeNull();
    expect(window.localStorage.getItem(selectionStorageKey('u1'))).toBe('b');
    cleanup();
    state.actor = { type: 'business', id: 'c', name: 'Charlie' };
    page();
    expect(selected()).toBe('b');
    expect(chips()).toEqual(['b', 'a', 'c']);
  });
  it('ignores a stored id that is no longer a membership', () => {
    window.localStorage.setItem(selectionStorageKey('u1'), 'gone');
    state.businesses = three();
    page();
    expect(selected()).toBe('a');
  });
  it('title reads singular for one business', () => {
    state.businesses = [biz('a', 'Alpha', 'owner')];
    page();
    expect(screen.getByRole('heading').textContent).toBe('Your business');
    expect(q('[data-chip-add]')).not.toBeNull();
  });
});

describe('CB66 post and states', () => {
  it('Post opens the studio as the business actor', () => {
    const spy = vi.spyOn(usePostStudioStore.getState(), 'openPostStudio');
    state.businesses = [biz('b1', 'Fairway Fitting Co.', 'editor')];
    page();
    fireEvent.click(q('[data-cta="post"]') as HTMLElement);
    expect(spy).toHaveBeenCalledWith({ actorType: 'business', actorId: 'b1' });
    spy.mockRestore();
  });
  it('button reads "Post as business" for any name', () => {
    state.businesses = [biz('b1', 'Llanfairpwllgwyngyll Golf Club', 'owner')];
    page();
    expect((q('[data-cta="post"]') as HTMLElement).textContent).toBe('Post as business');
  });
  it('loading is never structurally taller than the analyst header', () => {
    state.isLoading = true;
    page();
    const sk = q('[data-business-header-skeleton]') as HTMLElement;
    expect(sk).not.toBeNull();
    // Analyst header: chip row, identity row, one 44px button, no status rows.
    expect(sk.querySelectorAll('[style*="height: 44px"]')).toHaveLength(2);
    expect(sk.querySelectorAll('[style*="height: 36px"]')).toHaveLength(2);
    expect(q('[data-status-row]')).toBeNull();
    expect(q('[data-body-for]')).toBeNull();
  });
  it('error replaces the page and retries', () => {
    state.error = new Error('x');
    page();
    expect(q('[data-business-error]')).not.toBeNull();
    expect(q('[data-business-header]')).toBeNull();
    fireEvent.click(screen.getByRole('button'));
    expect(state.refetch).toHaveBeenCalledTimes(1);
  });
  it('zero businesses renders BusinessEmptyState', () => {
    state.businesses = [];
    page();
    expect(q('[data-empty-state]')).not.toBeNull();
    expect(q('[data-switcher]')).toBeNull();
  });
});
