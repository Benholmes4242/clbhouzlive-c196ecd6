# Brief 69C — Tour player page, round by round and majors

Status: built; focused checks pass. Shards NOT run (brief: after 69F).

## Files touched
- `src/features/tourhub/player-v2/sections/PlayerSeasonDetails.tsx` — Rounds: hybrid head (title `roundLead().bold`, lede = rest with leading ": " removed and capitalised, note "Average to par"); one `.pv9-rounds-card` holding the bars and the folded Best rounds (group label `.pv9-grp`, rows with new `hybrid.roundMonth`). If `roundLead` returns null the legacy head stays (no finding to show). Majors: hybrid head from `majorsHead(majorsLine())` split at ", and ", note the year; tiles under the head with `data-won` on a won major's position. Exports `capFirst`, `roundsLede`, `majorsHead`. roundAnalysis, roundLead/majorsLine wording, majorShortName and the four-major order unchanged.
- `src/features/tourhub/player-v2/playerHybrid.css` — scoped `.pv9` rules (mock values). The existing ≤350px two-column majors rule in playerPage.css still applies.
- `src/locales/en/tourhub.json` — keys added.
- `src/test/brief69Player.test.tsx` — 5 new tests.
- Authorised fixture/test change (below).

## Keys added
`player.v3.hybrid.roundMonth` "R{{n}} · {{month}}"; `player.v3.hybrid.averageToPar` "Average to par" (sentence-case note; the old upper-case `averageToPar` stays for the legacy fallback head).

## Authorised change
- `src/test/fixtures/brief18EyebrowSites.json`: removed site `{"file": "src/features/tourhub/player-v2/playerPage.css", "selector": ".pv-best > small"}` — Best rounds is now a card group label at .45.
- `src/test/brief18EyebrowInk.test.tsx`: `expect(sites).toHaveLength(109);` → `toHaveLength(108)`. Case count unchanged.

## New tests (+5)
Rounds head/lede from roundLead; only the lowest bar is data-best; Best rounds inside the card with group label and the `R{{n}} · {{month}}` key; majors split with and without ", and "; a won major is the single `b[data-won]` tile.

## Checks
Focused: brief69Player, brief18EyebrowInk, brief21PlayerEyebrows, playerRebuild*, noPressScale — 6 files, 106 tests passed. Build OK. Chromium, Matt Wallace, 390/320: no overflow in either section; screenshots attached here. That player has no won major, so the white won tile was checked by test only.

Projected suite: 11,420/1,014 → 11,425/1,014 (+5, brief69Player).

## Clauses not met
None.
