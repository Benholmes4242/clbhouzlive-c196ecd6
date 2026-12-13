import React from 'react';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import CourseReviewsTab from '@/components/courses/course-detail/CourseReviewsTab';
import { SingleReview } from '@/components/courses/course-detail/reviews/SingleReview';
import { TheScore } from '@/components/courses/course-detail/reviews/TheScore';
import { FlatReviewRow } from '@/components/courses/course-detail/reviews/reviewFlatBits';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { spelledRatings } from '@/lib/reviews/fewReviews';
import { collapseProse, ctaBody, listHead, metaParts, possessive, READ_MORE_WORDS } from '@/lib/reviews/reviews91Rules';
import type { RaterContext } from '@/lib/reviews/singleReview';
import type { CourseReview } from '@/hooks/useCourseReviews';

const fixture = vi.hoisted(() => ({
  rows: [] as any[], known: [] as string[], user: undefined as { id: string } | undefined,
  loading: false, error: false, refetch: (() => {}) as any, responses: [] as any[],
  /* Brief 181 additions to the copied setup. */
  counts: {} as Record<string, number>, rpc: [] as any[], engagementCalls: [] as { type: string; ids: string[] }[],
  sheets: [] as any[], openSheet: (() => {}) as any,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSingleReviewContext', () => ({ useSingleReviewContext: () => ({ data: null }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: fixture.user }) }));
vi.mock('@/hooks/useCourseReviewSample', () => ({ useCourseReviewSample: () => ({ data: fixture.rows, isSuccess: !fixture.loading, isError: false }) }));
vi.mock('@/hooks/useCourseReviews', () => ({ useCourseReviews: () => ({ data: fixture.rows, isSuccess: !fixture.loading, isLoading: fixture.loading, isError: fixture.error, refetch: fixture.refetch }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: null }) }));
vi.mock('@/hooks/useBusinessClaimForCourse', () => ({ useBusinessClaimForCourse: () => ({ data: null }) }));
vi.mock('@/hooks/useReviewResponses', () => ({ useReviewResponses: () => ({ data: fixture.responses }), useSubmitReviewResponse: () => ({ mutate: vi.fn() }) }));
vi.mock('@/components/courses/review/ReviewResponseBlock', () => ({
  ResponseDisplay: ({ response }: any) => <div data-club-response={response.review_id} />,
  ReplyForm: () => <div data-reply-form />,
  VerifyToRespondPrompt: () => <div data-verify-prompt />,
}));
vi.mock('@/components/explore-tab-new/courseled/hooks/useContentReactions', () => ({ useContentReactions: () => ({ stateFor: () => ({ mine: false }), toggle: vi.fn() }) }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: (select: any) => select({ open: fixture.openSheet, isOpen: false }) }));
/* The comments sheet records exactly what the tab handed it. */
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => {
  const Probe = (p: any) => {
    fixture.sheets.push(p);
    return <button type="button" data-comments-probe data-target-type={p.targetType} data-target-id={p.targetId} data-initial-comment={p.initialCommentId ?? ''} onClick={p.onClose} />;
  };
  return { LazyCommentsSheetV2: Probe, default: Probe, loadCommentsSheetV2: () => Promise.resolve({ default: Probe }) };
});
/* The REAL batched hook runs; the wrapper only records how it was called. */
vi.mock('@/features/stories/useStoryEngagement', async (importActual) => {
  const actual = await importActual<typeof import('@/features/stories/useStoryEngagement')>();
  const useStoryEngagement = (type: any, ids: any) => {
    fixture.engagementCalls.push({ type, ids: [...ids] });
    return actual.useStoryEngagement(type, ids);
  };
  return { ...actual, useStoryEngagement, default: useStoryEngagement };
});
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (name: string, args: any) => {
      fixture.rpc.push({ name, args });
      return Promise.resolve({
        data: (args?.p_ids ?? []).map((id: string) => ({ target_id: id, like_count: 0, comment_count: fixture.counts[id] ?? 0, viewer_liked: false })),
        error: null,
      });
    },
  },
}));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/ui/pull-to-refresh', () => ({ PullToRefreshContainer: ({ children }: any) => <>{children}</> }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/hooks/useMembersWhoPlayedCourse', () => ({ useMembersWhoPlayedCourse: () => ({ data: { members: fixture.known.map(user_id => ({ user_id, in_circle: true })) } }) }));

const NAMES: Record<string, string> = { mark: 'Mark Eldridge', thomas: 'Thomas Holmes', sam: 'Sam Walsh', andrew: 'Andrew Yetzes' };
const row = (id: string, rating: number, text: string | null = null): CourseReview => ({
  id, user_id: id, course_id: 'course', rating, design_score: rating, condition_score: rating, clubhouse_score: rating, facilities_score: rating,
  review: text, review_date: '2026-02-15', helpful_count: 0, unhelpful_count: 0, is_mock: false,
  user_profiles: { id, display_name: NAMES[id] ?? id, username: id, profile_photo_url: null }, media: [],
});
const many = (n: number) => Array.from({ length: n }, (_, i) => row(`r${i}`, 8 + (i % 3) * 0.3));
const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const rgb = (hex: string) => { const el = document.createElement('i'); el.style.color = hex; return el.style.color; };
function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}{location.search}</output>;
}
function tab(courseName = 'Tralee', url = '/courses/C?tab=reviews') {
  return render(<MemoryRouter initialEntries={[url]}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><CourseReviewsTab courseId="course" courseName={courseName} /><LocationProbe /></QueryClientProvider></MemoryRouter>);
}
const card = (review: CourseReview, extra: Partial<React.ComponentProps<typeof FlatReviewRow>> = {}) =>
  render(<MemoryRouter><FlatReviewRow review={review} displayName="Sam Walsh" avatarUrl={null} context={null} onMediaClick={vi.fn()} {...extra} /></MemoryRouter>);
const ctx = (over: Partial<RaterContext>): RaterContext => ({ handicap: null, roundsHere: 0, coursesRated: null, perfectTens: null, gender: null, ...over });

beforeEach(() => {
  fixture.rows = []; fixture.known = []; fixture.user = undefined; fixture.loading = false; fixture.error = false; fixture.refetch = vi.fn(); fixture.responses = [];
  fixture.counts = {}; fixture.rpc = []; fixture.engagementCalls = []; fixture.sheets = []; fixture.openSheet = vi.fn();
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });
});
afterEach(() => { cleanup(); });

/**
 * Brief 181 — Reviews tab: comment on any review, and comment notifications
 * open the comments there. Setup copied whole from reviews91.test.tsx; the
 * additions are marked.
 */
const engagementReads = () => fixture.rpc.filter((c) => c.name === 'get_story_engagement');
const probe = () => document.querySelector<HTMLElement>('[data-comments-probe]');
const cardOf = (id: string) => document.querySelector<HTMLElement>(`[data-review-id="${id}"]`)!;
const commentButton = (id: string) => cardOf(id).querySelector<HTMLButtonElement>('button[data-review-comment]')!;
const three = () => { fixture.user = { id: 'viewer' }; fixture.rows = [row('mark', 8), row('thomas', 8.2), row('viewer', 9)]; };

describe('Brief 181 Reviews tab comments', () => {
  it("1. another person's card shows like, comment and More in that order; the own card shows only the comment button", () => {
    three();
    tab();
    for (const id of ['mark', 'thomas']) {
      const buttons = [...cardOf(id).querySelectorAll('.rv91-ft > button')];
      expect(buttons).toHaveLength(3);
      expect(buttons[0].hasAttribute('aria-pressed')).toBe(true);
      expect(buttons[0].classList.contains('rv91-comment')).toBe(false);
      expect(buttons[1].hasAttribute('data-review-comment')).toBe(true);
      expect(buttons[1].className).toBe('rv91-like rv91-comment');
      expect(buttons[1].hasAttribute('aria-pressed')).toBe(false);
      expect(buttons[2].getAttribute('aria-label')).toBe('More');
    }
    const own = [...cardOf('viewer').querySelectorAll('.rv91-ft > button')];
    expect(own).toHaveLength(1);
    expect(own[0].hasAttribute('data-review-comment')).toBe(true);
    expect((own[0] as HTMLButtonElement).disabled).toBe(false);
  });
  it('1. the 18px gap follows a like; alone on the own card the comment button is flush left', () => {
    three();
    tab();
    expect(commentButton('viewer').style.marginLeft).toBe('0px');
    expect(commentButton('mark').style.marginLeft).toBe('');
    expect(commentButton('thomas').style.marginLeft).toBe('');
  });
  it('1. a card outside the tab provider renders no comment button', () => {
    const { container } = card(row('sam', 9), { onToggleHelpful: vi.fn(), onOverflow: vi.fn() });
    expect(container.querySelector('.rv91-ft button[aria-pressed]')).not.toBeNull();
    expect(container.querySelector('[data-review-comment]')).toBeNull();
    cleanup();
    const mine = card(row('sam', 9), { isMine: true });
    expect(mine.container.querySelector('.rv91-ft')).toBeNull();
  });
  it('2. a count of 3 shows "3" beside the comment glyph; 0 shows the glyph alone', async () => {
    three();
    fixture.counts = { mark: 3 };
    tab();
    await waitFor(() => expect(commentButton('mark').querySelector('span')?.textContent).toBe('3'));
    expect(commentButton('mark').querySelector('svg')).not.toBeNull();
    expect(commentButton('mark').querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(commentButton('thomas').querySelector('svg')).not.toBeNull();
    expect(commentButton('thomas').querySelector('span')).toBeNull();
    expect(commentButton('viewer').querySelector('span')).toBeNull();
  });
  it("3. tapping the comment button opens the comments sheet on that review with no comment id", () => {
    three();
    tab();
    expect(probe()).toBeNull();
    fireEvent.click(commentButton('thomas'));
    expect(document.querySelectorAll('[data-comments-probe]')).toHaveLength(1);
    const props = fixture.sheets[fixture.sheets.length - 1];
    expect(props.isOpen).toBe(true);
    expect(props.targetType).toBe('review');
    expect(props.targetId).toBe('thomas');
    expect(props.initialCommentId ?? null).toBeNull();
    expect(fixture.openSheet).not.toHaveBeenCalled();
  });
  it('3. the own card opens the comments sheet on the own review', () => {
    three();
    tab();
    fireEvent.click(commentButton('viewer'));
    expect(probe()?.dataset.targetId).toBe('viewer');
    expect(probe()?.dataset.initialComment).toBe('');
  });
  it('4. the engagement hook is called for the whole list, once, with every rendered review id', async () => {
    three();
    tab();
    const rendered = [...document.querySelectorAll('[data-review-id]')].map((el) => el.getAttribute('data-review-id')).sort();
    expect(rendered).toEqual(['mark', 'thomas', 'viewer']);
    expect(fixture.engagementCalls.length).toBeGreaterThan(0);
    for (const call of fixture.engagementCalls) {
      expect(call.type).toBe('review');
      expect([...call.ids].sort()).toEqual(rendered);
    }
    await waitFor(() => expect(engagementReads()).toHaveLength(1));
    expect(engagementReads()[0].args.p_target_type).toBe('review');
    expect(engagementReads()[0].args.p_ids).toEqual(rendered);
  });
  it("5. a link with review and comment opens the tab's comments on that comment, never the review sheet", async () => {
    three();
    tab('Tralee', '/courses/C?tab=reviews&review=thomas&comment=c1');
    await waitFor(() => expect(probe()).not.toBeNull());
    expect(probe()?.dataset.targetType).toBe('review');
    expect(probe()?.dataset.targetId).toBe('thomas');
    expect(probe()?.dataset.initialComment).toBe('c1');
    expect(fixture.openSheet).not.toHaveBeenCalled();
    expect(cardOf('thomas').classList.contains('animate-soft-pulse')).toBe(true);
    expect(cardOf('mark').classList.contains('animate-soft-pulse')).toBe(false);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    expect(screen.getByTestId('location').textContent).toBe('/courses/C?tab=reviews');
  });
  it('6. a link with a review alone still opens the review sheet with neither field', async () => {
    three();
    tab('Tralee', '/courses/C?tab=reviews&review=thomas');
    await waitFor(() => expect(fixture.openSheet).toHaveBeenCalledTimes(1));
    const payload = fixture.openSheet.mock.calls[0][0];
    expect(payload.reviewId).toBe('thomas');
    expect('openComments' in payload).toBe(false);
    expect('initialCommentId' in payload).toBe(false);
    expect(probe()).toBeNull();
    expect(screen.getByTestId('location').textContent).toBe('/courses/C?tab=reviews');
  });
  it('7. an unknown review with a comment opens neither sheet', async () => {
    three();
    tab('Tralee', '/courses/C?tab=reviews&review=gone&comment=c1');
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/courses/C?tab=reviews'));
    await waitFor(() => expect(engagementReads()).toHaveLength(1));
    expect(probe()).toBeNull();
    expect(fixture.openSheet).not.toHaveBeenCalled();
    expect(document.querySelector('.animate-soft-pulse')).toBeNull();
  });
  it("8. closing the comments sheet refetches that review's engagement", async () => {
    three();
    tab();
    await waitFor(() => expect(engagementReads()).toHaveLength(1));
    fireEvent.click(commentButton('mark'));
    expect(engagementReads()).toHaveLength(1);
    fixture.counts = { mark: 1 };
    fireEvent.click(probe()!);
    expect(probe()).toBeNull();
    await waitFor(() => expect(engagementReads()).toHaveLength(2));
    expect(engagementReads()[1].args.p_ids).toContain('mark');
    await waitFor(() => expect(commentButton('mark').querySelector('span')?.textContent).toBe('1'));
  });
  it('9. CSS guard: .rv91-comment { margin-left:18px; } exists', () => {
    const css = readFileSync('src/components/courses/course-detail/reviews/reviews91.css', 'utf8');
    expect(css).toContain('.rv91-comment { margin-left:18px; }');
    expect(css.match(/\.rv91-comment\b/g)).toHaveLength(1);
  });
});
