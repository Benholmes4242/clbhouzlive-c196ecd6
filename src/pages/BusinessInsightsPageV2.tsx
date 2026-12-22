/**
 * Business Insights (BRIEF_BUSINESS_INSIGHTS).
 *
 * The rules this file now encodes, because four of them were being broken:
 *   - 0 IS A FACT. A metric of zero renders "0". Only absent renders nothing,
 *     and only while the query is in flight (the Skeleton path).
 *   - The headline/funnel (CB82, InsightsFunnel) owns period changes:
 *     absolute below a base of 20, never red.
 *   - NOTHING IS INVENTED. No placeholder rows, no mock bars, no fabricated
 *     locations. A locked section says what it is waiting for and shows the
 *     member's REAL progress towards it.
 *
 * Brief 194 (signed-off insights_page_mock.html) — six parts, top to bottom:
 * headline → From seen to acted → Profile visits (How they found you inside)
 * → Your posts (the engagement figures inside) → Your followers (Who they are
 * inside) → Reviews (club-linked) → On the course (when available).
 * ONE post button on the page: Post as {business} under the funnel when nobody
 * saw you; otherwise Write a post in Your posts when the period has no posts;
 * otherwise none. Analysts never see either. Each card draws when its own
 * primary read settles; a failed read draws no card.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessInsightsFunnel } from '@/hooks/useBusinessInsightsFunnel';
import { InsightsFunnel } from '@/components/business/insights/InsightsFunnel';
import { InsightsVisitsSection } from '@/components/business/insights/InsightsVisitsSection';
import { InsightsFollowersSection } from '@/components/business/insights/InsightsFollowersSection';
import { InsightsPostsSection } from '@/components/business/insights/InsightsPostsSection';
import { InsightsReviewsSection } from '@/components/business/insights/InsightsReviewsSection';
import { InsightsCourseSection } from '@/components/business/insights/InsightsCourseSection';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { CourseStatusTeam } from '@/features/course-status/CourseStatusTeam';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { Button } from '@/components/ui/button';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import {
  A, BIZ_BODY,
} from '@/features/courses/components/holes/analytical/tokens';

type DateRange = '7d' | '30d' | '90d';
const RANGE_DAYS: Record<DateRange, number> = { '7d': 7, '30d': 30, '90d': 90 };

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────
const BusinessInsightsPageV2 = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<DateRange>('30d');

  useHideBottomNav();
  const { data: business, isLoading: businessLoading } = useBusinessProfile(id);
  const { data: membership, isLoading: membershipLoading, isFetched: membershipFetched } = useBusinessMembership(id);
  const { data: funnel, isError: funnelError } = useBusinessInsightsFunnel(membership?.canViewInsights ? business?.id : undefined, RANGE_DAYS[dateRange]);

  const isLoading = businessLoading || membershipLoading;

  useEffect(() => {
    // eslint-disable-next-line settled/no-not-loading-empty-check -- the branch already requires membershipFetched.
    if (membershipFetched && !membershipLoading && !membership?.canViewInsights && business) {
      navigate(`/business/${id}`, { replace: true });
    }
  }, [membershipFetched, membershipLoading, membership, business, id, navigate]);

  const rangeLabels: Record<DateRange, string> = { '7d': '7 days', '30d': '30 days', '90d': '90 days' };
  // Brief 194 §0.1 (Ben's ruling, 14 Dec 2026) — the period chips are drawn
  // here to the mock's values; no shared chip style draws them and RailChips
  // must not change for this page. The header's own edge closes the row.
  const rangePicker = (
    <div className="ins-periods" role="tablist" aria-label="Date range" data-period-chips>
      {(['7d', '30d', '90d'] as DateRange[]).map(r => (
        <button
          key={r}
          type="button"
          role="tab"
          className="ins-pchip"
          aria-selected={r === dateRange}
          data-period={RANGE_DAYS[r]}
          onClick={() => setDateRange(r)}
        >
          {rangeLabels[r]}
        </button>
      ))}
    </div>
  );

  if (isLoading || !membershipFetched) {
    // Brief 194 §9 — first open: the mock's loading shapes (state 15).
    const sk = (width: string, height: number, marginTop: number) => (
      <i className="ins-sk" data-sk style={{ width, height, marginTop }} />
    );
    return (
      <ManagePageShell title="Insights" belowTitle={rangePicker}>
        <div data-insights-loading aria-busy="true">
          <div className="ins-hero" data-sk-hero>{sk('80%', 24, 0)}{sk('55%', 24, 8)}{sk('45%', 12, 12)}</div>
          <section className="ins-card" data-sk-card="funnel">{sk('40%', 10, 0)}{sk('100%', 34, 16)}{sk('100%', 34, 16)}{sk('100%', 34, 16)}{sk('100%', 34, 16)}</section>
          <section className="ins-card" data-sk-card="visits">{sk('40%', 10, 0)}{sk('100%', 110, 16)}</section>
        </div>
      </ManagePageShell>
    );
  }

  if (!business) {
    return (
      <ManagePageShell title="Insights">
        <div className="max-w-xl mx-auto mt-10 text-center px-4">
          <p style={BIZ_BODY}>Business not found</p>
          <Button onClick={() => navigate('/')} className="mt-4 border-0" style={{ background: A.INK, color: A.CANVAS }}>Go home</Button>
        </div>
      </ManagePageShell>
    );
  }

  // TERMINAL, not a skeleton: the redirect effect above normally moves the
  // viewer on, but this state must never be able to hang.
  if (!membership?.canViewInsights) {
    return (
      <ManagePageShell title="Insights">
        <div className="max-w-xl mx-auto mt-10 text-center px-4">
          <p style={BIZ_BODY}>You don't have access to this business's insights.</p>
          <Button onClick={() => navigate(`/business/${id}`, { replace: true })} className="mt-4 border-0" style={{ background: A.INK, color: A.CANVAS }}>Back to profile</Button>
        </div>
      </ManagePageShell>
    );
  }

  const canPost = !!membership.role && ['owner', 'admin', 'editor'].includes(membership.role);
  const days = RANGE_DAYS[dateRange];
  const openStudio = () => usePostStudioStore.getState().openPostStudio({ actorType: 'business', actorId: business.id });
  // Brief 194 §8 — exactly one post button. "Post as" lives under the funnel
  // when nobody saw you; Write a post is offered only once the funnel has
  // settled with somebody having seen you (or failed, so it draws no button).
  const canWrite = canPost && (funnelError || (!!funnel && funnel.saw.value > 0));

  return (
    <ManagePageShell title="Insights" subtitle={business.name} belowTitle={rangePicker}>
      <div data-insights-page>
        {/* Brief 247 §5: rating status, team only. Its own read; refused, failed or empty draws nothing. */}
        <CourseStatusTeam businessId={business.id} />
        {/* §1 headline + §2 From seen to acted. Nothing until the first read
            settles or if it fails; period switches keep the previous figures. */}
        {funnel && !funnelError && (
          <InsightsFunnel funnel={funnel} businessName={business.name} days={days} canPost={canPost} onPost={openStudio} />
        )}

        {/* §3 Profile visits, with How they found you inside the same card. */}
        <InsightsVisitsSection businessId={business.id} range={dateRange} />

        {/* §4 Your posts, holding the engagement figures and followers who saw a post. */}
        <InsightsPostsSection
          businessId={business.id}
          days={days}
          canPost={canWrite}
          onPost={openStudio}
          onOpen={(postId) => navigate(`/post/${postId}`)}
        />

        {/* §5 Your followers, holding Who they are. */}
        <InsightsFollowersSection businessId={business.id} businessName={business.name} days={days} />

        {/* §6 Reviews (club-linked only). */}
        {business.club_id && (
          <InsightsReviewsSection businessId={business.id} businessName={business.name} days={days} canManage={!!membership.canManage} onNavigate={navigate} />
        )}

        {/* §7 On the course (drawn only when the server says available). */}
        <InsightsCourseSection businessId={business.id} businessName={business.name} days={days} onNavigate={navigate} />
      </div>
    </ManagePageShell>
  );
};

export default BusinessInsightsPageV2;
