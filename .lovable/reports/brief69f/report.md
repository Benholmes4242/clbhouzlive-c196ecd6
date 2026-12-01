# Brief 69F — no photo and few starts; batch 69–69F close-out

## 69F build
- No photo: `PlayerCutout` already unmounts when every candidate fails (Brief 69); the hero draws only `PLAYER_BACKDROP` — no img, no initials, no box. Kicker/name/line unchanged.
- `.pv-photo` grep: `rg -n "pv-photo" src` found only the five rules at `src/features/tourhub/player-v2/playerPage.css:14-18`; no component, test or fixture uses `.pv-photo`, so all five were deleted. (`[data-avatar-fallback]` itself is still used by SquircleAvatar, follow-tiles.css and AdminDrawer — untouched; only the `.pv-photo`-scoped rules went.)
- Few starts / no next start: already produced by heroLine, heroFigures, sectionVisibility, resultsTitle and aboutTitle; no product change needed beyond the CSS deletion.
- New tests in `src/test/brief69Player.test.tsx` (+3): all candidates failing leaves no img and no `[data-avatar-fallback]` in the hero; no `[data-next-start]`/glass card without next start or live; a two-start player (PlayerPage mounted with mocked RPCs) renders exactly `['results','about']`, title "Two starts, two missed cuts", no Full season action, no All starts row, About "Born and lives in Beijing". This added file-level mocks (supabase client, session, guest, follows, useTourPlayer, usePlayerState, shells, scrollPageToTop) to brief69Player; every earlier case in the file still passes.
- Not done: no Chromium capture of the real Cheng Jin page this turn; covered by the page-mount test only.

## Shards (sequential, foreground, `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief69f/shardN.json`)
| Shard | Passed | Failed | Skipped | Files |
| --- | ---: | ---: | ---: | ---: |
| 1/4 | 2,753 | 0 | 0 | 254 |
| 2/4 | 2,726 | 0 | 0 | 254 |
| 3/4 | 2,861 | 0 | 0 | 254 |
| 4/4 | 3,094 | 0 | 0 | 252 |
| **Total** | **11,434** | **0** | **0** | **1,014** |

No failures, no reruns, no date-bombs.

## Reconciliation: 11,398 / 1,013 (Brief 68) → 11,434 / 1,014
+1 file: `src/test/brief69Player.test.tsx` (new in Brief 69). +36 tests, all in that file (counted by describe from the shard JSON):
- Brief 69: "HybridPhotoFrame opt-ins" 2, "player hero" 5, "Form" 2 = 9 (the Brief 69 report's "+10" was a miscount, corrected in 69A).
- 69A "Brief 69A season and game" 9; 69B 4; 69C 5; 69D 4; 69E 2; 69F 3.
Other authorised changes, count-neutral:
- 69 `fixGridClearance.test.ts`: PlayerPage removed from the "consumes measured clearance…" `it.each` (−1) and one replacement case added (+1); net 0.
- 69 `playerRebuildPage.test.tsx`: "live strip retains place immediately below hero" renamed "live strip sits inside the hero card slot"; old `expect(container.querySelector('[data-player-hero]')?.nextElementSibling?.querySelector('[data-live-strip]')).not.toBeNull();`.
- 69A `brief18EyebrowSites.json`: removed `.pv-duo small` site; `brief18EyebrowInk.test.tsx` `toHaveLength(110)` → `109`.
- 69B `brief21PlayerEyebrows.test.tsx` (both Brief 21 A cases): selector `'.pv-head h2, .pv-head > span, .pv-duo small, .pv-you > small'` → `'[data-hero-head-eyebrow], .pv-duo small'`; `toBeGreaterThanOrEqual(7)` → `(4)`.
- 69C `brief18EyebrowSites.json`: removed `.pv-best > small`; `toHaveLength(109)` → `108`.
- 69D `playerRebuildPage.test.tsx`: `{name:'FULL SEASON ›'}` → `/full season/i`; `{name:'Our record ›'}` → `/our record/i`.
Sum: 11,398 + 36 = 11,434. Reconciles exactly.
