/** Tour name → Sportradar URL slug, as tournament-live-sync resolves tourSlug.
 * Shared so round-complete and the nightly integrity check ask for the same tour. */
import { isRetiredTourName } from './tourRetirement.ts';
export function getTourSlug(tourName: string): string | null {
  if (isRetiredTourName(tourName)) return null;
  const normalized = (tourName || '').toUpperCase();
  const map: Record<string, string | null> = {
    'PGA': 'pga',
    'LPGA': 'lpga',
    'EURO': 'euro',
    'DP': 'euro',
    'CHAMP': 'champ',
    'PGAD': 'pgad',
    'OLY': null,
    'USGA': null,
  };
  return map[normalized] ?? 'pga';
}
