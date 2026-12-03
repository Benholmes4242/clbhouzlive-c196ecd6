/** Brief 92 — pure Media tab rules (titles, tiles, widths, captions). No React.
 * Hole card width follows stored cover geometry only (isWideMedia), so image
 * loading can never shift the rail. No amber: nothing here ranks the viewer. */
import { isWideMedia } from '@/components/courses/browse/railTileHeights';
import { capitalPhotoCount } from './holePhotoData';

export type MediaHeadState = 'shots' | 'none' | 'signedOut';
export function mediaHeadTitle(state: MediaHeadState, titleName: string): string {
  return state === 'none' ? `Nobody has shown ${titleName} yet` : `How ${titleName} really looks`;
}

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

export function placeList(labels: readonly string[]): string {
  const joined = labels.join(', ').toLowerCase();
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

export interface SummaryTile { value: string; label: string; small: string; key: 'shots' | 'holes' | 'places' }
export function summaryTiles({ counts, walk, holesTotal, groups }: {
  counts: { total: number; photos: number; videos: number };
  walk: { photographed: number; openCount: number } | null;
  holesTotal: number;
  groups: readonly string[];
}): SummaryTile[] {
  const shotsSmall = counts.photos > 0 && counts.videos > 0 ? plural(counts.videos, 'video', 'videos')
    : counts.videos > 0 ? 'No photos' : 'No videos';
  return [
    { key: 'shots', value: counts.total.toLocaleString('en-GB'), label: 'Shots', small: shotsSmall },
    walk
      ? { key: 'holes', value: String(walk.photographed), label: `Of ${holesTotal} holes`, small: walk.openCount > 0 ? `${walk.openCount} to go` : 'All shown' }
      : { key: 'holes', value: '–', label: 'Holes', small: 'No rounds yet' },
    { key: 'places', value: String(groups.length), label: 'Places', small: groups.length ? placeList(groups) : 'None yet' },
  ];
}

export function holeSectionTitle(photographed: number, total: number): string {
  return photographed >= total && total > 0 ? `All ${total} holes photographed` : `${photographed} of ${total} holes photographed`;
}

export const HOLE_CARD_PORTRAIT = 118;
export const HOLE_CARD_WIDE = 187;
export function holeCardWidth(shot?: { width?: number | null; height?: number | null } | null): number {
  return isWideMedia(shot?.width, shot?.height) ? HOLE_CARD_WIDE : HOLE_CARD_PORTRAIT;
}

export function numericOrdinal(n: number): string {
  const m = n % 100;
  const suffix = m >= 11 && m <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th';
  return `${n}${suffix}`;
}

export function hardestCaption(hole: { hole_no: number; avg_to_par: number } | null | undefined): { lead: string; rest: string; link: string } | null {
  if (!hole || !Number.isFinite(hole.avg_to_par)) return null;
  const ord = numericOrdinal(hole.hole_no);
  const par = hole.avg_to_par === 0 ? 'level par a round' : `${Math.abs(hole.avg_to_par).toFixed(1)} ${hole.avg_to_par > 0 ? 'over' : 'under'} par a round`;
  return { lead: `The ${ord} plays hardest here, ${par},`, rest: ' and nobody has shown it yet.', link: `Add the first shot of the ${ord} ›` };
}

export const PLACE_TITLES: Record<string, string> = {
  clubhouse: 'The clubhouse', food_drink: 'Food and drink', practice: 'The practice ground', pro_shop: 'The pro shop',
  views: 'The views', golfers: 'The golfers', conditions: 'Conditions', stay: 'Where to stay', other: 'Everything else',
};
export function placesTitle(groups: readonly { id: string; shots: readonly unknown[] }[]): string {
  if (groups.length === 1) return PLACE_TITLES[groups[0].id] ?? '';
  const total = groups.reduce((sum, group) => sum + group.shots.length, 0);
  return `${capitalPhotoCount(groups.length)} places, ${plural(total, 'shot', 'shots')}`;
}

export function everythingTitle({ hasTags, filter, counts }: {
  hasTags: boolean; filter: 'all' | 'photos' | 'videos' | string;
  counts: { total: number; photos: number; videos: number };
}): string {
  if (!hasTags) return 'All shots';
  const both = counts.photos > 0 && counts.videos > 0;
  if (filter === 'videos' || (!both && counts.videos > 0 && counts.photos === 0)) return plural(counts.videos, 'video', 'videos');
  if (filter === 'photos' || (!both && counts.photos > 0)) return plural(counts.photos, 'photo', 'photos');
  return plural(counts.total, 'shot', 'shots');
}
