/** Brief 223: Courses page follow-ups — the Ten's feathered top, place chips on Latest shots,
 *  the + on the people rails, follow state for the acting account, and the business guest card.
 *  Every read goes to the data-client stand-in below; nothing here reaches the database. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

type Rpc = (args: Record<string, unknown>) => unknown;
const f = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null,
  actor: { type: 'personal', id: 'me' } as { type: string; id: string } | null,
  rpc: {} as Record<string, unknown>,
  calls: [] as Array<[string, Record<string, unknown>]>,
  follow: vi.fn(),
  guestCard: vi.fn(),
  toastError: vi.fn(),
  queries: [] as any[],
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, loading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map([['pro-1', {}]]), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProLabel: () => <span data-pro-label="" /> }));
vi.mock('@/components/ui/VerifiedBadge', () => ({ VerifiedBadge: () => <span data-verified-tick="" /> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: ({ size }: { size: number }) => <span data-face="" data-face-size={size} /> }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: f.actor }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }), getUser: async () => ({ data: { user: null } }), getSession: async () => ({ data: { session: null } }) },
  rpc: (name: string, args: Record<string, unknown> = {}) => {
    f.calls.push([name, args]);
    const answer = f.rpc[name];
    const value = typeof answer === 'function' ? (answer as Rpc)(args) : answer;
    return Promise.resolve({ data: value ?? [], error: null });
  },
  from: () => {
    const b: any = { select: () => b, eq: () => b, in: () => b, insert: () => b };
    b.then = (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve);
    return b;
  },
} }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutateAsync: (params: unknown) => f.follow(params) }) }));
vi.mock('@/features/guest/guestGateStore', async (original) => ({ ...await original<typeof import('@/features/guest/guestGateStore')>(), openGuestCard: (request: unknown) => f.guestCard(request) }));
vi.mock('@/lib/toast', () => ({ toast: { error: (...args: unknown[]) => f.toastError(...args), success: vi.fn() } }));
vi.mock('@tanstack/react-query', async (original) => {
  const real = await original<typeof import('@tanstack/react-query')>();
  return { ...real, useQuery: ((options: unknown) => { f.queries.push(options); return real.useQuery(options as never); }) as typeof real.useQuery };
});

import { ClbhouzTenSection } from '@/components/courses/browse/ClbhouzTenSection';
import { LatestHolesSection, LATEST_SHOTS_RPC, type LatestHoleMedia } from '@/components/courses/browse/LatestHolesSection';
import { CoursesPeopleRail, PEOPLE_RAIL_KEY, PLUS_FADE_MS, PLUS_HOLD_MS, PLUS_WIDEN_MS } from '@/components/courses/browse/CoursesPeopleRail';
import type { PeopleRailRow } from '@/components/courses/browse/coursesPeopleRules';
import { FollowTile } from '@/features/find-people/FollowTile';
import { COURSE_PLACES } from '@/lib/courseMedia/places';
import { placeShotLabel } from '@/lib/courseMedia/placeShotLabel';
import { guestActionCopy } from '@/features/guest/guestCopy';

/* ── fixtures ─────────────────────────────────────────────────────────── */
const chartRow = (i: number, over: Record<string, unknown> = {}) => ({ rank: i + 1, course_id: `course-${i}`, name: `Course ${i}`, region: 'Fife', sub_country: 'Scotland', country: 'GB', thumbnail_image: null, points: 48 - i, tens: 7, number_ones: 1, movement: null, delta: null, story: null, weeks_on_chart: 1, weeks_at_one: 0, best_rank: i + 1, ...over });
const chart = (photo: string | null) => ({ week_start: '2026-12-14', cohort: 'everyone', everyone_voters: 27, pros_voters: 6, rows: Array.from({ length: 7 }, (_, i) => chartRow(i, i === 0 ? { thumbnail_image: photo } : {})) });
const shot = (id: string, over: Partial<LatestHoleMedia> = {}): LatestHoleMedia => ({ id, kind: 'hole', place: null, course_id: `course-${id}`, course_name: `Course ${id}`, hole_no: 4, media_type: 'image', media_url: `/photo-${id}.jpg`, poster_url: null, stream_id: null, duration_seconds: null, exif_captured_at: null, added_at: '2026-12-02T10:00:00Z', created_at: `2026-12-02T10:00:${id.padStart(2, '0').slice(-2)}Z`, member_id: 'member', member_name: 'Simon Savage', member_avatar_url: null, par: 3, yards: 182, ...over });
const placeShot = (id: string, place: string | null, over: Partial<LatestHoleMedia> = {}) => shot(id, { kind: 'place', place, hole_no: null, par: null, yards: null, ...over });
const person = (id: string, over: Partial<PeopleRailRow> = {}): PeopleRailRow => ({ actor_type: 'personal', actor_id: id, name: 'Thomas Muchmore', handle: 'tmuch', avatar_url: null, cover_url: null, pro_kind: 'teaching_pro', pro_tour: null, club_name: 'Ashford GC', category: null, is_verified: true, place_region: 'Kent', place_nation: 'England', tier: 1, is_following: false, last_active_at: null, ...over });
const business = (id: string, over: Partial<PeopleRailRow> = {}): PeopleRailRow => ({ actor_type: 'business', actor_id: id, name: 'Ashford Golf Club', handle: 'ashford-golf-club', avatar_url: null, cover_url: null, pro_kind: null, pro_tour: null, club_name: null, category: 'Golf Club', is_verified: true, place_region: 'Kent', place_nation: 'England', tier: 1, is_following: false, last_active_at: null, ...over });
const PROS = [person('pro-1'), person('pro-2', { name: 'Mason Essam' }), person('pro-3', { name: 'Grant Neal' }), person('pro-4', { name: 'Chris Wood', is_following: true })];
const BUSINESSES = [business('biz-1'), business('biz-2', { name: 'Royal Ascot Golf Club' }), business('biz-3', { name: 'Machrihanish Golf Club' })];
const rails = (pros: unknown = PROS, businesses: unknown = BUSINESSES) => { f.rpc.get_courses_people_rail = (args: Record<string, unknown>) => (args.p_kind === 'pros' ? pros : businesses); };

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
function Where() { const at = useLocation(); return <span data-where={at.pathname} />; }
const wrap = (node: React.ReactNode, c = client()) => <QueryClientProvider client={c}><MemoryRouter>{node}<Where /></MemoryRouter></QueryClientProvider>;
const where = (root: ParentNode) => root.querySelector('[data-where]')?.getAttribute('data-where');
const callsTo = (name: string) => f.calls.filter(([n]) => n === name).map(([, args]) => args);
const src = (path: string) => readFileSync(path, 'utf8');
const ruleFor = (css: string, selector: string) => css.split('\n').filter(line => line.startsWith(`${selector} {`));
const railKeys = () => f.queries.map(o => o.queryKey).filter((key: unknown[]) => key[0] === PEOPLE_RAIL_KEY);

beforeEach(() => {
  window.localStorage.clear();
  f.user = { id: 'me' }; f.actor = { type: 'personal', id: 'me' }; f.rpc = {}; f.calls = []; f.queries = [];
  f.follow.mockReset(); f.follow.mockResolvedValue({ next: true }); f.guestCard.mockReset(); f.toastError.mockReset();
  rails();
  Element.prototype.scrollIntoView = vi.fn();
  (window as any).IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
});
afterEach(() => { vi.useRealTimers(); cleanup(); });

/* ── 6.1 the Ten's top edge ───────────────────────────────────────────── */
describe('6.1 the Ten\'s feathered top', () => {
  const css = src('src/components/courses/browse/clbhouzTenBand.css');
  it('the glow carries exactly the 60px-to-156px mask, prefixed and unprefixed', () => {
    const rules = ruleFor(css, '.ten222-glow');
    expect(rules).toHaveLength(1);
    expect(rules[0]).toContain('; -webkit-mask-image:linear-gradient(180deg, transparent 60px, #000 156px);');
    expect(rules[0]).toContain('; mask-image:linear-gradient(180deg, transparent 60px, #000 156px);');
    expect(rules[0].match(/mask-image:/g)).toHaveLength(2);
  });
  it('the veil carries exactly the 0-to-96px mask, prefixed and unprefixed', () => {
    const rules = ruleFor(css, '.ten222-veil');
    expect(rules).toHaveLength(1);
    expect(rules[0]).toContain('; -webkit-mask-image:linear-gradient(180deg, transparent 0, #000 96px);');
    expect(rules[0]).toContain('; mask-image:linear-gradient(180deg, transparent 0, #000 96px);');
    expect(rules[0].match(/mask-image:/g)).toHaveLength(2);
  });
  it('no other rule in the band carries a mask', () => {
    expect(css.match(/mask-image:/g)).toHaveLength(4);
  });
  it('the flat band has no glow or veil element; a #1 photo draws both', async () => {
    f.rpc.get_top_ten_chart = () => chart(null);
    const flat = render(wrap(<ClbhouzTenSection />));
    await waitFor(() => expect(flat.container.querySelector('.ten222-one')).not.toBeNull());
    expect(flat.container.querySelector('.ten222-glow, .ten222-veil')).toBeNull();
    flat.unmount();
    f.rpc.get_top_ten_chart = () => chart('https://example.test/one.jpg');
    const lit = render(wrap(<ClbhouzTenSection />));
    await waitFor(() => expect(lit.container.querySelector('.ten222-glow')).not.toBeNull());
    expect(lit.container.querySelector('.ten222-veil')).not.toBeNull();
  });
});

/* ── 6.2 place chips ──────────────────────────────────────────────────── */
describe('6.2 place chips on Latest shots', () => {
  const mount = async () => {
    const view = render(wrap(<LatestHolesSection />));
    await waitFor(() => expect(view.container.querySelectorAll('.latest-hole-card')).toHaveLength(3));
    return view;
  };
  it.each([
    ['clubhouse', 'CLUBHOUSE'], ['food_drink', 'FOOD & DRINK'], ['practice', 'PRACTICE'], ['pro_shop', 'PRO SHOP'], ['views', 'VIEWS'],
    ['golfers', 'GOLFERS'], ['conditions', 'CONDITIONS'], ['stay', 'STAY'], ['other', 'AROUND THE CLUB'],
  ])('place %s renders a glass chip with its icon at 12px and the name %s', async (place, label) => {
    f.rpc[LATEST_SHOTS_RPC] = [shot('1'), placeShot('2', place), shot('3')];
    const { container } = await mount();
    const card = container.querySelectorAll('.latest-hole-card')[1] as HTMLElement;
    const chip = card.querySelector('.latest-hole-place') as HTMLElement;
    expect(chip.classList.contains('glass-chip')).toBe(true);
    expect(chip.getAttribute('data-shot-place')).toBe(place);
    expect([...chip.children].map(el => el.tagName.toLowerCase())).toEqual(['svg', 'span']);
    expect(chip.querySelector('span')?.textContent).toBe(label);
    const Icon = COURSE_PLACES.find(entry => entry.id === place)!.icon;
    const expected = render(<Icon size={12} strokeWidth={2.4} color="#FFFFFF" aria-hidden="true" />).container.querySelector('svg') as SVGElement;
    const drawn = chip.querySelector('svg') as SVGElement;
    expect(drawn.innerHTML).toBe(expected.innerHTML);
    expect(drawn.getAttribute('width')).toBe('12');
    expect(drawn.getAttribute('height')).toBe('12');
    expect(drawn.getAttribute('stroke-width')).toBe('2.4');
    expect(drawn.getAttribute('stroke')).toBe('#FFFFFF');
    // Nothing of the old 26px icon block remains.
    expect(card.querySelector('.latest-hole-figure, .latest-hole-place-icon, .latest-hole-label, .latest-hole-number, svg[width="26"]')).toBeNull();
    // The accessible name is unchanged.
    expect(card.getAttribute('aria-label')).toBe(`${placeShotLabel(place)}, Course 2, Simon Savage \u00B7 Dec 2026`);
  });
  it('a place video card renders the video chip and the place chip', async () => {
    f.rpc[LATEST_SHOTS_RPC] = [placeShot('1', 'practice', { media_type: 'video', duration_seconds: 72, poster_url: '/poster.jpg' }), shot('2'), shot('3')];
    const { container } = await mount();
    const card = container.querySelector('.latest-hole-card') as HTMLElement;
    expect(card.querySelector('.glass-chip.latest-hole-video')?.textContent).toBe('1:12');
    expect(card.querySelector('.glass-chip.latest-hole-place span')?.textContent).toBe('PRACTICE');
  });
  it('a place video card puts the place chip at top 48 and the video chip at top 16', async () => {
    f.rpc[LATEST_SHOTS_RPC] = [placeShot('1', 'other', { media_type: 'video', duration_seconds: 72, poster_url: '/poster.jpg' }), shot('2'), shot('3')];
    const { container } = await mount();
    const card = container.querySelector('.latest-hole-card') as HTMLElement;
    const chip = card.querySelector('.latest-hole-place') as HTMLElement;
    expect(card.querySelector('.latest-hole-video')).not.toBeNull();
    expect(chip.hasAttribute('data-with-video')).toBe(true);
    expect(chip.style.top).toBe('');
    const css = src('src/components/courses/browse/latestHoles.css');
    expect(ruleFor(css, '.latest-hole-place[data-with-video]')).toEqual(['.latest-hole-place[data-with-video] { top: 48px; }']);
    expect(ruleFor(css, '.latest-hole-place')[0]).toContain('right: 16px;');
    expect(ruleFor(css, '.latest-hole-video')[0]).toContain('top: 16px; left: 16px;');
  });
  it('a place photo card puts the place chip at top 16', async () => {
    f.rpc[LATEST_SHOTS_RPC] = [placeShot('1', 'other'), shot('2'), shot('3')];
    const { container } = await mount();
    const card = container.querySelector('.latest-hole-card') as HTMLElement;
    const chip = card.querySelector('.latest-hole-place') as HTMLElement;
    expect(card.querySelector('.latest-hole-video')).toBeNull();
    expect(chip.hasAttribute('data-with-video')).toBe(false);
    expect(chip.style.top).toBe('');
    expect(ruleFor(src('src/components/courses/browse/latestHoles.css'), '.latest-hole-place')[0]).toContain('top: 16px; right: 16px;');
  });
  it('a hole card is unchanged: number, PAR · YDS label, no place chip', async () => {
    f.rpc[LATEST_SHOTS_RPC] = [shot('1', { hole_no: 12, par: 5, yards: 458 }), placeShot('2', 'clubhouse'), shot('3')];
    const { container } = await mount();
    const card = container.querySelector('.latest-hole-card') as HTMLElement;
    expect(card.getAttribute('aria-label')).toBe('Hole 12, Course 1, Par 5, 458 yards, Simon Savage \u00B7 Dec 2026');
    expect(card.querySelector('.latest-hole-figure .latest-hole-number')?.textContent).toBe('12');
    expect(card.querySelector('.latest-hole-figure .latest-hole-label')?.textContent).toBe('PAR 5 \u00B7 458 YDS');
    expect(card.querySelector('.latest-hole-place, [data-shot-place]')).toBeNull();
  });
  it('the chip reads its geometry from the stylesheet, built like the video chip', () => {
    const css = src('src/components/courses/browse/latestHoles.css');
    const rule = ruleFor(css, '.latest-hole-place')[0];
    for (const part of ['top: 16px;', 'right: 16px;', 'height: 24px;', 'padding: 0 10px 0 8px;', 'gap: 6px;', 'border-radius: 999px;', 'font-size: 9.5px;', 'font-weight: 700;', 'letter-spacing: 0.14em;', 'color: #FFFFFF;']) expect(rule).toContain(part);
    expect(css).not.toContain('latest-hole-place-icon');
    const video = ruleFor(css, '.latest-hole-video')[0];
    for (const part of ['height: 24px;', 'border-radius: 999px;']) expect(video).toContain(part);
  });
});

/* ── 6.3 the + button ─────────────────────────────────────────────────── */
describe('6.3 the + on the people rails', () => {
  const mount = async (kind: 'pros' | 'businesses' = 'pros') => {
    const view = render(wrap(<CoursesPeopleRail kind={kind} />));
    await waitFor(() => expect(view.container.querySelectorAll('.follow-tile')).toHaveLength(kind === 'pros' ? PROS.length : BUSINESSES.length));
    return view;
  };
  const cards = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>('.follow-tile')];
  const plus = (card: HTMLElement) => card.querySelector('.people-plus') as HTMLButtonElement | null;
  const tap = async (el: HTMLElement) => { await act(async () => { fireEvent.click(el); }); };

  it('the + is present only when is_following is false, named "Follow {name}"', async () => {
    const { container } = await mount();
    expect(cards(container).map(card => plus(card)?.getAttribute('aria-label') ?? null)).toEqual(['Follow Thomas Muchmore', 'Follow Mason Essam', 'Follow Grant Neal', null]);
    expect(plus(cards(container)[0])?.textContent).toBe('+');
    expect(plus(cards(container)[0])?.classList.contains('glass-chip')).toBe(true);
  });
  it('no Follow button exists on these cards, and the card stays 186 × 300, radius 18, bottom block 14 up', async () => {
    const { container } = await mount();
    for (const card of cards(container)) {
      expect(card.querySelector('.follow-tile-follow')).toBeNull();
      expect(card.hasAttribute('data-follow-tile-showcase')).toBe(true);
      expect(card.style.width).toBe('186px');
      expect(card.style.height).toBe('300px');
      expect(card.style.borderRadius).toBe('18px');
    }
    expect(src('src/features/find-people/follow-tiles.css')).toContain('.follow-tile[data-follow-tile-showcase] .follow-tile-bottom { bottom:14px; }');
  });
  it('tapping + follows once as the active actor and never opens the profile', async () => {
    const { container } = await mount();
    await tap(plus(cards(container)[0])!);
    expect(f.follow).toHaveBeenCalledTimes(1);
    expect(f.follow).toHaveBeenCalledWith(expect.objectContaining({ targetActorType: 'personal', targetActorId: 'pro-1', targetUserId: 'pro-1', viewerActorType: 'personal', viewerActorId: 'me', viewerUserId: 'me', isFollowing: false }));
    expect(where(container)).toBe('/');
    // A second tap while it confirms does nothing more, and still does not open the profile.
    await tap(plus(cards(container)[0])!);
    fireEvent.keyDown(plus(cards(container)[0])!, { key: 'Enter' });
    expect(f.follow).toHaveBeenCalledTimes(1);
    expect(where(container)).toBe('/');
  });
  it('a business + names the business as the target', async () => {
    const { container } = await mount('businesses');
    await tap(plus(cards(container)[0])!);
    expect(f.follow).toHaveBeenCalledWith(expect.objectContaining({ targetActorType: 'business', targetActorId: 'biz-1', isFollowing: false }));
  });
  it('it shows "✓ Following", holds, fades, then is gone and does not come back', async () => {
    const { container } = await mount();
    vi.useFakeTimers();
    const first = () => cards(container)[0];
    await tap(plus(first())!);
    expect(plus(first())?.textContent).toBe('\u2713 Following');
    expect(plus(first())?.getAttribute('data-people-plus')).toBe('open');
    expect(plus(first())?.style.minWidth).toBe('104px');
    expect(plus(first())?.style.transition).toBe(`min-width ${PLUS_WIDEN_MS}ms ease, opacity ${PLUS_FADE_MS}ms ease`);
    expect([PLUS_WIDEN_MS, PLUS_HOLD_MS, PLUS_FADE_MS]).toEqual([250, 1500, 350]);
    act(() => { vi.advanceTimersByTime(PLUS_HOLD_MS - 1); });
    expect(plus(first())?.getAttribute('data-people-plus')).toBe('open');
    act(() => { vi.advanceTimersByTime(1); });
    expect(plus(first())?.getAttribute('data-people-plus')).toBe('gone');
    expect(plus(first())?.style.opacity).toBe('0');
    act(() => { vi.advanceTimersByTime(PLUS_FADE_MS - 1); });
    expect(plus(first())).not.toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(plus(first())).toBeNull();
    act(() => { vi.advanceTimersByTime(60_000); });
    expect(plus(first())).toBeNull();
    // The card neither moves nor leaves.
    expect(cards(container).map(card => card.querySelector('.follow-tile-name > span')?.textContent)).toEqual(['Thomas Muchmore', 'Mason Essam', 'Grant Neal', 'Chris Wood']);
    expect(callsTo('get_courses_people_rail')).toHaveLength(1);
  });
  it('a failed follow returns to + at once and the toast fires', async () => {
    f.follow.mockRejectedValue(new Error('no'));
    const { container } = await mount();
    await tap(plus(cards(container)[0])!);
    expect(plus(cards(container)[0])?.textContent).toBe('+');
    expect(plus(cards(container)[0])?.getAttribute('data-people-plus')).toBe('idle');
    expect(plus(cards(container)[0])?.getAttribute('aria-label')).toBe('Follow Thomas Muchmore');
    expect(f.toastError).toHaveBeenCalledTimes(1);
    expect(f.toastError).toHaveBeenCalledWith('Could not follow');
  });
  it('signed out, + opens the guest card with targetKind, makes no follow call, and stays', async () => {
    f.user = null;
    const pros = await mount();
    await tap(plus(cards(pros.container)[0])!);
    expect(f.guestCard).toHaveBeenCalledWith({ kind: 'action', surface: 'courses', action: 'follow', firstName: 'Thomas', targetKind: 'person' });
    expect(plus(cards(pros.container)[0])?.textContent).toBe('+');
    pros.unmount();
    const clubs = await mount('businesses');
    await tap(plus(cards(clubs.container)[0])!);
    expect(f.guestCard).toHaveBeenLastCalledWith({ kind: 'action', surface: 'courses', action: 'follow', firstName: 'Ashford Golf Club', targetKind: 'business' });
    expect(f.follow).not.toHaveBeenCalled();
    expect(where(clubs.container)).toBe('/');
  });
  it('tapping the card anywhere else still opens the profile', async () => {
    const { container } = await mount();
    fireEvent.click(cards(container)[0].querySelector('.follow-tile-reason') as HTMLElement);
    expect(where(container)).toBe('/profile/tmuch');
  });
  it('the + reads its geometry from the stylesheet: 10 from the top and right, 30 tall, min-width 30, 19px/500, 12px/600', () => {
    const css = src('src/components/courses/browse/coursesPeopleRail.css');
    const rule = ruleFor(css, '.follow-tile .people-plus')[0];
    for (const part of ['top:10px;', 'right:10px;', 'height:30px;', 'min-width:30px;', 'border-radius:999px;', 'color:#FFFFFF;']) expect(rule).toContain(part);
    expect(ruleFor(css, '.follow-tile .people-plus-mark')[0]).toContain('font-size:19px; font-weight:500;');
    expect(ruleFor(css, '.follow-tile .people-plus-following')[0]).toContain('font-size:12px; font-weight:600; line-height:1; padding:0 11px;');
  });
  it('the feed card still renders its Follow button, with no showcase mark and no +', () => {
    const { container } = render(<FollowTile name="Ben" mark={null} reason="Plays near you" stat="12 rounds" avatar={() => null} source={null} sourcesSettled
      onImageError={() => {}} onOpen={() => {}} dismiss={{ label: 'Dismiss Ben', onDismiss: () => {} }} follow={{ label: 'Follow', followed: false, pending: false, onClick: () => {} }} />);
    const card = container.querySelector('.follow-tile') as HTMLElement;
    expect(card.querySelector('.follow-tile-follow')?.textContent).toBe('Follow');
    expect(card.querySelector('.follow-tile-dismiss')).not.toBeNull();
    expect(card.hasAttribute('data-follow-tile-showcase')).toBe(false);
    expect(card.querySelector('.people-plus')).toBeNull();
    const feed = src('src/features/find-people/WhoToFollowRail.tsx');
    expect(feed).toMatch(/follow=\{\{/);
    expect(feed).not.toMatch(/corner=/);
  });
});

/* ── 6.4 the acting account ───────────────────────────────────────────── */
describe('6.4 follow state for the account you are acting as', () => {
  const mount = async (c = client()) => {
    const view = render(wrap(<CoursesPeopleRail kind="pros" />, c));
    await waitFor(() => expect(view.container.querySelectorAll('.follow-tile').length).toBeGreaterThan(0));
    return view;
  };
  it('signed in as personal the read gets p_actor_type personal and the user id', async () => {
    await mount();
    expect(callsTo('get_courses_people_rail')).toEqual([{ p_kind: 'pros', p_limit: 30, p_actor_type: 'personal', p_actor_id: 'me' }]);
  });
  it('acting as a business it gets business and that id', async () => {
    f.actor = { type: 'business', id: 'biz-me' };
    await mount();
    expect(callsTo('get_courses_people_rail')).toEqual([{ p_kind: 'pros', p_limit: 30, p_actor_type: 'business', p_actor_id: 'biz-me' }]);
  });
  it('the query key changes with the actor, and switching refetches with that account', async () => {
    const c = client();
    const view = await mount(c);
    const before = railKeys().at(-1);
    f.actor = { type: 'business', id: 'biz-me' };
    f.rpc.get_courses_people_rail = () => PROS.map(row => ({ ...row, is_following: true }));
    view.rerender(wrap(<CoursesPeopleRail kind="pros" />, c));
    await waitFor(() => expect(callsTo('get_courses_people_rail')).toHaveLength(2));
    const after = railKeys().at(-1);
    expect(before).toEqual([PEOPLE_RAIL_KEY, 'pros', 'me', false, 'personal', 'me']);
    expect(after).toEqual([PEOPLE_RAIL_KEY, 'pros', 'me', false, 'business', 'biz-me']);
    expect(callsTo('get_courses_people_rail')[1]).toEqual({ p_kind: 'pros', p_limit: 30, p_actor_type: 'business', p_actor_id: 'biz-me' });
    // That account already follows all four: no + anywhere.
    await waitFor(() => expect(view.container.querySelector('.people-plus')).toBeNull());
  });
  it('signed out neither input is sent', async () => {
    f.user = null;
    await mount();
    expect(callsTo('get_courses_people_rail')).toEqual([{ p_kind: 'pros', p_limit: 30 }]);
    expect(railKeys().at(-1)).toEqual([PEOPLE_RAIL_KEY, 'pros', null, false, null, null]);
  });
  it('a row with a blank name is not rendered, and the order is the server\'s', async () => {
    rails([person('a', { name: 'Zed' }), person('b', { name: '' }), person('c', { name: '   ' }), person('d', { name: null }), person('e', { name: 'Alpha' }), person('g', { name: 'Mid' })]);
    const { container } = await mount();
    expect([...container.querySelectorAll('.follow-tile-name > span')].map(el => el.textContent)).toEqual(['Zed', 'Alpha', 'Mid']);
  });
});

/* ── 6.5 guest copy ───────────────────────────────────────────────────── */
describe('6.5 the guest card for a business', () => {
  const PERSON = { kicker: 'Sign up to join in', headline: [{ text: 'Follow ' }, { text: 'Thomas', amber: true }, { text: ' and see every round they post.' }], body: 'It\u2019s free. Your likes, comments and follows start the moment you\u2019re in.' };
  it('follow with targetKind business reads "Follow {name} and see everything they post."', () => {
    const copy = guestActionCopy('follow', { firstName: 'Ashford Golf Club', targetKind: 'business' });
    expect(copy.headline).toEqual([{ text: 'Follow ' }, { text: 'Ashford Golf Club', amber: true }, { text: ' and see everything they post.' }]);
    expect(copy.headline.map(part => part.text).join('')).toBe('Follow Ashford Golf Club and see everything they post.');
    expect({ kicker: copy.kicker, body: copy.body }).toEqual({ kicker: PERSON.kicker, body: PERSON.body });
  });
  it('without it, and with person, the copy is unchanged', () => {
    expect(guestActionCopy('follow', { firstName: 'Thomas' })).toEqual(PERSON);
    expect(guestActionCopy('follow', { firstName: 'Thomas', targetKind: 'person' })).toEqual(PERSON);
    expect(guestActionCopy('follow').headline.map(part => part.text).join('')).toBe('Follow the golfers you know and see every round they post.');
  });
  it('the guest card host hands targetKind to the copy', () => {
    expect(src('src/features/guest/GuestGateHost.tsx')).toContain('targetKind: active.targetKind');
  });
});

/* ── 6.6 source guards ────────────────────────────────────────────────── */
describe('6.6 source guards over the new and changed files', () => {
  const FILES = [
    'src/components/courses/browse/clbhouzTenBand.css',
    'src/components/courses/browse/LatestHolesSection.tsx',
    'src/components/courses/browse/latestHoles.css',
    'src/components/courses/browse/CoursesPeopleRail.tsx',
    'src/components/courses/browse/coursesPeopleRail.css',
    'src/features/find-people/FollowTile.tsx',
    'src/features/find-people/follow-tiles.css',
    'src/features/guest/guestCopy.ts',
    'src/features/guest/guestGateStore.ts',
    'src/features/guest/GuestGateHost.tsx',
  ];
  const code = (path: string) => src(path).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  it.each(FILES)('%s: nothing scales or transforms on press', (path) => {
    const text = code(path);
    expect(text).not.toMatch(/active:scale|whileTap|scale\(|hover:scale/);
    for (const rule of text.matchAll(/[^{}]*:active[^{}]*\{([^}]*)\}/g)) expect(rule[1].trim()).toBe('opacity:.7;');
  });
  it.each(FILES)('%s: no font weight outside 400 to 700', (path) => {
    const weights = [...code(path).matchAll(/font-?[wW]eight\s*:\s*['"]?(\d+)/g)].map(m => Number(m[1]));
    for (const weight of weights) expect([400, 500, 600, 700]).toContain(weight);
    expect(code(path)).not.toMatch(/font-(extrabold|black)\b|font-?[wW]eight\s*:\s*['"]?(bold|bolder)/);
  });
  it('the + and the place chip carry no amber', () => {
    for (const path of ['src/components/courses/browse/coursesPeopleRail.css', 'src/components/courses/browse/latestHoles.css', 'src/components/courses/browse/CoursesPeopleRail.tsx'])
      expect(code(path)).not.toMatch(/F7931E|A\.AMBER|amber|--brand|GOLD/i);
  });
});
