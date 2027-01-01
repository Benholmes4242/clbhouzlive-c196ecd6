// Brief 287 — guest fixes from Ben's phone test (1 Jan 2027): "Sign up to join in"; a guest's like,
// comment or follow opens the join card at the tap with nothing moving on screen; the comments sheet
// never opens for a guest; the card stacks above whatever is open; Who to follow shows its pictures.
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({
  user: { id: 'guest', is_anonymous: true } as { id: string; is_anonymous?: boolean } | null,
  rpc: vi.fn(),
  mutateAsync: vi.fn(),
  likeMutate: vi.fn(),
  track: vi.fn(),
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }), Trans: () => null }));
vi.mock('@/features/guest/guestConfig', () => ({ GUEST_BROWSING_ENABLED: true, guestEnabledForHost: () => true }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: h.rpc, from: () => ({ insert: () => Promise.resolve({ error: null }) }), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } },
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.user }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { id: 'guest', type: 'personal' }, availableActors: [] }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutateAsync: h.mutateAsync, mutate: vi.fn(), isPending: false }) }));
vi.mock('@/components/media-system/hooks/useLikeMutation', () => ({ useLikeMutation: () => ({ mutate: h.likeMutate }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => true, isGuestUser: () => true }));
// The guest gate reads the session mirror; make this test's session a guest.
vi.mock('@/features/guest/guestGateStore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/guest/guestGateStore')>();
  return { ...actual, getGuestUser: () => ({ id: 'guest', is_anonymous: true }) };
});
vi.mock('@/features/find-people/usePeopleSuggestions', () => ({
  usePeopleSuggestions: () => ({ data: ['ben', 'billy', 'andrew'].map((id) => ({ user_id: id, display_name: `${id[0].toUpperCase()}${id.slice(1)} Golfer`, username: id, profile_photo_url: null, reason_type: 'popular', reason_club_name: null, reason_course_name: null, reason_date: null, mutual_count: null, recent_rounds: null, rounds_total: 12, handicap_index: 4, is_verified: false })) }),
  useBusinessSuggestions: () => ({ data: [] }),
}));
vi.mock('@/features/find-people/usePeopleToFollowByKind', () => ({ usePeopleToFollowByKind: () => ({ data: [] }) }));

import { guestActionCopy } from '@/features/guest/guestCopy';
import { getGuestCardRequest, resetGuestGateState, openGuestCard } from '@/features/guest/guestGateStore';
import { guestCardLayers, topOpenOverlayZ } from '@/features/guest/guestStacking';
import { claimLayer, resetOverlayLayersForTests } from '@/lib/overlayLayers';
import { GuestGateHost } from '@/features/guest/GuestGateHost';
import { useClubhouseLikes } from '@/components/clubhouse/hooks/useClubhouseLikes';
import { WhoToFollowRail, resetWhoToFollowRailSessionForTests } from '@/features/find-people/WhoToFollowRail';
import { useFollowTileMedia } from '@/features/find-people/useFollowTileMedia';
import { useSuggestionCoversQuery } from '@/features/find-people/useSuggestionCovers';
import { invalidateProMembers } from '@/features/pro-verification/proMembersCache';
import type { FeedPost } from '@/components/media-system/types/media';

const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const text = (parts: { text: string }[]) => parts.map((p) => p.text).join('');
function Wrapper({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return <QueryClientProvider client={client}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
}

beforeEach(() => {
  resetGuestGateState(); resetOverlayLayersForTests(); resetWhoToFollowRailSessionForTests(); invalidateProMembers();
  h.user = { id: 'guest', is_anonymous: true };
  h.rpc.mockReset().mockImplementation((name: string) => Promise.resolve({ error: null, data: name === 'get_suggestion_covers' ? [{ id: 'ben', kind: 'person', cover_url: 'https://media.clbhouz.co.uk/ben-cover.jpg' }] : [] }));
  h.mutateAsync.mockReset(); h.likeMutate.mockReset(); h.track.mockReset();
});
afterEach(() => { cleanup(); vi.useRealTimers(); document.body.querySelectorAll('[data-test-overlay]').forEach((el) => el.remove()); });

describe('Brief 287 — the card\'s words', () => {
  it('K1 the kicker reads "Sign up to join in", in the copy and every locale', () => {
    for (const action of ['like', 'comment', 'follow', 'post', 'message', 'friend', 'save', 'view_profile', 'other'] as const) {
      expect(guestActionCopy(action).kicker, action).toBe('Sign up to join in');
    }
    for (const loc of ['en', 'de', 'es', 'ja', 'ko', 'en-XA']) {
      const json = read(`locales/${loc}/common.json`);
      expect(json, loc).toContain('"joinInKicker": "Sign up to join in"');
      expect(json, loc).not.toContain('Join to join in');
    }
  });
  it('K2 with no name the line reads naturally, never "them’s"', () => {
    expect(text(guestActionCopy('comment').headline)).toBe('Celebrate this post and leave a comment.');
    expect(text(guestActionCopy('like', { postKind: 'round' }).headline)).toBe('Celebrate this round and leave a comment.');
    expect(text(guestActionCopy('like', { postKind: 'review' }).headline)).toBe('Celebrate this review and leave a comment.');
    expect(text(guestActionCopy('follow').headline)).toBe('Follow the golfers you know and see every round they post.');
    expect(text(guestActionCopy('follow', { targetKind: 'business' }).headline)).toBe('Follow the clubs and businesses you know and see everything they post.');
    expect(text(guestActionCopy('message').headline)).toBe('Message golfers directly.');
    expect(text(guestActionCopy('friend').headline)).toBe('Add your friends and see each other’s rounds.');
    expect(text(guestActionCopy('view_profile').headline)).toBe('See every golfer’s posts, courses, rounds and handicap.');
    for (const a of ['like', 'comment', 'follow', 'message', 'friend', 'view_profile'] as const) expect(text(guestActionCopy(a).headline)).not.toMatch(/\bthem\b/);
  });
  it('K3 with a name, nothing changes', () => {
    expect(guestActionCopy('comment', { firstName: 'Max', postKind: 'review' }).headline).toEqual([{ text: 'Celebrate ' }, { text: 'Max', amber: true }, { text: '’s review and leave a comment.' }]);
    expect(text(guestActionCopy('follow', { firstName: 'Billy' }).headline)).toBe('Follow Billy and see every round they post.');
  });
});

describe('Brief 287 — the card sits on top of whatever is open', () => {
  it('S1 on a plain page it keeps its usual layers, under the nav', () => {
    expect(guestCardLayers({ shade: 98, card: 99 }, -Infinity)).toEqual({ shade: 98, card: 99 });
    expect(guestCardLayers({ shade: 98, card: 99 }, 100)).toEqual({ shade: 98, card: 99 });
  });
  it('S2 over the fullscreen viewer (a claimed layer) it goes just above it', () => {
    const viewer = claimLayer(200);
    expect(topOpenOverlayZ()).toBe(200);
    expect(guestCardLayers({ shade: 98, card: 99 }, topOpenOverlayZ())).toEqual({ shade: 201, card: 202 });
    viewer.release();
    const fromSheet = claimLayer(12200);
    expect(guestCardLayers({ shade: 98, card: 99 }, topOpenOverlayZ())).toEqual({ shade: 12201, card: 12202 });
    fromSheet.release();
  });
  it('S3 an open overlay portalled to body that claims nothing is seen too; hidden or empty ones are not', () => {
    const add = (z: number, opts: { hidden?: boolean; size?: number } = {}) => {
      const el = document.createElement('div');
      el.setAttribute('data-test-overlay', '');
      el.style.position = 'fixed'; el.style.zIndex = String(z);
      if (opts.hidden) el.style.display = 'none';
      el.getBoundingClientRect = () => ({ width: opts.size ?? 390, height: opts.size ?? 600, top: 0, left: 0, right: 390, bottom: 600, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
      document.body.appendChild(el);
      return el;
    };
    add(1300);
    add(9000, { hidden: true });
    add(9500, { size: 0 });
    expect(topOpenOverlayZ()).toBe(1300);
    expect(guestCardLayers({ shade: 98, card: 99 }, topOpenOverlayZ())).toEqual({ shade: 1301, card: 1302 });
  });
  it('S4 the host draws the card above an open viewer', () => {
    const viewer = claimLayer(200);
    render(<MemoryRouter><GuestGateHost /></MemoryRouter>);
    act(() => openGuestCard({ kind: 'action', surface: null, action: 'like', firstName: 'Max' }));
    expect((document.querySelector('[data-guest-gate-card]') as HTMLElement).style.zIndex).toBe('202');
    expect((document.querySelector('[data-guest-gate-shade]') as HTMLElement).style.zIndex).toBe('201');
    expect(document.querySelector('[data-guest-gate-card]')?.textContent).toContain('Sign up to join in');
    viewer.release();
  });
});

describe('Brief 287 — likes ask to sign up at the tap, with nothing moving', () => {
  const post = { id: 'p1', displayName: 'Max Ranson', isLikedByMe: false, likeCount: 1, isReview: true } as unknown as FeedPost;
  it('L1 the feed and viewer like path opens the card naming them; no heart, no count, no write', () => {
    const { result } = renderHook(() => useClubhouseLikes({ userId: 'guest', activeActor: { id: 'guest', type: 'personal' } }), { wrapper: Wrapper });
    act(() => result.current.handleLike(post));
    expect(h.likeMutate).not.toHaveBeenCalled();
    expect(getGuestCardRequest()).toMatchObject({ kind: 'action', action: 'like', firstName: 'Max', postKind: 'review' });
    expect(result.current.getActiveLikeState(post)).toEqual({ isLiked: false, count: 1 });
  });
  it('L2 every other like path gates before its own optimistic step', () => {
    const viewer = read('components/fullscreen-feed/useViewerEngagement.ts');
    expect(viewer.indexOf("gateGuestActionNow('like'")).toBeGreaterThan(-1);
    expect(viewer.indexOf("gateGuestActionNow('like'")).toBeLessThan(viewer.indexOf('setOverrides((prev) => new Map(prev).set(rid'));
    const reactions = read('components/explore-tab-new/courseled/hooks/useContentReactions.ts');
    expect(reactions.indexOf("if (id && gateGuestActionNow('like'")).toBeLessThan(reactions.indexOf('mutation.mutate({ type, id, mine'));
    const reviews = read('components/courses/course-detail/CourseReviewsTab.tsx');
    expect(reviews.indexOf("if (gateGuestActionNow('like', { postKind: 'review' })) return null;")).toBeLessThan(reviews.indexOf('queryClient.setQueriesData<CourseReview[]>(reviewListFilter(courseId)'));
    const loop = read('components/loop-tab/LoopCard.tsx');
    expect(loop.indexOf("gateGuestActionNow('like'")).toBeLessThan(loop.indexOf('likeMutation.mutate({'));
    const chrome = read('components/fullscreen-feed/ImmersiveFullscreenChrome.tsx');
    expect(chrome).toContain("const handleLikePill = () => { if (gateGuestAction('like', guestCtx)) return; onLike(activePost); };");
    expect(chrome).toContain('<Pill pill="like" onClick={handleLikePill}');
  });
});

describe('Brief 287 — comments: a guest gets the card, never the sheet', () => {
  it('C1 every comment door on a feed card, the rail, the tour slot and the viewer gates first', () => {
    expect(read('components/feed/FeedCard.tsx')).toContain("if (!gateGuestActionNow('comment', guestCtx)) onCommentProp(p, a, s);");
    expect(read('components/feed/FeedActionRail.tsx')).toContain("if (!gateGuestAction('comment', { firstName: creatorFirstName })) onComment();");
    expect(read('features/clubhouse-tour/TourSlot.tsx')).toContain("guest('comment', () => { if (post) onComment(post, source); })");
    expect(read('components/fullscreen-feed/ImmersiveFullscreenChrome.tsx')).toContain("const handleCommentPill = () => { if (gateGuestAction('comment', guestCtx)) return;");
  });
  it('C2 the sheet itself, opened from anywhere, draws nothing for a guest: it closes and asks to sign up', async () => {
    const { CommentsSheetV2 } = await import('@/features/comments-v2/CommentsSheetV2');
    const onClose = vi.fn();
    const view = render(<CommentsSheetV2 isOpen onClose={onClose} targetType="round" targetId="r1" />, { wrapper: Wrapper });
    expect(view.container.innerHTML).toBe('');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(getGuestCardRequest()).toMatchObject({ kind: 'action', action: 'comment', postKind: 'round' });
  });
});

describe('Brief 287 — follows: the card at the tap, the button and the card stay put', () => {
  it('F1 tapping Follow in Who to follow opens the card naming them; the button stays Follow and the card stays', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<WhoToFollowRail slot={1} />, { wrapper: Wrapper });
    const tileOf = (name: string) => screen.getByText(name).closest('.follow-tile') as HTMLElement;
    await waitFor(() => expect(tileOf('Ben Golfer')).toBeTruthy());
    const button = Array.from(tileOf('Ben Golfer').querySelectorAll('button')).find((b) => b.textContent === 'Follow')!;
    fireEvent.click(button);
    expect(getGuestCardRequest()).toMatchObject({ kind: 'action', action: 'follow', firstName: 'Ben', targetKind: 'person' });
    expect(h.mutateAsync).not.toHaveBeenCalled();
    expect(button.textContent).toBe('Follow');
    await act(async () => { vi.advanceTimersByTime(5000); });
    expect(screen.getByText('Ben Golfer')).toBeTruthy();
    expect((tileOf('Ben Golfer') as HTMLElement).style.opacity).toBe('1');
  });
  it('F2 every follow button that moves its own state first asks a guest at the tap', () => {
    for (const [file, marker] of [
      ['features/find-people/WhoToFollowRail.tsx', 'setFollowed(!prev);'],
      ['components/clubhouse/FriendsEmptyState.tsx', 'setSessionFollows((prev)'],
      ['features/social-lists-v2/rowParts.tsx', 'setOptimistic(!prev);'],
      ['features/explore-magazine/watch/CreatorsRow.tsx', 'setFollowed(!prev);'],
      ['features/explore-magazine/watch/CreatorSpotlight.tsx', 'setFollowing(!prev);'],
      ['features/explore-magazine/watch/forYouParts.tsx', 'setLocal(!prev);'],
      ['pages/FindPeoplePage.tsx', 'markFollowed(key, !prev);'],
      ['components/explore-tab-new/FindGolfersSheet.tsx', 'following: !isFollowing'],
    ] as const) {
      const src = read(file);
      const gate = src.indexOf("gateGuestActionNow('follow'");
      expect(gate, file).toBeGreaterThan(-1);
      expect(gate, file).toBeLessThan(src.indexOf(marker));
    }
    const golfers = read('components/explore-tab-new/FindGolfersSheet.tsx');
    expect(golfers.indexOf("gateGuestActionNow('friend'")).toBeLessThan(golfers.indexOf("friend: 'requested'"));
    const people = read('pages/FindPeoplePage.tsx');
    expect(people).toContain("if (gateGuestActionNow('follow')) return; // Brief 287: Follow all asks a guest to join once");
  });
});

describe('Brief 287 — Who to follow shows its pictures to guests', () => {
  it('P1 a guest reads the covers and the latest media', async () => {
    const covers = renderHook(() => useSuggestionCoversQuery(['ben'], []), { wrapper: Wrapper });
    await waitFor(() => expect(covers.result.current.settled).toBe(true));
    expect(covers.result.current.covers.get('p:ben')).toBe('https://media.clbhouz.co.uk/ben-cover.jpg');
    const media = renderHook(() => useFollowTileMedia(['ben'], []), { wrapper: Wrapper });
    await waitFor(() => expect(media.result.current.settled).toBe(true));
    expect(h.rpc).toHaveBeenCalledWith('get_follow_tile_media', { p_user_ids: ['ben'], p_business_ids: [] });
  });
  it('P2 the rail draws the cover behind the card for a guest', async () => {
    render(<WhoToFollowRail slot={1} />, { wrapper: Wrapper });
    await waitFor(() => expect(screen.getByText('Ben Golfer').closest('[data-follow-tile-source]')?.getAttribute('data-follow-tile-source')).toBe('cover'));
    expect(screen.getByText('Ben Golfer').closest('.follow-tile')?.querySelector('.follow-tile-image')?.getAttribute('src')).toBe('https://media.clbhouz.co.uk/ben-cover.jpg');
  });
});
