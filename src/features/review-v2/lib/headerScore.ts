/** "{avg} from {n} members" applies only with at least one review and an
 * average. Pure, beside the facts hook so callers do not import the read. */
export function headerScore(facts: { avg: number | null; count: number }): { avg: string; count: number } | null {
  if (!facts.count || facts.avg == null || !Number.isFinite(facts.avg)) return null;
  return { avg: facts.avg.toFixed(1), count: facts.count };
}
