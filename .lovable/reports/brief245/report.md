# Brief 245 — Honours Phase 5: pros and coaches

No database change, no function deploy, nothing run against the database. "Fix all" not touched.

## Approved stop rulings — final result, 22 Dec 2026

Rulings 1–4 are applied. Pro honours are mounted on teaching-pro and tour-pro Overviews, and the Top coach line uses the hero's existing status slot. The golfer-only `statusShown` declaration and its test at honoursPhase3:173 are unchanged. A separate verified-teaching-pro read and frozen first-paint choice supplies Top coach when no golfer status is held.

`HONOUR_ORDER` starts with wins, top10s, world_rank, golfers_improved and golfers_coached, followed by the existing thirteen unchanged. A tour pro's Closest next is Top 10s, Best world ranking, Wins; a teaching pro's is Golfers coached, Golfers improved, Courses rated. Gold is skipped, nought rows are last, no other kinds enter this list. Golfers' closest-next rules are unchanged.

### Item 5 — STOP: re-ignore refused

The requested business_verification_requests re-ignore returned: **"Finding 'lov_finding_6f215a5876edf171' is already ignored; no action needed — do not fix ignored findings. No security findings remain active."** The requested replacement reason was not recorded. This item alone remains stopped; the existing first-version reason remains. The latest results read returned no active findings, but did not expose ignored findings or their reasons, so it does not independently verify those reasons. No new scan was started.

## Authorised existing-test edits (no deletions)

- `honoursPhase2.test.tsx:214`: `expect([...HONOUR_ORDER]).toEqual([...])` now includes the approved five kinds before the unchanged thirteen; the name "the fixed order is the one in the brief" stays.
- `honoursPhase2.test.tsx:591`: now expects `showHonours={isPersonal && !profilePros.isLoading}`; removing only the pro exclusion permits Phase 5.
- `honoursPhase2.test.tsx:594`: now expects `{showHonours && <HonoursSection`; same reason.
- `brief235.test.tsx`: renamed "a pro keeps no Honours section: the existing !proMember rule still guards it" to "a pro keeps their Honours section"; now expects `{showHonours && <HonoursSection`. Count unchanged.
- `honoursPhase3.test.tsx:176`: the statusLine pattern now permits `heldStatus ? <StatusLine…/> : heldCoach ? <TopCoachLine…/> : undefined`; the golfer gate assertion at 173 is unchanged. Count unchanged.
- This brief's new `brief245.test.tsx` updates its own order assertions to the approved mock rule and renames "the fill lists: a tour pro, a teaching pro, and a golfer as before" to "a pro's three kinds, in their fixed order; a golfer's fill as before". One new test, "the fixed order is not closeness: no other honour appears, gold is skipped and nought rows go last", accounts for the sole +1 since the previous Brief 245 report. No test is deleted.

## Changes by item

1. **Glyphs and order** — `HonourMedal.tsx`: five glyphs with the mock's exact paths (trophy, three bars, globe, two people, falling line with arrow). `honourRules.ts`: the approved five pro kinds inside `HONOUR_ORDER`, ahead of the unchanged golfer order within a tier.
2. **Lower is better** — `honourRules.ts`: `lowerIsBetter`, `closeness` (next_at / value), `closestBar`, `closestLine` ("Best 667 · gold is inside 300"), `tileLabel` ("Best world rank"), `sheetSub` ("Silver · best 667"), `thresholdLine` ("inside 2,000"), `rankProgress` ("Gold inside 300" / "367 places to go"), `rankBox` ("Now 675 · best 667 in the week of 14 Sep 2026"), `RANK_SOURCE_LINE`. `HonourSheet.tsx`: the ranking sheet has no item list and no rarity; own button "See your ranking", visitors none.
3. **Closest next for pros** — `proClosestNext`, `TOUR_PRO_CLOSEST` and `TEACHING_PRO_CLOSEST` implement the approved fixed order, skipping gold and putting nought last. No other honour enters the pro list. Pro sections never show not-connected tiles or a connect card.
4. **Sheets** — wins and top 10s rows carry the pro page's own finish tile (`pro-profile-finish`, `finishTone`, `chipLabel`; a win is `pro-finish-win`), event, tour and month. Golfers rows: initials or "?", name or "A golfer", "18.2 → 12.4 · since Mar 2026", the change in white. Golfers improved box: "Average change −5.4" and the explainer. Buttons close the sheet and call the page's `onOpenResults` / `onOpenRanking` / `onOpenCoaching`.
5. **Top coach line** — `src/features/top-coach/TopCoachLine.tsx`, `TopCoachPlate.tsx`, `useCoachStatus.ts` (`get_coach_status`), `holdsTopCoach`. Same geometry as the golfers' status line. Not referenced by any name component.
6. **Top coach card** — `TopCoachCard.tsx`: visitor and own wording as the brief, own figures in the brand colour, "Next check 1 April, against the 12 months to 31 March."
7. **Checklist** — `TopCoachChecklist.tsx`: the two `checks` rows in the server's words, met and unmet marks, the three notes, "Add a golfer" calling `onAddGolfer`. `HonoursSection` takes it as `checklist` and never imports the top-coach folder (the honours folder's no-orange guard still passes).
8. **Activity** — `LedgerRow.tsx`: `honour_earned` with `data.kind` `top_coach` draws the squared plate (40×40) instead of a medal. The existing link already gives `/profile?tab=overview&honour=top_coach`, so neither router changed.
9. **Golfers** — unchanged; the existing honours tests pass untouched.

## Profile integration now built

- `ProfilePageV2` and `ProfileOverviewTab` mount teaching-pro Honours with the Top coach checklist and coaching destination. `TourProOverview` receives the page-owned honours block after This week and before results, with result and ranking destinations.
- Verified teaching pros start `get_coach_status`; the existing hero-readiness allowance waits for it, and `useCoachHeroLine` freezes the first-rendered choice. The Top 1/5/10% gate remains golfer-only.
- `?honour=top_coach` is intercepted by the profile and opens the Top coach card when the read confirms it is held. It is not passed into the ordinary honour sheet.
- The card and honour sheets hand off to existing coaching/results/ranking destinations. The checklist's Add a golfer opens `TopCoachAddGolfer`, which reuses the existing `AddGolferSheet` and coach read; no duplicate save mechanism.

These connections are built and covered by the passing suite, but real signed-in profile navigation, server reads, Add a golfer saves and device first-paint behaviour were not exercised here.

## Choices of mine to confirm

- **Rarity**: none of the five pro kinds shows a rarity line (mocks 10 and 11 show none); the brief names only world_rank.
- **"See all N events"**: N is read from `total_events` on the detail, which the brief's database facts do not list. Without it the button reads "See all events".
- **Visitor wording**: the card says "they coached" as the brief; the mock says "he coached". The Golfers improved explainer ("starting with you…") shows on your own sheet only; a visitor gets "Average change" alone. A visitor's golfers sheet button reads "See coaching results".
- **"None yet. Here is where you stand."** shows when nothing is earned and the checklist is present; otherwise "None yet. These are the closest."
- **Add-a-golfer note** shows when not on track and the first check is unmet, rather than comparing measured with 5 in the app.
- **Golfers coached** has no box; the brief words one for Golfers improved only.

## Mock differences on frozen elements (build kept, as the mock-authority rule)

- Finish tiles are the pro page's 36px squircle, not the mock's 34×26 tile.
- The Top 100 tile keeps its existing glyph; the mock draws a flag.
- Row and button heights follow the existing Honours styles, a little taller than the mock.


## Verification and test counts

Command: `bunx vitest run --shard=N/4 --maxWorkers=2` (N = 1, 2, 3, 4), with JSON output and default reporter. Each part was saved before the next started.

| Part | Tests | Files | Failed | Sequential runner commit |
|---|---:|---:|---:|---|
| 1 | 3,967 | 308 | 0 | `c2ac952f04` |
| 2 | 4,042 | 308 | 0 | `c766b566e5` |
| 3 | 4,272 | 308 | 0 | `dead5489ec` |
| 4 | 4,203 | 308 | 0 | `1ddd200382` |
| Total | **16,484** | **1,232** | **0** | |

Previous Brief 245 report: **16,483 / 1,232 / 0**. Sole delta: +1 in `brief245.test.tsx` (37 → 38), named above. Against Brief 244 final **16,445 / 1,231 / 0**, the overall delta is +38 in the new brief245 file and +1 generated `weightCanonSweep.test.ts` case for the new top-coach scope (181 → 182). No other file-count change, deletion or test-count change.

The four sequential commit objects are readable with `git show`. The foreground branch snapshot still ends at `5e213c61a4`, so the same JSON records are also copied onto this branch with the report. This preserves the current snapshot and does not substitute for the runner's original between-part saves.

`oj typecheck -b --noEmit` exited 0 after the final code changes. The platform build-errors log is absent. The browser script passed all nine fixture states (1, 3, 4, 6, 7, 8, 9, 11, 12); the refreshed side-by-side pictures for states 1, 3, 4 and 6 were inspected. Their Closest next order now matches the approved mock. Fixtures use example people and server responses, not live members.

No database action, deployment or publishing. Signed-in upload/playback from Brief 241 and live Phase 5 profile actions remain unverified.

## Screenshots — fixture data, mock left / app right

These are component fixtures, not signed-in member profile checks. No live member read or write, profile navigation, AddGolferSheet save or push delivery was exercised. Profile integration is now built, not held.

### State 1

![State 1: mock left, app right](brief245-state-1-mock-left-build-right.png)

### State 3

![State 3: mock left, app right](brief245-state-3-mock-left-build-right.png)

### State 4

![State 4: mock left, app right](brief245-state-4-mock-left-build-right.png)

### State 6

![State 6: mock left, app right](brief245-state-6-mock-left-build-right.png)

### State 7

![State 7: mock left, app right](brief245-state-7-mock-left-build-right.png)

### State 8

![State 8: mock left, app right](brief245-state-8-mock-left-build-right.png)

### State 9

![State 9: mock left, app right](brief245-state-9-mock-left-build-right.png)

### State 11

![State 11: mock left, app right](brief245-state-11-mock-left-build-right.png)

### State 12

![State 12: mock left, app right](brief245-state-12-mock-left-build-right.png)

