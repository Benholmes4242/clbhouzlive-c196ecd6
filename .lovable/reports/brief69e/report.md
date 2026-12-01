# Brief 69E — Tour player page, about

Status: built; focused checks pass. Shards NOT run (brief: after 69F).

## Files touched
- `src/features/tourhub/player-v2/sections/AboutSection.tsx` — hybrid head (eyebrow unchanged, title `aboutTitle(player)`, no note); facts inside one `.pv9-about-card`. Fields, order, cleanPlace, age/height arithmetic and missing-value omission unchanged.
- `src/features/tourhub/player-v2/playerRules.ts` — new helper `aboutTitle`.
- `src/features/tourhub/player-v2/playerHybrid.css` — `.pv9` card padding 14, gap 14px 12px, label 9.5/700/.12em uppercase .45, value 15/700 margin-top 4; place rows keep the existing `[data-place=true] { grid-column:1/-1 }`.
- `src/test/brief69Player.test.tsx` — 2 new tests.

## New helper
`aboutTitle(player)`, over the first comma part of each cleanPlace result: same city → "Born and lives in {city}" (case-insensitive compare); both → "Born in {born}, lives in {lives}"; born only → "Born in {born}"; lives only → "Lives in {lives}"; neither with college and turned pro → "{college}, pro since {year}"; otherwise full_name.

## New tests (+2)
aboutTitle for all six cases; the about card renders two `[data-place=true]` rows that compute `grid-column: 1/-1` (real stylesheets injected), and the head title is the helper's.

## Checks
Focused: brief69Player, playerRebuild*, brief18EyebrowInk, eyebrowColourCanon, courseDetailHeadingCanon, pf2HoleGuide, noPressScale — all pass (129 in the combined run). Build OK. Chromium Matt Wallace 390/320: no overflow; title "Born in Hillingdon, lives in London".

Projected suite: 11,429/1,014 → 11,431/1,014 (+2).

## Clauses not met
None.
