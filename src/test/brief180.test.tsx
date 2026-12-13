/**
 * Brief 180 — comment notifications open the comment itself (reviews and rounds).
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { CourseReview } from '@/hooks/useCourseReviews';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

const fixture = vi.hoisted(() => ({ rows: [] as unknown[], roundProps: [] as Record<string, unknown>[] }));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

/* The comments sheet is the thing under test's RECEIVER: a probe that shows
   exactly what it was handed. */
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => {
  const Probe = (p: { isOpen: boolean; targetType: string; targetId: string; initialCommentId?: string | null }) => (
    <div
      data-comments-probe
      data-open={String(p.isOpen)}
      data-target-type={p.targetType}
      data-target-id={p.targetId}
      data-initial-comment={p.initialCommentId ?? ''}
    />
  );
  return { LazyCommentsSheetV2: Probe, default: Probe, loadCommentsSheetV2: () => Promise.resolve({ default: Probe }) };
});

// --- review tab + review sheet surroundings (as reviewCourseNoReopen) -------
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: null }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: undefined }) }));
vi.mock('@/components/posts/useReviewMedia', () => ({ useReviewMedia: () => ({ data: [] }) }));
vi.mock('@/hooks/useReviewFallback', () => ({ useReviewFallback: () => ({ data: null }) }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/components/explore-tab-new/courseled/CommentAction', () => ({
  CommentAction: ({ onOpen }: { onOpen: () => void }) => <button type="button" data-comment-action onClick={onOpen} />,
}));
vi.mock('@/hooks/useSingleReviewContext', () => ({ useSingleReviewContext: () => ({ data: null }) }));
vi.mock('@/hooks/useCourseReviewSample', () => ({ useCourseReviewSample: () => ({ data: fixture.rows, isSuccess: true, isError: false }) }));
vi.mock('@/hooks/useCourseReviews', () => ({ useCourseReviews: () => ({ data: fixture.rows, isSuccess: true, isLoading: false, isError: false, refetch: vi.fn() }) }));
vi.mock('@/hooks/useBusinessClaimForCourse', () => ({ useBusinessClaimForCourse: () => ({ data: null }) }));
vi.mock('@/hooks/useReviewResponses', () => ({ useReviewResponses: () => ({ data: [] }), useSubmitReviewResponse: () => ({ mutate: vi.fn() }) }));
vi.mock('@/hooks/useMembersWhoPlayedCourse', () => ({ useMembersWhoPlayedCourse: () => ({ data: { members: [] } }) }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/ui/pull-to-refresh', () => ({ PullToRefreshContainer: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

// --- round page + round sheet surroundings (as roundCommentsStacked) --------
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/perf/usePageReady', () => ({ usePageReady: () => {} }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'eq']) chain[k] = () => chain;
  chain.maybeSingle = () => Promise.resolve({ data: { user_id: 'owner' }, error: null });
  return { supabase: { from: () => chain, rpc: () => Promise.resolve({ data: [], error: null }) } };
});
vi.mock('@/lib/whs/hooks', () => ({
  useRoundDetail: () => ({ data: null, isFetched: true }),
  useWhsCourseId: () => ({ data: null }), useWhsConnection: () => ({ data: null }),
}));
vi.mock('@/lib/whs/useRoundCourseContext', () => ({ useRoundCourseContext: () => ({ data: null, isFetched: true }) }));
vi.mock('@/hooks/gam/useCourseHoleField', () => ({ useCourseHoleField: () => ({ data: null, isFetched: true }) }));
vi.mock('@/hooks/useUserProfile', () => ({ useUserProfile: () => ({ data: null }) }));
vi.mock('@/hooks/gam/useFeatRarity', () => ({ useRoundFeatRarity: () => null }));
vi.mock('@/hooks/gam/useRoundAwards', () => ({ useRoundAwards: () => ({ data: null }) }));
vi.mock('@/hooks/useCardOpenGate', () => ({ useCardOpenGate: () => ({ visible: true }), useCoalescedBlocks: (s: unknown) => s }));
vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map(), isSettled: () => true }) }));
vi.mock('@/features/stories/useStoryEngagement', () => ({ useStoryEngagement: () => ({ isSettled: true, engagementFor: () => ({ commentCount: 0 }) }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useContentReactions', () => ({ useContentReactions: () => ({ isSettled: true, viewerId: 'member', stateFor: () => ({ count: 0, mine: false }), toggle: vi.fn() }) }));
vi.mock('@/features/courses/_shared/scorecard/CardScorecardSheet', () => ({ CardScorecardSheet: () => <div data-scorecard-probe /> }));
/* The REAL RoundDetailSheet renders; the wrapper only records what RoundPage handed it. */
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', async (importActual) => {
  const actual = await importActual<typeof import('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet')>();
  const Recorded = (p: React.ComponentProps<typeof actual.RoundDetailSheet>) => {
    fixture.roundProps.push(p as unknown as Record<string, unknown>);
    return <actual.RoundDetailSheet {...p} />;
  };
  return { ...actual, RoundDetailSheet: Recorded, default: Recorded };
});

import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';
import CourseReviewsTab from '@/components/courses/course-detail/CourseReviewsTab';
import { ReviewBottomSheet } from '@/components/posts/ReviewBottomSheet';
import { useReviewSheetStore } from '@/stores/reviewSheetStore';
import RoundPage from '@/pages/RoundPage';

function row(partial: Partial<ActivityFeedRowV2>): ActivityFeedRowV2 {
  return {
    notif_id: 'n1', notif_type: 'like', created_at: '2026-12-13T10:00:00Z', is_read: false,
    message: null, title: null, entity_id: null, entity_type: null, data: null,
    actor_user_id: 'aaaaaaaa-0000-0000-0000-000000000001', actor_username: null, actor_display_name: null,
    actor_avatar_url: null, actor_kind: 'personal', actor_route_id: 'aaaaaaaa-0000-0000-0000-000000000001',
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null,
    target_review_rating: null, ...partial,
  } as ActivityFeedRowV2;
}
/** The parity test's harness: the push router fed the same row. */
function push(r: ActivityFeedRowV2): string {
  return routeForNotif({
    notif_type: r.notif_type, entity_type: r.entity_type, entity_id: r.entity_id,
    data: r.data as Record<string, unknown> | null, actor_user_id: r.actor_user_id,
  });
}
const roundData = { post_id: 'p1', post_type: 'round', whs_score_id: 's1', is_round: true };
const reviewData = { target_type: 'review', target_id: 'R', review_id: 'R', course_id: 'C' };
const roundRow = (t: string, extra: Record<string, unknown> = {}) =>
  row({ notif_type: t, entity_type: 'post', entity_id: 'p1', data: { ...roundData, ...extra } as never });
const reviewRow = (t: string, data: Record<string, unknown>) =>
  row({ notif_type: t, entity_type: 'comment', entity_id: 'c1', data: data as never });

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}{location.search}</output>;
}
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const probe = () => document.querySelector<HTMLElement>('[data-comments-probe]');

beforeEach(() => { fixture.rows = []; fixture.roundProps = []; });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Brief 180 §1 — links', () => {
  it.each(['comment', 'comment_post', 'comment_reply', 'comment_mention'])(
    '1. %s on a round with a comment id names the comment',
    (t) => {
      expect(getActivityLink(roundRow(t, { comment_id: 'c1' }))).toBe('/round/s1?openComments=1&comment=c1');
    },
  );
  it.each(['comment', 'comment_post', 'comment_reply', 'comment_mention'])(
    '1. %s on a round without a comment id is unchanged',
    (t) => {
      expect(getActivityLink(roundRow(t))).toBe('/round/s1?openComments=1');
    },
  );
  it.each(['comment', 'comment_reply'])('2. %s on a review with course, review and comment ids names the comment', (t) => {
    expect(getActivityLink(reviewRow(t, { ...reviewData, comment_id: 'c1' }))).toBe('/courses/C?tab=reviews&review=R&comment=c1');
  });
  it.each(['comment', 'comment_reply'])('2. %s on a review without a comment id is unchanged', (t) => {
    expect(getActivityLink(reviewRow(t, reviewData))).toBe('/courses/C?tab=reviews&review=R');
  });
  it.each(['comment', 'comment_reply'])('2. %s on a review without a course id is unchanged (inert)', (t) => {
    const { course_id: _c, ...noCourse } = reviewData;
    expect(getActivityLink(reviewRow(t, { ...noCourse, comment_id: 'c1' }))).toBe('');
  });
  it('3. the push router agrees on every new case', () => {
    const agree: ActivityFeedRowV2[] = [
      ...['comment', 'comment_post', 'comment_reply', 'comment_mention'].flatMap((t) => [roundRow(t, { comment_id: 'c1' }), roundRow(t)]),
      ...['comment', 'comment_reply'].flatMap((t) => [reviewRow(t, { ...reviewData, comment_id: 'c1' }), reviewRow(t, reviewData)]),
    ];
    for (const r of agree) expect(push(r)).toBe(getActivityLink(r));
    expect(push(roundRow('comment', { comment_id: 'c1' }))).toBe('/round/s1?openComments=1&comment=c1');
    expect(push(reviewRow('comment_reply', { ...reviewData, comment_id: 'c1' }))).toBe('/courses/C?tab=reviews&review=R&comment=c1');
    // The documented '' exception: the client is inert, a push lands on the list.
    const { course_id: _c, ...noCourse } = reviewData;
    expect(push(reviewRow('comment', { ...noCourse, comment_id: 'c1' }))).toBe('/notificationmessages');
  });
  it('7. a mention keeps its exact current link', () => {
    const r = row({ notif_type: 'mention', entity_type: 'comment', entity_id: 'c1', data: { source_type: 'comment', ...reviewData, comment_id: 'c1' } as never });
    expect(getActivityLink(r)).toBe('/courses/C?tab=reviews&review=R');
    expect(getActivityLink(roundRow('mention', { source_type: 'post', comment_id: 'c1' }))).toBe('/round/s1');
  });
  it('7. a like keeps its exact current link', () => {
    expect(getActivityLink(row({ notif_type: 'like', data: { ...reviewData, comment_id: 'c1' } as never }))).toBe('/courses/C?tab=reviews&review=R');
    expect(getActivityLink(roundRow('like', { comment_id: 'c1' }))).toBe('/round/s1');
    expect(push(roundRow('like', { comment_id: 'c1' }))).toBe('/round/s1');
  });
});

describe('Brief 180 §2 — the review card opens with its comments', () => {
  const openSheet = vi.fn();
  const review = (id: string): CourseReview => ({
    id, user_id: `u-${id}`, course_id: 'C', rating: 8, design_score: 8, condition_score: 8, clubhouse_score: 8, facilities_score: 8,
    review: null, review_date: '2026-10-01', helpful_count: 0, unhelpful_count: 0, is_mock: false,
    user_profiles: { id: `u-${id}`, display_name: id, username: id, profile_photo_url: null }, media: [],
  } as CourseReview);
  function tab(url: string) {
    return render(
      <MemoryRouter initialEntries={[url]}><QueryClientProvider client={client()}>
        <CourseReviewsTab courseId="C" courseName="Course" /><LocationProbe />
      </QueryClientProvider></MemoryRouter>,
    );
  }
  beforeEach(() => {
    vi.useFakeTimers();
    openSheet.mockClear();
    fixture.rows = [review('R'), ...Array.from({ length: 9 }, (_, i) => review(`r${i}`))];
    Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });
    useReviewSheetStore.setState({ open: openSheet, isOpen: false, payload: null });
  });

  it('4. a link with a comment opens the sheet on that comment and clears both params', () => {
    tab('/courses/C?tab=reviews&review=R&comment=c1');
    act(() => { vi.advanceTimersByTime(20); });
    expect(openSheet).toHaveBeenCalledOnce();
    const payload = openSheet.mock.calls[0][0];
    expect(payload.reviewId).toBe('R');
    expect(payload.openComments).toBe(true);
    expect(payload.initialCommentId).toBe('c1');
    expect(screen.getByTestId('location').textContent).toBe('/courses/C?tab=reviews');
  });
  it('4. a link without a comment opens the sheet with neither', () => {
    tab('/courses/C?tab=reviews&review=R');
    act(() => { vi.advanceTimersByTime(20); });
    expect(openSheet).toHaveBeenCalledOnce();
    const payload = openSheet.mock.calls[0][0];
    expect(payload.reviewId).toBe('R');
    expect('openComments' in payload).toBe(false);
    expect('initialCommentId' in payload).toBe(false);
    expect(screen.getByTestId('location').textContent).toBe('/courses/C?tab=reviews');
  });
  it('4. an unknown review with a comment opens nothing (not-found path unchanged)', () => {
    tab('/courses/C?tab=reviews&review=gone&comment=c1');
    act(() => { vi.advanceTimersByTime(20); });
    expect(openSheet).not.toHaveBeenCalled();
    expect(screen.getByTestId('location').textContent).toBe('/courses/C?tab=reviews');
  });

  function sheet(extra: Partial<React.ComponentProps<typeof ReviewBottomSheet>> = {}) {
    return render(
      <MemoryRouter><QueryClientProvider client={client()}>
        <ReviewBottomSheet isOpen onClose={() => {}} user={{ id: 'member', name: 'Member' }} courseId="C" courseName="Course"
          rating={8} reviewId="R" resolvedMedia={[]} resolvedReviewText="Review" onToggleReaction={() => {}} {...extra} />
      </QueryClientProvider></MemoryRouter>,
    );
  }
  it('5. with both props the comments are open on that comment at first render', () => {
    sheet({ initialCommentsOpen: true, initialCommentId: 'c1' });
    expect(probe()).not.toBeNull();
    expect(probe()?.dataset.open).toBe('true');
    expect(probe()?.dataset.targetType).toBe('review');
    expect(probe()?.dataset.targetId).toBe('R');
    expect(probe()?.dataset.initialComment).toBe('c1');
  });
  it('5. with neither prop the comments stay closed until the comment button is tapped', () => {
    sheet();
    expect(probe()).toBeNull();
    const button = document.querySelector<HTMLElement>('[data-comment-action]');
    if (!button) throw new Error('Missing comment button');
    fireEvent.click(button);
    expect(probe()).not.toBeNull();
    expect(probe()?.dataset.initialComment).toBe('');
  });
});

describe('Brief 180 §3 — the round sheet scrolls to the comment', () => {
  function round(url: string) {
    return render(
      <MemoryRouter initialEntries={[{ pathname: url.split('?')[0], search: url.includes('?') ? `?${url.split('?')[1]}` : '', state: { backgroundLocation: { pathname: '/notificationmessages' } } }]}>
        <QueryClientProvider client={client()}>
          <Routes><Route path="/round/:whsScoreId" element={<RoundPage />} /></Routes>
        </QueryClientProvider>
      </MemoryRouter>,
    );
  }
  it('6. the round page hands the comment to the sheet, and the sheet to the comments', async () => {
    round('/round/S?openComments=1&comment=c1');
    await waitFor(() => expect(fixture.roundProps.length).toBeGreaterThan(0));
    const props = fixture.roundProps[fixture.roundProps.length - 1];
    expect(props.scoreId).toBe('S');
    expect(props.initialCommentsOpen).toBe(true);
    expect(props.initialCommentId).toBe('c1');
    await waitFor(() => expect(probe()).not.toBeNull());
    expect(probe()?.dataset.targetType).toBe('round');
    expect(probe()?.dataset.targetId).toBe('S');
    expect(probe()?.dataset.initialComment).toBe('c1');
  });
  it('6. without a comment the round opens its comments exactly as today', async () => {
    round('/round/S?openComments=1');
    await waitFor(() => expect(probe()).not.toBeNull());
    const props = fixture.roundProps[fixture.roundProps.length - 1];
    expect(props.initialCommentsOpen).toBe(true);
    expect(props.initialCommentId).toBeNull();
    expect(probe()?.dataset.initialComment).toBe('');
  });
});
