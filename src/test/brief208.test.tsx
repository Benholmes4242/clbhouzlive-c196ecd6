/**
 * BRIEF 208 — ten fixes from Ben's device pass. One group per section; each
 * numbered point that changes behaviour has at least one check. Structure and
 * rules are asserted, never translated words (the i18n mock returns
 * defaultValue or '').
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const h = vi.hoisted(() => ({
  likes: [] as any[],
  likesLoading: false,
  from: vi.fn(),
  rpc: vi.fn(async () => ({ error: null })),
  tees: [] as any[],
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: h.from, rpc: h.rpc } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' } }) }));
vi.mock('@/hooks/useBlockedUserIds', () => ({ useBlockedUserIds: () => new Set<string>() }));
vi.mock('@/context/ActiveActorContext', () => ({
  useActiveActor: () => ({
    activeActor: { id: 'viewer', type: 'personal', name: 'Ben Holmes', avatarUrl: null },
    availableActors: [{ id: 'viewer', type: 'personal', name: 'Ben Holmes', avatarUrl: null }],
  }),
}));
vi.mock('@/hooks/usePostLikes', () => ({ usePostLikes: () => ({ data: h.likes, isLoading: h.likesLoading }) }));
vi.mock('@/components/likes/LikesSheet', () => ({ LikesSheet: () => null }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: vi.fn() }) }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ assertNotGuestWrite: () => {}, GuestGatedError: class extends Error {} }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: null }) }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => ({ connected: false, noHandicap: true, trend: null }) }));
vi.mock('@/features/courses/hooks/useCourseTeeSets', () => ({ useCourseTeeSets: () => ({ data: h.tees }) }));
vi.mock('@/components/courses/course-detail/about/AboutSection', () => ({ AboutSection: ({ children }: { children: React.ReactNode }) => <section>{children}</section> }));

import { applyViewerReaction, type PostLikerEnriched } from '@/hooks/usePostLikers';
import { LikedByRow } from '@/components/likes/LikedByRow';
import { useLikeMutation } from '@/components/media-system/hooks/useLikeMutation';
import { registerLikeSubject, likeSubjectsOf, __resetLikeSubjects } from '@/lib/likeSubjects';
import { useContentReactions } from '@/components/explore-tab-new/courseled/hooks/useContentReactions';
import { isSeasonOver, isFreshStandings, isPostFinalSnapshot, finalStandingsPending } from '@/features/tourhub/components/overview-v3/seasonRecapRules';
import { finalEventCutoff, needsFinalRefresh, refreshPreviousSeasonIfStale } from '../../supabase/functions/scrape-tour-rankings/finalRefresh';
import { toast } from '@/lib/toast';
import { reactionKeys } from '@/lib/queryKeys';
import { fetchOverviewRecapCandidates } from '@/features/tourhub/components/overview-v3/useSeasonRecap';
import { pointsTitle } from '@/features/tourhub/components/overview-v3/heroHeadRules';
import { comingUpName, comingUpTitle, comingUpWhen } from '@/features/tourhub/components/overview-v3/comingUpTitleRules';
import { startsLabel, startsWithinWeek } from '@/features/tourhub/components/tourIslandRules';
import { VideoTeaser } from '@/features/video-details/VideoTeaser';
import { singleTilePadding, wizardTileSize } from '@/features/post-v2/lib/wizardTileRules';
import { teeDisplayName, teePhrase, TEE_NAME_FULL_MAX } from '@/components/courses/course-detail/about/teesRules';
import { CourseFactsAndTees } from '@/components/courses/course-detail/about/CourseFactsAndTees';

const src = (p: string) => readFileSync(`${process.cwd()}/${p}`, 'utf8');
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
const wrap = (qc: QueryClient) => ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;

const liker = (id: string, name: string, isViewer = false): PostLikerEnriched => ({
  userId: id, displayName: name, username: name.toLowerCase(), avatarUrl: null, actorType: 'personal', actorId: id,
  handicapIndex: null, businessType: null, isFollowing: false, isViewer,
});
const VIEWER = { id: 'viewer', type: 'personal' as const, userId: 'viewer', name: 'Ben Holmes', avatarUrl: null };

beforeEach(() => {
  h.likes = []; h.likesLoading = false; h.tees = [];
  h.from.mockReset(); h.rpc.mockClear(); __resetLikeSubjects();
});

/* ------------------------------------------------------------------ §1 */
describe('§1 the celebrated line follows the like button', () => {
  it('1.1 mine=true with a roster that lacks the viewer puts the viewer first', () => {
    const out = applyViewerReaction([liker('a', 'Amy')], true, VIEWER);
    expect(out.map((l) => l.actorId)).toEqual(['viewer', 'a']);
    expect(out[0].isViewer).toBe(true);
    expect(out[0].displayName).toBe('Ben Holmes');
  });

  it('1.1 mine=true with the viewer already present changes nothing', () => {
    const roster = [liker('viewer', 'Ben Holmes', true), liker('a', 'Amy')];
    expect(applyViewerReaction(roster, true, VIEWER)).toBe(roster);
  });

  it('1.1 mine=false drops a stale viewer entry; undefined leaves the roster as read', () => {
    const roster = [liker('viewer', 'Ben Holmes', true), liker('a', 'Amy')];
    expect(applyViewerReaction(roster, false, VIEWER).map((l) => l.actorId)).toEqual(['a']);
    expect(applyViewerReaction(roster, undefined, VIEWER)).toBe(roster);
  });

  it('1.1 + 1.3 with one like, an empty roster and mine=true the line is not the bare count', () => {
    const view = render(<LikedByRow postId="score-1" count={1} source="round" kind="like" mine />, { wrapper: wrap(client()) });
    expect(view.container.textContent).not.toContain('Liked by 1 golfer');
  });

  it('1.3 the bare count stands only with no readable names and no like from the viewer', () => {
    const view = render(<LikedByRow postId="score-1" count={1} source="round" kind="like" mine={false} />, { wrapper: wrap(client()) });
    expect(view.container.textContent).toContain('Liked by 1 golfer');
  });

  it('1.1 mine=false never names a viewer the roster still carries', () => {
    h.likes = [{ userId: 'viewer', displayName: 'Ben Holmes', username: 'ben', avatarUrl: null, actorType: 'personal', actorId: 'viewer' }];
    const view = render(<LikedByRow postId="p1" count={1} source="post" kind="like" mine={false} />, { wrapper: wrap(client()) });
    expect(view.container.textContent).toContain('Liked by 1 golfer');
  });

  it('1.2 the post path seeds and refreshes the round key the card reads', async () => {
    const qc = client();
    const spy = vi.spyOn(qc, 'invalidateQueries');
    registerLikeSubject('post-9', 'score-1', 'round');
    expect(likeSubjectsOf('post-9')).toEqual([{ id: 'score-1', source: 'round' }]);
    const { result } = renderHook(() => useLikeMutation(), { wrapper: wrap(qc) });
    act(() => result.current.mutate({ postId: 'post-9', userId: 'viewer', actorId: 'viewer', actorType: 'personal', isLiked: false }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const keys = spy.mock.calls.map((c) => ((c[0] as { queryKey?: unknown[] })?.queryKey ?? []).join('|'));
    expect(keys).toContain('post-likes|post-9');
    expect(keys).toContain('post-likes|score-1');
    // seeded under BOTH keys at tap time (the settle invalidation does not clear cached data)
    expect((qc.getQueryData(['post-likes', 'score-1', 'round']) as any[])[0].actorId).toBe('viewer');
    expect((qc.getQueryData(['post-likes', 'post-9', 'post']) as any[])[0].actorId).toBe('viewer');
  });

  it('1.2 a post with no recorded subject seeds only its own key', async () => {
    const qc = client();
    const { result } = renderHook(() => useLikeMutation(), { wrapper: wrap(qc) });
    act(() => result.current.mutate({ postId: 'post-1', userId: 'viewer', actorId: 'viewer', actorType: 'personal', isLiked: false }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(qc.getQueryCache().findAll({ queryKey: ['post-likes'] }).map((q) => q.queryKey.join('|'))).toEqual(['post-likes|post-1|post']);
  });

  it('1.2 every round surface passes the button state, and the feed card records its score for the post path', () => {
    const feed = src('src/components/feed/FeedCard.tsx');
    expect(feed).toContain("registerLikeSubject(post.id, postRound?.whsScoreId, 'round')");
    expect(feed).toMatch(/<LikedByRow[\s\S]{0,260}mine=\{liked\}/);
    expect(src('src/features/explore-magazine/ExploreCard.tsx')).toContain('mine={engagement!.liked}');
    expect(src('src/features/courses/_shared/scorecard/CardScorecardSheet.tsx')).toContain('engagement.likeMine');
    expect(src('src/components/posts/ReviewBottomSheet.tsx')).toContain('mine={reactionMine}');
  });
});

/* ------------------------------------------------------------------ §2 */
describe('§2 review likes', () => {
  function reactionsSetup(rows: any[], hold?: Promise<void>) {
    const insert = vi.fn(async () => { if (hold) await hold; return { error: null }; });
    const remove = vi.fn();
    const settle: { release: () => void } = { release: () => {} };
    const gate = new Promise<void>((r) => { settle.release = r; });
    h.from.mockImplementation((table: string) => ({
      select: () => ({ in: async () => { if (table === 'content_reactions') await gate; return { data: table === 'content_reactions' ? rows : [], error: null }; } }),
      insert,
      delete: () => { remove(); const chain: any = { eq: () => chain, then: (res: any) => res({ error: null }) }; return chain; },
    }));
    const qc = client();
    const view = renderHook(() => useContentReactions([{ type: 'review', id: 'rev-1' }]), { wrapper: wrap(qc) });
    return { view, insert, remove, settle, qc };
  }

  it('2.2 a tap before the reaction state settles does nothing; it is live once settled', async () => {
    const { view, insert, settle } = reactionsSetup([]);
    expect(view.result.current.isSettled).toBe(false);
    act(() => view.result.current.toggle('review', 'rev-1'));
    act(() => view.result.current.toggle('review', 'rev-1'));
    expect(insert).not.toHaveBeenCalled();
    settle.release();
    await waitFor(() => expect(view.result.current.isSettled).toBe(true));
    act(() => view.result.current.toggle('review', 'rev-1'));
    await waitFor(() => expect(insert).toHaveBeenCalledTimes(1));
  });

  it('2.1 a target outside the hook window is never toggled blind', async () => {
    const { view, insert, settle } = reactionsSetup([]);
    settle.release();
    await waitFor(() => expect(view.result.current.isSettled).toBe(true));
    act(() => view.result.current.toggle('review', 'not-loaded'));
    expect(insert).not.toHaveBeenCalled();
  });

  it('2.3 a toggle is pending until it settles', async () => {
    let free = () => {};
    const hold = new Promise<void>((r) => { free = r; });
    const { view, insert, settle } = reactionsSetup([], hold);
    settle.release();
    await waitFor(() => expect(view.result.current.isSettled).toBe(true));
    expect(view.result.current.isPending('review', 'rev-1')).toBe(false);
    act(() => view.result.current.toggle('review', 'rev-1'));
    await waitFor(() => expect(view.result.current.isPending('review', 'rev-1')).toBe(true));
    free();
    await waitFor(() => expect(view.result.current.isPending('review', 'rev-1')).toBe(false));
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it('2.4 an existing like is cleared, not added again', async () => {
    const { view, insert, remove, settle } = reactionsSetup([{ target_type: 'review', target_id: 'rev-1', user_id: 'viewer', actor_type: 'personal', actor_id: 'viewer' }]);
    settle.release();
    await waitFor(() => expect(view.result.current.stateFor('review', 'rev-1').mine).toBe(true));
    act(() => view.result.current.toggle('review', 'rev-1'));
    await waitFor(() => expect(remove).toHaveBeenCalledTimes(1));
    expect(insert).not.toHaveBeenCalled();
  });

  it('2.1–2.5 the Reviews tab: deep-linked target, settled gate, one in flight, real direction, reactions count', () => {
    const tab = src('src/components/courses/course-detail/CourseReviewsTab.tsx');
    expect(tab).toMatch(/for \(const id of \[highlightedReviewId, pendingHighlightReviewId, pendingSheetReviewId, externalHighlightReviewId\]\) if \(id\) ids\.add\(id\)/);
    expect(tab).toContain("reactions.isSettled !== false");
    expect(tab).toContain("!reactions.isPending?.('review', reviewId)");
    expect(tab).toContain("const action: 'helpful' | 'clear' = before ? 'clear' : 'helpful';");
    expect(tab).not.toContain('toggleReviewLike(reviewId, action)');
    expect(tab).toContain("reactions.stateFor('review', review.id).count");
    const row = src('src/components/courses/course-detail/reviews/reviewFlatBits.tsx');
    expect(row).toContain('const helpfulCount = likeCount ?? review.helpful_count ?? 0;');
    expect(row).toContain('!votingDisabled && !likeInert && onToggleHelpful!');
  });
});

/* ------------------------------------------------------------------ §3 */
describe('§3 a season is over only when its final event has finished', () => {
  const done = (y: number) => ({ seasonYear: y, finished: true });
  const todo = (y: number) => ({ seasonYear: y, finished: false });

  it('3.1 DP World now: 2027 in progress after 4 events is not over', () => {
    expect(isSeasonOver(2027, [done(2026), done(2027), done(2027), done(2027), done(2027), todo(2027), todo(2027)])).toBe(false);
  });
  it('3.1 DP World on 16 Nov 2026: 2026 is over, no 2027 event finished', () => {
    expect(isSeasonOver(2026, [done(2026), done(2026), todo(2027), todo(2027)])).toBe(true);
  });
  it('3.1 a later season with a finished event ends the earlier season\'s claim', () => {
    expect(isSeasonOver(2026, [done(2026), done(2027)])).toBe(false);
  });
  it('3.1 PGA in its off-season: every event of the season finished, nothing later finished', () => {
    expect(isSeasonOver(2026, [done(2026), done(2026), done(2026)])).toBe(true);
  });
  it('3.1 a mid-season gap week is mid-season', () => {
    expect(isSeasonOver(2026, [done(2026), done(2026), todo(2026)])).toBe(false);
  });
  it('3.1 an unknown season is never over', () => {
    expect(isSeasonOver(null, [done(2026)])).toBe(false);
    expect(isSeasonOver(2026, [])).toBe(false);
  });

  function tourData(pending: any[]) {
    const last = { id: 't-last', name: 'Mauritius Open', status: 'closed', event_type: 'stroke', start_date: '2026-12-10', end_date: '2026-12-13', season_id: 's-2027', season: { id: 's-2027', tour_id: 'x', tour_name: 'DP World Tour', year: 2027 } };
    h.from.mockImplementation((table: string) => {
      const chain: any = {
        select: () => chain, in: () => chain, lte: () => chain, gte: () => chain, order: () => chain,
        limit: async () => ({ data: [last], error: null }),
        then: (res: any) => res({ data: table === 'sr_tournaments' ? pending : [], error: null }),
      };
      return chain;
    });
  }
  it('3.1 the overview read marks a tour mid-season while events of that season remain', async () => {
    tourData([{ id: 'team-cup', season_id: 's-2027', status: 'scheduled', end_date: '2027-01-17' }]);
    const out = await fetchOverviewRecapCandidates('2026-12-16');
    expect(out.get('euro' as never)?.seasonOver).toBe(false);
  });
  it('3.3 with nothing left to play (cancelled events ignored) the season is over', async () => {
    tourData([{ id: 'x', season_id: 's-2027', status: 'cancelled', end_date: '2027-01-17' }]);
    const out = await fetchOverviewRecapCandidates('2026-12-16');
    expect(out.get('euro' as never)?.seasonOver).toBe(true);
  });

  it('3.2 mid-season the race head uses the leads wording, never the finished one', () => {
    const keys: string[] = [];
    const t = (key: string) => { keys.push(key); return key; };
    const rows = [{ name: 'Puig', points: 1000 }, { name: 'Smith', points: 812 }];
    pointsTitle(t as never, rows, String, false);
    pointsTitle(t as never, rows, String, true);
    pointsTitle(t as never, rows, String);
    expect(keys).toEqual(['overview.heroHead.points.leads', 'overview.heroHead.points.clear', 'overview.heroHead.points.clear']);
    keys.length = 0;
    pointsTitle(t as never, [{ name: 'A', points: 5 }, { name: 'B', points: 5 }], String, false);
    pointsTitle(t as never, [{ name: 'A', points: 5 }], String, false);
    expect(keys).toEqual(['overview.heroHead.points.levelNow', 'overview.heroHead.points.leading']);
  });

  it('3.2 the wording exists for every tour: a leader label, "After n events" and "leads by"', () => {
    const en = JSON.parse(src('src/locales/en/tourhub.json'));
    const recap = en.overview.recap;
    expect(Object.keys(recap.leaderLabel).sort()).toEqual(Object.keys(recap.championLabel).sort());
    expect(recap.leaderLabel.euro).toBe('RACE TO DUBAI LEADER');
    expect(recap.afterEvents_other).toBe('After {{count}} events');
    expect(en.overview.heroHead.points.leads_other).toBe('{{name}} leads by {{points}} points');
  });

  it('3.2 + 3.3 the card: leader with no trophy or champion styling mid-season; champion only when over', () => {
    const recap = src('src/features/tourhub/components/overview-v3/OverviewHybridRecap.tsx');
    // Addendum §13.2 widened this guard: a pending final list names nobody either.
    expect(recap).toContain("const winner = !seasonOver || pending ? null :");
    expect(recap).toMatch(/const card = leader \? \{ label: t\(`overview\.recap\.leaderLabel\.\$\{tour\}`\), name: leader\.name, sub: t\('overview\.recap\.afterEvents', \{ count: data\?\.events \?\? 0 \}\) \} : winner \?/);
    expect(recap).toContain('r.position === 1 && seasonOver ? <Trophy');
    const hero = src('src/features/tourhub/components/overview-v3/OverviewHero.tsx');
    expect(hero.match(/seasonOver=\{activeRecap\.seasonOver !== false\}/g)?.length).toBe(2);
  });
});

/* ------------------------------------------------------------------ §4 */
describe('§4 Coming up title', () => {
  const now = new Date('2026-12-16T13:00:00Z');
  it('4.1 + 4.2 Team Cup 30 days out reads the name and the date', () => {
    expect(comingUpTitle('Team Cup', '2027-01-15', now)).toBe('Team Cup starts 15 Jan');
  });
  it('4.1 an event 3 days out reads a weekday', () => {
    expect(comingUpTitle('Team Cup', '2026-12-19', now)).toBe('Team Cup starts Saturday');
    expect(comingUpWhen('2026-12-22', now)).toBe('Tuesday');
    expect(comingUpWhen('2026-12-23', now)).toBe('23 Dec');
  });
  it('4.1 the weekday span is the island\'s own rule', () => {
    for (const d of ['2026-12-16', '2026-12-22', '2026-12-23', '2026-12-10', '2027-01-15']) {
      expect(startsLabel(d, now).startsWith('Starts ') && /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)$/.test(startsLabel(d, now).slice(7))).toBe(startsWithinWeek(d, now));
    }
  });
  it('4.2 a long sponsor name shortens to its first distinctive word', () => {
    expect(comingUpName('Hero Dubai Desert Classic presented by Emirates')).toBe('Hero');
    expect(comingUpTitle('Hero Dubai Desert Classic presented by Emirates', '2027-01-21', now)).toBe('Hero starts 21 Jan');
  });
  it('4.2 a name of 18 characters or fewer is kept whole', () => {
    expect(comingUpName('The Sentry')).toBe('The Sentry');
    expect(comingUpName('Dubai Invitational')).toBe('Dubai Invitational');
  });
  it('4.2 a generic word is never the short name', () => {
    expect(comingUpName('Team Championship of the Americas')).toBe('Americas');
    expect(comingUpName('The Open Championship Invitational Classic')).toBe('The Open Championship Invitational Classic');
    for (const generic of ['Team', 'Open', 'Championship', 'Classic', 'Cup', 'Masters', 'Invitational', 'Tour']) {
      expect(comingUpName(`${generic} Somewhere Very Long Indeed`)).not.toBe(generic);
    }
  });
  it('4 the overview uses the rule', () => {
    const file = src('src/features/tourhub/components/overview-v3/OverviewHybridComingUp.tsx');
    expect(file).toContain('title={comingUpTitle(first.name, first.start_date)}');
    expect(file).not.toContain('shortTournamentToken');
  });
});

/* ------------------------------------------------------------------ §5 */
describe('§5 "more" only when something is hidden', () => {
  it('5 a course alone no longer counts as more, in the viewer or the feed card', () => {
    for (const p of ['src/components/fullscreen-feed/ImmersiveFullscreenChrome.tsx', 'src/components/feed/FeedCard.tsx']) {
      const line = src(p).split('\n').find((l) => l.includes('<VideoTeaser')) ?? '';
      expect(line).toContain('hasMore={!!(videoChapters.length || videoDetails?.credits.length || videoDetails?.thanks.length || videoDetails?.links.length || videoDetails?.gear.length)}');
      expect(line).not.toMatch(/courseId/);
    }
  });
  it('5 a title with a complete one-line caption shows no more, and the title still opens the sheet', () => {
    const onOpen = vi.fn();
    render(<VideoTeaser title="Sunday at the Old" description="A complete caption." hasMore={false} onOpen={onOpen} />);
    expect(screen.queryByText('more')).toBeNull();
    fireEvent.click(screen.getByText('Sunday at the Old'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  it('5 chapters, credits, links, thanks, gear or a multi-line description still show more', () => {
    const { rerender } = render(<VideoTeaser title="T" description="One line" hasMore onOpen={() => {}} />);
    expect(screen.getByText('more')).toBeTruthy();
    rerender(<VideoTeaser title="T" description={'One line\nand another'} hasMore={false} onOpen={() => {}} />);
    expect(screen.getByText('more')).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ §6 */
describe('§6 a single shot is centred', () => {
  it('6 one tile gets centring padding that never drops below the gutter; two or more get none', () => {
    expect(singleTilePadding(1, 270)).toBe('max(16px, calc(50% - 135px))');
    expect(singleTilePadding(2, 270)).toBeUndefined();
    expect(singleTilePadding(5, 270)).toBeUndefined();
    expect(singleTilePadding(0, 270)).toBeUndefined();
  });
  it('6 the tile size is unchanged', () => {
    expect(wizardTileSize({ naturalWidth: 3, naturalHeight: 4 }, 1)).toEqual({ height: 360, width: 270 });
    expect(wizardTileSize({ naturalWidth: 3, naturalHeight: 4 }, 2)).toEqual({ height: 300, width: 225 });
  });
  it('6 both the composer rail and the confirmation page use it', () => {
    const rail = src('src/features/post-v2/components/golf/GolfPostSections.tsx');
    expect(rail).toContain('data-single={media.length === 1 || undefined}');
    expect(rail).toContain('paddingLeft: singleTilePadding(media.length, widths[0] ?? 0) ?? 16');
    const done = src('src/features/post-v2/components/PostSuccessV2.tsx');
    expect(done).toContain('data-single={count === 1 || undefined}');
    expect(done).toContain('style={singlePad ? { paddingLeft: singlePad, paddingRight: singlePad } : undefined}');
  });
});

/* -------------------------------------------------------------- §7 + §8 */
describe('§7 Details page spacing and §8 the selected ring', () => {
  const css = src('src/features/post-v2/components/video/videoCreator.css');
  it('7 each section has 28px above its heading and the heading sits 10px above its box', () => {
    expect(css).toContain('.video-creator.vc-details .vc-section{padding-top:28px}');
    expect(css).toContain('.video-creator.vc-details .vc-section>.vc-heading{margin-bottom:10px}');
  });
  it('7 wrapped chip rows keep 8px between them', () => {
    expect(css).toContain('.video-creator.vc-details .vc-chips{row-gap:8px}');
  });
  it('7 the composer\'s own sections are untouched', () => {
    expect(css).toContain('.video-creator.vc-section{padding:22px 16px 0}');
  });
  it('8 the ring takes the tile\'s own radius, inset, so no corner is clipped', () => {
    const wizard = src('src/styles/post-wizard128.css');
    const rule = wizard.split('\n').find((l) => l.startsWith('[data-testid=strip-tile][data-shown]::after')) ?? '';
    expect(rule).toContain('border-radius:inherit');
    expect(rule).toContain('inset:0');
    expect(rule).toContain('box-shadow:inset 0 0 0 1px #F8FAFC');
    expect(rule).not.toContain('border-radius:14px');
  });
});

/* ------------------------------------------------------------------ §9 */
describe('§9 tee names', () => {
  it('9.1 "Yellow - The Addington" displays "Yellow"', () => {
    expect(teeDisplayName('Yellow - The Addington', ['The Addington'])).toBe('Yellow');
    expect(teeDisplayName('Yellow – The Addington', ['The Addington Golf Club'])).toBe('Yellow');
    expect(teeDisplayName('COLT - Addington GC', ['The Addington'])).toBe('COLT');
    expect(teeDisplayName('White - Walton Heath', ['Walton Heath (Old)', null])).toBe('White');
  });
  it('9.1 a tail that is not the course or club stays; no name known changes nothing', () => {
    expect(teeDisplayName('White - Men', ['The Addington'])).toBe('White - Men');
    expect(teeDisplayName('Yellow - The Addington', [])).toBe('Yellow - The Addington');
    expect(teeDisplayName('Yellow', ['The Addington'])).toBe('Yellow');
    expect(teeDisplayName('Blue-Black', ['Blue Black'])).toBe('Blue-Black');
  });
  it('9.1 the handicap line reads the display name', () => {
    expect(teePhrase(teeDisplayName('Yellow - The Addington', ['The Addington']))).toBe('yellows');
  });
  it('9.2 pills size to their content, scroll sideways and ellipse only past 14 characters at 140px', () => {
    const css = src('src/components/courses/course-detail/about/tees85.css');
    const row = css.split('\n').find((l) => l.startsWith('.cp85-tees {')) ?? '';
    expect(row).toContain('grid-auto-columns:minmax(max-content,1fr)');
    expect(row).toContain('overflow-x:auto');
    expect(row).not.toContain('minmax(0,1fr)');
    expect(css).not.toContain('minmax(76px,1fr)');
    expect(css).toMatch(/\.cp85-tees > button \{ min-width:76px;/);
    expect(css).toContain('.cp85-tees b span[data-tee-long] { max-width:140px; overflow:hidden; text-overflow:ellipsis; }');
    expect(css).toContain('.cp85-tees b span { overflow:visible; }');
    expect(TEE_NAME_FULL_MAX).toBe(14);
  });
  it('9.3 six tees: every name is shown clean and none of 14 characters or fewer can be cut', () => {
    const labels = ['Black - The Addington', 'White - The Addington', 'Yellow - The Addington', 'COLT - The Addington', 'Red - The Addington', 'Championship Back Nine - The Addington'];
    h.tees = labels.map((tee_label, i) => ({ tee_label, label_kind: 'colour', gender_scope: 'unisex', course_rating: 70 + i, slope_rating: 120 + i, par_total: 71, total_yards: 6000 + i * 100, holes: [], rounds_sampled: 1, last_played_at: null }));
    const view = render(<CourseFactsAndTees courseId="c1" courseName="The Addington" />);
    const names = [...view.container.querySelectorAll('[data-tee-name]')] as HTMLElement[];
    expect(names.map((n) => n.textContent).sort()).toEqual(['Black', 'COLT', 'Championship Back Nine', 'Red', 'White', 'Yellow']);
    for (const n of names) expect(n.hasAttribute('data-tee-long')).toBe((n.textContent ?? '').length > 14);
    expect(names.filter((n) => n.hasAttribute('data-tee-long')).map((n) => n.textContent)).toEqual(['Championship Back Nine']);
    // the stored label is still the tee's identity
    fireEvent.click(screen.getByText('Yellow'));
    expect(window.localStorage.getItem('tee-card:c1')).toBe('Yellow - The Addington');
  });
});

/* ------------------------------------------------------------ §10 + §11 */
describe('§10 business avatar and §11 Courses hero rank', () => {
  it('10 the logo covers the squircle on the dark ground, with the hairline ring outside it', () => {
    const css = src('src/styles/business-profile-110.css');
    const logo = css.split('\n').find((l) => l.startsWith('.biz110-logo {')) ?? '';
    expect(logo).toContain('object-fit:cover');
    expect(logo).toContain('background:var(--biz110-avatar)');
    expect(logo).not.toContain('contain');
    expect(logo).not.toContain('--biz110-logo');
    expect(css).toContain('.biz110-hero .pf98-avatar { background:var(--biz110-avatar); border:1px solid rgba(255,255,255,.12); }');
  });
  it('11 the rank has a gap before the name', () => {
    const css = src('src/components/courses/browse/coursesTab118.css');
    const rank = css.split('\n').find((l) => l.startsWith('.ct118-hero-rank {')) ?? '';
    expect(rank).toContain('margin-right:.28em');
    expect(rank).not.toMatch(/color:/);
  });
});


/* ============================================================ ADDENDUM */

describe('Addendum §2.7 a like that is already stored, an unlike that removes nothing', () => {
  const MINE = { target_type: 'review', target_id: 'rev-1', user_id: 'viewer', actor_type: 'personal', actor_id: 'viewer' };
  /** `server` is what the table really holds; `first` is the stale first read. */
  function setup(first: any[], server: any[], write: { insert?: any; del?: any }) {
    // The table answers `first` until a write is attempted, then `server`.
    let wrote = false; let readsAfterWrite = 0;
    const insert = vi.fn(async () => { wrote = true; return write.insert ?? { error: null }; });
    const remove = vi.fn();
    h.from.mockImplementation(() => ({
      select: () => ({ in: async () => { if (wrote) readsAfterWrite++; return { data: wrote ? server : first, error: null }; } }),
      insert,
      delete: (opts?: unknown) => { remove(opts); const chain: any = { eq: () => chain, then: (res: any) => { wrote = true; return res(write.del ?? { error: null, count: 1 }); } }; return chain; },
    }));
    const qc = client();
    const view = renderHook(() => useContentReactions([{ type: 'review', id: 'rev-1' }]), { wrapper: wrap(qc) });
    return { view, insert, remove, qc, reads: () => readsAfterWrite };
  }
  beforeEach(() => { (toast.error as ReturnType<typeof vi.fn>).mockClear(); });

  it('a like that hits the unique constraint (23505) is "already liked": mine is true, no error, state refetched', async () => {
    const { view, insert, reads } = setup([], [MINE, { ...MINE, user_id: 'other', actor_id: 'other' }], { insert: { error: { code: '23505', message: 'duplicate key' } } });
    await waitFor(() => expect(view.result.current.isSettled).toBe(true));
    expect(view.result.current.stateFor('review', 'rev-1')).toEqual({ count: 0, mine: false });
    const settled = vi.fn();
    act(() => view.result.current.toggle('review', 'rev-1', settled));
    await waitFor(() => expect(settled).toHaveBeenCalledTimes(1));
    expect(settled).toHaveBeenCalledWith({ already: true, failed: false });
    expect(insert).toHaveBeenCalledTimes(1);
    expect(toast.error).not.toHaveBeenCalled();
    // The refetch brings the server's truth: mine, and the real count.
    await waitFor(() => expect(reads()).toBeGreaterThanOrEqual(1));
    await waitFor(() => expect(view.result.current.stateFor('review', 'rev-1')).toEqual({ count: 2, mine: true }));
  });

  it('an unlike that deletes nothing is "already unliked": mine is false, no error, state refetched', async () => {
    const { view, remove, insert, reads } = setup([MINE], [], { del: { error: null, count: 0 } });
    await waitFor(() => expect(view.result.current.stateFor('review', 'rev-1').mine).toBe(true));
    const settled = vi.fn();
    act(() => view.result.current.toggle('review', 'rev-1', settled));
    await waitFor(() => expect(settled).toHaveBeenCalledWith({ already: true, failed: false }));
    expect(remove).toHaveBeenCalledWith({ count: 'exact' });
    expect(insert).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    await waitFor(() => expect(reads()).toBeGreaterThanOrEqual(1));
    await waitFor(() => expect(view.result.current.stateFor('review', 'rev-1')).toEqual({ count: 0, mine: false }));
  });

  it('an ordinary like and an ordinary unlike report already: false', async () => {
    const like = setup([], [MINE], {});
    await waitFor(() => expect(like.view.result.current.isSettled).toBe(true));
    const a = vi.fn();
    act(() => like.view.result.current.toggle('review', 'rev-1', a));
    await waitFor(() => expect(a).toHaveBeenCalledWith({ already: false, failed: false }));
    like.view.unmount();
    const unlike = setup([MINE], [], { del: { error: null, count: 1 } });
    await waitFor(() => expect(unlike.view.result.current.stateFor('review', 'rev-1').mine).toBe(true));
    const b = vi.fn();
    act(() => unlike.view.result.current.toggle('review', 'rev-1', b));
    await waitFor(() => expect(b).toHaveBeenCalledWith({ already: false, failed: false }));
  });

  it('a delete whose count is unknown is read as an ordinary delete', async () => {
    const { view } = setup([MINE], [], { del: { error: null } });
    await waitFor(() => expect(view.result.current.stateFor('review', 'rev-1').mine).toBe(true));
    const settled = vi.fn();
    act(() => view.result.current.toggle('review', 'rev-1', settled));
    await waitFor(() => expect(settled).toHaveBeenCalledWith({ already: false, failed: false }));
  });

  it('any other write error is still an error: rolled back, toast shown, failed: true', async () => {
    const { view } = setup([], [], { insert: { error: { code: '42501', message: 'denied' } } });
    await waitFor(() => expect(view.result.current.isSettled).toBe(true));
    const settled = vi.fn();
    act(() => view.result.current.toggle('review', 'rev-1', settled));
    await waitFor(() => expect(settled).toHaveBeenCalledWith({ already: false, failed: true }));
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it('the shared toggle serves rounds too: an already-liked round reads mine with no error', async () => {
    const round = { target_type: 'round', target_id: 'score-1', user_id: 'viewer', actor_type: 'personal', actor_id: 'viewer' };
    let wrote = false;
    h.from.mockImplementation((table: string) => {
      const chain: any = {
        select: () => chain, eq: () => chain, order: () => chain, limit: () => chain, maybeSingle: async () => ({ data: null, error: null }),
        in: async () => ({ data: table === 'content_reactions' ? (wrote ? [round] : []) : [], error: null }),
        insert: async () => { wrote = true; return { error: { code: '23505' } }; },
      };
      return chain;
    });
    const qc = client();
    const view = renderHook(() => useContentReactions([{ type: 'round', id: 'score-1' }]), { wrapper: wrap(qc) });
    await waitFor(() => expect(view.result.current.isSettled).toBe(true));
    const settled = vi.fn();
    act(() => view.result.current.toggle('round', 'score-1', settled));
    await waitFor(() => expect(settled).toHaveBeenCalledWith({ already: true, failed: false }));
    expect(toast.error).not.toHaveBeenCalled();
    await waitFor(() => expect(view.result.current.stateFor('round', 'score-1').mine).toBe(true));
    expect(qc.getQueriesData({ queryKey: reactionKeys.root() }).length).toBeGreaterThan(0);
  });

  it('the post like count moved under the finger is put back, and the Reviews tab rolls back its helpful_count and refetches', () => {
    const hook = src('src/components/explore-tab-new/courseled/hooks/useContentReactions.ts');
    expect(hook).toContain("if (outcome !== 'already') return;");
    expect(hook).toContain("patchEngagement(queryClient, postId, { isLikedByMe: !mine, likeCountDelta: mine ? +1 : -1 });");
    expect(hook).toContain("return count === 0 ? 'already' : 'done';");
    const tab = src('src/components/courses/course-detail/CourseReviewsTab.tsx');
    expect(tab).toContain("const undo = outcome ? outcome.failed || outcome.already : reactions.stateFor('review', reviewId).mine === before;");
    expect(tab).toMatch(/if \(undo\) \{\s*prevReviews\.forEach/);
    expect(tab).toMatch(/\}\s*queryClient\.invalidateQueries\(\{ queryKey: \['course-reviews-full', courseId\] \}\);\s*\}\);/);
  });
});

describe('Addendum §13 a finished season is fetched once more, and a pre-final list names no champion', () => {
  const EURO_2026 = [
    { end_date: '2026-11-15', status: 'closed', event_type: 'stroke' },
    { end_date: '2026-11-08', status: 'closed', event_type: 'stroke' },
    { end_date: '2026-12-20', status: 'cancelled', event_type: 'stroke' },
    { end_date: '2026-12-27', status: 'closed', event_type: 'match' },
  ];
  const deps = (latest: string | null, events = EURO_2026, now = '2026-12-16T06:45:00Z') => {
    const scrape = vi.fn(async (season: number) => ({ ok: true, season }));
    const log = vi.fn();
    return { scrape, log, d: { latestScrapedAt: vi.fn(async () => latest), seasonEvents: vi.fn(async () => events), scrape, now: new Date(now), log } };
  };

  it('the final line is the last stroke/team, non-cancelled event\'s end date plus one day', () => {
    expect(finalEventCutoff(EURO_2026)).toBe('2026-11-16T00:00:00.000Z');
    expect(finalEventCutoff([])).toBeNull();
    expect(finalEventCutoff([{ end_date: null, status: 'closed', event_type: 'stroke' }])).toBeNull();
  });

  it('13.1 a previous season scraped before its final event finished triggers exactly one refresh', async () => {
    const { d, scrape, log } = deps('2026-11-15T06:45:00Z');
    const out = await refreshPreviousSeasonIfStale(2027, d);
    expect(scrape).toHaveBeenCalledTimes(1);
    expect(scrape).toHaveBeenCalledWith(2026);
    expect(d.latestScrapedAt).toHaveBeenCalledWith(2026);
    expect(d.seasonEvents).toHaveBeenCalledWith(2026);
    expect(out).toMatchObject({ season: 2026, refreshed: true, reason: 'refreshed', cutoff: '2026-11-16T00:00:00.000Z' });
    expect(log).toHaveBeenCalled();
  });

  it('13.1 one scraped after the final event does not', async () => {
    const { d, scrape } = deps('2026-11-16T06:45:00Z');
    const out = await refreshPreviousSeasonIfStale(2027, d);
    expect(scrape).not.toHaveBeenCalled();
    expect(out).toMatchObject({ refreshed: false, reason: 'already_final' });
  });

  it('13.1 once refreshed, the next run leaves it alone', async () => {
    const first = deps('2026-11-15T06:45:00Z');
    await refreshPreviousSeasonIfStale(2027, first.d);
    const next = deps('2026-12-17T06:45:00Z', EURO_2026, '2026-12-18T06:45:00Z');
    await refreshPreviousSeasonIfStale(2027, next.d);
    expect(first.scrape).toHaveBeenCalledTimes(1);
    expect(next.scrape).not.toHaveBeenCalled();
  });

  it('13.1 only the one season before is ever looked at', async () => {
    const { d } = deps('2026-11-15T06:45:00Z');
    await refreshPreviousSeasonIfStale(2027, d);
    expect(d.latestScrapedAt.mock.calls.map((c: unknown[]) => c[0])).toEqual([2026]);
    expect(d.seasonEvents.mock.calls.map((c: unknown[]) => c[0])).toEqual([2026]);
  });

  it('13.1 nothing is fetched while the final event is still to finish, with no stored rows, or with no final event', async () => {
    const live = deps('2026-11-14T06:45:00Z', EURO_2026, '2026-11-15T06:45:00Z');
    expect((await refreshPreviousSeasonIfStale(2027, live.d)).reason).toBe('final_event_not_over');
    const empty = deps(null);
    expect((await refreshPreviousSeasonIfStale(2027, empty.d)).reason).toBe('no_stored_rows');
    const none = deps('2026-11-15T06:45:00Z', []);
    expect((await refreshPreviousSeasonIfStale(2027, none.d)).reason).toBe('no_final_event');
    for (const x of [live, empty, none]) expect(x.scrape).not.toHaveBeenCalled();
    expect(needsFinalRefresh({ latestScrapedAt: 'not a date', cutoff: '2026-11-16T00:00:00.000Z', now: new Date('2026-12-16') })).toBe(false);
  });

  it('13.1 the job runs the check after the current season, through the one fetch-and-replace path', () => {
    const fn = src('supabase/functions/scrape-tour-rankings/index.ts');
    const main = fn.indexOf('const main = await scrapeSeason(supabase, config, tour, season, urlOverride);');
    const prev = fn.indexOf('refreshPreviousSeasonIfStale<ScrapeOutcome>(season, {');
    expect(main).toBeGreaterThan(-1);
    expect(prev).toBeGreaterThan(main);
    expect(fn).toContain('scrape: (prev) => scrapeSeason(supabase, config, tour, prev),');
    expect(fn.match(/refreshPreviousSeasonIfStale</g)?.length).toBe(1);
    // One delete and one insert on the table in the whole file: one write path.
    expect(fn.match(/\.from\("tour_season_rankings"\)\s*\.delete\(\)/g)?.length).toBe(1);
    expect(fn.match(/from\("tour_season_rankings"\)\.insert\(/g)?.length).toBe(1);
  });

  it('13.2 the 15 November 06:45 list is "fresh" by day but was not taken after the final event', () => {
    expect(isFreshStandings('2026-11-15T06:45:00Z', '2026-11-15')).toBe(true);
    expect(isPostFinalSnapshot('2026-11-15T06:45:00Z', '2026-11-15')).toBe(false);
    expect(isPostFinalSnapshot('2026-11-15T23:59:59Z', '2026-11-15')).toBe(false);
    expect(isPostFinalSnapshot('2026-11-16T00:00:00Z', '2026-11-15')).toBe(true);
    expect(isPostFinalSnapshot('2026-12-17T06:45:00Z', '2026-11-15')).toBe(true);
    expect(isPostFinalSnapshot(null, '2026-11-15')).toBe(false);
    expect(isPostFinalSnapshot('2026-11-16T00:00:00Z', null)).toBe(false);
  });

  it('13.2 the client and the job draw the same line', () => {
    const cutoff = finalEventCutoff(EURO_2026) as string;
    for (const taken of ['2026-11-15T06:45:00Z', '2026-11-15T23:59:59Z', '2026-11-16T00:00:00Z', '2026-11-17T06:45:00Z']) {
      const stale = needsFinalRefresh({ latestScrapedAt: taken, cutoff, now: new Date('2026-12-16T00:00:00Z') });
      expect(isPostFinalSnapshot(taken, '2026-11-15')).toBe(!stale);
    }
  });

  it('13.2 pending only when the season is over, the list is pre-final and the tour is not pga', () => {
    expect(finalStandingsPending('euro' as never, true, { standingsFinal: false })).toBe(true);
    expect(finalStandingsPending('euro' as never, true, { standingsFinal: true })).toBe(false);
    expect(finalStandingsPending('euro' as never, true, {})).toBe(false);
    expect(finalStandingsPending('euro' as never, true, undefined)).toBe(false);
    expect(finalStandingsPending('euro' as never, false, { standingsFinal: false })).toBe(false);
    expect(finalStandingsPending('pga' as never, true, { standingsFinal: false })).toBe(false);
  });

  it('13.2 the champion card never names a leader from a pre-final list; it reads the pending line instead', () => {
    const recap = src('src/features/tourhub/components/overview-v3/OverviewHybridRecap.tsx');
    expect(recap).toContain('const pending = finalStandingsPending(tour, seasonOver, data);');
    expect(recap).toContain("const winner = !seasonOver || pending ? null : tour === 'pga' ? (data?.champion ?? null) : data?.standings?.[0];");
    expect(recap).toContain("...(pending ? { sub: t('overview.recap.finalPending') } : {})");
    // No board (trophy row, "topped" head) and no card list from that list either.
    expect(recap).toContain("{pending ? null : <><HybridRecapStandings tour={tour} data={data} seasonOver={seasonOver} /><HybridRecapCards tour={tour} data={data} /></>}");
    const read = src('src/features/tourhub/components/overview-v3/useSeasonRecap.ts');
    expect(read).toContain("standingsFinal: tour === 'pga' || !fresh?.source ? true : isPostFinalSnapshot(fresh.source.date, finalEnd),");
    expect(JSON.parse(src('src/locales/en/tourhub.json')).overview.recap.finalPending).toBe('Final standings pending');
  });
});
