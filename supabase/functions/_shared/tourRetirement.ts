/** THE retirement rule (Brief 212), shared by the app's tour registry and every
 * server function. This is the only file that names a retired tour: every
 * surface and function asks here and keeps no branch of its own. Hide, never
 * delete: stored rows stay, nothing reads, shows, requests or writes them. */
export const RETIRED_TOURS = { liv: true } as const;
const RETIRED_SLUGS: readonly string[] = Object.keys(RETIRED_TOURS);
const clean = (value: string | null | undefined): string => (value ?? '').toLowerCase().trim();

/** The retired tour a stored name, code, slug or board id belongs to, else null. */
export function retiredTourSlug(value: string | null | undefined): string | null {
  const name = clean(value);
  if (!name) return null;
  return RETIRED_SLUGS.find(slug => name === slug || name === `${slug} golf` || name === `${slug}-golf` || name === `${slug} golf league` || name === `${slug}pts`) ?? null;
}
export function isRetiredTourName(value: string | null | undefined): boolean {
  return retiredTourSlug(value) !== null;
}
export function activeSyncTours<T extends string>(tours: readonly T[]): T[] {
  return tours.filter(tour => !isRetiredTourName(tour));
}
/** Every spelling a retired tour takes in sr_players.tour_codes. */
export function retiredTourCodes(): string[] {
  return RETIRED_SLUGS.flatMap(slug => [slug, slug.toUpperCase()]);
}
/** A player's tours with the retired ones left out, order kept. */
export function activeTourCodes<T extends string>(codes: readonly T[] | null | undefined): T[] {
  return (codes ?? []).filter(code => !!code && !isRetiredTourName(code));
}
/** True when a player has tours and every one of them is retired. */
export function isRetiredOnlyPlayer(codes: readonly string[] | null | undefined): boolean {
  const list = (codes ?? []).filter(Boolean);
  return list.length > 0 && list.every(code => isRetiredTourName(code));
}
/** Photo folders that pre-date a retirement. READ ONLY, and only as the last
 * place looked: a player who still plays an active tour keeps the photo stored
 * there. Nothing is uploaded to, listed from or labelled by these folders. */
export function retiredPhotoFolders(): string[] {
  return RETIRED_SLUGS.map(slug => slug.toUpperCase());
}
/** A scheduled job named for a retired tour, e.g. sync-player-stats-<tour>-2026. */
export function isRetiredTourJob(jobName: string | null | undefined): boolean {
  return clean(jobName).split(/[-_\s]+/).some(part => RETIRED_SLUGS.includes(part));
}
/** A record with its retired-tour keys left out. */
export function withoutRetiredTours<V>(record: Record<string, V>): Record<string, V> {
  return Object.fromEntries(Object.entries(record).filter(([key]) => !isRetiredTourName(key)));
}
/** Explicit requests: true when the tour is retired, and logs the one refusal line. */
export function refuseRetiredTour(fn: string, tour: string | null | undefined): boolean {
  if (!isRetiredTourName(tour)) return false;
  console.log(`[${fn}] retired tour refused: ${clean(tour)}`);
  return true;
}
export async function activeTournamentRows<T extends { season_id: string }>(supabase: any, rows: T[]): Promise<T[]> {
  if (!rows.length) return rows;
  const ids = [...new Set(rows.map(row => row.season_id).filter(Boolean))];
  const { data, error } = await supabase.from('sr_seasons').select('id,tour_name').in('id', ids);
  if (error) throw error;
  const retiredIds = new Set((data ?? []).filter((row: any) => isRetiredTourName(row.tour_name)).map((row: any) => row.id));
  return rows.filter(row => !retiredIds.has(row.season_id));
}
