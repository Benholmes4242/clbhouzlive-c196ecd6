import { retiredPhotoFolders } from '../../supabase/functions/_shared/tourRetirement';

const R2_BASE = 'https://pub-f598829c702247c88b3281e7ee9e35ea.r2.dev';

const SILHOUETTE = `${R2_BASE}/DP%20World%20Tour/Silhouette.webp`;

const TOUR_FOLDER: Record<string, string> = {
  pga:  'PGA%20Tour',
  PGA:  'PGA%20Tour',
  euro: 'DP%20World%20Tour',
  EURO: 'DP%20World%20Tour',
  eur:  'DP%20World%20Tour',
  dp:   'DP%20World%20Tour',
  DP:   'DP%20World%20Tour',
  dpwt: 'DP%20World%20Tour',
  lpga: 'LPGA',
  LPGA: 'LPGA',
  pgad: 'Korn%20Ferry',
  PGAD: 'Korn%20Ferry',
  'korn-ferry': 'Korn%20Ferry',
  champ: 'PGA%20Champions',
  CHAMP: 'PGA%20Champions',
  'champions-tour': 'PGA%20Champions',
};

// Player photos live in their HOME tour folder, which may differ from the
// event's tour (majors, co-sanctioned events, Korn Ferry defending champs etc).
// PGA Tour is the maintained/current asset set, so it is always tried first.
const FALLBACK_FOLDER_ORDER = [
  'PGA%20Tour',
  'DP%20World%20Tour',
  'Korn%20Ferry',
  'PGA%20Champions',
  'LPGA',
];

function buildUrl(folder: string, nameKey: string): string {
  // Champions Tour R2 files use underscores; all other tours use spaces
  const filename = folder === 'PGA%20Champions' ? nameKey.replace(/ /g, '_') : nameKey;
  return `${R2_BASE}/${folder}/${encodeURIComponent(filename)}.webp`;
}

/**
 * Returns the R2 headshot URL for a player (event-tour folder only).
 * Falls back to the shared silhouette placeholder if tour code is unknown.
 */
export function getPlayerHeadshotUrl(playerName: string, tourCode: string, headshotOverride?: string | null): string {
  const folder = TOUR_FOLDER[tourCode];
  if (!folder || (!playerName && !headshotOverride)) return SILHOUETTE;
  const nameKey = headshotOverride || playerName;
  return buildUrl(folder, nameKey);
}

/**
 * Returns an ORDERED list of candidate R2 URLs to try for a player.
 * PGA Tour folder is tried first, then the event-tour folder, then the rest.
 * The avatar walks the list on error and uses the first that loads.
 */
export function getPlayerHeadshotCandidates(
  playerName: string,
  tourCode: string,
  headshotOverride?: string | null,
): string[] {
  if (!playerName && !headshotOverride) return [];
  const nameKey = headshotOverride || playerName;
  const eventFolder = TOUR_FOLDER[tourCode];
  // PGA Tour folder is the maintained asset set - always tried FIRST.
  // Players without a PGA file fall through to the event-tour folder,
  // then the remaining tours. (Other folders may hold stale files.)
  // Brief 212 ruling 2: a retired tour's folder is read last, so a player who
  // also plays an active tour keeps a photo that only sits there. Read only.
  const folders = ['PGA%20Tour', eventFolder, ...FALLBACK_FOLDER_ORDER, ...retiredPhotoFolders()]
    .filter((f): f is string => Boolean(f))
    .filter((f, i, arr) => arr.indexOf(f) === i);
  return folders.map((folder) => buildUrl(folder, nameKey));
}

export { SILHOUETTE as PLAYER_SILHOUETTE_URL };
