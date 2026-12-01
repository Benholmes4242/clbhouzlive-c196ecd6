# Brief 69 — Tour player page in the hybrid, the top

Shards not run (per brief: after 69F). Affected files run: 93 files / 1,346 tests, all passed
(every test importing HeroSectionHead/HybridHead/CanonSectionHead/HybridPhotoFrame/HybridTiles or player-v2,
fixGridClearance, and every ProfileTourTab / pro-verification test). Browser (Chromium 390px): Matt Wallace page
shows hero, cutout, tiles, Follow and Form as specified.

## Files touched
- components/overview-v3/HybridPhotoFrame.tsx — opt-ins `kickerExtra?: ReactNode` (default absent: no dot, no node) and `venueNode?: ReactNode` (default absent: venue string path unchanged).
- components/overview-v3/OverviewHybridSections.tsx — HybridTiles opt-in `tileAttr?: string` (default absent: markup unchanged); the player page passes `data-player-figure`.
- player-v2/PlayerPage.tsx — root `player-v3 pv9`, no CHROME_CLEARANCE on root; error state gains it; motion wrapper removed; live card passed into the hero; `inPicks` from usePlayerNextEvent picks.
- player-v2/sections/HeroSection.tsx — rebuilt on HybridPhotoFrame (backdrop gradient + cutout, kicker, CollegeStamp kickerExtra, heroLine venueNode, next-start/live card), HybridTiles, Follow row.
- player-v2/sections/PlayerCutout.tsx (new) — walks resolvePlayerAvatarCandidates on error; renders nothing when all fail.
- player-v2/sections/LiveNowStrip.tsx — same export; glass card, "Live · Round n", green dot, today's subParts, score in getScoreColor; keeps data-live-strip.
- player-v2/sections/PlayerSection.tsx — hybrid frame (HybridHead + optional .ov-lede) when `finding` is given.
- player-v2/sections/PlayerForm.tsx — Form in the hybrid frame and card with tile tones.
- player-v2/playerRules.ts — new helpers `formTitle`, `nextStartLabel`, `formNote`; `liveLabel` in LiveNowStrip.tsx.
- player-v2/playerHybrid.css (new) — every rule under `.pv9`.

## Picks id space
usePlayerNextEvent picks' `playerId` comes from generate-predictions `player.player_id` (sr_tee_times / leaderboard player_id → sr_players.id); the page's `player.id` is sr_players.id. Same id space, so no stop.

## Deviations / clauses to rule on
1. **PlayerSection `finding` required.** Typed as required on the hybrid branch; sections not yet converted (game, shots, rounds, majors, picks, results, about, season chart) keep the legacy pv-head markup with no finding until 69A–F. Converting them now would fail `brief21PlayerEyebrows.test.tsx:18` (`.pv-head h2` ≥ 7 nodes), which the brief says must pass unchanged. The old pv-divider rules therefore remain on legacy sections for now.
2. **Next-start outside a router.** `tourPlayerHeroBand.test.tsx` renders HeroSection without a router; a Link would throw. The card is a Link in the app and a plain div only when `useInRouterContext()` is false.
3. **Live sub "Finished".** Kept today's subParts, which uses `player.live.finished` = "F", as the brief says "(today's subParts)".
4. **"ten" in Form titles.** Uses the canonical `wordNumber`, which spells ten ("in his last ten"), as written in the brief; the standing rule says numerals from 10 — please rule.
5. **fixGridClearance new case** checks HybridPhotoFrame in HeroSection.tsx (PlayerPage renders it through HeroSection), and the error state's paddingTop: CHROME_CLEARANCE.

## Authorised test changes
- `src/test/playerRebuildPage.test.tsx` "live strip retains place immediately below hero" → renamed "live strip sits inside the hero card slot". Old:
  `expect(container.querySelector('[data-player-hero]')?.nextElementSibling?.querySelector('[data-live-strip]')).not.toBeNull();`
  New: hero contains `[data-live-strip]`; hero's next sibling does not.
- `src/test/fixGridClearance.test.ts` — removed `'src/features/tourhub/player-v2/PlayerPage.tsx'` from the "consumes measured clearance instead of the old reservation" `it.each` list (old assertions on it: `expect(source).toMatch(/paddingTop:\s*(?:headerB\s*\?\s*)?CHROME_CLEARANCE/)` etc.); added one case (+1).
- `tourPlayerHeroBand.test.tsx` — the two named cases pass unchanged.

## New tests — src/test/brief69Player.test.tsx (+10)
Default frame unchanged; kickerExtra/venueNode only when set; kicker with/without country; cutout walks candidates and renders nothing; next start "In our picks" only when picked, no amber; live replaces next start inside the hero; tiles carry data-player-figure; formTitle wins/top 10s/neither; form tile tones.

Suite delta vs 11,398: +10 (brief69Player) +1 (fixGridClearance case) −1 (PlayerPage removed from the it.each) = 11,408 expected, to be confirmed by the post-69F shards.
