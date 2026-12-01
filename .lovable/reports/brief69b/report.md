# Brief 69B — Tour player page, his shots and you against him

Status: built; focused checks pass. Shards NOT run (brief: after 69F).

## Files touched
- `src/features/tourhub/player-v2/sections/PlayerShots.tsx` — Shots is a hybrid PlayerSection (title = `holeCallout().bold`, lede = rest with leading ", " removed and first letter capitalised, note `hybrid.roundsNote`); `.pv-callout` card removed; one `.pv9-shots-card` with header row, four rows and `holeCaption` as `.pl-foot`. You against him is its own section `data-player-section="you"` still carrying `data-you-against`, HybridHead `tone="you"`, three tiles, new foot. Exports `calloutLede`, `youFootValues`, `boldRuns` (bold runs without `Trans`, so the file-wide react-i18next mocks stay valid).
- `src/features/tourhub/player-v2/playerHybrid.css` — scoped `.pv9` rules for shots card and you card (mock values).
- `src/locales/en/tourhub.json` — keys added.
- `src/test/brief69Player.test.tsx` — 4 new tests.
- `src/test/brief21PlayerEyebrows.test.tsx` — the change authorised by the 1 Dec ruling (see below).

Unchanged: holeValue, holeGains, holeCallout arithmetic, youAgainst, the member/five-round gate, guest path (`mine` stays null for guests; no new read).

## Keys added
`player.v3.hybrid.roundsNote` "{{count}} rounds"; `player.v3.hybrid.youNote` "Your last {{count}} rounds"; `player.v3.hybrid.youFoot` "Over {{his}} round of {{a}} par 3s, {{b}} par 4s and {{c}} par 5s. The gap is widest on par {{n}}s: {{he}} plays them <b>{{hisValue}}</b>, you play them <b>{{yours}}</b>." (brief's `{his value}` placeholder named `hisValue`).

Old `player.v3.youFoot` grep: kept in `src/locales/en/tourhub.json:1834` and `src/locales/en-XA/tourhub.json:1593`; no code reads it any more (its only reader was PlayerShots).

## Test changes
- `brief21PlayerEyebrows.test.tsx`, both "Brief 21 A" cases (pga/lpga), authorised by the 1 Dec ruling: selector `'.pv-head h2, .pv-head > span, .pv-duo small, .pv-you > small'` → `'[data-hero-head-eyebrow], .pv-duo small'`; `expect(nodes.length).toBeGreaterThanOrEqual(7);` → `toBeGreaterThanOrEqual(4)`. Why: Shots and You are now hybrid heads; the selector finds His game, His shots, You against him + two duo labels = 5. Upper-case assertion unchanged. Case count unchanged.
- New in `brief69Player.test.tsx` (+4): shots head takes callout bold / lede its rest, no `.pv-callout`; you section has amber you-tone eyebrow, no `.pv-you` (amber border/fill), three tiles, foot; new foot names mix and widest gap with two bold runs (real i18next instance on en JSON); guest renders no you section.

## Checks
`bunx vitest run brief69Player brief21PlayerEyebrows playerRebuildPage playerRebuildRules noPressScale --maxWorkers=2`: 5 files, 100 tests passed (playerRebuildPage "no stats suppresses game and member comparison" unchanged and passing). Build OK. Chromium, Matt Wallace, 390 and 320: no section overflow, no `.pv-callout`; screenshots `shots-390.png`, `shots-320.png`. The you section was not seen in a browser: it needs a signed-in member with five rounds, not available here.

Projected suite: 11,416/1,014 after 69A → 11,420/1,014 (+4, brief69Player).

## Clauses not met
None.
