/**
 * BRIEF 208 §13 — a finished season's final list is fetched once more.
 *
 * The daily run only fetches the season it picks as current. When the tour
 * rolls into its next season straight after the final event, the last list
 * stored for the finished season is the one fetched on the final MORNING, so
 * it still shows the leader going into the last round and never the champion.
 *
 * Rule: after the current-season fetch, look at the season before it. If that
 * season's final event has finished (its end date + 1 day, UTC, has passed)
 * and the newest stored scraped_at is earlier than that line, fetch that
 * season once more through the same explicit-year path and replace its rows
 * the same way. Never more than one extra season per run. A season with no
 * stored rows is left alone: there is nothing stale to correct, and a failed
 * fetch would otherwise repeat on every run for ever.
 *
 * The client reads the same line (isPostFinalSnapshot in seasonRecapRules.ts):
 * a list taken before it never names a champion.
 *
 * Pure and runtime-neutral (no Deno, no network) so the app's checks can
 * exercise it; index.ts supplies the reads and the fetch.
 */
const DAY_MS = 86_400_000;

export interface FinalEventRow {
  end_date: string | null;
  status: string | null;
  event_type: string | null;
}

/** The instant a season's final event counts as finished: the latest end date
 * among its stroke/team, non-cancelled events, plus one day (UTC midnight). */
export function finalEventCutoff(events: FinalEventRow[]): string | null {
  let last: string | null = null;
  for (const e of events) {
    if (!e.end_date) continue;
    if (!['stroke', 'team'].includes(e.event_type ?? '')) continue;
    if (['cancelled', 'canceled'].includes((e.status ?? '').toLowerCase())) continue;
    const day = e.end_date.slice(0, 10);
    if (!last || day > last) last = day;
  }
  if (!last) return null;
  const t = Date.parse(`${last}T00:00:00Z`);
  return Number.isFinite(t) ? new Date(t + DAY_MS).toISOString() : null;
}

export function needsFinalRefresh(input: { latestScrapedAt: string | null; cutoff: string | null; now: Date }): boolean {
  const { latestScrapedAt, cutoff, now } = input;
  if (!cutoff || !latestScrapedAt) return false;
  const line = Date.parse(cutoff);
  const taken = Date.parse(latestScrapedAt);
  if (!Number.isFinite(line) || !Number.isFinite(taken)) return false;
  // The final event must itself be over before its list can be final.
  if (now.getTime() < line) return false;
  return taken < line;
}

export interface PreviousSeasonDeps<R> {
  /** Newest scraped_at stored for that season; null when it has no rows. */
  latestScrapedAt: (season: number) => Promise<string | null>;
  /** That season's events for the tour. */
  seasonEvents: (season: number) => Promise<FinalEventRow[]>;
  /** The existing explicit-year fetch-and-replace. */
  scrape: (season: number) => Promise<R>;
  now: Date;
  log?: (message: string) => void;
}

export interface PreviousSeasonOutcome<R> {
  season: number;
  refreshed: boolean;
  reason: 'refreshed' | 'already_final' | 'no_stored_rows' | 'no_final_event' | 'final_event_not_over';
  cutoff: string | null;
  latestScrapedAt: string | null;
  result?: R;
}

/** Looks at exactly one season (currentSeason - 1) and fetches it at most once. */
export async function refreshPreviousSeasonIfStale<R>(currentSeason: number, deps: PreviousSeasonDeps<R>): Promise<PreviousSeasonOutcome<R>> {
  const season = currentSeason - 1;
  const log = deps.log ?? (() => {});
  const [latestScrapedAt, events] = await Promise.all([deps.latestScrapedAt(season), deps.seasonEvents(season)]);
  const cutoff = finalEventCutoff(events);
  const base = { season, cutoff, latestScrapedAt };
  if (!cutoff) { log(`previous season ${season}: no final event found - left alone`); return { ...base, refreshed: false, reason: 'no_final_event' }; }
  if (!latestScrapedAt) { log(`previous season ${season}: no stored rows - left alone`); return { ...base, refreshed: false, reason: 'no_stored_rows' }; }
  if (deps.now.getTime() < Date.parse(cutoff)) { log(`previous season ${season}: final event not over until ${cutoff} - left alone`); return { ...base, refreshed: false, reason: 'final_event_not_over' }; }
  if (!needsFinalRefresh({ latestScrapedAt, cutoff, now: deps.now })) {
    log(`previous season ${season}: stored list (${latestScrapedAt}) is after the final event (${cutoff}) - nothing to do`);
    return { ...base, refreshed: false, reason: 'already_final' };
  }
  log(`previous season ${season}: stored list (${latestScrapedAt}) predates the final event's finish (${cutoff}) - fetching it once more`);
  const result = await deps.scrape(season);
  return { ...base, refreshed: true, reason: 'refreshed', result };
}
