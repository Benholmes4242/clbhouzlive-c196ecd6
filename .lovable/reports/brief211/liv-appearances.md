# Brief 211 §3 — every place LIV still appears (read-only, nothing changed)

Search: the word liv / LIV (not inside another word), livpts, liv-golf, LIV Golf, across src, supabase/functions, scripts, docs, public, .github and supabase/config.toml. Row counts were read on 16 Dec 2026 with the app's public key, so a table the public cannot read in full may hold more.

### App code (screens, tabs, chips, labels, routes, hooks) (83 lines in 36 files)


`src/utils/playerHeadshot.ts`
- 19: `liv:  'LIV',`
- 20: `LIV:  'LIV',`
- 31: `'LIV',`

`src/features/tourhub/utils/tournamentClassification.ts`
- 11: `'LIV Golf': 'liv',`
- 12: `'LIV Golf League': 'liv',`
- 13: `'LIV GOLF': 'liv',`
- 14: `'LIV GOLF LEAGUE': 'liv',`
- 21: `'liv': 'liv',`
- 22: `'LIV': 'liv',`
- 171: `if (tourSlug === 'liv') return 'LIV GOLF EVENT';`

`src/features/tourhub/utils/tourLogos.ts`
- 11: `liv: '/tour-logos/liv-golf.webp',`

`src/features/tourhub/utils/formatThruDisplay.ts`
- 6: `* - LIV shotgun format (round_N exists even when thru < 18)`
- 102: `// 6. Check round_N completion (handles LIV shotgun: round_3=55 even though thru=16)`

`src/features/admin/lib/tourDataDisplay.ts`
- 49: `const RANKING_TOUR: Record<string, string> = { euro: 'DP World', lpga: 'LPGA', pgad: 'Americas', liv: 'LIV', champ: 'Champions' };`

`src/features/admin/pages/ContentPage.tsx`
- 676: `pgad: 'Korn Ferry', liv: 'LIV', champ: 'Champions',`
- 732: `const ALL_TOURS = ['pga', 'eur', 'lpga', 'pgad', 'liv', 'champions-tour'];`
- 735: `pgad: 'Korn Ferry', liv: 'LIV', 'champions-tour': 'Champions',`

`src/features/tourhub/schedule-v2/useSeasonTimeline.ts`
- 92: `// fallback-mapped rows so DP-World / LIV rows can't masquerade as pga.`

`src/features/tourhub/schedule-v2/scheduleRules.ts`
- 23: `liv: 'LIV Golf',`
- 30: `/** Within-week tie-break order after start date: pga, liv, euro, lpga, pgad, champ. */`
- 31: `export const ROW_TOUR_ORDER: TourId[] = ['pga', 'liv', 'euro', 'lpga', 'pgad', 'champ'];`

`src/features/tourhub/constants/tourMap.ts`
- 17: `export type TourCode = 'pga' | 'EURO' | 'LPGA' | 'CHAMP' | 'PGAD' | 'LIV';`
- 64: `LIV: {`
- 65: `retired: RETIRED_TOURS.liv,`
- 66: `label: 'LIV Golf',`
- 67: `short: 'LIV Golf',`
- 68: `pillCode: 'LIV Golf',`
- 75: `export const TOUR_SLUGS = ['pga', 'lpga', 'euro', 'pgad', 'champ', 'liv'] as const;`
- 77: `const SLUG_CODE: Record<RegistryTourSlug, TourCode> = { pga: 'pga', lpga: 'LPGA', euro: 'EURO', pgad: 'PGAD', champ: 'CHAMP', liv: 'LIV' };`
- 81: `const slug = TOUR_SLUGS.find(s => s === normalized || TOUR_MAP[SLUG_CODE[s]].label.toLowerCase() === normalized || TOUR_MAP[SLUG_CODE[s]].short.toLowe`

`src/features/tourhub/_shared/tourOrder.ts`
- 5: `*  PGA → LPGA → DP World → Korn Ferry → Champions → LIV. */`
- 13: `* includes LIV, while the overview has no LIV chip (LIV stays reachable from`
- 31: `liv: 'LIV',`
- 41: `liv: 'LIV GOLF',`
- 71: `if (normalized.includes('liv')) return 'liv';`

`src/features/tourhub/_shared/stats/useLeaderCategories.ts`
- 19: `*   euro / lpga / pgad / liv (tour_season_rankings):`
- 20: `*     points  (desc)  PTS  (per-tour brand label: Race to Dubai / CME Points / LIV Points / Season Points)`
- 172: `liv:  'leaders.pointsBrand.liv',`

`src/features/tourhub/player-v2/playerRules.ts`
- 21: `export const raceLabels: Record<string, string> = { pga:'Points', euro:'Race to Dubai', lpga:'CME Points', pgad:'Korn Ferry Points', liv:'LIV Points',`

`src/features/tourhub/news/StoryPage.tsx`
- 46: `liv: 'LIV GOLF',`

`src/features/tourhub/players-v2/data/usePlayersRanking.ts`
- 9: `*   liv   -> tour_season_rankings (position ASC),      stat label "LIV PTS"        [synced]`
- 16: `* lpga -> 'LPGA', pgad -> 'PGAD', liv -> 'LIV'.`
- 82: `liv: 'players.statLabel.liv',`

`src/features/admin/components/wire/WireStoryEditor.tsx`
- 48: `{ value: 'liv', label: 'LIV Golf' },`

`src/features/tourhub/overview/tokens.ts`
- 107: `liv: 'linear-gradient(165deg, #4a1420 0%, #26090f 100%)',`

`src/features/tourhub/news/StoryBody.tsx`
- 52: `liv: 'LIV Golf',`

`src/features/tourhub/components/TourSideMenu.tsx`
- 2: `* TourSideMenu — self-contained LIV-style left drawer for the Tour Hub`

`src/features/tourhub/components/TourPickerSheet.tsx`
- 30: `// "KORN FERRY" / "CHAMPIONS" / "LIV GOLF". Do NOT key. Same rationale as`
- 40: `liv: 'LIV GOLF',`
- 51: `liv: 'LIV',`

`src/features/admin/components/health/jobNames.ts`
- 64: `'sync-player-stats-liv-2026': { name: 'Player stats: LIV', what: 'Fetches the 2026 season player statistics for LIV Golf.' },`

`src/features/tourhub/components/PlayerAvatar.tsx`
- 7: `*   - On miss, walks the cross-tour fallback chain (PGA, LIV, DPWT, KFT,`

`src/features/tourhub/overview/sections/overviewNewsRules.ts`
- 11: `export const NEWS_TOUR_LABELS: Record<string, string> = { pga: 'PGA Tour', lpga: 'LPGA', euro: 'DP World', pgad: 'Korn Ferry', champ: 'Champions', liv`

`src/features/tourhub/components/overview-v3/seasonRecapRules.ts`
- 17: `* (lpga/pgad/liv/champ/euro) or max sr_player_statistics.updated_at (pga).`

`src/features/tourhub/hooks/useUpcomingTournaments.ts`
- 15: `liv: 'LIV Golf',`

`src/features/tourhub/components/overview-v3/OverviewHero.tsx`
- 118: `* the tournament page and news read it. Tours with no chip (LIV, the`

`src/features/pro-verification/proRules.ts`
- 17: `{ label: 'LIV Golf', code: 'liv' },`

`src/features/tourhub/hooks/useTourSelection.ts`
- 14: `*   major > pga > lpga > euro > champ > liv > pgad`
- 31: `'liv',`
- 44: `'liv',`

`src/features/tourhub/hooks/useOverviewData.ts`
- 16: `liv: { name: 'LIV Golf', color: '#DC2626', emoji: '⚡', slug: 'liv' },`
- 127: `if (normalized === 'liv' || normalized === 'liv golf') return 'liv';`

`src/features/tourhub/hooks/useTourLensFromPicker.ts`
- 65: `the label/list disagreement (the list was PGA while the link said LIV). */`

`src/features/tourhub/hooks/useSeasonTournaments.ts`
- 44: `'liv': 'LIV Golf',`

`src/features/tourhub/hooks/useTourHubData.ts`
- 53: `/** Tour code from sr_seasons.tour_name (e.g. 'pga', 'EURO', 'LIV') */`

`src/features/tourhub/overview/data/useRankingsBoards.ts`
- 6: `*        'livpts' -> tour_season_rankings (tour_code = 'liv')`
- 24: `export type RankingsBoard = 'owgr' | 'r2d' | 'cme' | 'livpts' | 'kft';`
- 201: `/** tour_season_rankings tour_code -> sr_seasons tour_name (verified: EURO/LPGA/PGAD/LIV). */`
- 202: `const SEASON_SR_TOUR: Record<'euro' | 'lpga' | 'liv' | 'pgad', string> = {`
- 205: `liv: 'LIV',`
- 214: `export async function countEventsLeft(tourCode: 'euro' | 'lpga' | 'liv' | 'pgad', resolvedYear?: number): Promise<number | null> {`
- 235: `export async function seasonRankingYear(tourCode: 'euro' | 'lpga' | 'liv' | 'pgad'): Promise<{ year: number; fallback: boolean }> {`
- 244: `tourCode: 'euro' | 'lpga' | 'liv' | 'pgad',`
- 320: `if (board === 'livpts') return fetchSeasonBoard('liv');`

`src/features/tourhub/hooks/useHeroCarouselData.ts`
- 5: `* For each major tour (PGA, LIV, DP World, LPGA, Korn Ferry, Champions):`
- 34: `const TOUR_PRIORITY: TourId[] = activeTourList<TourId>(['pga', 'liv', 'euro', 'lpga', 'pgad', 'champ']);`
- 97: `if (normalized === 'liv' || normalized === 'liv golf') return 'liv';`

`src/features/tourhub/overview/data/useFollowedBoardRows.ts`
- 19: `const SEASON_TOUR: Record<Exclude<RankingsBoard, 'owgr'>, 'euro' | 'lpga' | 'liv' | 'pgad'> = {`
- 22: `livpts: 'liv',`
- 57: `tourCode: 'euro' | 'lpga' | 'liv' | 'pgad',`

`src/features/tourhub/components/overview-v3/HybridHero.utils.ts`
- 302: `// ran a countdown on it. On 2026-08-26 the hero showed LIV Golf Indianapolis`

`src/features/tourhub/components/overview-v3/HybridHeroBands/OurRecordSheet.tsx`
- 15: `const TOURS = activeTourList(['pga','euro','lpga','champ','pgad','liv']).filter(picksEnabledForTour);`
- 16: `const TOUR_NAMES: Record<string,string> = { pga:'PGA TOUR', euro:'DP World', lpga:'LPGA', champ:'Champions', pgad:'Korn Ferry', liv:'LIV Golf' };`

### Wording files (18 lines in 6 files)


`src/locales/ko/tourhub.json`
- 832: `"liv": "LIV"`
- 959: `"liv": "LIV Points",`
- 1093: `"liv": "LIV PTS"`

`src/locales/en/tourhub.json`
- 1503: `"liv": "LIV"`
- 1630: `"liv": "LIV Points",`
- 1779: `"liv": "LIV PTS"`

`src/locales/de/tourhub.json`
- 836: `"liv": "LIV"`
- 963: `"liv": "LIV Points",`
- 1097: `"liv": "LIV PTS"`

`src/locales/ja/tourhub.json`
- 833: `"liv": "LIV"`
- 960: `"liv": "LIV Points",`
- 1094: `"liv": "LIV PTS"`

`src/locales/en-XA/tourhub.json`
- 1292: `"liv": "[~~ĻÍṼ~~]"`
- 1419: `"liv": "[~~ĻÍṼ Ƥőíñţš~~]",`
- 1540: `"liv": "[~~ĻÍṼ ƤŢŠ~~]"`

`src/locales/es/tourhub.json`
- 835: `"liv": "LIV"`
- 962: `"liv": "LIV Points",`
- 1096: `"liv": "LIV PTS"`

### Server functions (47 lines in 15 files)


`supabase/functions/upload-player-headshot/index.ts`
- 15: `liv:  'LIV',`

`supabase/functions/tournament-round-complete/index.ts`
- 22: `if (name.includes('liv')) return 'liv';`
- 33: `const unsupported = ['liv', 'oly', 'usga'];`

`supabase/functions/tourhub-map-slashgolf/index.ts`
- 14: `'liv golf', 'korn ferry tour',`

`supabase/functions/tourhub-livegolf/index.ts`
- 82: `const tour = url.searchParams.get("tour") || ""; // e.g., "pga-tour", "liv-golf", "dp-world-tour"`

`supabase/functions/tournament-live-sync/index.ts`
- 791: `if (name.includes('liv')) return 'liv';`
- 802: `// Tour slug mapping for tee times — includes LIV (which has tee time data)`
- 812: `'LIV': 'liv',`
- 816: `return map[normalized] ?? (normalized.includes('LIV') ? 'liv' : 'pga');`
- 1000: `// A LIV pass writes team rows and player rows from the SAME leaderboard, so`
- 1127: `// A LIV team standing moves for exactly the same reasons a player's does,`

`supabase/functions/_shared/tourSlug.ts`
- 12: `'LIV': null,`
- 16: `return map[normalized] ?? (normalized.includes('LIV') ? null : 'pga');`

`supabase/functions/scrape-tour-rankings/index.ts`
- 131: `// pga/LIV, so pass 1 excludes them from the pool by construction.`

`supabase/functions/_shared/tourRetirement.ts`
- 3: `export const RETIRED_TOURS = { liv: true } as const;`

`supabase/functions/scrape-season-rankings/index.ts`
- 3: `* scrape-season-rankings - LPGA, Korn Ferry, LIV and Champions season standings.`
- 14: `*   liv   https://www.livgolf.com/standings                         -> RSC payload initialPlayerStandings`
- 33: `type TourCode = "lpga" | "pgad" | "liv" | "champ";`
- 52: `const MIN_ROWS: Record<TourCode, number> = { lpga: 100, pgad: 100, champ: 50, liv: 40 };`
- 57: `liv: ["LIV", "liv"],`
- 60: `/** LIV and Champions players are mostly tagged with another tour: allow a unique exact first+last pass. */`
- 61: `const PASS2: Record<TourCode, boolean> = { lpga: false, pgad: false, liv: true, champ: true };`
- 158: `const url = "https://www.livgolf.com/standings";`
- 164: `if (i < 0) throw new Error("No initialPlayerStandings in LIV payload");`
- 187: `lpga: fetchLpga, pgad: fetchKornFerry, liv: fetchLiv, champ: fetchChampions,`

`supabase/functions/echo-intelligence-v2/router.ts`
- 77: `/\b(pga tour|european tour|dp world tour|liv golf|owgr|world ranking|rolex ranking)/i,`

`supabase/functions/echo-intelligence-v2/index.ts`
- 87: `if (/\b(this week|next week|tournament|pick|picks|predict|who should i|who will win|masters|open|pga|lpga|liv|dp world|leaderboard|cut|field|favourite`

`supabase/functions/daily-schedule-sync/index.ts`
- 15: `// RECORDED 2026-08-26 — LIV COVERAGE GAP, NOT A BUG. LIV's 2026 calendar has a`
- 16: `// Team Championship after Indianapolis (ends 2026-08-23); the Sportradar 'liv'`
- 17: `// v3 schedule feed does NOT carry it, so LIV's season appears to end in August.`
- 20: `// shows the LIV result for 14 days after 23 August, then LIV drops out of the`
- 40: `'LIV': 'liv',`
- 41: `'LIV Golf': 'liv',`
- 42: `'liv': 'liv',`

`supabase/functions/schedule-predictions/index.ts`
- 14: `*  on it and LIV, LPGA, Champions and Korn Ferry never get predictions at all.`

`supabase/functions/sportradar-sync/index.ts`
- 64: `'liv': 'liv',`
- 80: `'LIV': null,    // Sportradar does not provide hole stats for LIV`
- 84: `return map[normalized] ?? (normalized.includes('LIV') ? null : 'pga');`
- 95: `// Tour slug mapping for tee times — includes LIV (which has tee time data)`
- 105: `'LIV': 'liv',     // LIV DOES have tee times`
- 109: `return map[normalized] ?? (normalized.includes('LIV') ? 'liv' : 'pga');`
- 458: `liv: 'LIV', 'champions-tour': 'CHAMP',`
- 465: `liv: 'liv', 'champions-tour': 'champ',`
- 1408: `const unsupportedTourNames = ['LIV', 'OLY', 'USGA'];`
- 1585: `liv: 'liv',`
- 1603: `liv: 'LIV',`

`supabase/functions/manage-player-headshot/index.ts`
- 12: `liv: 'LIV',`

### Scripts, docs, public files, config (12 lines in 2 files)


`public/tour-logos/liv-golf.svg`
- 3: `<text x="50" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800" fill="white" text-anchor="middle" letter-spaci`

`docs/verification/current-season-gate/data.json`
- 250: `"liv": {`
- 252: `"name": "LIV Golf Indianapolis",`
- 260: `"tour_name": "LIV"`
- 264: `"name": "LIV Golf Indianapolis",`
- 272: `"tour_name": "LIV"`
- 276: `"name": "LIV Golf Indianapolis",`
- 284: `"tour_name": "LIV"`
- 288: `"name": "LIV Golf Indianapolis",`
- 296: `"tour_name": "LIV"`
- 300: `"name": "LIV Golf Indianapolis",`
- 308: `"tour_name": "LIV"`

Public files named for LIV:
- liv-golf.svg
- liv-golf.webp
- public/tour-logos/liv-golf.webp
- public/tour-logos/liv-golf.svg

### Migration files mentioning LIV (10 files, history only)

- `supabase/migrations/20260131221852_707bd7d5-979f-4254-9257-cce20134a8fc.sql` (1 lines)
- `supabase/migrations/20260131222116_3eb12474-62e3-4089-964d-43ae074d5811.sql` (1 lines)
- `supabase/migrations/20260131222239_6509cbd9-1035-414d-b44f-6a7c22e875ef.sql` (2 lines)
- `supabase/migrations/20260202112310_21df7488-f7e2-437e-ae06-6ec37fb2ff30.sql` (1 lines)
- `supabase/migrations/20260218212810_7f7cad25-b7ea-4eb8-af8a-df8a1b182baa.sql` (3 lines)
- `supabase/migrations/20260222073155_6d8e42cf-2076-4724-bcf6-395063cd525c.sql` (2 lines)
- `supabase/migrations/20260222073446_6df8b246-3a06-4130-b4bd-317b1164396a.sql` (2 lines)
- `supabase/migrations/20260222073546_3aada4ec-8222-4e44-8b8a-79b722ce172e.sql` (2 lines)
- `supabase/migrations/20260318152956_e74b2e26-3847-411a-9398-8cd10f21b5bb.sql` (1 lines)
- `supabase/migrations/20260611115537_ecaf1bf8-53ac-4d75-b65b-bba9e433b2ed.sql` (1 lines)

### Existing checks that mention LIV (30 lines in 11 files)


`src/test/adminContentV3TourData.test.tsx`
- 25: `{ id: 'v1', player_name: 'Jon RAHM', position: 1, points: 60, tour_code: 'liv', player_id: 'p8', manual_player_id: null },`
- 33: `rankings: { season: 2026, rows: 5, tours: 3, last_update: now, by_tour: [{ tour_code: 'liv', n: 1 }, { tour_code: 'euro', n: 3 }, { tour_code: 'lpga',`
- 72: `expect(chips.map((c) => c.textContent)).toEqual(['DP World 3', 'LPGA 2', 'LIV 1']);`

`src/test/tournamentPickInsights.test.tsx`
- 35: `record={tours:['liv','pgad','champ','lpga','euro','pga'],picks:30,event_count:10,best:{events:10,wins:3,top10:9,avg_percentile:94},won:3,top10:13,avg_`

`src/features/tourhub/overview/sections/__tests__/ComingUp.test.tsx`
- 25: `{ id: '5', name: 'Tournament 5', start_date: '2025-01-29', end_date: '2025-02-01', venue: 'Venue 5', tour_slug: 'liv', defending_champion: 'Champ 5', `

`src/test/tourSlot.test.tsx`
- 57: `it('excludes LIV from every state', () => { expect(resolveTourSlot(['scheduled','inprogress','closed'].map(status=>event({status,season:{...event().se`

`src/test/tourRetirement.test.tsx`
- 18: `vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: (id?: string) => ({ data: id === 'retired-event' ? { tour_code`
- 21: `{ key: 'liv', slug: 'liv', status: 'none', eventName: null },`
- 27: `it('retains LIV metadata but omits it from active lists and overview/picker chips', () => {`
- 28: `expect(TOUR_MAP.LIV.retired).toBe(true);`
- 29: `expect(TOUR_MAP.LIV.label).toBe('LIV Golf');`
- 31: `expect(TOUR_ROW_SLUGS).not.toContain('liv');`
- 32: `expect(OVERVIEW_TOUR_ORDER).not.toContain('liv');`
- 34: `it('menu and island rendered with real en JSON have no unresolved interpolation or LIV off-week label', async () => {`
- 39: `expect(document.body.textContent).not.toContain('LIV');`
- 40: `expect(card.container.querySelector('[data-tour-row="liv"]')).toBeNull();`
- 43: `it.each(['/tourhub?tour=liv', '/tourhub?board=livpts', '/tourhub?event=retired-event'])('redirects retired deep link %s to the all-tours overview', as`
- 48: `it('active function lists exclude all LIV aliases', () => {`
- 49: `expect(activeSyncTours(['pga', 'liv', 'LIV Golf', 'liv-golf', 'euro'])).toEqual(['pga', 'euro']);`
- 50: `expect(isRetiredTour('LIV')).toBe(true);`

`src/test/tourOverviewDesignA.test.ts`
- 215: `expect(['pga', 'euro', 'lpga', 'pgad', 'champ', 'liv'].map((tour) => fullTourLabel(tour))).toEqual([`
- 216: `'PGA TOUR', 'DP WORLD TOUR', 'LPGA TOUR', 'KORN FERRY TOUR', 'CHAMPIONS TOUR', 'LIV GOLF',`

`src/test/tourMenuLiveBoard.test.tsx`
- 12: `vi.mock('@/features/tourhub/hooks/useHeroCarouselData', () => ({ useHeroCarouselData: () => ({ data: [slide('p1','pga','live'), slide('p2','pga','upco`
- 67: `expect(document.querySelector('[data-tour-row="liv"]')).toBeNull();`

`src/test/tourIsland.test.tsx`
- 99: `expect(TOUR_DISPLAY.liv).toBe('LIV Golf');`

`src/test/overviewTourButtons.test.tsx`
- 159: `it('drops LIV, the pseudo-major and other unlisted tours from both the chips and the carousel', () => {`
- 161: `slide('liv-1', 'liv', 'live'),`
- 169: `expect(f.heroSlides).not.toContain('liv-1');`

`src/test/pk2WinnerChance.test.tsx`
- 32: `it('Tour switch omits LIV even when the record lists it',async()=>{record.tours.push('liv');mount();fireEvent.click(await screen.findByRole('button',{`

`src/test/picksEnabledForTour.test.ts`
- 7: `['pgad', false], ['liv', true], ['other', true], ['EURO', false], ['PGAD', false],`
