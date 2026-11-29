/** Brief 57B, upcoming: the course-at-a-glance tiles from the existing glanceFacts
 * (longest hole, shortest par 4 or "Reachable"), in the overview's tile shape. */
import { copy, ordinal, glanceFacts } from './tournamentRules';
import type { HybridTile } from '../../components/overview-v3/hybridOverviewRules';

export function upcomingGlanceTiles(glance: ReturnType<typeof glanceFacts>): HybridTile[] {
  if (!glance) return [];
  const out: HybridTile[] = [];
  if (glance.longest) out.push({ key: 'longest', label: `Longest · ${glance.longest.yards} yds`, value: ordinal(glance.longest.hole_no) });
  if (glance.shortest) out.push({ key: 'shortest4', label: `Shortest par 4 · ${glance.shortest.yards <= 330 ? 'Reachable' : `${glance.shortest.yards} yds`}`, value: ordinal(glance.shortest.hole_no) });
  return out;
}
