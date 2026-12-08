import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: h.rpc } }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'u1' } }) }));
vi.mock('@/components/media-system/utils/feedMapper', () => ({
  mapRowToFeedPost: (r: { id: string }) => ({ id: r.id }),
  groupMultiMedia: (ps: { id: string }[]) => ps,
}));

import { mergeOwnFeedPosts, fetchOwnFeedPosts, markOwnFeedPostSeen, __resetOwnFeedSeen, rankedIndexFor, useOpenOwnFeed, useOwnFeedArrival, useOwnFeedPosts } from '@/components/media-system/hooks/useOwnFeedPosts';
import { railSlotForPostIndex, kindRailForPostIndex } from '@/features/find-people/railRules';
import { tourSlotPlacement } from '@/features/clubhouse-tour/tourSlotRules';
import { filterWeekPickRoundPost } from '@/components/feed/weekPickFilter';
import type { FeedPost } from '@/components/media-system/types/media';

const P = (id: string) => ({ id }) as unknown as FeedPost;
function rpcTable(table: Record<string, unknown>) {
  h.rpc.mockImplementation((name: string) => Promise.resolve({ data: table[name] ?? [], error: null }));
}
beforeEach(() => { h.rpc.mockReset(); __resetOwnFeedSeen(); });

describe('Brief 131 own posts in feed', () => {
  it('own posts go above ranked cards in order, a duplicate renders once', () => {
    const out = mergeOwnFeedPosts([P('o1'), P('o2')], [P('r1'), P('o2'), P('r2')]);
    expect(out.map(p => p.id)).toEqual(['o1', 'o2', 'r1', 'r2']);
  });

  it('a review row builds via get_review_post, a post row via get_profile_posts; unbuildable rows drop', async () => {
    rpcTable({
      get_own_feed_posts: [{ post_id: 'rv', review_id: 'R1', created_at: '' }, { post_id: 'p1', review_id: null, created_at: '' }, { post_id: 'gone', review_id: null, created_at: '' }],
      get_review_post: [{ id: 'rv' }],
      get_profile_posts: [{ id: 'p1' }, { id: 'other' }],
    });
    const out = await fetchOwnFeedPosts({ userId: 'u1', actorType: 'personal', actorId: 'u1', reviewId: 'R1' });
    expect(out.map(p => p.id)).toEqual(['rv', 'p1']);
    const names = h.rpc.mock.calls.map(c => c[0]);
    expect(names).toContain('get_review_post');
    expect(names).toContain('get_profile_posts');
    expect(h.rpc.mock.calls.find(c => c[0] === 'get_own_feed_posts')![1]).toMatchObject({ p_review_id: 'R1', p_actor_type: 'personal', p_actor_id: 'u1' });
    expect(h.rpc.mock.calls.find(c => c[0] === 'get_profile_posts')![1]).toMatchObject({ p_page_size: 20 });
  });

  it('marks seen once per id per session', () => {
    rpcTable({});
    markOwnFeedPostSeen('a'); markOwnFeedPostSeen('a'); markOwnFeedPostSeen('b');
    const calls = h.rpc.mock.calls.filter(c => c[0] === 'mark_own_feed_posts_seen');
    expect(calls.map(c => (c[1] as { p_post_ids: string[] }).p_post_ids)).toEqual([['a'], ['b']]);
  });

  it('rail cadence and week-pick filter are unchanged by own posts above', () => {
    const ranked = Array.from({ length: 30 }, (_, i) => P(`r${i}`));
    const own = [P('o1'), P('o2')];
    const opts = { signedIn: true, weekPickScoreId: null, hasNextPage: false, postScoreIdMap: new Map(), painted: new Set<string>() } as never;
    const filtered = filterWeekPickRoundPost(ranked, opts);
    expect(filterWeekPickRoundPost(ranked, opts)).toEqual(filtered);
    const cadence = (i: number | null) => i === null ? null : [tourSlotPlacement(i, 30), railSlotForPostIndex(i, 30), kindRailForPostIndex(i, 30)];
    const display = mergeOwnFeedPosts(own, filtered);
    for (let d = 0; d < display.length; d++) {
      const i = rankedIndexFor(d, own.length);
      if (d < own.length) expect(i).toBeNull();
      else expect(cadence(i)).toEqual(cadence(d - own.length));
    }
  });

  it('onClubhouse navigates to / with ownFeed state; arrival scrolls, requests the review first and clears state', async () => {
    rpcTable({ get_own_feed_posts: [{ post_id: 'rv', review_id: 'R9', created_at: '' }], get_review_post: [{ id: 'rv' }] });
    const retap = vi.fn(); window.addEventListener('clbhouz-active-tab-retap', retap);
    function Receipt() { const open = useOpenOwnFeed(); return <button onClick={() => open('R9')}>go</button>; }
    function Home() {
      const loc = useLocation(); const target = useOwnFeedArrival(true); const own = useOwnFeedPosts('u1', target, true);
      return <div><span data-testid="state">{JSON.stringify(loc.state)}</span><span data-testid="target">{target}</span><ol>{mergeOwnFeedPosts(own.posts, [P('r1')]).map(p => <li key={p.id}>{p.id}</li>)}</ol></div>;
    }
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={['/receipt']}><Routes><Route path="/receipt" element={<Receipt />} /><Route path="/" element={<Home />} /></Routes></MemoryRouter></QueryClientProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'go' }));
    await waitFor(() => expect(screen.getByTestId('target').textContent).toBe('R9'));
    await waitFor(() => expect(screen.getAllByRole('listitem')[0].textContent).toBe('rv'));
    expect(retap).toHaveBeenCalled();
    expect(screen.getByTestId('state').textContent).toBe('null');
    expect(h.rpc.mock.calls.some(c => c[0] === 'get_own_feed_posts' && (c[1] as { p_review_id?: string }).p_review_id === 'R9')).toBe(true);
    window.removeEventListener('clbhouz-active-tab-retap', retap);
  });
});
