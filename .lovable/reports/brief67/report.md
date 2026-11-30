# Brief 67 — Players top of the front page

## Files touched
- `players-v2/PlayersTab.tsx` — root gains `className="pl67"`, imports `players67.css`.
- `players-v2/players67.css` (new) — every selector under `.pl67`.
- `players-v2/PlayersRow.tsx` (new) — shared row; exports `PlayersRow`, `moveTone`.
- `players-v2/front/FrontPage.tsx` — hero via HybridPhotoFrame + backdrop, HybridTiles, search row, in-season-only sentence/clock (clock margins 24→20), LineCard → LineSection. New exports `heroKicker`, `heroTiles`, `PLAYERS_HERO_WASH`. Old 420px hero, title row, SearchButton-in-hero, PTS/WINS/SCORING figures and three wash layers removed. `SearchButton` stays exported (FullField uses it). PlayerCell/PointsBar/Move untouched.
- `players-v2/playersRules.ts` — new pure `lineHead(stake, gap)`; nothing else changed.
- `components/overview-v3/HybridPhotoFrame.tsx` — opt-in `backdrop?: ReactNode` (default undefined → byte-identical output).
- `components/overview-v3/HeroSectionHead.tsx` — opt-in `note?: string` (default undefined → no trailing node).

## Authorised test changes
1. `playersIslands.test.tsx` "the hero is the first child of the front page, 420 tall with no top margin" → "the hero is the first child of the front page and holds the photo band". Old: `expect(hero.style.height).toBe('420px'); expect(hero.style.marginTop).toBe('0px');`
2. `playersIslands.test.tsx` "the title and search button sit inside the hero under the islands" → "the headline sits in the hero h1, the title in the kicker and search follows the tiles". Old: `expect(h1.textContent).toBe('FedEx Cup'); expect(row.style.left).toBe('24px'); expect(row.style.right).toBe('24px'); expect(row.querySelector('[aria-label="Search players"]')).not.toBeNull(); expect(front2).toContain('top: CHROME_CLEARANCE');`
3. `playersIslands.test.tsx` "the hero wash carries the top shade for the status bar and title" → "the hero backdrop carries the Players gradient". Old: `expect(front).toContain('linear-gradient(180deg, rgba(10,10,12,0.35) 0%, rgba(10,10,12,0) 32%), linear-gradient(90deg');`
4. `tourDockCorrections.test.tsx` "HeroImg constrains height…" (name kept). Old: `expect(front).toContain('height: \`min(250px, calc(420px - ${CHROME_CLEARANCE} - 52px))\`'); expect(front).toContain('right: -60, bottom: 0');`
5. `seasonRollover.test.tsx` "2027 standings all zero…" — only the situation line. Old: `expect(container.querySelector('[data-situation]')!.textContent).toBe('The season is over. Full card for 2027.');` Now: situation null, kicker contains "Final standings", first line note reads "Full card for 2027".

## New tests
`src/test/brief67Players.test.tsx` — 12 tests (backdrop ×2, note, kicker, tiles, search, lineHead, line section, PlayersRow ×2, season ×2).

## Runs
Affected 9 files: 116/116. Every test file touching the hybrid hero/head/Players: 45 files, 641/641. Shards not run (per brief, after 67C). Expected full total 11,360 + 12 = 11,372.

## Clauses not fully met / notes
- Note `max-width: 45%`: CanonSectionHead wraps `trailing` in a `flex:none` div (`_shared/CanonSectionHead.tsx:38`), so 45% resolves against a shrink-to-fit wrapper and does not cap against the head width. Left as specified; changing CanonSectionHead was outside the brief.
- Not checked in a browser; 320/390 phone layout unverified.
