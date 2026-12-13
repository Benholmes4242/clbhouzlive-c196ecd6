/**
 * CB68 — Business home Section 3: Do next. Signed-off biz-donext.html.
 *
 * Renders NOTHING until every source its role can see has settled, then
 * once; with no trigger it renders nothing at all (no heading, no space).
 * A source that errors drops only its own trigger (see doNext.ts). Sources:
 * the membership row (already settled by the page), pending team requests,
 * the unreplied-reviews summary count and useBusinessWeek (shared cache with This week).
 * Brief 184: owners/admins also read the verification request and the course
 * claim (moved here from the header, mapped by the same rules); a row with no
 * action has no button, and the claim sheet lives here.
 * CB68.1: review_date is the golfer's played date, so no wait is claimed and the
 * read fetches zero rows (summary only). Copy: common:business.doNext.*.
 */
import { SECTION_EYEBROW } from '@/lib/tokens/type';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import { useBusinessPendingRequestsOldest } from '@/hooks/useBusinessPendingRequestsOldest';
import { useBusinessReviews } from '@/hooks/useBusinessReviews';
import { useBusinessWeek } from '@/hooks/useBusinessWeek';
import { useBusinessVerificationRequest, deriveVerificationState } from '@/hooks/useBusinessVerificationRequest';
import { useBusinessCourseClaim } from '@/hooks/useBusinessCourseClaim';
import { CLUB_ANALYTICS_CATEGORY } from '@/features/business/clubAnalytics/useClubCourseLink';
import { ClaimYourCourseSheet } from '@/components/business/ClaimYourCourseSheet';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { H } from './BusinessHomeHeader';
import { buildDoNext, resolveDoNextMsg, resolveDoNextSub, type DoNextItem } from './doNext';

/** Only the summary count is needed; no review rows are read. */
export const DO_NEXT_REVIEWS_LIMIT = 0;

export function BusinessDoNextCard({ membership, userId }: { membership: BusinessMembership; userId?: string }) {
  const navigate = useNavigate();
  const [claimOpen, setClaimOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const { role, business } = membership;
  const manager = role === 'owner' || role === 'admin';
  const editorPlus = manager || role === 'editor';
  const needReviews = manager && !!business.club_id && business.is_verified === true;

  const pendingQ = useBusinessPendingRequestsOldest(manager ? business.id : undefined);
  const reviewsQ = useBusinessReviews(needReviews ? business.id : undefined, {
    filter: 'unreplied', sort: 'recent', limit: DO_NEXT_REVIEWS_LIMIT,
  });
  const weekQ = useBusinessWeek(editorPlus ? business.id : undefined);
  // Editors and analysts never read these two (undefined id = disabled).
  const verificationQ = useBusinessVerificationRequest(manager ? business.id : undefined);
  const claimQ = useBusinessCourseClaim(manager ? business.id : undefined);
  const claimApplies = business.category === CLUB_ANALYTICS_CATEGORY && !business.club_id;

  const settled =
    (!manager || (!pendingQ.isPending && !verificationQ.isPending && !claimQ.isPending)) &&
    (!needReviews || !reviewsQ.isPending) &&
    (!editorPlus || !weekQ.isPending);

  const items = useMemo<DoNextItem[]>(() => {
    if (!editorPlus || !settled) return [];
    const reviewsData = reviewsQ.data;
    const request = verificationQ.data;
    const claim = claimQ.data;
    return buildDoNext({
      verification: !manager || verificationQ.isError ? undefined : {
        state: deriveVerificationState(business.is_verified, request),
        domain: !!request?.requires_domain_check && !request?.domain_confirmed,
      },
      claim: !manager || claimQ.isError ? undefined : {
        applies: claimApplies,
        inFlight: claim?.status === 'pending' || claim?.status === 'needs_more_info',
        courseName: claim?.courseName ?? null,
      },
      role,
      business,
      pending: pendingQ.isError ? undefined : pendingQ.data,
      reviews: reviewsQ.isError || !reviewsData ? undefined : { awaiting: reviewsData.summary.awaiting_reply },
      week: weekQ.isError ? undefined : weekQ.data,
      locale: i18n?.language,
    });
  }, [editorPlus, settled, manager, claimApplies, role, business, pendingQ.isError, pendingQ.data, reviewsQ.isError, reviewsQ.data, weekQ.isError, weekQ.data, verificationQ.isError, verificationQ.data, claimQ.isError, claimQ.data, i18n?.language]);

  if (items.length === 0) return null;

  const tap = (item: DoNextItem) => {
    if (!item.onTap) return;
    if (item.onTap.type === 'post') {
      usePostStudioStore.getState().openPostStudio({ actorType: 'business', actorId: item.onTap.actorId });
    } else if (item.onTap.type === 'claim') {
      setClaimOpen(true);
    } else {
      navigate(item.onTap.to);
    }
  };

  return (
    <section
      data-business-do-next=""
      style={{ margin: '12px 16px 0', background: H.card, border: `1px solid ${H.line}`, borderRadius: 18, padding: 16 }}
    >
      <div style={{ ...SECTION_EYEBROW, color: H.ink }}>
        {t('business.doNext.kicker')}
      </div>
      <div style={{ marginTop: 10 }}>
        {items.map((item, i) => (
          <div
            key={item.kind}
            data-do-next={item.kind}
            data-do-next-state={item.state}
            style={{
              display: 'flex', gap: 12, alignItems: 'center',
              padding: i === 0 ? '4px 0 11px' : '11px 0',
              borderTop: i === 0 ? 0 : `1px solid ${H.hair}`,
            }}
          >
            <div
              data-do-next-num=""
              style={{
                width: 22, height: 22, borderRadius: 11, border: '1px solid rgba(255,255,255,0.18)', flex: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: H.mute,
              }}
            >
              {i + 1}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: 14, fontWeight: 700, color: H.ink }}>{resolveDoNextMsg(t, item.title)}</b>
              {item.sub.length > 0 && (
                <span style={{ display: 'block', marginTop: 2, fontSize: 12, lineHeight: 1.38, color: H.mute }}>{resolveDoNextSub(t, item.sub)}</span>
              )}
            </div>
            {item.action && (
              <button
                type="button"
                data-do-next-action=""
                onClick={() => tap(item)}
                style={{
                  flex: 'none', height: 30, padding: '0 13px', borderRadius: 15, border: `1px solid ${H.btnHair}`,
                  background: H.actFill, color: H.ink, fontSize: 12.5, fontWeight: 700, display: 'flex', alignItems: 'center',
                }}
              >
                {resolveDoNextMsg(t, item.action)}
              </button>
            )}
          </div>
        ))}
      </div>
      {manager && claimApplies && (
        <ClaimYourCourseSheet
          open={claimOpen}
          onClose={() => setClaimOpen(false)}
          businessId={business.id}
          businessName={business.name}
          userProfileId={userId}
        />
      )}
    </section>
  );
}
