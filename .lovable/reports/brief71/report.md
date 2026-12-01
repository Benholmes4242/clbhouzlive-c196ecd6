# Brief 71 — Player hero bleeds; Tour Leaders cutout matches player page

## Files touched
- src/components/header/globalHeaderRules.ts — player-root regex under tournament line; comment now "tournament and player roots".
- src/features/tourhub/player-v2/PlayerPage.tsx — all three TourHubShell returns `immersive immersiveStatusBar`; error keeps paddingTop CHROME_CLEARANCE.
- src/features/tourhub/players-v2/front/FrontPage.tsx — HeroImg: top CHROME_CLEARANCE, right -14, height 240, width auto, same mask/composite; bottom 96 and min(250px…) removed.
- src/features/tourhub/players-v2/players67.css — hero title max-width 250px → 200px.
- src/components/courses/top100/theArgument.ts — ARGUMENT_ROWS and its comment removed.
- src/test/tournamentNotch.test.ts — authorised move of '/tourhub/player/player' and '/tourhub/player/player/' into "is immersive"; '/stats' stays shell-inset.
- src/test/tourDockCorrections.test.tsx — authorised (HeroImg style). Old: `expect(front).toContain('height: \`min(250px, calc(100% - ${CHROME_CLEARANCE} - 104px))\`');` and `expect(front).toContain('right: -34, bottom: 96');`. New: `expect(front).toContain("top: CHROME_CLEARANCE, right: -14, height: 240, width: 'auto'");` and `expect(front).not.toContain('bottom: 96');`. Case name unchanged.
- src/test/brief71PlayerImmersive.test.ts — new, +1.
- registry.ts untouched; no env(safe-area-inset-top)/var(--sat) added.

## Item 5 — skeleton: STOP
At 390×844 in headless Chromium (safe-area inset 0), the PlayerPageSkeleton hero band starts at y=46 (its wrapper pads `var(--chrome-total-h)`), while the loaded hero starts at y=0. Measured jump when data lands: 46px. Not adjusted. Screenshots skeleton-check.png / loaded-check.png.

## Item 8 — overlap at 390
Cutout now at x 224–404, y 72–312 on both pages (identical box). It does not reach the tiles (y 356) or search. The eyebrow "FEDEX CUP · FINAL STANDINGS" runs to about x 235, so its last letters sit under the cutout's masked left fade (after-leaders.png). Not repositioned.

## Screenshots
before-player.png, after-player.png, before-leaders.png, after-leaders.png (390×844). Headless Chromium has no status-bar inset, so the player-page upward shift is 0px here and before/after look the same; the shift has to be checked on a phone.

## Tests
Four sequential shards, json: 2,753 / 2,729 / 2,857 / 3,089 = 11,428 tests, 1,016 files, 0 failed/skipped. Against 11,427 / 1,015: +1 test, +1 file, brief71PlayerImmersive.test.ts "every TourHubShell opening tag carries immersive and immersiveStatusBar". Build OK.
