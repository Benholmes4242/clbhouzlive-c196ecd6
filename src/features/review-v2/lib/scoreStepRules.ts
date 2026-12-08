/** Step 2 owns required-score nudges and footer priority; no round/handicap reads.
 * Shared score-step requirements/footer priority live here; useScoreRuler owns
 * tap/drag/keyboard bounds so overall/category controls cannot diverge.
 * categoryAverage owns the receipt/heading mean, never the overall. SubmitBar
 * owns the fixed score footer and its measured reservation callback. */
import type { CategoryKey, ReviewComposerState } from '../types';

export const SCORE_CATEGORIES: CategoryKey[] = ['design', 'condition', 'clubhouse', 'facilities'];
export const snapScore = (value: number) => Math.round(Math.max(1, Math.min(10, value)) * 10) / 10;
export const barValueFromX = (x: number, width: number) => snapScore(width > 0 ? x / width * 10 : 1);
/** Uses the header aggregate verbatim; edits remove only the saved overall. */
export function membersComparisonBase(avg: number | null, count: number, savedRating?: number | null) {
  if (avg == null || !Number.isFinite(avg) || count <= 0) return null;
  if (savedRating == null) return avg;
  return count > 1 ? (avg * count - savedRating) / (count - 1) : null;
}
export function missingScores(state: Pick<ReviewComposerState, 'overall' | 'scores'>) {
  const categories = SCORE_CATEGORIES.filter(key => state.scores[key] == null);
  return { overall: state.overall == null, categories, ready: state.overall != null && categories.length === 0 };
}
export function scoreAction(state: Pick<ReviewComposerState, 'overall' | 'scores'>, edit: boolean, submitting: boolean) {
  const missing = missingScores(state);
  if (submitting) return { key: edit ? 'saving' : 'posting', quiet: false, count: 0 };
  if (missing.overall) return { key: 'step3.setScore', quiet: true, count: 1 };
  if (missing.categories.length === 1) return { key: 'step3.oneLeft', quiet: true, count: 1, category: missing.categories[0] };
  if (missing.categories.length > 1) return { key: 'step3.nLeft', quiet: true, count: missing.categories.length };
  return { key: edit ? 'step3.save' : 'step3.post', quiet: false, count: 0 };
}
export function scoreFooter(state: Pick<ReviewComposerState, 'overall' | 'scores' | 'shareToFeed'>, threshold: string | null) {
  if (state.overall == null) return null;
  if (threshold) return { threshold };
  return null;
}
export function scoreShareKey(mediaCount: number, hasWords: boolean) {
  if (mediaCount > 0) return hasWords ? 'shareMediaWords' : 'shareMedia';
  return hasWords ? 'shareWords' : 'shareScore';
}/** Brief 130 §3.4: the score footer's threshold line. n = existing ratings + 1.
 * n === min: this review turns the full scores on; n < min: they come later;
 * n > min, an edit, or an unknown count: no line (never a false promise). */
export function thresholdLineKey(existingRatings: number | null | undefined, min: number, edit: boolean):
  { key: 'step3.thresholdLive' | 'step3.thresholdFirst'; n: number; min: number } | null {
  if (edit || existingRatings == null || !Number.isFinite(existingRatings)) return null;
  const n = existingRatings + 1;
  if (n === min) return { key: 'step3.thresholdLive', n, min };
  if (n < min) return { key: 'step3.thresholdFirst', n, min };
  return null;
}
