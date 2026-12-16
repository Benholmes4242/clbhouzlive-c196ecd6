/**
 * The DP World Tour rankings page as a data source (Brief 210).
 *
 * The tour withdrew its /api/sportdata JSON feed between 15 and 16 Dec 2026.
 * The same payload is now delivered inside the public rankings page:
 *   GET https://www.europeantour.com/{brand}/rankings?season={year}
 *   <script id="__NEXT_DATA__" type="application/json"> ->
 *   props.pageProps.initialRankingData
 * No key, no cookie. This module is pure (no Deno, no database) so the
 * extraction, the guards and the row mapping are checked from src/test.
 *
 * Guards owned here, each with its own message, each writing nothing:
 *   - the page carries no __NEXT_DATA__ script
 *   - that script is not valid JSON
 *   - it carries no props.pageProps.initialRankingData
 *   - the payload's Season is not the season asked for (an ignored ?season=
 *     must never store one year's list under another)
 * The main group is always found by MainGroup: true. Its id changes every
 * season (388 for 2026, 405 for 2027) and is never written down here.
 */

/** NOT a spoofed browser agent: Akamai refuses those from a datacentre IP. */
export const RANKINGS_USER_AGENT = "clbhouz-rankings-sync/1.0 (+https://clbhouz.com)";

export function rankingsPageUrl(brand: string, season: number): string {
  return `https://www.europeantour.com/${brand}/rankings?season=${season}`;
}

export function rankingsRequestHeaders(): Record<string, string> {
  return { "User-Agent": RANKINGS_USER_AGENT, Accept: "text/html" };
}

export interface RankingsPageResponse { status: number; ok: boolean; raw: string }

/** The one request this job makes to the tour. */
export async function fetchRankingsPage(
  url: string,
  fetchImpl: (input: string, init?: { headers?: Record<string, string> }) => Promise<{ status: number; ok: boolean; text(): Promise<string> }> = fetch,
): Promise<RankingsPageResponse> {
  const response = await fetchImpl(url, { headers: rankingsRequestHeaders() });
  const raw = await response.text();
  return { status: response.status, ok: response.ok, raw };
}

export interface FeedRankingGroup {
  Group: number;
  CurrentRank: number | null;
  RankMoved?: number | null;
  CurrentPoints?: number | null;
  EventsPlayed?: number | null;
  EventWins?: number | null;
}

export interface FeedPlayer {
  PlayerId?: number;
  FirstName?: string | null;
  LastName?: string | null;
  CountryCode?: string | null;
  RankingGroups?: FeedRankingGroup[];
}

export interface FeedPayload {
  Season?: number | string | null;
  LastUpdated?: string;
  LastEventId?: number;
  LastEventName?: string;
  Groups?: Array<{ Group: number; Name?: string; MainGroup?: boolean }>;
  Players?: FeedPlayer[];
}

export const NO_NEXT_DATA = "Rankings page carries no __NEXT_DATA__ script";
export const NEXT_DATA_NOT_JSON = "Rankings page __NEXT_DATA__ is not valid JSON";
export const NO_RANKING_DATA = "Rankings page __NEXT_DATA__ carries no props.pageProps.initialRankingData";

export type Extracted = { ok: true; payload: FeedPayload } | { ok: false; message: string };

const NEXT_DATA_SCRIPT = /<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i;

/** HTML of the rankings page -> the payload the old feed used to return. */
export function extractInitialRankingData(html: string): Extracted {
  const m = NEXT_DATA_SCRIPT.exec(html ?? "");
  if (!m) return { ok: false, message: NO_NEXT_DATA };
  let data: unknown;
  try {
    data = JSON.parse(m[1]);
  } catch {
    return { ok: false, message: NEXT_DATA_NOT_JSON };
  }
  // deno-lint-ignore no-explicit-any
  const payload = (data as any)?.props?.pageProps?.initialRankingData;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, message: NO_RANKING_DATA };
  }
  return { ok: true, payload: payload as FeedPayload };
}

/** Null when the payload is for the season asked for, else the failure message. */
export function seasonMismatch(payload: FeedPayload, season: number): string | null {
  const got = Number(payload.Season);
  if (payload.Season == null || payload.Season === "" || !Number.isFinite(got) || got !== season) {
    return `Rankings page returned season ${payload.Season ?? "none"}, not the ${season} asked for - refusing to write`;
  }
  return null;
}

/** The Race to Dubai group id, found by MainGroup: true and nothing else. */
export function findMainGroup(payload: FeedPayload): number | null {
  return payload.Groups?.find((g) => g.MainGroup === true)?.Group ?? null;
}

export interface MappedRow {
  player_name: string;
  player_id: string | null;
  tour_code: string;
  season_year: number;
  position: number;
  position_change: string;
  points: number | null;
  tournaments_played: number | null;
  country: string | null;
  wins: number | null;
  scraped_at: string;
  updated_at: string;
}

export interface MappedRows {
  rows: MappedRow[];
  /** Feed first/last kept per row so pass 2 can match on discrete fields. */
  feedNames: Array<{ first: string; last: string }>;
  skippedNoMainGroup: number;
  skippedNullRank: number;
}

/** Players -> rows. Moved verbatim from index.ts so it can be checked. */
export function mapRankingRows(
  feedPlayers: FeedPlayer[],
  mainGroup: number,
  o: { tourCode: string; season: number; now: string; match: (name: string) => string | null },
): MappedRows {
  const rows: MappedRow[] = [];
  const feedNames: Array<{ first: string; last: string }> = [];
  let skippedNoMainGroup = 0;
  let skippedNullRank = 0;

  for (const p of feedPlayers) {
    const entry = (p.RankingGroups ?? []).find((g) => g.Group === mainGroup);
    // Swing-only players carry no main-group entry: not on the Race to Dubai.
    if (!entry) {
      skippedNoMainGroup++;
      continue;
    }
    if (entry.CurrentRank == null) {
      skippedNullRank++;
      continue;
    }
    const first = (p.FirstName ?? "").trim();
    const last = (p.LastName ?? "").trim();
    const name = `${first} ${last}`.replace(/\s+/g, " ").trim();
    const moved = Number.isFinite(Number(entry.RankMoved)) ? Number(entry.RankMoved) : 0;
    feedNames.push({ first, last });
    rows.push({
      player_name: name,
      player_id: name ? o.match(name) : null,
      tour_code: o.tourCode,
      season_year: o.season,
      position: Math.trunc(entry.CurrentRank),
      // Verbatim: see the sign note in the index.ts header.
      position_change: String(moved),
      points: entry.CurrentPoints == null ? null : Number(entry.CurrentPoints),
      tournaments_played: entry.EventsPlayed == null ? null : Math.trunc(entry.EventsPlayed),
      country: p.CountryCode ?? null,
      wins: entry.EventWins == null ? null : Math.trunc(entry.EventWins),
      scraped_at: o.now,
      updated_at: o.now,
    });
  }
  return { rows, feedNames, skippedNoMainGroup, skippedNullRank };
}
