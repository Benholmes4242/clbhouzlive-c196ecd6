/**
 * Brief 210: scrape-tour-rankings reads the DP World Tour rankings page.
 * Fixtures are the real page of 16 Dec 2026, trimmed: the __NEXT_DATA__
 * script with its route and initialRankingData, the players cut to the top
 * of the list plus a few swing-only ones, and each player cut to the fields
 * the job reads. feed-*.json is that same payload as the withdrawn JSON feed
 * returned it.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  NEXT_DATA_NOT_JSON, NO_NEXT_DATA, NO_RANKING_DATA, RANKINGS_USER_AGENT,
  extractInitialRankingData, fetchRankingsPage, findMainGroup, mapRankingRows,
  rankingsPageUrl, rankingsRequestHeaders, seasonMismatch, type FeedPayload,
} from '../../supabase/functions/scrape-tour-rankings/rankingsPage';
import { ALERT_GAP_HOURS, RANKINGS_FAILED_TYPE, recordRankingsFailure } from '../../supabase/functions/scrape-tour-rankings/failureAlert';

const fx = (name: string) => readFileSync(join(process.cwd(), 'src/test/fixtures/brief210', name), 'utf8');
const src = (name: string) => readFileSync(join(process.cwd(), 'supabase/functions/scrape-tour-rankings', name), 'utf8');
const HTML_2026 = fx('rankings-2026.html');
const HTML_2027 = fx('rankings-2027.html');
const FEED_2026 = JSON.parse(fx('feed-2026.json')) as FeedPayload;
const FEED_2027 = JSON.parse(fx('feed-2027.json')) as FeedPayload;
const NOW = '2026-12-16T15:30:00.000Z';
const page = (inner: string) => `<html><body><script id="__NEXT_DATA__" type="application/json">${inner}</script></body></html>`;

function rowsOf(payload: FeedPayload, season: number) {
  const mainGroup = findMainGroup(payload)!;
  return mapRankingRows(payload.Players ?? [], mainGroup, { tourCode: 'euro', season, now: NOW, match: (n) => `id:${n}` });
}
function payloadOf(html: string): FeedPayload {
  const e = extractInitialRankingData(html);
  if ('message' in e) throw new Error(e.message);
  return e.payload;
}

describe('Brief 210 §1 — the fetch', () => {
  it('asks the rankings page for the season, never the withdrawn feed', () => {
    expect(rankingsPageUrl('dpworld-tour', 2026)).toBe('https://www.europeantour.com/dpworld-tour/rankings?season=2026');
    expect(rankingsPageUrl('dpworld-tour', 2027)).toBe('https://www.europeantour.com/dpworld-tour/rankings?season=2027');
    for (const f of ['index.ts', 'rankingsPage.ts']) expect(src(f)).not.toMatch(/sportdata\/Rankings\/Tour\/\$\{/);
  });
  it('the user agent sent is clbhouz-rankings-sync/1.0, with Accept text/html', async () => {
    const seen: { url: string; headers?: Record<string, string> }[] = [];
    const res = await fetchRankingsPage(rankingsPageUrl('dpworld-tour', 2026), async (url, init) => {
      seen.push({ url, headers: init?.headers });
      return { status: 200, ok: true, text: async () => HTML_2026 };
    });
    expect(seen).toHaveLength(1);
    expect(seen[0].url).toBe('https://www.europeantour.com/dpworld-tour/rankings?season=2026');
    expect(seen[0].headers?.['User-Agent']).toMatch(/^clbhouz-rankings-sync\/1\.0\b/);
    expect(seen[0].headers?.['User-Agent']).not.toMatch(/Mozilla|Chrome|Safari|AppleWebKit/i);
    expect(seen[0].headers?.Accept).toBe('text/html');
    expect(RANKINGS_USER_AGENT).toBe(rankingsRequestHeaders()['User-Agent']);
    expect(res).toEqual({ status: 200, ok: true, raw: HTML_2026 });
  });
  it('a refused request is passed back with its status for the HTTP guard', async () => {
    const res = await fetchRankingsPage('x', async () => ({ status: 404, ok: false, text: async () => 'gone' }));
    expect(res).toEqual({ status: 404, ok: false, raw: 'gone' });
  });
  it('the job goes through the one fetch and the guards in order, before any write', () => {
    const fn = src('index.ts');
    const order = ['fetchRankingsPage(url)', 'extractInitialRankingData(raw)', 'seasonMismatch(payload, season)', 'findMainGroup(payload)', 'mapRankingRows(feedPlayers, mainGroup', 'rows.length < MIN_MAPPED_ROWS', '.delete()'];
    const at = order.map((s) => fn.indexOf(s));
    at.forEach((i) => expect(i).toBeGreaterThan(-1));
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(fn).not.toMatch(/\bfetch\(/);
  });
});

describe('Brief 210 §1.2 — extraction', () => {
  it('extracts initialRankingData from the saved page', () => {
    const p = payloadOf(HTML_2026);
    expect(p.Season).toBe(2026);
    expect(p.LastEventName).toBe('DP World Tour Championship');
    expect(p.Players!.length).toBeGreaterThan(60);
  });
  it.each([[2026, HTML_2026, FEED_2026], [2027, HTML_2027, FEED_2027]] as const)('%i: the page maps to the same rows as the JSON feed did', (season, html, feed) => {
    const fromPage = rowsOf(payloadOf(html), season);
    const fromFeed = rowsOf(feed, season);
    expect(fromPage.rows.length).toBeGreaterThan(0);
    expect(fromPage).toEqual(fromFeed);
  });
  it('2026 rows carry the final standings: McIlroy, Chacarra, Hatton', () => {
    const { rows, skippedNoMainGroup } = rowsOf(payloadOf(HTML_2026), 2026);
    const top = [...rows].sort((a, b) => a.position - b.position).slice(0, 3);
    expect(top.map((r) => [r.position, r.player_name, r.points, r.tournaments_played, r.wins, r.position_change])).toEqual([
      [1, 'Rory MCILROY', 5044.86, 13, 1, '1'],
      [2, 'Eugenio CHACARRA', 4919.79, 31, 3, '-1'],
      [3, 'Tyrrell HATTON', 3996.53, 13, 1, '9'],
    ]);
    expect(rows).toHaveLength(60);
    expect(skippedNoMainGroup).toBeGreaterThan(0);
    rows.forEach((r) => {
      expect(r.tour_code).toBe('euro');
      expect(r.season_year).toBe(2026);
      expect(r.scraped_at).toBe(NOW);
      expect(r.player_id).toBe(`id:${r.player_name}`);
    });
  });
  it('a page with no __NEXT_DATA__ script fails with its own message', () => {
    expect(extractInitialRankingData('<html><body><p>Rankings</p></body></html>')).toEqual({ ok: false, message: NO_NEXT_DATA });
    expect(extractInitialRankingData('')).toEqual({ ok: false, message: NO_NEXT_DATA });
  });
  it('an unparseable __NEXT_DATA__ fails with its own message', () => {
    expect(extractInitialRankingData(page('{"props":{"pageProps":'))).toEqual({ ok: false, message: NEXT_DATA_NOT_JSON });
  });
  it.each([
    ['no props', '{}'],
    ['no pageProps', '{"props":{}}'],
    ['no initialRankingData', '{"props":{"pageProps":{"route":{}}}}'],
    ['null initialRankingData', '{"props":{"pageProps":{"initialRankingData":null}}}'],
    ['a list', '{"props":{"pageProps":{"initialRankingData":[]}}}'],
  ])('__NEXT_DATA__ with %s fails with its own message', (_n, inner) => {
    expect(extractInitialRankingData(page(inner))).toEqual({ ok: false, message: NO_RANKING_DATA });
  });
  it('the three messages are distinct', () => {
    expect(new Set([NO_NEXT_DATA, NEXT_DATA_NOT_JSON, NO_RANKING_DATA]).size).toBe(3);
  });
  it('every failed guard returns before the delete, so nothing is written', () => {
    const fn = src('index.ts');
    const del = fn.indexOf('.delete()');
    for (const s of ['return failed(extracted.message', 'return failed(wrongSeason', 'return failed("No group in the payload carries MainGroup: true"']) {
      const i = fn.indexOf(s);
      expect(i).toBeGreaterThan(-1);
      expect(i).toBeLessThan(del);
    }
  });
});

describe('Brief 210 §1.3 — the season guard', () => {
  it('passes when the payload is the season asked for', () => {
    expect(seasonMismatch(payloadOf(HTML_2026), 2026)).toBeNull();
    expect(seasonMismatch(payloadOf(HTML_2027), 2027)).toBeNull();
    expect(seasonMismatch({ Season: '2026' }, 2026)).toBeNull();
  });
  it('fails when Season is not the year requested', () => {
    expect(seasonMismatch(payloadOf(HTML_2027), 2026)).toBe('Rankings page returned season 2027, not the 2026 asked for - refusing to write');
    expect(seasonMismatch(payloadOf(HTML_2026), 2027)).toMatch(/season 2026, not the 2027/);
  });
  it.each([[undefined], [null], [''], ['latest']])('fails when Season is %s', (v) => {
    expect(seasonMismatch({ Season: v as never }, 2026)).toMatch(/not the 2026 asked for/);
  });
});

describe('Brief 210 §1.4 — the main group', () => {
  it('is 388 for 2026 and 405 for 2027, found by MainGroup: true', () => {
    expect(findMainGroup(payloadOf(HTML_2026))).toBe(388);
    expect(findMainGroup(payloadOf(HTML_2027))).toBe(405);
  });
  it('follows the flag, not the position or a known id', () => {
    expect(findMainGroup({ Groups: [{ Group: 407, MainGroup: false }, { Group: 999, MainGroup: true }] })).toBe(999);
    expect(findMainGroup({ Groups: [{ Group: 388 }, { Group: 405, MainGroup: false }] })).toBeNull();
    expect(findMainGroup({})).toBeNull();
  });
  it('no season group id is written into the job', () => {
    for (const f of ['index.ts', 'rankingsPage.ts']) {
      const code = src(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(code).not.toMatch(/\b(388|405)\b/);
    }
  });
  it('2027 rows lead with Puig, Sale, von Dellingshausen', () => {
    const top = [...rowsOf(payloadOf(HTML_2027), 2027).rows].sort((a, b) => a.position - b.position).slice(0, 3);
    expect(top.map((r) => [r.player_name, r.points])).toEqual([['David PUIG', 718.2], ['Julien SALE', 530.15], ['Nicolai VON DELLINGSHAUSEN', 511.4]]);
  });
});

describe('Brief 210 §2 — a failed run is raised to admins', () => {
  function client(recent: unknown[], opts: { readError?: string; insertError?: string } = {}) {
    const calls = { inserts: [] as Record<string, unknown>[], filters: [] as unknown[][] };
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'contains', 'gte']) q[m] = (...a: unknown[]) => { calls.filters.push([m, ...a]); return q; };
    q.limit = async () => (opts.readError ? { data: null, error: { message: opts.readError } } : { data: recent, error: null });
    q.insert = async (row: Record<string, unknown>) => { calls.inserts.push(row); return { error: opts.insertError ? { message: opts.insertError } : null }; };
    return { calls, from: (t: string) => { calls.filters.push(['from', t]); return q; } };
  }
  const failure = { tour: 'euro', season: 2026, message: 'Failed to fetch rankings page: HTTP 404', extra: { bytes: 12678 } };
  const at = new Date('2026-12-17T06:45:00.000Z');

  it('writes one admin_notifications row naming the season and the error', async () => {
    const c = client([]);
    expect(await recordRankingsFailure(c, failure, at)).toBe('recorded');
    expect(c.calls.inserts).toHaveLength(1);
    const row = c.calls.inserts[0];
    expect(row.type).toBe(RANKINGS_FAILED_TYPE);
    expect(row.audience).toBe('full');
    expect(row.link).toBe('/admin-v2/health');
    expect(row.metadata).toEqual({ tour: 'euro', season: 2026, error: failure.message, bytes: 12678 });
    expect(String(row.message)).toContain('2026');
    expect(String(row.message)).toContain(failure.message);
    expect(c.calls.filters).toContainEqual(['from', 'admin_notifications']);
  });
  it('does not repeat within the gap for the same tour and season', async () => {
    const c = client([{ id: 'x' }]);
    expect(await recordRankingsFailure(c, failure, at)).toBe('already');
    expect(c.calls.inserts).toHaveLength(0);
    expect(c.calls.filters).toContainEqual(['eq', 'type', RANKINGS_FAILED_TYPE]);
    expect(c.calls.filters).toContainEqual(['contains', 'metadata', { tour: 'euro', season: 2026 }]);
    expect(c.calls.filters).toContainEqual(['gte', 'created_at', new Date(at.getTime() - ALERT_GAP_HOURS * 3_600_000).toISOString()]);
  });
  it.each([[{ readError: 'denied' }], [{ insertError: 'denied' }]])('never throws when the alert cannot be written (%o)', async (o) => {
    await expect(recordRankingsFailure(client([], o), failure, at)).resolves.toBe('failed');
  });
  it('the job raises it for a failed run and for a failed previous-season refresh', () => {
    const fn = src('index.ts');
    expect(fn).toContain('await recordRankingsFailure(supabase, { tour, season, message: main.message, extra: main.extra });');
    expect(fn).toContain('await recordRankingsFailure(supabase, { tour, season: outcome.season, message: r.message, extra: r.extra });');
  });
});
