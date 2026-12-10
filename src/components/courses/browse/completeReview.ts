import type { LatestReview } from '@/components/explore-tab-new/courseled/hooks/useLatestReviews';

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
