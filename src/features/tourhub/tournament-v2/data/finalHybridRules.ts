/**
 * Brief 57A — tournament page, final: pure rules for the page's finished
 * hybrid layout. Tiles read only get_tournament_week_facts (the same query the
 * overview's final band holds); null facts keep hybridCompletedTiles.
 */
import type { HybridTile } from '../../components/overview-v3/hybridOverviewRules';
import type { WeekFacts } from './weekFactsRules';

/** Winning margin · Low round · Most birdies · Made the cut (or Field); a missing value drops its tile. */
export function finalPageTiles(facts: WeekFacts | null, fallback: HybridTile[]): HybridTile[] {
  if (!facts) return fallback;
  const base = (key: string) => fallback.find(c => c.key === key) ?? null;
  const margin: HybridTile | null = facts.margin != null ? { key: 'margin', label: 'Winning margin', value: facts.playoff || facts.margin === 0 ? 'PO' : String(facts.margin) } : base('margin');
  const low: HybridTile | null = facts.low_round ? { key: 'lowRound', label: 'Low round', value: String(facts.low_round.strokes) } : null;
  const birdies: HybridTile | null = facts.most_birdies ? { key: 'birdies', label: 'Most birdies', value: String(facts.most_birdies.count) } : null;
  const field: HybridTile | null = facts.cut ? { key: 'field', label: 'Made the cut', value: String(facts.cut.made) }
    : facts.field_size ? { key: 'field', label: 'Field', value: String(facts.field_size) } : base('field');
  return [margin, low, birdies, field].filter((c): c is HybridTile => c != null);
}
