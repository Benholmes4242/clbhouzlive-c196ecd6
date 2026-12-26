/**
 * Brief 184 — Your businesses page redesign (phase two).
 * Copy is asserted through a real i18next instance loaded with the shipped
 * English catalogue; rendered components are asserted on structure (the
 * mocked t returns the default value, never interpolated).
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18next from 'i18next';
import enCommon from '../../src/locales/en/common.json';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import type { BusinessReview, BusinessReviewsResult } from '@/hooks/useBusinessReviews';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

type Q<T> = { data: T | undefined; isPending: boolean; isLoading: boolean; isError: boolean; refetch: ReturnType<typeof vi.fn> };
const q = <T,>(data: T | undefined, o: Partial<Q<T>> = {}): Q<T> => ({ data, isPending: false, isLoading: false, isError: false, refetch: vi.fn(), ...o });

const state = vi.hoisted(() => ({
  memberships: [] as unknown[],
  reviews: null as unknown,
  unreplied: null as unknown,
  week: null as unknown,
  reach: null as unknown,
  engagement: null as unknown,
  team: null as unknown,
  waiting: 0,
  pending: null as unknown,
  verification: null as unknown,
  claim: null as unknown,
  thumb: null as unknown,
  canManage: true as boolean | null,
  calls: { verification: [] as unknown[], claim: [] as unknown[], reviews: [] as unknown[], team: [] as unknown[] },
}));

vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' }, session: { user: { id: 'u1' } }, loading: false }) }));
vi.mock('@/hooks/useMyBusinesses', () => ({ useMyBusinesses: () => ({ data: state.memberships, isLoading: false, error: null, refetch: vi.fn() }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'u1', name: 'Me' } }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessVerificationRequest', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/useBusinessVerificationRequest')>('@/hooks/useBusinessVerificationRequest');
  return { ...actual, useBusinessVerificationRequest: (id: string | undefined) => { state.calls.verification.push(id); return state.verification; } };
});
vi.mock('@/hooks/useBusinessCourseClaim', () => ({ useBusinessCourseClaim: (id: string | undefined) => { state.calls.claim.push(id); return state.claim; } }));
vi.mock('@/hooks/useBusinessPendingRequestsOldest', () => ({ useBusinessPendingRequestsOldest: () => state.pending }));
vi.mock('@/hooks/useBusinessPendingRequestsCount', () => ({ useBusinessPendingRequestsCount: () => ({ data: state.waiting }) }));
vi.mock('@/hooks/useBusinessAccessRequestsRealtime', () => ({ useBusinessAccessRequestsRealtime: () => {} }));
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: (id: string | undefined) => { state.calls.team.push(id); return state.team; } }));
vi.mock('@/hooks/useBusinessWeek', () => ({ useBusinessWeek: () => state.week, businessWeekKey: (id: string | undefined) => ['business-week', id] }));
vi.mock('@/hooks/useBusinessPostReach', () => ({ useBusinessPostReach: () => state.reach }));
vi.mock('@/hooks/useBusinessEngagement', () => ({ useBusinessEngagement: () => state.engagement }));
vi.mock('@/hooks/useBusinessReviews', () => ({
  useBusinessReviews: (id: string | undefined, opts: { filter?: string; limit?: number } = {}) => {
    state.calls.reviews.push([id, opts]);
    return opts.filter === 'unreplied' ? state.unreplied : state.reviews;
  },
  useBusinessReviewsInvalidate: () => () => {},
  usePostReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useUpdateReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useDeleteReviewReply: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: state.canManage === null ? null : { canManage: state.canManage } }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { club_id: 'club', is_verified: true }, isLoading: false }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = () => {
    const c: Record<string, unknown> = {};
    for (const k of ['select', 'eq', 'order', 'limit']) c[k] = () => c;
    c.maybeSingle = async () => ({ data: state.thumb, error: null });
    return c;
  };
  return { supabase: { from: () => chain(), rpc: async () => ({ data: null, error: null }) } };
});
vi.mock('@/components/business/ClaimYourCourseSheet', () => ({
  ClaimYourCourseSheet: ({ open, userProfileId }: { open: boolean; userProfileId?: string }) => (open ? <div data-claim-sheet={userProfileId} /> : null),
}));
vi.mock('@/components/business/DeleteBusinessDialog', () => ({ DeleteBusinessDialog: () => null }));
vi.mock('@/components/business/BusinessEmptyState', () => ({ BusinessEmptyState: () => null }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ DARK_HAIRLINE: 'rgba(255,255,255,0.1)', SquircleAvatar: () => <div data-avatar="" /> }));
vi.mock('@/components/mentions/MentionText', () => ({ MentionText: ({ text }: { text: string }) => <>{text}</> }));

import MyBusinessesPage from '@/pages/MyBusinessesPage';
import BusinessReviewsPage from '@/pages/BusinessReviewsPage';
import { BusinessHomeSections } from '@/components/business/home/BusinessHomeSections';
import { BusinessDoNextCard } from '@/components/business/home/BusinessDoNextCard';
import { BusinessReviewsPanel } from '@/components/business/home/BusinessReviewsPanel';
import { BusinessPostsPanel } from '@/components/business/home/BusinessPostsPanel';
import { BusinessManageCard } from '@/components/business/home/BusinessManageCard';
import {
  buildDoNext, resolveDoNextMsg, resolveDoNextSub, MAX_DO_NEXT,
  type DoNextBusiness, type DoNextInputs, type DoNextMsg,
} from '@/components/business/home/doNext';
import { usePostStudioStore } from '@/stores/usePostStudioStore';

const i18n = i18next.createInstance();
void i18n.init({ lng: 'en', resources: { en: { common: enCommon } }, defaultNS: 'common', interpolation: { escapeValue: false }, initAsync: false });
const tt = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string;
const R = (m: DoNextMsg | undefined) => (m ? resolveDoNextMsg(tt, m) : null);

/* ───────── fixtures ───────── */

const NOW = new Date('2026-12-13T12:00:00');
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();

const complete: DoNextBusiness = {
  id: 'b1', name: 'Hartwell', category: 'Other', club_id: null, is_verified: false,
  logo_url: 'l', cover_image_url: 'c', description: 'd', lat: 1, lng: 2, website: 'w',
  social_links: { instagram: 'x' }, booking_url: null,
};
const base = (o: Partial<DoNextInputs> = {}): DoNextInputs => ({
  role: 'owner', business: complete, week: { last_post_at: daysAgo(2), followers_total: 0, taps: { website: 0 } }, now: NOW, ...o,
});
const rows = (i: DoNextInputs) => buildDoNext(i).map((x) => ({
  kind: x.kind, state: x.state ?? null, title: R(x.title), sub: resolveDoNextSub(tt, x.sub), action: R(x.action), onTap: x.onTap ?? null,
}));
const kinds = (i: DoNextInputs) => buildDoNext(i).map((x) => x.kind);

const biz = (o: Partial<BusinessMembership['business']> = {}): BusinessMembership['business'] => ({
  id: 'b1', name: 'Hartwell', slug: null, category: 'Other', location: null, city: 'Leeds', region: null, country: 'England',
  logo_url: 'l', cover_image_url: 'c', description: 'd', lat: 1, lng: 2, website: 'w', social_links: { i: 'x' },
  is_verified: false, is_deleted: false, club_id: null, ...o,
} as BusinessMembership['business']);
const member = (role: BusinessMembership['role'], o: Partial<BusinessMembership['business']> = {}, clubCourses: { id: string; name: string }[] = []): BusinessMembership =>
  ({ id: 'm', role, clubCourses, business: biz(o) }) as BusinessMembership;
/** A venue's seventh completeness item, so a Golf Club fixture has no profile gap. */
const HOURS = { show_opening_hours: true, opening_hours: { Mon: { open: '08:00', close: '18:00' } } } as Partial<BusinessMembership['business']>;
const club = (role: BusinessMembership['role'], o: Partial<BusinessMembership['business']> = {}, courses = [{ id: 'e', name: 'Hartwell Golf Club (East Course)' }, { id: 'w', name: 'Hartwell Golf Club (West Course)' }]) =>
  member(role, { category: 'Golf Club', club_id: 'k1', is_verified: true, show_opening_hours: true, opening_hours: { Mon: { open: '08:00', close: '18:00' } }, ...o } as Partial<BusinessMembership['business']>, courses);

const review = (o: Partial<BusinessReview> = {}): BusinessReview => ({
  id: 'r1', rating: 8.6, review: 'Greens were quick and true.', title: null, review_date: daysAgo(2),
  design_score: null, condition_score: null, clubhouse_score: null, facilities_score: null,
  course_id: 'e', course_name: 'Hartwell Golf Club (East Course)',
  reviewer: { id: 'g', display_name: 'Thomas Holmes', username: 'th', profile_photo_url: null, handicap: null },
  response: null, has_media: false, ...o,
});
const reviewsResult = (o: Partial<BusinessReviewsResult> = {}): BusinessReviewsResult => ({
  reviews: [review()],
  summary: { count: 12, avg: 8.42, awaiting_reply: 3, reply_rate: 75, this_period: 3, distribution: [] },
  courses: [
    { course_id: 'e', course_name: 'Hartwell Golf Club (East Course)', count: 7 },
    { course_id: 'w', course_name: 'Hartwell Golf Club (West Course)', count: 5 },
  ],
  ...o,
});
const weekData = (o: Record<string, unknown> = {}) => ({
  window_start: '', window_end: '', visits: 0, visits_prev: 0, seen_by: 0, seen_by_prev: 0, new_followers: 0, followers_total: 2,
  taps: { website: 0, directions: 0, call: 0, message: 0 }, bars: { visits: [], seen_by: [], new_followers: [] },
  created_at: '2026-01-01', first_week: false, last_post_at: daysAgo(2), ...o,
});
const post = (o: Record<string, unknown> = {}) => ({ post_id: 'p1', preview: 'Both courses open', created_at: daysAgo(3), reached: 128, not_following: 0, likes: 20, comments: 3, ...o });
const reach = (posts: unknown[]) => ({ period_days: 30, posts, last_post: null });
const engagement = (o: Record<string, unknown> = {}) => ({ period_days: 30, reached: 214, engaged: 0, engaged_prev: 0, likes: 30, comments: 11, has_posts: true, ...o });

function Where() {
  const l = useLocation();
  return <div data-where={l.pathname + l.search} />;
}
const where = () => document.querySelector('[data-where]')?.getAttribute('data-where');
const mount = (node: React.ReactNode) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={['/home']}>{node}<Where /></MemoryRouter>
  </QueryClientProvider>,
);
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const $$ = (sel: string) => Array.from(document.querySelectorAll(sel)) as HTMLElement[];

beforeEach(() => {
  state.memberships = [];
  state.reviews = q(reviewsResult());
  state.unreplied = q(reviewsResult({ reviews: [] }));
  state.week = q(weekData());
  state.reach = q(reach([post()]));
  state.engagement = q(engagement());
  state.team = q([{ id: 1 }, { id: 2 }, { id: 3 }]);
  state.waiting = 0;
  state.pending = q({ count: 0, oldestAt: null });
  state.verification = q(null);
  state.claim = q(null);
  state.thumb = null;
  state.canManage = true;
  state.calls = { verification: [], claim: [], reviews: [], team: [] };
});
afterEach(cleanup);

/* ───────── §2 Do next ───────── */

describe('Brief 184 §2 verification rows', () => {
  const v = (s: NonNullable<DoNextInputs['verification']>['state'], domain = false) => rows(base({ verification: { state: s, domain } }))[0];
  const to = { type: 'navigate', to: '/business/b1/verification' };

  it('none: Get verified, with the business name and its action', () => {
    expect(v('none')).toEqual({ kind: 'verification', state: 'none', title: 'Get verified', sub: 'The badge tells golfers this is the real Hartwell.', action: 'Get verified', onTap: to });
  });
  it('pending with a domain check: Verify your domain', () => {
    expect(v('pending', true)).toEqual({ kind: 'verification', state: 'domain', title: 'Verify your domain', sub: 'The last step before your verification is reviewed.', action: 'Verify', onTap: to });
  });
  it('needs more info: Respond', () => {
    expect(v('needs_more_info')).toEqual({ kind: 'verification', state: 'needs_more_info', title: 'We need a little more', sub: 'Your verification request is waiting on you.', action: 'Respond', onTap: to });
  });
  it('rejected: Reapply', () => {
    expect(v('rejected')).toEqual({ kind: 'verification', state: 'rejected', title: 'Verification not approved', sub: 'You can apply again with new evidence.', action: 'Reapply', onTap: to });
  });
  it('pending without a domain check: an information row with no action', () => {
    expect(v('pending')).toEqual({ kind: 'verification', state: 'pending', title: 'Verification pending', sub: 'Our team is reviewing your request.', action: null, onTap: null });
  });
  it('verified: no row', () => {
    expect(kinds(base({ verification: { state: 'verified', domain: false } }))).toEqual([]);
  });
});

describe('Brief 184 §2 claim rows', () => {
  it('available: Claim opens the sheet', () => {
    expect(rows(base({ claim: { applies: true, inFlight: false, courseName: null } }))[0]).toEqual({
      kind: 'claim', state: 'claim', title: 'Claim your course', sub: 'Link Hartwell to its course page to unlock course analytics.', action: 'Claim', onTap: { type: 'claim' },
    });
  });
  it('in flight: names the course and has no action; falls back to the business name', () => {
    expect(rows(base({ claim: { applies: true, inFlight: true, courseName: 'Westerham' } }))[0]).toEqual({
      kind: 'claim', state: 'claim_pending', title: 'Your claim on Westerham is with our team', sub: 'Claiming a course is separate from verification.', action: null, onTap: null,
    });
    expect(rows(base({ claim: { applies: true, inFlight: true, courseName: null } }))[0].title).toBe('Your claim on Hartwell is with our team');
  });
  it('does not apply: no row', () => {
    expect(kinds(base({ claim: { applies: false, inFlight: false, courseName: null } }))).toEqual([]);
  });
});

describe('Brief 184 §2 roles and priority', () => {
  const everything = (o: Partial<DoNextInputs> = {}): DoNextInputs => base({
    business: { ...complete, category: 'Golf Club', club_id: 'k1', is_verified: true, cover_image_url: null, show_opening_hours: true, opening_hours: { Mon: { open: '08:00', close: '18:00' } } },
    pending: { count: 2, oldestAt: daysAgo(3) },
    reviews: { awaiting: 3 },
    week: { last_post_at: null, followers_total: 0, taps: { website: 31 } },
    verification: { state: 'none', domain: false },
    claim: { applies: true, inFlight: false, courseName: null },
    ...o,
  });
  const uncapped = (i: DoNextInputs) => {
    const out: string[] = [];
    let input = i;
    // Peel the list three at a time by removing what was already shown.
    for (let guard = 0; guard < 8; guard++) {
      const shown = buildDoNext(input);
      if (shown.length === 0) break;
      const first = shown[0];
      out.push(first.kind + (first.state ? `:${first.state}` : ''));
      input = {
        ...input,
        ...(first.kind === 'verification' ? { verification: undefined } : {}),
        ...(first.kind === 'team' ? { pending: undefined } : {}),
        ...(first.kind === 'reviews' ? { reviews: undefined } : {}),
        ...(first.kind === 'claim' ? { claim: undefined } : {}),
        ...(first.kind === 'post' ? { week: { ...input.week!, last_post_at: NOW.toISOString() } } : {}),
        ...(first.kind === 'booking' ? { business: { ...input.business, booking_url: 'https://b' } } : {}),
        ...(first.kind === 'profile' ? { business: { ...input.business, cover_image_url: 'c' } } : {}),
      };
    }
    return out;
  };

  it('editors and analysts never get verification or claim rows', () => {
    expect(kinds(everything({ role: 'editor' }))).toEqual(['post', 'booking', 'profile']);
    expect(kinds(everything({ role: 'analyst' }))).toEqual([]);
    expect(kinds(everything({ role: 'admin' }))).toEqual(['verification', 'team', 'reviews']);
  });
  it('full order with verification needing the owner, capped at three', () => {
    expect(MAX_DO_NEXT).toBe(3);
    expect(kinds(everything())).toEqual(['verification', 'team', 'reviews']);
    expect(uncapped(everything())).toEqual(['verification:none', 'team', 'reviews', 'claim:claim', 'post', 'booking', 'profile']);
  });
  it('a pending verification sits fourth, after team and reviews and before the claim', () => {
    const i = everything({ verification: { state: 'pending', domain: false } });
    expect(kinds(i)).toEqual(['team', 'reviews', 'verification']);
    expect(uncapped(i)).toEqual(['team', 'reviews', 'verification:pending', 'claim:claim', 'post', 'booking', 'profile']);
  });
  it('a verification read error (undefined) drops only the verification row', () => {
    expect(kinds(everything({ verification: undefined }))).toEqual(['team', 'reviews', 'claim']);
    expect(kinds(everything({ claim: undefined }))).toEqual(['verification', 'team', 'reviews']);
  });
});

describe('Brief 184 §2 card', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(NOW); });
  afterEach(() => { vi.useRealTimers(); });
  const states = () => $$('[data-do-next]').map((e) => [e.getAttribute('data-do-next'), e.getAttribute('data-do-next-state'), !!e.querySelector('[data-do-next-action]')]);

  it('not verified with a pending claim: state attributes, and a button only where there is an action', () => {
    state.claim = q({ id: 'c', status: 'pending', createdAt: '', courseName: 'Westerham' });
    state.week = q(weekData({ last_post_at: null }));
    mount(<BusinessDoNextCard membership={member('owner', { category: 'Golf Club' })} userId="u1" />);
    expect(states()).toEqual([['verification', 'none', true], ['claim', 'claim_pending', false], ['post', null, true]]);
  });
  it('each verification request maps as the header did', () => {
    const cases: Array<[Record<string, unknown> | null, string, boolean]> = [
      [null, 'none', true],
      [{ status: 'pending', requires_domain_check: true, domain_confirmed: false }, 'domain', true],
      [{ status: 'pending', requires_domain_check: true, domain_confirmed: true }, 'pending', false],
      [{ status: 'pending', requires_domain_check: false, domain_confirmed: false }, 'pending', false],
      [{ status: 'needs_more_info', requires_domain_check: false }, 'needs_more_info', true],
      [{ status: 'rejected', requires_domain_check: false }, 'rejected', true],
    ];
    for (const [request, expected, button] of cases) {
      state.verification = q(request);
      mount(<BusinessDoNextCard membership={member('owner')} userId="u1" />);
      expect(states()).toEqual([['verification', expected, button]]);
      cleanup();
    }
  });
  it('a verification action goes to the verification flow', () => {
    mount(<BusinessDoNextCard membership={member('owner')} userId="u1" />);
    fireEvent.click($('[data-do-next="verification"] [data-do-next-action]')!);
    expect(where()).toBe('/business/b1/verification');
  });
  it('Claim opens the claim sheet with the page user; a rejected claim still offers it', () => {
    state.verification = q({ status: 'approved' });
    state.claim = q({ id: 'c', status: 'rejected', createdAt: '', courseName: null });
    mount(<BusinessDoNextCard membership={member('owner', { category: 'Golf Club', is_verified: true, ...HOURS })} userId="u1" />);
    expect(states()).toEqual([['claim', 'claim', true]]);
    expect($('[data-claim-sheet]')).toBeNull();
    fireEvent.click($('[data-do-next="claim"] [data-do-next-action]')!);
    expect($('[data-claim-sheet]')?.getAttribute('data-claim-sheet')).toBe('u1');
  });
  it('a linked club or a non-club has no claim row', () => {
    state.verification = q({ status: 'approved' });
    mount(<BusinessDoNextCard membership={club('owner', { cover_image_url: null })} userId="u1" />);
    expect($('[data-do-next="claim"]')).toBeNull();
    cleanup();
    mount(<BusinessDoNextCard membership={member('owner', { is_verified: true, cover_image_url: null })} userId="u1" />);
    expect($('[data-do-next="claim"]')).toBeNull();
  });
  it('renders nothing until the verification and claim reads settle', () => {
    state.verification = q(undefined, { isPending: true });
    mount(<BusinessDoNextCard membership={member('owner')} userId="u1" />);
    expect($('[data-business-do-next]')).toBeNull();
  });
  it('an erroring verification read drops only the verification row', () => {
    state.verification = q(undefined, { isError: true });
    state.pending = q({ count: 2, oldestAt: daysAgo(1) });
    mount(<BusinessDoNextCard membership={member('owner', { category: 'Golf Club', ...HOURS })} userId="u1" />);
    expect(states()).toEqual([['team', null, true], ['claim', 'claim', true]]);
  });
  it('editors never read verification or the claim', () => {
    state.week = q(weekData({ last_post_at: null }));
    mount(<BusinessDoNextCard membership={member('editor', { category: 'Golf Club', ...HOURS })} userId="u1" />);
    expect(states()).toEqual([['post', null, true]]);
    expect(state.calls.verification.every((id) => id === undefined)).toBe(true);
    expect(state.calls.claim.every((id) => id === undefined)).toBe(true);
  });
});

/* ───────── §1 header, §6 loading ───────── */

describe('Brief 184 §1 header', () => {
  for (const name of ['clbhouz', 'Llanfairpwllgwyngyll Golf Club and Country Estate']) {
    it(`reads "Post as business" and has no status row: ${name}`, () => {
      state.memberships = [member('owner', { name, category: 'Golf Club' })];
      state.claim = q({ id: 'c', status: 'pending', createdAt: '', courseName: 'X' });
      mount(<MyBusinessesPage />);
      expect($('[data-cta="post"]')!.textContent).toBe('Post as business');
      expect($$('[data-status-row]')).toHaveLength(0);
      expect($('[data-business-header] [data-do-next]')).toBeNull();
      const [postBtn, view] = [$('[data-cta="post"]')!, $('[data-cta="view"]')!];
      for (const b of [postBtn, view]) {
        expect(b.style.flex).toMatch(/^1/);
        expect(b.style.height).toBe('44px');
        expect(b.style.borderRadius).toBe('14px');
        expect(b.style.fontWeight).toBe('700');
      }
    });
  }
});

/* ───────── §3 Reviews ───────── */

describe('Brief 184 §3 Reviews panel', () => {
  it('is absent without a club link, for every role', () => {
    for (const role of ['owner', 'admin', 'editor', 'analyst'] as const) {
      mount(<BusinessReviewsPanel membership={member(role)} />);
      expect($('[data-business-reviews]')).toBeNull();
      cleanup();
    }
  });
  it('reads the newest review only, and shows the figures', () => {
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect(state.calls.reviews.at(-1)).toEqual(['b1', { filter: 'all', sort: 'recent', limit: 1 }]);
    expect($('[data-business-reviews]')!.getAttribute('data-business-reviews')).toBe('ready');
    expect($('[data-reviews-average]')!.textContent).toBe('8.4');
    expect($('[data-reviews-count]')!.getAttribute('data-reviews-count')).toBe('12');
    expect($('[data-reviews-month]')!.getAttribute('data-reviews-month')).toBe('3');
    expect($('[data-reviews-bar]')!.style.width).toBe('75%');
    expect($('[data-reviews-replied]')!.getAttribute('data-reviews-replied')).toBe('75');
    expect($('[data-reviews-waiting]')!.getAttribute('data-reviews-waiting')).toBe('3');
    expect($('[data-reviews-waiting]')!.style.color).toBe('rgb(248, 250, 252)');
  });
  it('a null average reads "-", the bar is clamped, and nothing waiting is muted', () => {
    state.reviews = q(reviewsResult({ summary: { count: 2, avg: null, awaiting_reply: 0, reply_rate: 140, this_period: 0, distribution: [] } }));
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect($('[data-reviews-average]')!.textContent).toBe('-');
    expect($('[data-reviews-bar]')!.style.width).toBe('100%');
    expect($('[data-reviews-waiting]')!.getAttribute('data-reviews-waiting')).toBe('none');
  });
  it('course rows only with more than one course, in the order returned, zero included', () => {
    state.reviews = q(reviewsResult({ courses: [
      { course_id: 'e', course_name: 'Hartwell Golf Club (East Course)', count: 12 },
      { course_id: 'w', course_name: 'Hartwell Golf Club (West Course)', count: 0 },
    ] }));
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect($$('[data-reviews-course]').map((e) => [e.firstElementChild!.textContent, e.getAttribute('data-count')])).toEqual([['East Course', '12'], ['West Course', '0']]);
    expect($('[data-reviews-latest-meta]')!.textContent).toMatch(/^East Course · /);
    cleanup();
    state.reviews = q(reviewsResult({ courses: [{ course_id: 'e', course_name: 'Hartwell Golf Club', count: 12 }] }));
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect($('[data-reviews-courses]')).toBeNull();
    expect($('[data-reviews-latest-meta]')!.textContent).not.toContain('·');
  });
  it('Reply only for owner/admin of a verified business on an unanswered review', () => {
    const cases: Array<[BusinessMembership['role'], boolean, boolean, boolean]> = [
      ['owner', true, false, true],
      ['admin', true, false, true],
      ['editor', true, false, false],
      ['analyst', true, false, false],
      ['owner', false, false, false],
      ['owner', true, true, false],
    ];
    for (const [role, verified, replied, shown] of cases) {
      state.reviews = q(reviewsResult({ reviews: [review(replied ? { response: { id: 'x', response_text: 'Thanks', responded_by: 'u1', created_at: '', updated_at: null, edited_at: null } } : {})] }));
      mount(<BusinessReviewsPanel membership={club(role, { is_verified: verified })} />);
      expect($('[data-reviews-latest]')).not.toBeNull();
      expect(!!$('[data-reviews-reply]')).toBe(shown);
      cleanup();
    }
  });
  it('Reply hands the review to the reviews page; All reviews opens it', () => {
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    fireEvent.click($('[data-reviews-reply]')!);
    expect(where()).toBe('/business/b1/reviews?reply=r1');
    fireEvent.click($('[data-reviews-link]')!);
    expect(where()).toBe('/business/b1/reviews');
  });
  it('empty: no figures, no link', () => {
    state.reviews = q(reviewsResult({ reviews: [], summary: { count: 0, avg: null, awaiting_reply: 0, reply_rate: 0, this_period: 0, distribution: [] } }));
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect($('[data-business-reviews]')!.getAttribute('data-business-reviews')).toBe('empty');
    expect($('[data-reviews-average]')).toBeNull();
    expect($('[data-reviews-link]')).toBeNull();
    expect($$('[data-business-reviews] button')).toHaveLength(0);
  });
  it('loading shows two blocks; error retries', () => {
    state.reviews = q(undefined, { isPending: true });
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect($('[data-business-reviews]')!.getAttribute('data-business-reviews')).toBe('loading');
    expect($$('[data-business-reviews] [data-sk]').map((e) => [e.style.width, e.style.height])).toEqual([['40%', '34px'], ['100%', '6px']]);
    cleanup();
    const failing = q<BusinessReviewsResult>(undefined, { isError: true });
    state.reviews = failing;
    mount(<BusinessReviewsPanel membership={club('owner')} />);
    expect($('[data-business-reviews]')!.getAttribute('data-business-reviews')).toBe('error');
    fireEvent.click($('[data-reviews-retry]')!);
    expect(failing.refetch).toHaveBeenCalledTimes(1);
  });
  it('copy', () => {
    const c = 'business.home.reviews.';
    expect(tt(c + 'count', { count: 1, value: '1' })).toBe('1 review');
    expect(tt(c + 'count', { count: 12, value: '12' })).toBe('12 reviews');
    expect(tt(c + 'thisMonth', { value: '3' })).toBe('3 this month');
    expect(tt(c + 'replied', { value: 75 })).toBe('75% replied');
    expect(tt(c + 'waiting', { count: 3, value: '3' })).toBe('3 waiting for a reply');
    expect([tt(c + 'nothingWaiting'), tt(c + 'acrossCourses'), tt(c + 'onCourse'), tt(c + 'all'), tt(c + 'outOf')])
      .toEqual(['Nothing waiting', 'across your courses', 'on your course', 'All reviews', '/ 10']);
    expect([tt(c + 'empty.title'), tt(c + 'empty.body')]).toEqual(['No reviews yet.', 'When golfers rate your course, their reviews land here.']);
    expect([tt(c + 'error.title'), tt(c + 'error.body'), tt(c + 'error.retry')]).toEqual(["Reviews didn't load.", 'Check your connection and try again.', 'Try again']);
  });
});

describe('Brief 184 §3.9 reviews page ?reply=', () => {
  const open = (entry: string) => render(
    <MemoryRouter initialEntries={[entry]}><Routes><Route path="/business/:id/reviews" element={<BusinessReviewsPage />} /></Routes></MemoryRouter>,
  );
  const pageData = (o: Partial<BusinessReview> = {}) => {
    const d = reviewsResult({ reviews: [review(o)] });
    state.reviews = { ...q(d), isLoading: false };
    state.unreplied = state.reviews;
  };

  it('opens the reply sheet once for a manager, and not again after it closes', () => {
    pageData();
    open('/business/b1/reviews?reply=r1');
    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain('Reply to review');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('ignores the parameter for a non-manager, an answered review, an unknown id, and no parameter', () => {
    pageData();
    state.canManage = false;
    open('/business/b1/reviews?reply=r1');
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
    state.canManage = true;
    pageData({ response: { id: 'x', response_text: 'Thanks', responded_by: 'u1', created_at: daysAgo(1), updated_at: null, edited_at: null } });
    open('/business/b1/reviews?reply=r1');
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
    pageData();
    open('/business/b1/reviews?reply=nope');
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
    open('/business/b1/reviews');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

/* ───────── §4 Your posts ───────── */

describe('Brief 184 §4 Your posts panel', () => {
  const figs = () => $$('[data-posts-fig]').map((e) => [e.getAttribute('data-posts-fig'), e.lastElementChild!.textContent]);

  it('is absent for analysts and present for the other roles', () => {
    mount(<BusinessPostsPanel membership={member('analyst')} />);
    expect($('[data-business-posts]')).toBeNull();
    cleanup();
    for (const role of ['owner', 'admin', 'editor'] as const) {
      mount(<BusinessPostsPanel membership={member(role)} />);
      expect($('[data-business-posts]')!.getAttribute('data-business-posts')).toBe('ready');
      cleanup();
    }
  });
  it('three figures: posts in the period, reached, likes plus comments', () => {
    state.reach = q({ ...reach([post(), post({ post_id: 'p2', reached: 0 }), post({ post_id: 'p3', reached: 0 })]), posts_in_period: 3 });
    mount(<BusinessPostsPanel membership={member('owner')} />);
    expect(figs()).toEqual([['posts', '3'], ['reached', '214'], ['engagements', '41']]);
  });
  it('best post row only when the first post reached someone, and it opens the post', () => {
    mount(<BusinessPostsPanel membership={member('owner')} />);
    const best = $('[data-posts-best]')!;
    expect(best.tagName).toBe('BUTTON');
    expect($('[data-posts-best-preview]')!.textContent).toBe('“Both courses open”');
    expect($('[data-posts-best-meta]')!.getAttribute('data-reached')).toBe('128');
    expect($('[data-posts-best-meta]')!.getAttribute('data-engagements')).toBe('23');
    fireEvent.click(best);
    expect(where()).toBe('/post/p1');
    cleanup();
    state.reach = q(reach([post({ reached: 0 })]));
    mount(<BusinessPostsPanel membership={member('owner')} />);
    expect($('[data-business-posts]')!.getAttribute('data-business-posts')).toBe('ready');
    expect($('[data-posts-best]')).toBeNull();
  });
  it('an empty preview has no quotes; mentions are stripped; the thumbnail is the first media', async () => {
    state.reach = q(reach([post({ preview: '  ' })]));
    mount(<BusinessPostsPanel membership={member('owner')} />);
    expect($('[data-posts-best-preview]')!.textContent).toBe('Post without a caption');
    expect($('[data-posts-thumb]')).toBeNull();
    cleanup();
    state.thumb = { media_type: 'video', media_url: 'v.mp4', poster_url: 'poster.jpg' };
    state.reach = q(reach([post({ preview: 'Thanks @[Sam Hill](u:11111111-1111-4111-8111-111111111111)' })]));
    mount(<BusinessPostsPanel membership={member('owner')} />);
    expect($('[data-posts-best-preview]')!.textContent).toBe('“Thanks @Sam Hill”');
    const thumb = await vi.waitFor(() => { const el = $('[data-posts-thumb]'); if (!el) throw new Error('no thumbnail yet'); return el; });
    expect(thumb.getAttribute('src')).toBe('poster.jpg');
    expect([thumb.style.width, thumb.style.height, thumb.style.borderRadius]).toEqual(['54px', '54px', '12px']);
  });
  it('empty, never posted: with and without followers; Post opens the studio as the business', () => {
    const spy = vi.spyOn(usePostStudioStore.getState(), 'openPostStudio');
    state.reach = q(reach([]));
    state.week = q(weekData({ last_post_at: null, followers_total: 2 }));
    mount(<BusinessPostsPanel membership={member('editor')} />);
    const panel = $('[data-business-posts]')!;
    expect([panel.getAttribute('data-business-posts'), panel.getAttribute('data-posts-empty'), panel.getAttribute('data-followers')]).toEqual(['empty', 'never', '2']);
    expect($$('[data-posts-fig]')).toHaveLength(0);
    fireEvent.click($('[data-posts-post]')!);
    expect(spy).toHaveBeenCalledWith({ actorType: 'business', actorId: 'b1' });
    spy.mockRestore();
  });
  it('empty, posted before: the 30-day variant', () => {
    state.reach = q(reach([]));
    state.week = q(weekData({ last_post_at: daysAgo(45), followers_total: 0 }));
    mount(<BusinessPostsPanel membership={member('owner')} />);
    const panel = $('[data-business-posts]')!;
    expect([panel.getAttribute('data-posts-empty'), panel.getAttribute('data-followers')]).toEqual(['quiet', '0']);
  });
  it('loading until all three settle; any one failing is the error, and Try again refetches all three', () => {
    state.engagement = q(undefined, { isPending: true });
    mount(<BusinessPostsPanel membership={member('owner')} />);
    expect($('[data-business-posts]')!.getAttribute('data-business-posts')).toBe('loading');
    expect($$('[data-business-posts] [data-sk="figure"]').map((e) => [e.style.height, e.style.width])).toEqual([['26px', '60%'], ['26px', '60%'], ['26px', '60%']]);
    cleanup();
    const r = q(reach([post()]));
    const e = q(undefined, { isError: true });
    const w = q(weekData());
    state.reach = r; state.engagement = e; state.week = w;
    mount(<BusinessPostsPanel membership={member('owner')} />);
    expect($('[data-business-posts]')!.getAttribute('data-business-posts')).toBe('error');
    fireEvent.click($('[data-posts-retry]')!);
    expect([r.refetch, e.refetch, w.refetch].map((f) => f.mock.calls.length)).toEqual([1, 1, 1]);
  });
  it('copy', () => {
    const c = 'business.home.posts.';
    expect([tt(c + 'kicker'), tt(c + 'window'), tt(c + 'best'), tt(c + 'post'), tt(c + 'noCaption')])
      .toEqual(['Your posts', 'Last 30 days', 'Best post', 'Post as business', 'Post without a caption']);
    expect([tt(c + 'labels.posts'), tt(c + 'labels.reached'), tt(c + 'labels.engagements')]).toEqual(['Posts', 'Reached', 'Engagements']);
    expect(`${tt(c + 'reached', { value: '128' })} · ${tt(c + 'engagements', { count: 23, value: '23' })}`).toBe('128 reached · 23 engagements');
    expect(tt(c + 'engagements', { count: 1, value: '1' })).toBe('1 engagement');
    expect([tt(c + 'empty.never'), tt(c + 'empty.quiet')]).toEqual(['Nothing posted yet.', 'Nothing posted in the last 30 days.']);
    expect(tt(c + 'empty.followersFirst', { count: 2, value: '2' })).toBe('Your 2 followers are the golfers most likely to see your first post.');
    expect(tt(c + 'empty.followersFirst', { count: 1, value: '1' })).toBe('Your 1 follower is the golfer most likely to see your first post.');
    expect(tt(c + 'empty.followersNext', { count: 2, value: '2' })).toBe('Your 2 followers are the golfers most likely to see your next post.');
    expect(tt(c + 'empty.followersNext', { count: 1, value: '1' })).toBe('Your 1 follower is the golfer most likely to see your next post.');
    expect([tt(c + 'empty.quickestFirst'), tt(c + 'empty.quickestNew')]).toEqual(['Your first post is the quickest way to be seen.', 'A new post is the quickest way to be seen.']);
    expect([tt(c + 'error.title'), tt(c + 'error.retry')]).toEqual(["Your posts didn't load.", 'Try again']);
  });
});

/* ───────── §5 Manage ───────── */

describe('Brief 184 §5 Manage card', () => {
  const kindsOf = () => $$('[data-manage-row]').map((e) => e.getAttribute('data-manage-row'));

  it('rows by role; no card for analysts; no Insights, Reviews or View profile row', () => {
    const expected: Array<[BusinessMembership['role'], string[] | null]> = [
      ['owner', ['edit', 'courses', 'team']],
      ['admin', ['edit', 'courses', 'team']],
      ['editor', ['edit', 'courses']],
      ['analyst', null],
    ];
    for (const [role, list] of expected) {
      mount(<BusinessManageCard membership={club(role)} />);
      if (list === null) expect($('[data-business-manage]')).toBeNull();
      else expect(kindsOf()).toEqual(list);
      cleanup();
    }
    mount(<BusinessManageCard membership={member('owner')} />);
    expect(kindsOf()).toEqual(['edit', 'team']);
    expect($$('[data-business-manage] .rounded-full')).toHaveLength(0);
  });
  it('rows go to edit, course and team', () => {
    mount(<BusinessManageCard membership={club('owner')} />);
    for (const [row, path] of [['edit', '/business/b1/edit'], ['courses', '/business/b1/course'], ['team', '/business/b1/team']]) {
      fireEvent.click($(`[data-manage-row="${row}"]`)!);
      expect(where()).toBe(path);
    }
  });
  it('Edit sub counts what is done while something is missing, and is absent when complete', () => {
    mount(<BusinessManageCard membership={member('owner', { cover_image_url: null, description: null })} />);
    const edit = $('[data-manage-row="edit"]')!;
    expect([edit.getAttribute('data-done'), edit.getAttribute('data-total')]).toEqual(['4', '6']);
    expect(edit.querySelector('[data-manage-sub]')).not.toBeNull();
    cleanup();
    mount(<BusinessManageCard membership={member('owner')} />);
    expect($('[data-manage-row="edit"] [data-manage-sub]')).toBeNull();
    expect(tt('business.home.manage.editSub', { done: 4, total: 7 })).toBe('4 of 7 done');
  });
  it('several courses: names and the count; one course: neither', () => {
    mount(<BusinessManageCard membership={club('owner')} />);
    const row = $('[data-manage-row="courses"]')!;
    expect(row.querySelector('b')!.textContent).toBe('Your courses');
    expect(row.querySelector('[data-manage-sub]')!.textContent).toBe('East Course · West Course');
    expect(row.querySelector('[data-manage-hint]')!.textContent).toBe('2');
    cleanup();
    mount(<BusinessManageCard membership={club('owner', {}, [{ id: 'e', name: 'Hartwell Golf Club' }])} />);
    const one = $('[data-manage-row="courses"]')!;
    expect(one.querySelector('b')!.textContent).toBe('Your course');
    expect(one.querySelector('[data-manage-sub]')).toBeNull();
    expect(one.querySelector('[data-manage-hint]')).toBeNull();
    cleanup();
    mount(<BusinessManageCard membership={club('owner', { is_verified: false })} />);
    expect($('[data-manage-row="courses"]')).toBeNull();
  });
  it('Team sub: just you, people, and people waiting to join', () => {
    const team = () => $('[data-manage-row="team"]')!;
    state.team = q([{ id: 1 }]);
    mount(<BusinessManageCard membership={member('owner')} />);
    expect([team().getAttribute('data-members'), team().getAttribute('data-waiting'), team().querySelector('[data-manage-sub]')!.textContent]).toEqual(['1', '0', 'Just you']);
    cleanup();
    state.team = q([{ id: 1 }, { id: 2 }, { id: 3 }]);
    state.waiting = 2;
    mount(<BusinessManageCard membership={member('owner')} />);
    expect([team().getAttribute('data-members'), team().getAttribute('data-waiting')]).toEqual(['3', '2']);
    expect(team().querySelector('[data-manage-sub]')!.textContent).toContain(' · ');
    const c = 'business.home.manage.';
    expect(`${tt(c + 'teamPeople', { count: 3, value: '3' })} · ${tt(c + 'teamWaiting', { count: 2, value: '2' })}`).toBe('3 people · 2 waiting to join');
    expect(tt(c + 'teamJustYou')).toBe('Just you');
  });
  it('Team has no sub until the team read settles, or when it fails; editors never read the team', () => {
    state.team = q(undefined, { isPending: true });
    mount(<BusinessManageCard membership={member('owner')} />);
    expect($('[data-manage-row="team"] [data-manage-sub]')).toBeNull();
    cleanup();
    state.team = q(undefined, { isError: true });
    state.waiting = 2;
    mount(<BusinessManageCard membership={member('admin')} />);
    expect($('[data-manage-row="team"] [data-manage-sub]')).toBeNull();
    cleanup();
    state.calls.team = [];
    mount(<BusinessManageCard membership={member('editor')} />);
    expect(state.calls.team.every((id) => id === undefined)).toBe(true);
  });
});

/* ───────── order and page loading ───────── */

describe('Brief 184 page', () => {
  const ORDER = ['[data-business-header]', '[data-business-week]', '[data-business-do-next]', '[data-business-reviews]', '[data-business-posts]', '[data-business-manage]'];

  it('sections run header, week, do next, reviews, posts, manage', () => {
    state.memberships = [club('owner', { cover_image_url: null })];
    state.verification = q({ status: 'approved' });
    mount(<MyBusinessesPage />);
    const els = ORDER.map((s) => $(s));
    els.forEach((el) => expect(el).not.toBeNull());
    for (let i = 1; i < els.length; i++) {
      expect(els[i - 1]!.compareDocumentPosition(els[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect($('[data-business-body]')).toBeNull();
  });
  it('each panel is a direct sibling of the header; only Manage sits in the bottom padding', () => {
    mount(<div data-root=""><BusinessHomeSections membership={club('owner', { cover_image_url: null })} userId="u1" /></div>);
    const children = Array.from($('[data-root]')!.children) as HTMLElement[];
    expect(children.slice(0, 4).map((c) => ['data-business-week', 'data-business-do-next', 'data-business-reviews', 'data-business-posts'].find((a) => c.hasAttribute(a))))
      .toEqual(['data-business-week', 'data-business-do-next', 'data-business-reviews', 'data-business-posts']);
    expect(children).toHaveLength(5);
    expect(children[4].className).toContain('pb-8');
    expect(children[4].firstElementChild!.hasAttribute('data-business-manage')).toBe(true);
  });
  it('an analyst sees the week and Reviews only', () => {
    mount(<div data-root=""><BusinessHomeSections membership={club('analyst')} userId="u1" /></div>);
    expect(ORDER.slice(1).map((s) => !!$(s))).toEqual([true, false, true, false, false]);
    expect($('[data-reviews-reply]')).toBeNull();
  });
});
