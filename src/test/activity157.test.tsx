import React from 'react';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 10, 6, 12, 0) });
afterAll(() => vi.useRealTimers());
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({
  feed: null as unknown,
  markRead: vi.fn(),
  navigate: vi.fn(),
  tables: [] as string[],
  thumbs: [] as Array<{ id: string; thumbnail_image: string | null }>,
  dockShown: null as null | ((v: boolean) => void),
}));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'in', 'eq', 'neq', 'not', 'or', 'lte', 'order', 'limit', 'update']) chain[k] = () => chain;
  chain.maybeSingle = () => Promise.resolve({ data: null, error: null });
  chain.single = () => Promise.resolve({ data: null, error: null });
  chain.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: h.thumbs, error: null }).then(r);
  return {
    SUPABASE_URL: 'https://example.supabase.co',
    supabase: {
      from: (t: string) => { h.tables.push(t); return chain; },
      rpc: () => Promise.resolve({ data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null }, error: null }), getUser: () => Promise.resolve({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      channel: () => ({ on() { return this; }, subscribe() { return this; } }),
      removeChannel: () => Promise.resolve(),
    },
  };
});
vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => h.navigate }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' } }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
vi.mock('@/features/activity-v2/markNotificationRead', () => ({ markNotificationRead: (...a: unknown[]) => h.markRead(...a) }));
vi.mock('@/features/activity-v2/hooks/useActivityFeedV2', async (orig) => ({ ...(await orig<typeof import('@/features/activity-v2/hooks/useActivityFeedV2')>()), useActivityFeedV2: () => h.feed }));
vi.mock('@/features/activity-v2/hooks/useActivityRoundSummaries', async (orig) => ({ ...(await orig<typeof import('@/features/activity-v2/hooks/useActivityRoundSummaries')>()), useActivityRoundSummaries: () => new Map(), useActivityRoundPages: () => new Map() }));
vi.mock('@/hooks/useUnreadNotifications', () => ({ useUnreadNotifications: () => ({ unreadCount: 0 }) }));
vi.mock('@/features/activity-v2/hooks/useRecordsUnreadCount', () => ({ useRecordsUnreadCount: () => ({ data: 0 }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: React.ReactNode }) => <div data-testid="shell">{children}</div> }));
vi.mock('@/features/chrome-v2/PageTitle', () => ({ PageTitle: React.forwardRef(() => null) }));
vi.mock('@/features/chrome-v2/IslandBackCapsule', () => ({ IslandBackCapsule: () => null }));
vi.mock('@/features/chrome-v2/useIslandBackName', () => ({ useIslandBackName: () => {} }));
vi.mock('@/features/chrome-v2/leftOverride', () => ({ useSetChromeLeftSlot: () => {} }));
vi.mock('@/features/chrome-v2/IslandDock', () => ({ IslandDock: ({ children, onShownChange }: { children: (s: boolean) => React.ReactNode; onShownChange?: (v: boolean) => void }) => { h.dockShown = onShownChange ?? null; return <div data-testid="island-dock">{children(true)}</div>; } }));
vi.mock('@/features/tourhub/_shared/DockBlur', () => ({ DockBlur: ({ visible, rowHeight, zIndex }: { visible: boolean; rowHeight: number; zIndex: number }) => <div data-testid="dock-blur" data-visible={String(visible)} data-row={rowHeight} data-z={zIndex} /> }));
vi.mock('@/features/activity-v2/components/FriendRequestsRail', () => ({ FriendRequestsRail: () => null }));
vi.mock('@/features/social-suggestions/SuggestedGolfersBlock', () => ({ SuggestedGolfersBlock: () => null }));
vi.mock('@/features/social-suggestions/NobodySawThatRound', () => ({ NobodySawThatRound: () => null }));
vi.mock('@/features/activity-v2/components/FeaturedMomentCard', () => ({ FeaturedMomentCard: () => null, pickFeaturedRow: () => null }));
vi.mock('@/features/activity-v2/components/ActivityActionsSheet', () => ({ ActivityActionsSheet: () => null }));

import { burstOpenOrder, burstSegments, segmentRows } from '@/features/activity-v2/activityFoldRules';
import { ActivityBurstRow } from '@/features/activity-v2/components/ActivityBurstRow';
import { LedgerRow, revoiceStreak } from '@/features/activity-v2/components/LedgerRow';
import { ActivityPageV2 } from '@/features/activity-v2/ActivityPageV2';
import { streakLabel } from '@/lib/gam/visuals';
import { Z } from '@/config/zIndex';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

let seq = 0;
function row(o: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 {
  seq += 1;
  return { notif_id: `n${seq}`, notif_type: 'like', created_at: new Date(Date.now() - 3600e3).toISOString(), is_read: true, message: 'Actor liked your post.', title: null, entity_id: null, entity_type: null, data: null, actor_user_id: 'u1', actor_username: 'actor', actor_display_name: 'Actor', actor_avatar_url: null, actor_kind: 'personal', actor_route_id: 'u1', liker_avatar_urls: [], target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null, ...o } as ActivityFeedRowV2;
}
const review = (actor: string, course: string, rating: number | null, o: Partial<ActivityFeedRowV2> = {}) =>
  row({ notif_type: 'friend_course_review', actor_user_id: actor, actor_route_id: actor, actor_display_name: `Name ${actor}`, message: `Name ${actor} reviewed ${course}.`, entity_type: 'course', entity_id: `c-${course}`, data: { course_name: course, course_id: `c-${course}`, ...(rating != null ? { rating: String(rating) } : {}) }, ...o });
const follow = (actor: string, o: Partial<ActivityFeedRowV2> = {}) => row({ notif_type: 'follow', actor_user_id: actor, actor_route_id: actor, actor_display_name: actor, message: `${actor} started following you`, ...o });
const round = (o: Partial<ActivityFeedRowV2> = {}) => row({ notif_type: 'new_post', data: { is_round: true, whs_score_id: `s${seq}` }, entity_type: 'post', entity_id: 'p', ...o });
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const mount = (node: React.ReactNode) => render(<QueryClientProvider client={qc()}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
const feedOf = (rows: ActivityFeedRowV2[], o: Record<string, unknown> = {}) => ({ data: { pages: [rows] }, isLoading: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn(), ...o });

afterEach(() => { cleanup(); h.feed = null; h.markRead.mockReset(); h.navigate.mockReset(); h.tables = []; h.thumbs = []; h.dockShown = null; });

describe('(a) LedgerRow geometry', () => {
  it('takes the round row grammar', () => {
    const { container } = mount(<LedgerRow row={row()} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.padding).toBe('12px 16px');
    expect(el.style.gap).toBe('12px');
    const sentence = el.querySelector('[data-activity-sentence]') as HTMLElement;
    expect(sentence.style.fontSize).toBe('14.5px');
    expect(sentence.style.fontWeight).toBe('400');
    expect(sentence.style.lineHeight).toBe('1.4');
    const name = Array.from(sentence.querySelectorAll('span')).find((s) => s.textContent === 'Actor' && s.style.fontWeight) as HTMLElement;
    expect(name.style.fontWeight).toBe('600');
    const time = el.querySelector('[data-activity-time]') as HTMLElement;
    expect(time.style.fontSize).toBe('12.5px');
    expect(time.style.marginTop).toBe('3px');
  });
});

describe('(b) burstSegments', () => {
  it('folds 3+ same-actor reviews and not 2', () => {
    const three = [review('m', 'A', 9), review('m', 'B', 8), review('m', 'C', 7)];
    expect(burstSegments(three).map((s) => s.kind)).toEqual(['burst']);
    expect(burstSegments(three.slice(0, 2)).every((s) => s.kind === 'row')).toBe(true);
    const mixed = [review('m', 'A', 9), review('j', 'B', 8), review('m', 'C', 7)];
    expect(burstSegments(mixed).every((s) => s.kind === 'row')).toBe(true);
  });
  it('folds 3+ follows across actors at the newest position; others keep their place; unread folds', () => {
    const other = row();
    const rows = [other, follow('a', { is_read: false }), review('j', 'X', 8), follow('b'), follow('c')];
    const segs = burstSegments(rows);
    expect(segs.map((s) => s.kind)).toEqual(['row', 'burst', 'row']);
    const b = segs[1] as Extract<(typeof segs)[number], { kind: 'burst' }>;
    expect(b.burst).toBe('follow');
    expect(b.rows.map((r) => r.actor_user_id)).toEqual(['a', 'b', 'c']);
  });
  it('folds nothing when disabled (Mentions/Records)', () => {
    expect(burstSegments([follow('a'), follow('b'), follow('c')], false).every((s) => s.kind === 'row')).toBe(true);
  });
  it('leaves the round fold unchanged and still excludes unread rounds', () => {
    const rounds = [round(), round(), round(), round({ is_read: false })];
    const segs = burstSegments(segmentRows(rounds, true));
    expect(segs.map((s) => s.kind)).toEqual(['fold', 'row']);
  });
  it('does not fold on the Mentions chip in the page', () => {
    h.feed = feedOf([follow('a'), follow('b'), follow('c')]);
    mount(<ActivityPageV2 />);
    fireEvent.click(screen.getAllByText('Mentions')[0]);
    expect(screen.queryByTestId('activity-burst-row')).toBeNull();
  });
});

describe('(c) ActivityBurstRow', () => {
  const scores = [8.1, 9.6, 7.0, 9.6, 8.8, 7.5, 8.0, 9.1, 6.9, 8.4, null];
  const rows = scores.map((s, i) => review('max', `Course ${i}`, s));
  it('reads the review burst', () => {
    mount(<ActivityBurstRow burst="review" rows={rows} onOpen={vi.fn()} />);
    const el = screen.getByTestId('activity-burst-row');
    expect(el).toHaveTextContent('reviewed 11 courses');
    expect(el.querySelector('[data-activity-time]')).toHaveTextContent('Top rated: Course 1 9.6 · ');
    expect(el.querySelectorAll('[data-burst-photo]')).toHaveLength(5);
    expect(el.querySelector('[data-burst-more]')).toHaveTextContent('+6');
    expect(el).toHaveTextContent('See all 11 ›');
  });
  it('reads follow bursts of 3 and of 5', () => {
    mount(<ActivityBurstRow burst="follow" rows={[follow('A'), follow('B'), follow('C')]} onOpen={vi.fn()} />);
    expect(screen.getByTestId('activity-burst-row')).toHaveTextContent('A, B and C started following you');
    cleanup();
    mount(<ActivityBurstRow burst="follow" rows={['A', 'B', 'C', 'D', 'E'].map((a) => follow(a))} onOpen={vi.fn()} />);
    expect(screen.getByTestId('activity-burst-row')).toHaveTextContent('A, B and 3 others started following you');
    expect(screen.getByTestId('activity-burst-stack').children).toHaveLength(3);
  });
  it('orders opened rows: score desc, ties newest, unscored last; follows newest first', () => {
    const ordered = burstOpenOrder('review', rows).map((r) => r.data?.course_name);
    expect(ordered.slice(0, 3)).toEqual(['Course 1', 'Course 3', 'Course 7']);
    expect(ordered[ordered.length - 1]).toBe('Course 10');
    const f = [follow('A'), follow('B'), follow('C')];
    expect(burstOpenOrder('follow', f)).toEqual(f);
  });
  it('opens in place without navigating or marking read, and Show less closes', () => {
    h.feed = feedOf([follow('A'), follow('B'), follow('C')]);
    mount(<ActivityPageV2 />);
    fireEvent.click(screen.getByTestId('activity-burst-row'));
    expect(h.navigate).not.toHaveBeenCalled();
    expect(h.markRead).not.toHaveBeenCalled();
    expect(screen.queryByTestId('activity-burst-row')).toBeNull();
    expect(screen.getAllByLabelText(/Follow back/)).toHaveLength(3);
    fireEvent.click(screen.getByText('Show less'));
    expect(screen.getByTestId('activity-burst-row')).toBeTruthy();
  });
});

describe('(d) review rows', () => {
  it('scores from target_review_rating, else data.rating; course bold; no trailing stop', () => {
    const { container } = mount(<LedgerRow row={review('j', 'Littlestone', 8.7, { target_review_rating: 9.2 })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(container.querySelector('[data-activity-rating]')).toHaveTextContent('9.2');
    cleanup();
    const { container: c2 } = mount(<LedgerRow row={review('j', 'Littlestone', 8.7, { created_at: new Date(Date.now() - 86400e3).toISOString() })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(c2.querySelector('[data-activity-time]')).toHaveTextContent('Rated 8.7 · 1d');
    const course = Array.from(c2.querySelectorAll('span')).find((s) => s.textContent === 'Littlestone') as HTMLElement;
    expect(course.style.fontWeight).toBe('600');
    expect(c2.textContent).not.toMatch(/Littlestone\./);
  });
  it('photo keyed on data.course_id, falls back to target_course_image, else none', () => {
    const r = review('j', 'L', 8);
    const thumbs = new Map([['c-L', 'https://img/thumb.jpg']]);
    const { container } = mount(<LedgerRow row={r} courseThumbs={thumbs} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect((container.querySelector('[data-activity-course-photo]') as HTMLElement).style.backgroundImage).toContain('thumb.jpg');
    cleanup();
    const { container: c2 } = mount(<LedgerRow row={{ ...r, target_course_image: 'https://img/fallback.jpg' }} courseThumbs={new Map()} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect((c2.querySelector('[data-activity-course-photo]') as HTMLElement).style.backgroundImage).toContain('fallback.jpg');
    cleanup();
    const { container: c3 } = mount(<LedgerRow row={r} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(c3.querySelector('[data-activity-course-photo]')).toBeNull();
    expect(c3.firstElementChild?.children).toHaveLength(2);
  });
  it('makes one thumbnail read for the page', async () => {
    h.thumbs = [{ id: 'c-A', thumbnail_image: 'https://img/a.jpg' }];
    h.feed = feedOf([review('m', 'A', 9), review('m', 'B', 8), review('m', 'C', 7), review('j', 'D', 6), row({ notif_type: 'crown_taken', actor_user_id: null, message: 'You took the crown', data: { course_id: 'c-E', course_name: 'E' } })]);
    mount(<ActivityPageV2 />);
    await waitFor(() => expect(h.tables.filter((t) => t === 'golf_courses')).toHaveLength(1));
    await waitFor(() => expect(document.querySelector('[data-burst-photo]')?.getAttribute('style')).toContain('a.jpg'));
  });
});

describe('(e) records', () => {
  it('re-voices every streakLabel key and leaves unknown keys', () => {
    for (const key of Object.keys(streakLabel)) {
      expect(revoiceStreak(`Your ${key} streak ended at 2`, key)).toBe(`Your ${(streakLabel as Record<string, string>)[key].toLowerCase()} ended at 2`);
    }
    expect(revoiceStreak('Your birdie_round streak ended at 2', 'birdie_round')).toBe('Your birdie-round streak ended at 2');
    expect(revoiceStreak('Your mystery streak ended', 'mystery')).toBe('Your mystery streak ended');
  });
  it('streak rows render the label; game rows with course_id carry the photo', () => {
    const { container } = mount(<LedgerRow row={row({ notif_type: 'streak_broken', actor_user_id: null, message: 'Your sub_80 streak ended at 3', data: { streak_type: 'sub_80' } })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(container).toHaveTextContent('Your sub-80 streak ended at 3');
    cleanup();
    const { container: c2 } = mount(<LedgerRow row={row({ notif_type: 'crown_taken', actor_user_id: null, message: 'You took the crown', data: { course_id: 'c9', course_name: 'Nine' } })} courseThumbs={new Map([['c9', 'https://img/nine.jpg']])} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect((c2.querySelector('[data-activity-course-photo]') as HTMLElement).style.backgroundImage).toContain('nine.jpg');
  });
});

describe('(f) docked chips', () => {
  it('renders DockBlur outside the dock, visible only when docked', async () => {
    h.feed = feedOf([row()]);
    mount(<ActivityPageV2 />);
    const blur = screen.getByTestId('dock-blur');
    expect(within(screen.getByTestId('island-dock')).queryByTestId('dock-blur')).toBeNull();
    expect(blur.dataset.visible).toBe('false');
    expect(blur.dataset.row).toBe('34');
    expect(blur.dataset.z).toBe(String(Z.header - 2));
    React.act(() => h.dockShown?.(true));
    await waitFor(() => expect(screen.getByTestId('dock-blur').dataset.visible).toBe('true'));
  });
});

describe('(g) empty and error', () => {
  it('styles the empty state', () => {
    h.feed = feedOf([]);
    mount(<ActivityPageV2 />);
    const el = document.querySelector('[data-activity-state="empty"]') as HTMLElement;
    expect(el.style.padding).toBe('56px 32px');
    const [title, line] = Array.from(el.children) as HTMLElement[];
    expect(title.style.fontSize).toBe('17px');
    expect(title.style.letterSpacing).toBe('-0.02em');
    expect(line.style.fontSize).toBe('13.5px');
    expect(line.style.marginTop).toBe('6px');
  });
  it('styles the error state and Try again refetches', () => {
    const refetch = vi.fn();
    h.feed = feedOf([], { data: undefined, isError: true, refetch });
    mount(<ActivityPageV2 />);
    const el = document.querySelector('[data-activity-state="error"]') as HTMLElement;
    expect(el).toHaveTextContent('Couldn’t load your activity');
    const btn = within(el).getByRole('button', { name: 'Try again' });
    expect(btn.style.borderRadius).toBe('12px');
    expect(btn.style.padding).toBe('10px 18px');
    expect(btn.style.background).toBe('transparent');
    fireEvent.click(btn);
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
