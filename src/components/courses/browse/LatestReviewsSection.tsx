import { ReviewRailSlot } from '../ReviewRailSlot';
import type { LatestReview } from '@/components/explore-tab-new/courseled/hooks/useLatestReviews';

import { SectionHead, SECTION_WRAP, HEAD_GAP } from './SectionHead';
import { LatestReviewsShell } from './sectionShells';

/** BRIEF 80C §2: written text, all four composer category scores, an overall
 *  score and at least one photo or video. Scoped to this section only. */
export function isCompleteReview(r: LatestReview): boolean {
  const b = r.breakdown;
  const has = (v: number | null | undefined) => typeof v === 'number' && Number.isFinite(v) && v > 0;
  const mediaCount = Math.max((r.media ?? []).filter((m) => !!m?.url).length, r.mediaCount ?? 0, r.mediaUrl ? 1 : 0);
  return !!r.quote?.trim()
    && !!b && has(b.design) && has(b.conditions) && has(b.clubhouse) && has(b.facilities)
    && has(r.rating)
    && mediaCount >= 1;
}

/** No following section top padding: reproduce SECTION_WRAP's 14+20 seam here. */
export const LATEST_REVIEWS_WRAP = { ...SECTION_WRAP, paddingBottom: 34 };

/** LATEST REVIEWS — the page ends at these rails; no sheet (BRIEF_COURSES_PAGE_DEVICE_REVISION §2).
 *  LATEST_REVIEWS_MAGAZINE: kicker "In golfers' words", then the two rails. */
export function LatestReviewsSection({ reviews, onReviewPress, loading = false }: {
  reviews: LatestReview[];
  /** Waiting for reviews: draw the shell rather than nothing. */
  loading?: boolean;
  onReviewPress: (r: LatestReview) => void;
}) {
  // 80C: this section shows only complete reviews; other surfaces keep every review.
  const complete = reviews.filter(isCompleteReview);
  if (complete.length === 0) return loading ? <LatestReviewsShell /> : null;
  return (
    <section style={LATEST_REVIEWS_WRAP}>
      <SectionHead tone="amber" kicker="In golfers' words" title="Latest reviews" />
      <div style={{ marginLeft: -16, marginRight: -16, marginTop: HEAD_GAP }}>
        <ReviewRailSlot reviews={complete} onReviewPress={onReviewPress} />
      </div>
    </section>
  );
}
