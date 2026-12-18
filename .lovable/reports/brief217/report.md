# Brief 217: every photo hero sits 52px under the top islands

Status: built, compiles, STOPPED on the stale checks as the brief instructs. See `.lovable/reviews/brief217-stop.md`.

## Suite

Command per quarter: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`. Each quarter's JSON was committed on its own before the next started.

| Quarter | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,759 | 299 | 1 |
| 2 | 3,779 | 299 | 14 |
| 3 | 3,891 | 299 | 3 |
| 4 | 3,950 | 296 | 5 |
| Total | 15,379 | 1,193 | 23 |

Reconciliation against main at the start (15,332 / 1,192 / 0, `.lovable/reports/review-functions-gate/`), by name in `reconciliation.json`: 47 checks added, all in the new `src/test/brief217.test.tsx`; none removed, renamed or rewritten. The 23 failing are all pre-existing checks that pin the replaced line.

Typecheck: two errors, both in `src/test/heroStartLine.test.tsx` (lines 14 and 16, TS2362). No app file errors.

## Files changed

Line and helper: `src/lib/heroHeights.ts`, `src/index.css` (one rule), `src/components/profile/overview/profile98.css`.

Heroes: `CoursesPageHero.tsx`, `GolfClubView.tsx` (both blocks), `ClubProfileHero.tsx`, `ProfileCoverBand.tsx`, `HeroShell.tsx`, `HybridPhotoFrame.tsx`, `HybridHeroBands/PhotoBand.tsx`, `TournamentV3Sections.tsx`, `AmateurHero.tsx`, `ReviewCourseHero.tsx`.

Skeletons: `HybridOverviewShell.tsx`, `tourOverviewSkeletonShell.tsx`, `CourseDetailSkeleton.tsx`, `ProfileSkeleton.tsx`, `ProfileSurfaceSkeleton.tsx`, `PlayerPageSkeleton.tsx`, `TournamentPageSkeleton.tsx`. The Courses HeroBones sit inside the hero and needed no edit.

What follows a hero: `CoursesContent.tsx`, `OverviewHero.tsx`, `HybridHeroBands/HeroBoardBand.tsx`, `TournamentPage.tsx`, `LeaderboardTab.tsx`, `players-v2/front/FrontPage.tsx`, `player-v2/sections/HeroSection.tsx`, `ReviewStepOneHero.tsx`, `ReviewReceipt.tsx`, `ProfileHero.tsx`, `BusinessProfileHero.tsx`, `ProfilePageV2.tsx`.

New: `src/test/brief217.test.tsx`.

No other reader or copy of the old line was found outside these files.

## Section 3 table

One rule in `index.css` positions every sibling after a hero band (`data-hero-band`) or a hero wrapper (`data-hero-wrap`). Later boxes paint above earlier ones, so no z-index is needed for most.

| Page | Hero | Element after it | How it sits above |
|---|---|---|---|
| Courses | CoursesPageHero | Tab row wrapper, then the list wrapper (or the Top 100 wrapper) | Tab row: relative, z-index 1, flow-root, transparent. List: relative, flow-root. Its opaque ground was removed. |
| Course detail | GolfClubView hero (both blocks) | Played row, tiles card, members row, tab row | Shared rule |
| Golf club (ClubProfileHero) | Cover | Actions row | relative, z-index 1 |
| Other business pages | ProfileCoverBand | Actions, about, meta, tiles; then the page sections | Shared rule, hero wrapper marked |
| Personal profile | ProfileCoverBand | Actions, bio, tiles; then tabs and content | Shared rule, hero wrapper marked on the hero and on the page |
| Pro profile | HeroShell | The pro sections | Shared rule |
| Tour overview | HybridPhotoFrame / PhotoBand | One new box holding the tour buttons and event buttons, then the board band | Box: relative, z-index 1, flow-root. Band: shared rule; its opaque ground was removed. |
| Season recap | PhotoBand | Same box, then the recap body | As above |
| Tournament page (and skins) | HybridPhotoFrame / PhotoBand / tv-hero | Board band or skins sections | Shared rule, wrapper marked; band ground removed |
| Live tab | HybridPhotoFrame | Note, chips, board | Shared rule, wrapper marked |
| Players front page | HybridPhotoFrame | Tiles, search | Shared rule, wrapper marked |
| Player page | HybridPhotoFrame | Tiles, follow row, sections | Shared rule, wrapper marked |
| Amateur | AmateurHero | Not mounted on any route today | Shared rule would apply |
| Review composer | ReviewCourseHero | Step heading | Shared rule, wrapper marked |
| Review receipt | ReviewCourseHero | Status block | Shared rule, wrapper marked |

## Measured in a browser (signed out, 380 wide, no notch)

Kicker top 108px on Tour overview, players front page, player page, tournament page, course detail and a business page. Overhang 85.9px. A tap in the bottom 80px of each hero lands on the section after it, except where a gap between two sections has no box (see below).

## Not checked

- Any phone with a notch or Dynamic Island: the 167px case is from the formula, not measured.
- Signed-in pages: the loaded Courses hero, personal and pro profiles, the review composer and receipt. Sign-in is not available to me on this project.
- The live Tour band in play: no event is live.

## Departures and things to rule on

1. The mock places the kicker at 110px; the brief's formula gives 108px (10 + 46 + 52). Built to the formula.
2. Two grounds were made transparent beyond "the wrapper directly after": the Courses list wrapper is unchanged, but the Tour board band lost its own page-canvas fill, because it hid the photo behind the tiles. Every page that mounts it is already on the same canvas.
3. On a business page, 14px gaps between the actions row and the about text still open to the cover behind. The cover there opens nothing, so nothing mis-fires.
