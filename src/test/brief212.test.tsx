/**
 * Brief 212: LIV is retired. One shared rule (supabase/functions/_shared/
 * tourRetirement.ts) is the only file that names it; every surface and server
 * function asks that rule. Hide, never delete.
 *
 * Server functions run on Deno and cannot be started here, so their refusals
 * are proved two ways: the shared pure rule by behaviour, and each function's
 * source by the refusal sitting ahead of its first request or write.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const playersRead = vi.hoisted(() => ({ rows: [] as { id: string; tour_codes: string[] | null }[], fail: false, calls: 0, asked: [] as string[][] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => ({ select: () => ({ overlaps: async (_col: string, codes: string[]) => {
    if (table !== 'sr_players') throw new Error(`unexpected table ${table}`);
    playersRead.calls += 1; playersRead.asked.push(codes);
    return playersRead.fail ? { data: null, error: { message: 'down' } } : { data: playersRead.rows, error: null };
  } }) }),
} }));

import {
  RETIRED_TOURS, activeSyncTours, activeTourCodes, isRetiredOnlyPlayer, isRetiredTourJob, isRetiredTourName,
  refuseRetiredTour, retiredTourCodes, retiredTourSlug, withoutRetiredTours,
} from '../../supabase/functions/_shared/tourRetirement';
import { getTourSlug } from '../../supabase/functions/_shared/tourSlug';
import { ACTIVE_TOUR_SLUGS, REGISTRY_TOUR_DISPLAY, TOUR_MAP, TOUR_SLUGS, getTourLabel, isActiveTour, isRetiredTour } from '@/features/tourhub/constants/tourMap';
import { FULL_TOUR_LABEL, OVERVIEW_TOUR_ORDER, TOUR_LABEL, TOUR_PRIORITY, mapTourSlug } from '@/features/tourhub/_shared/tourOrder';
import { TOUR_ROW_SLUGS } from '@/features/tourhub/hooks/useTourPickerRows';
import { CANONICAL_TOUR_SLUGS } from '@/features/tourhub/hooks/useTourSelection';
import { ROW_TOUR_LABEL, ROW_TOUR_ORDER } from '@/features/tourhub/schedule-v2/scheduleRules';
import { TOUR_NAME_TO_SLUG } from '@/features/tourhub/utils/tournamentClassification';
import { TOUR_LOGOS, getTourLogo } from '@/features/tourhub/utils/tourLogos';
import { NEWS_TOUR_LABELS } from '@/features/tourhub/overview/sections/overviewNewsRules';
import { raceLabels, tourFor } from '@/features/tourhub/player-v2/playerRules';
import { PRO_TOUR_CHIPS } from '@/features/pro-verification/proRules';
import { byTourEntries, rankingTourLabel } from '@/features/admin/lib/tourDataDisplay';
import { jobName } from '@/features/admin/components/health/jobNames';
import { resetRetiredOnlyPlayers, retiredOnlyPlayerIds, withoutRetiredOnlyPlayers } from '@/features/tourhub/_shared/retiredPlayers';
import React from 'react';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { retiredPhotoFolders } from '../../supabase/functions/_shared/tourRetirement';
import { getPlayerHeadshotCandidates, getPlayerHeadshotUrl, PLAYER_SILHOUETTE_URL } from '@/utils/playerHeadshot';
import { resolvePlayerAvatarCandidates } from '@/features/tourhub/_shared/resolvePlayerAvatar';
import { RecapCardList, RecapStandings } from '@/features/tourhub/components/overview-v3/SeasonRecapSections';
import { HybridRecapCards, HybridRecapStandings } from '@/features/tourhub/components/overview-v3/OverviewHybridRecap';
import { YourUpcomingPlayers } from '@/features/tourhub/components/overview-v3/UpcomingOverviewSections';
import { HybridYourPlayers } from '@/features/tourhub/components/overview-v3/OverviewHybridUpcoming';
import type { SeasonRecapData } from '@/features/tourhub/components/overview-v3/useSeasonRecap';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const RULE = 'supabase/functions/_shared/tourRetirement.ts';
/** The retired tour as a word, a points board id, a brand name or a site name. */
const NAMED = /\bliv\b|livpts|liv[ -]?golf/i;
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(join(ROOT, dir))) {
    const path = `${dir}/${name}`;
    if (statSync(join(ROOT, path)).isDirectory()) walk(path, out); else out.push(path);
  }
  return out;
}
const isTest = (path: string) => /\.test\.[tj]sx?$/.test(path) || path.startsWith('src/test/') || path.includes('/__tests__/');
const values = (record: Record<string, unknown>) => Object.values(record).map(String);

describe('Brief 212 §1: one rule', () => {
  it('marks LIV retired under every stored spelling and nothing else', () => {
    expect(Object.keys(RETIRED_TOURS)).toEqual(['liv']);
    for (const name of ['liv', 'LIV', ' Liv ', 'LIV Golf', 'liv-golf', 'LIV Golf League', 'livpts']) {
      expect(isRetiredTourName(name), name).toBe(true);
      expect(isRetiredTour(name), name).toBe(true);
      expect(retiredTourSlug(name), name).toBe('liv');
    }
    for (const name of ['pga', 'EURO', 'LPGA', 'PGAD', 'CHAMP', 'live', 'Oliver', '', null, undefined]) {
      expect(isRetiredTourName(name), String(name)).toBe(false);
    }
    expect(activeSyncTours(['pga', 'liv', 'LIV Golf', 'euro'])).toEqual(['pga', 'euro']);
    expect(retiredTourCodes()).toEqual(['liv', 'LIV']);
    expect(withoutRetiredTours({ pga: 1, liv: 2, LIV: 3, euro: 4 })).toEqual({ pga: 1, euro: 4 });
    expect(isRetiredTourJob('sync-player-stats-liv-2026')).toBe(true);
    expect(isRetiredTourJob('sync-player-stats-lpga-2026')).toBe(false);
    expect(isRetiredTourJob('tournament-live-sync')).toBe(false);
  });

  it('is the only file in the app or the server that names the tour', () => {
    const files = [...walk('src'), ...walk('supabase/functions')].filter(path => /\.(ts|tsx|json|css|html|md|toml)$/.test(path) && !isTest(path) && path !== RULE);
    expect(files.length).toBeGreaterThan(500);
    const naming = files.filter(path => NAMED.test(read(path)));
    expect(naming).toEqual([]);
  });

  it('the app registry holds no retired tour and asks the shared rule', () => {
    expect(TOUR_SLUGS).toEqual(['pga', 'lpga', 'euro', 'pgad', 'champ']);
    expect(ACTIVE_TOUR_SLUGS).toEqual(['pga', 'lpga', 'euro', 'pgad', 'champ']);
    expect(Object.keys(TOUR_MAP)).toEqual(['pga', 'EURO', 'LPGA', 'CHAMP', 'PGAD']);
    expect(Object.keys(REGISTRY_TOUR_DISPLAY)).not.toContain('liv');
    expect(isActiveTour('liv')).toBe(false);
    expect(getTourLabel('LIV')).toBe('LIV'); // no stored label: the raw code is never given a name
    expect(read('src/features/tourhub/constants/tourMap.ts')).toContain("supabase/functions/_shared/tourRetirement'");
  });
});

describe('Brief 212 §2: no LIV option, label, chip, board or logo', () => {
  it('tour picker, side menu and tour filters offer no LIV', () => {
    expect(TOUR_ROW_SLUGS).not.toContain('liv');
    expect(CANONICAL_TOUR_SLUGS).not.toContain('liv');
    expect(TOUR_PRIORITY).not.toContain('liv');
    expect(OVERVIEW_TOUR_ORDER).not.toContain('liv');
    for (const record of [TOUR_LABEL, FULL_TOUR_LABEL, NEWS_TOUR_LABELS, TOUR_NAME_TO_SLUG, TOUR_LOGOS]) {
      expect(Object.keys(record).some(key => NAMED.test(key))).toBe(false);
      expect(values(record).some(value => NAMED.test(value))).toBe(false);
    }
  });

  it('schedule labels and ordering carry no LIV', () => {
    expect(Object.keys(ROW_TOUR_LABEL)).toEqual(['pga', 'euro', 'lpga', 'pgad', 'champ']);
    expect(ROW_TOUR_ORDER).toEqual(['pga', 'euro', 'lpga', 'pgad', 'champ']);
  });

  it('a stored LIV event keeps its own slug, so it can never pass as another tour', () => {
    expect(mapTourSlug('LIV')).toBe('liv');
    expect(mapTourSlug('LIV Golf')).toBe('liv');
    expect(isActiveTour(mapTourSlug('LIV'))).toBe(false);
    expect(mapTourSlug('PGA Tour')).toBe('pga');
  });

  it('rankings and the World rankings block have no LIV tab, board or label', () => {
    expect(Object.keys(raceLabels)).toEqual(['pga', 'euro', 'lpga', 'pgad', 'champ']);
    expect(read('src/features/tourhub/overview/data/useRankingsBoards.ts')).toContain("export type RankingsBoard = 'owgr' | 'r2d' | 'cme' | 'kft';");
    const boards = read('src/features/tourhub/overview/sections/WorldRankings.tsx').match(/const BOARDS[^\n]*/)?.[0] ?? '';
    expect([...boards.matchAll(/id: '([a-z0-9]+)'/g)].map(m => m[1])).toEqual(['owgr', 'r2d', 'cme', 'kft']);
    for (const path of ['src/features/tourhub/overview/data/useRankingsBoards.ts', 'src/features/tourhub/overview/data/useFollowedBoardRows.ts', 'src/features/tourhub/players-v2/data/usePlayersRanking.ts', 'src/features/tourhub/_shared/stats/useLeaderCategories.ts', 'src/features/tourhub/hooks/useElitePlayers.ts']) {
      expect(read(path), path).toContain('withoutRetiredOnlyPlayers(');
    }
  });

  it('pro verification offers no LIV tour', () => {
    expect(PRO_TOUR_CHIPS.map(chip => chip.label)).toEqual([
      'PGA TOUR', 'DP World Tour', 'LPGA Tour', 'Korn Ferry Tour', 'HotelPlanner Tour', 'Ladies European Tour', 'PGA TOUR Champions', 'Other tour',
    ]);
    expect(PRO_TOUR_CHIPS.some(chip => isRetiredTour(chip.code))).toBe(false);
  });

  it('the two logo files are gone and no logo is mapped', () => {
    expect(existsSync(join(ROOT, 'public/tour-logos/liv-golf.svg'))).toBe(false);
    expect(existsSync(join(ROOT, 'public/tour-logos/liv-golf.webp'))).toBe(false);
    expect(readdirSync(join(ROOT, 'public/tour-logos')).some(name => NAMED.test(name))).toBe(false);
    expect(getTourLogo('liv')).toBe('/tour-logos/golf-default.svg');
    const headshots = read('src/utils/playerHeadshot.ts');
    expect(headshots).not.toMatch(NAMED);
  });

  it('no locale holds a LIV string', () => {
    const locales = walk('src/locales').filter(path => path.endsWith('.json'));
    expect(locales.length).toBeGreaterThan(6);
    for (const path of locales) {
      const text = read(path);
      expect(text, path).not.toMatch(/"liv"\s*:/i);
      expect(text, path).not.toMatch(/\bLIV\b|ĻÍṼ(?!É)/);
      expect(() => JSON.parse(text), path).not.toThrow();
    }
  });

  it('admin: Tour data chips, Content lists, story editor and Health jobs show no LIV', () => {
    expect(byTourEntries([{ tour_code: 'liv', n: 1 }, { tour_code: 'euro', n: 3 }, { tour_code: 'LIV', n: 9 }])).toEqual([{ code: 'euro', n: 3 }]);
    expect(byTourEntries({ liv: 67, lpga: 2 })).toEqual([{ code: 'lpga', n: 2 }]);
    expect(['euro', 'lpga', 'pgad', 'champ'].map(rankingTourLabel)).toEqual(['DP World', 'LPGA', 'Americas', 'Champions']);
    expect(jobName('sync-player-stats-liv-2026').what).toBeUndefined();
    expect(read('src/features/admin/hooks/useHealthLenses.ts')).toContain("filter((x) => !isRetiredTourJob(String(x?.name ?? '')))");
    const content = read('src/features/admin/pages/ContentPage.tsx');
    expect(content).toContain("const ALL_TOURS = ['pga', 'eur', 'lpga', 'pgad', 'champions-tour'];");
    expect(content).toContain('activeTourCodes(player.tourCodes).map(');
    const editor = read('src/features/admin/components/wire/WireStoryEditor.tsx').match(/const TOURS[\s\S]*?\];/)?.[0] ?? '';
    expect([...editor.matchAll(/value: '([a-z]*)'/g)].map(m => m[1])).toEqual(['', 'pga', 'lpga', 'euro', 'pgad', 'champ']);
  });
});

describe('Brief 212 §2.3 and §2.4: stories and players', () => {
  beforeEach(() => { resetRetiredOnlyPlayers(); playersRead.rows = []; playersRead.fail = false; playersRead.calls = 0; playersRead.asked = []; });

  it('a LIV story is left out of every list and is not found by direct link', () => {
    const stories = read('src/features/tourhub/news/useTourStories.ts');
    expect(stories).toContain('return story && isRetiredTour(story.tour_slug) ? null : story;');
    expect((stories.match(/filter\(story => !isRetiredTour\(story\.tour_slug\)\)/g) ?? []).length).toBe(2);
    expect(read('src/features/tourhub/news/newsPageData.ts')).toContain('!isRetiredTour(s.tour_slug)');
    const page = read('src/features/tourhub/news/StoryPage.tsx');
    expect(page).toContain(') : !story ? (');
    expect(page).toContain("t('news.notFound'");
  });

  it('a player is retired-only when every tour they have is retired', () => {
    expect(isRetiredOnlyPlayer(['LIV'])).toBe(true);
    expect(isRetiredOnlyPlayer(['liv', 'LIV'])).toBe(true);
    expect(isRetiredOnlyPlayer(['LIV', 'pga'])).toBe(false);
    expect(isRetiredOnlyPlayer(['EURO'])).toBe(false);
    expect(isRetiredOnlyPlayer([])).toBe(false);
    expect(isRetiredOnlyPlayer(null)).toBe(false);
  });

  it('a LIV-only player gives the app not-found page by direct link', () => {
    const page = read('src/features/tourhub/player-v2/PlayerPage.tsx');
    expect(page).toContain("import NotFound from '@/pages/NotFound';");
    expect(page).toContain('if(isRetiredOnlyPlayer(player.tour_codes))return <NotFound/>;');
  });

  it('a player with LIV and another tour shows only the other tour', () => {
    expect(activeTourCodes(['LIV', 'EURO'])).toEqual(['EURO']);
    expect(activeTourCodes(['pga', 'liv'])).toEqual(['pga']);
    expect(tourFor({ main_tour: 'LIV' } as never, ['LIV', 'EURO'])).toBe('euro');
    expect(tourFor({ main_tour: 'LIV' } as never, ['LIV', 'pga'])).toBe('pga');
    expect(tourFor(null, ['LIV', 'LPGA'])).toBe('lpga');
    expect(tourFor({ main_tour: 'EURO' } as never, ['LIV'])).toBe('euro');
    expect(read('src/features/tourhub/player-v2/PlayerPage.tsx')).toContain('.filter(row=>!isRetiredTour(row.tour))');
  });

  it('lists, search and suggestions leave LIV-only players out, from one cached read', async () => {
    playersRead.rows = [
      { id: 'gooch', tour_codes: ['LIV'] },
      { id: 'rahm', tour_codes: ['LIV', 'EURO'] },
      { id: 'kim', tour_codes: ['liv'] },
    ];
    expect([...(await retiredOnlyPlayerIds())].sort()).toEqual(['gooch', 'kim']);
    expect(playersRead.asked).toEqual([['liv', 'LIV']]);
    const rows = [{ id: 'gooch' }, { id: 'rahm' }, { id: 'scheffler' }, { id: null }, { id: 'kim' }];
    expect((await withoutRetiredOnlyPlayers(rows, row => row.id)).map(row => row.id)).toEqual(['rahm', 'scheffler', null]);
    await retiredOnlyPlayerIds();
    expect(playersRead.calls).toBe(1);
    for (const path of ['src/features/search-v2/hooks/useGlobalSearchV2.ts', 'src/features/search-v2/hooks/useSearchEmptyStateV2.ts']) {
      expect(read(path), path).toContain('withoutRetiredOnlyPlayers(');
    }
    expect(read('src/features/tourhub/hooks/useTourHubData.ts')).toContain('return allPlayers.filter(p => !isRetiredOnlyPlayer(p.tour_codes));');
    expect((read('src/features/tourhub/news/StoryBody.tsx').match(/isRetiredOnlyPlayer\(/g) ?? []).length).toBe(3);
  });

  it('a failed read hides nobody and is tried again', async () => {
    playersRead.fail = true;
    expect((await retiredOnlyPlayerIds()).size).toBe(0);
    expect((await withoutRetiredOnlyPlayers([{ id: 'gooch' }], row => row.id)).length).toBe(1);
    playersRead.fail = false; playersRead.rows = [{ id: 'gooch', tour_codes: ['LIV'] }];
    expect([...(await retiredOnlyPlayerIds())]).toEqual(['gooch']);
  });

  it('on another tour\'s event board a LIV-only player stays but opens no page', () => {
    expect(read('src/features/tourhub/leaderboard/ScorecardSheet.tsx')).toContain('onViewProfile={retiredOnly.has(target.playerId) ? undefined : () => {');
    const moments = read('src/features/tourhub/tournament-v2/sections/MomentsSection.tsx');
    expect((moments.match(/disabled=\{!player\?\.id \|\| retiredOnly\.has\(player\.id\)\}/g) ?? []).length).toBe(2);
    expect(read('src/features/tourhub/tournament-v2/sections/AllTeeTimesSheet.tsx')).toContain('if (retiredOnly.has(playerId)) return;');
    const course = read('src/features/tourhub/overview/sections/OnTheCourse.tsx');
    expect(course).toContain('disabled={!p.player_id || retiredOnly.has(p.player_id)}');
    expect(course).toContain('disabled={!p.id || retiredOnly.has(p.id)}');
  });
});

describe('Brief 212 §3: server functions refuse LIV without a request or a write', () => {
  it('the shared refusal answers true and logs exactly one line', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(refuseRetiredTour('sportradar-sync', 'LIV')).toBe(true);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('[sportradar-sync] retired tour refused: liv');
    expect(refuseRetiredTour('sportradar-sync', 'pga')).toBe(false);
    expect(refuseRetiredTour('sportradar-sync', null)).toBe(false);
    expect(log).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });

  it('the shared provider-slug lookup gives a retired tour no slug', () => {
    expect(getTourSlug('LIV')).toBeNull();
    expect(getTourSlug('LIV Golf')).toBeNull();
    expect(getTourSlug('EURO')).toBe('euro');
    expect(getTourSlug('PGA')).toBe('pga');
  });

  const fn = (name: string) => read(`supabase/functions/${name}/index.ts`);
  const before = (source: string, first: string, later: string) => {
    const a = source.indexOf(first), b = source.indexOf(later);
    expect(a, first).toBeGreaterThan(-1); expect(b, later).toBeGreaterThan(-1);
    expect(a).toBeLessThan(b);
  };

  it('sportradar-sync refuses before it reads its key or dispatches any action', () => {
    const s = fn('sportradar-sync');
    before(s, "if (refuseRetiredTour('sportradar-sync', effectiveTour)) return new Response", "let effectiveRoundType = 'rounds';");
    expect(s).toContain("status: 410");
    expect(s).toContain("const unsupportedTourNames = ['OLY', 'USGA'];");
    expect((s.match(/if \(isRetiredTourName\(tourName\)\) return null;/g) ?? []).length).toBe(2);
  });

  it('scrape-season-rankings has no LIV source and refuses a LIV request before any fetch', () => {
    const s = fn('scrape-season-rankings');
    expect(s).toContain('type TourCode = "lpga" | "pgad" | "champ";');
    expect(s).toContain('lpga: fetchLpga, pgad: fetchKornFerry, champ: fetchChampions,');
    before(s, 'if (refuseRetiredTour("scrape-season-rankings"', 'const supabase = createClient(');
    before(s, 'if (refuseRetiredTour("scrape-season-rankings"', 'await runTour(');
    expect(s).not.toContain('scrape-r2d-rankings');
  });

  it('daily-schedule-sync syncs no retired tour and drops its events from both follow-up steps', () => {
    const s = fn('daily-schedule-sync');
    expect(s).toContain('const TOURS_TO_SYNC = activeSyncTours([');
    expect(s).toContain('id, sr_id, name, end_date, season_id,');
    expect(s).toContain('for (const tournament of await activeTournamentRows(supabase, closedTournaments)) {');
    expect(s).toContain(".select('id, name, season_id')");
    expect(s).toContain('for (const tournament of await activeTournamentRows(supabase, missingWinnerTournaments)) {');
  });

  it('tournament-live-sync skips a retired tour before any leaderboard request', () => {
    const s = fn('tournament-live-sync');
    expect(s).toContain("if (isRetiredTourName(season?.tour_name)) continue;");
    before(s, "if (isRetiredTourName(season?.tour_name)) return { records: 0, final: false };", 'const r = await syncLeaderboard(supabase, apiKey, tour, year, t.sr_id, t.id, t);');
    expect(s).toContain('if (isRetiredTourName(tourName)) return null;');
  });

  it('tournament-round-complete refuses before its first provider request or write', () => {
    const s = fn('tournament-round-complete');
    before(s, "if (refuseRetiredTour('RoundComplete', seasonData?.tour_name)) {", 'const holeStatsUrl =');
    before(s, "if (refuseRetiredTour('RoundComplete', seasonData?.tour_name)) {", ".from('sr_hole_statistics').upsert(");
  });

  it('predictions and both headshot functions refuse through the same rule', () => {
    expect(fn('generate-predictions')).toContain("if (refuseRetiredTour('generate-predictions', retirementSeason?.tour_name)) return new Response");
    expect(fn('schedule-predictions')).toContain('!isRetiredTourName(t.sr_seasons?.tour_name)');
    expect(fn('upload-player-headshot')).toContain("if (refuseRetiredTour('upload-player-headshot', tourCode)) throw new Error('Tour retired');");
    expect((fn('manage-player-headshot').match(/if \(refuseRetiredTour\('manage-player-headshot', normalizedTourCode\)\) throw new Error\('Tour retired'\);/g) ?? []).length).toBe(2);
  });

  it('every function that touches tour data imports the shared rule', () => {
    for (const name of ['sportradar-sync', 'scrape-season-rankings', 'daily-schedule-sync', 'tournament-live-sync', 'tournament-round-complete', 'generate-predictions', 'schedule-predictions', 'upload-player-headshot', 'manage-player-headshot', 'tourhub-livegolf']) {
      expect(fn(name), name).toMatch(/from ["']\.\.\/_shared\/tourRetirement\.ts["']/);
    }
    expect(read('supabase/functions/_shared/tourSlug.ts')).toContain("from './tourRetirement.ts'");
  });
});

describe('Brief 212 ruling 2: a player with another tour keeps their photo', () => {
  const folderOf = (url: string) => decodeURIComponent(url.split('/').slice(-2)[0]);
  const retired = retiredPhotoFolders();

  it('the retired folder is read last, after every active folder, on every tour', () => {
    expect(retired).toHaveLength(1);
    for (const tour of ['pga', 'euro', 'EURO', 'lpga', 'pgad', 'champ']) {
      const folders = getPlayerHeadshotCandidates('Jon Rahm', tour).map(folderOf);
      expect(folders, tour).toEqual(['PGA Tour', 'DP World Tour', 'Korn Ferry', 'PGA Champions', 'LPGA'].sort((x, y) => folders.indexOf(x) - folders.indexOf(y)).concat(retired));
      expect(folders.slice(0, -1).some(folder => retired.includes(folder)), tour).toBe(false);
    }
    const last = getPlayerHeadshotCandidates('Jon Rahm', 'euro').at(-1) as string;
    expect(last.endsWith(`/${retired[0]}/Jon%20Rahm.webp`)).toBe(true);
  });

  it('the shared avatar resolver hands that photo on, behind a stored photo', () => {
    const list = resolvePlayerAvatarCandidates({ name: 'Jon Rahm', photoUrl: 'https://x.test/own.webp', tourSlug: 'euro' });
    expect(list[0]).toBe('https://x.test/own.webp');
    expect(folderOf(list.at(-1) as string)).toBe(retired[0]);
  });

  it('it is reading only: no tour code maps to the folder and uploads are still refused', () => {
    for (const code of retiredTourCodes()) expect(getPlayerHeadshotUrl('Jon Rahm', code)).toBe(PLAYER_SILHOUETTE_URL);
    const source = read('src/utils/playerHeadshot.ts');
    expect((source.match(/retiredPhotoFolders\(\)/g) ?? []).length).toBe(1);
    expect(NAMED.test(source)).toBe(false);
    for (const name of ['upload-player-headshot', 'manage-player-headshot']) {
      const fn = read(`supabase/functions/${name}/index.ts`);
      expect(fn, name).toContain('refuseRetiredTour(');
      expect(fn, name).not.toContain('retiredPhotoFolders');
    }
  });
});

describe('Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing', () => {
  beforeEach(() => {
    cleanup(); resetRetiredOnlyPlayers(); playersRead.fail = false; playersRead.calls = 0; playersRead.asked = [];
    playersRead.rows = [{ id: 'gooch', tour_codes: ['LIV'] }, { id: 'rahm', tour_codes: ['LIV', 'EURO'] }];
  });
  const Where = () => <output data-where>{useLocation().pathname}</output>;
  const mount = (node: React.ReactNode) => render(<MemoryRouter initialEntries={['/start']}>{node}<Where /></MemoryRouter>);
  const where = (c: HTMLElement) => c.querySelector('[data-where]')?.textContent;
  const data = {
    events: 40, winners: 30, maxWins: 3, mostWinsSurname: 'Rahm', tiedLeaders: 1,
    standings: [
      { position: 1, name: 'Jon Rahm', playerId: 'rahm', points: 3000 },
      { position: 2, name: 'Talor Gooch', playerId: 'gooch', points: 2000 },
    ],
    standingsSource: null, cardLine: { label: 'Cards', n: 2 },
    cardEarners: [
      { name: 'Jon Rahm', initialName: 'J. Rahm', playerId: 'rahm', age: null },
      { name: 'Talor Gooch', initialName: 'T. Gooch', playerId: 'gooch', age: null },
    ],
  } as unknown as SeasonRecapData;
  const field = [{ id: 'rahm', name: 'Jon Rahm' }, { id: 'gooch', name: 'Talor Gooch' }];

  it.each([
    ['points list', <RecapStandings tour="euro" data={data} />],
    ['card list', <RecapCardList tour="euro" data={data} />],
    ['hybrid points list', <HybridRecapStandings tour="euro" data={data} />],
    ['hybrid card list', <HybridRecapCards tour="euro" data={data} />],
  ] as const)('season recap %s: the name stays as plain text, the other player still opens', async (_label, node) => {
    const { container } = mount(node);
    await waitFor(() => expect(container.querySelector('button[aria-label="Talor Gooch"]')).toBeNull());
    expect(container.textContent).toContain('Gooch');
    expect(where(container)).toBe('/start');
    const other = container.querySelector('button[aria-label="Jon Rahm"]') as HTMLElement;
    expect(other).not.toBeNull();
    fireEvent.click(other);
    expect(where(container)).toContain('rahm');
  });

  it.each([
    ['your players', <YourUpcomingPlayers member followed={new Set(['rahm', 'gooch'])} field={field} drawn={false} zone={null} />],
    ['hybrid your players', <HybridYourPlayers followed={new Set(['rahm', 'gooch'])} field={field} drawn={false} zone={null} />],
  ] as const)('upcoming field %s: the name shows and a tap goes nowhere', async (_label, node) => {
    const { container } = mount(node);
    await waitFor(() => expect(container.querySelectorAll('[data-inert-player]')).toHaveLength(1));
    const inert = container.querySelector('[data-inert-player]') as HTMLElement;
    expect(inert.textContent).toContain('Talor Gooch');
    fireEvent.click(inert);
    expect(where(container)).toBe('/start');
    const other = [...container.querySelectorAll('button')].find(b => b.textContent?.includes('Jon Rahm') && !b.hasAttribute('data-inert-player')) as HTMLElement;
    fireEvent.click(other);
    expect(where(container)).toContain('rahm');
  });

  it('a failed read leaves every name as it was, and the player page still answers not found', async () => {
    playersRead.fail = true;
    const { container } = mount(<RecapStandings tour="euro" data={data} />);
    await retiredOnlyPlayerIds();
    expect(container.querySelector('button[aria-label="Talor Gooch"]')).not.toBeNull();
  });
});

