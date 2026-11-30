# Brief 67A — picks, next line and race

## Files touched
- `players-v2/picks/LinePicksCard.tsx` — section grammar (HybridHead-style head via HeroSectionHead in `.ov48-head`, `pl67-lede` with data-picks-line, one `.ov48-card pl67-card`). Shell, Kicker, old TheLine and CrowdBar removed. States, reads, toggle, guards, analytics and caller tap unchanged. Pick rows on grid 26/36/1fr/auto with share bar; "The line" drawn line; verdict rows, "Who called it" group only for pickers; caller rows 26/36/1fr/46 with SquircleAvatar 34, "Picked {Ddd}", "{correct}/{picks}", viewer amber.
- `players-v2/linePicksRules.ts` — new `splitFirstSentence`, `settledTitle`. Existing helpers untouched.
- `players-v2/playersRules.ts` — new `raceTitle(rows, fallback)`.
- `players-v2/front/FrontPage.tsx` — RaceCard → RaceSection with Your players group; YourPlayersCard, MiniRow, Minis deleted.
- `players-v2/PlayersRow.tsx` — `RowFace`/`RowWho` extracted and shared with picks rows; PlayersRow output unchanged.
- `players-v2/players67.css` — `pl67-group`, pick/caller grids, amber class.
- `components/overview-v3/HeroSectionHead.tsx` — **extra opt-in `titleAttrs`** (default undefined → unchanged). Needed because the brief requires `data-picks-title` on the title and the head owns the h2's attributes. Not named in the brief; reported here.

## Authorised test changes
1. `playersPage.test.tsx` "hides Your players with no follows and shows it with one". Old: `expect(container.querySelector('[data-front-card="your_players"]')).toBeNull();` … `expect(second.container.querySelector('[data-front-card="your_players"]')).not.toBeNull();` Now: race section has no `[data-your-players]`; with p11 the group is followed by `data-mini-row="11"`.
2. `playersPage.test.tsx` "sits after Your players and before In form…". Old: `expect(o1.slice(you1 - 1, you1 + 2)).toEqual(['your_players', 'you_and_tour', 'in_form']);` Now `['race', 'you_and_tour', 'in_form']` (second order already was).
3. `linePicks.test.tsx` closed state. Old: `expect(container.querySelector('[data-picks-line]')!.textContent).toBe('The RSM Classic is under way. Settled when it finishes on Sunday 22 Nov.');` Now title 'The RSM Classic is under way', line 'Settled when it finishes on Sunday 22 Nov.'.
4. `linePicks.test.tsx` settled verdicts. Old selector `'[data-picks-kicker]'` → `'[data-front-card="picks"] [data-hero-head-eyebrow]'`.
5. `fixtures/brief18EyebrowSites.json` — removed `{ "file": ".../LinePicksCard.tsx", "eyebrow": "line-picks-card-1" }`; `brief18EyebrowInk.test.tsx` old `expect(sites).toHaveLength(111);` → 110.

## New tests
`brief67Players.test.tsx` +7 (now 19): helpers; race group/behind/top-five star; no YourPlayersCard; picks open, closed, settled picker, settled non-picker (includes caller figure/sub).

## Runs
Affected 8 files 104/104; wider related set 67 files 998/998. Shards not run (after 67C). Expected full total 11,372 + 7 = 11,379.

## Not checked
Browser/phone widths unverified.
