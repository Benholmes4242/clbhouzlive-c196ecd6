# Brief 245 — Honours Phase 5: pros and coaches

No database change, no function deploy, nothing run against the database. "Fix all" not touched.

## STOPS — existing tests pin lines this brief has to change (not edited)

| File and line | What it pins | What it blocks |
|---|---|---|
| `src/test/honoursPhase2.test.tsx:214` | `HONOUR_ORDER` equals the golfers' thirteen entries exactly | Item 1: putting the pro kinds inside `HONOUR_ORDER` |
| `src/test/honoursPhase2.test.tsx:591` | `showHonours={isPersonal && !profilePros.isLoading && !proMember}` in `ProfilePageV2.tsx` | Mounting Honours on a teaching pro's Overview |
| `src/test/honoursPhase2.test.tsx:594` | `{showHonours && !proMember && <HonoursSection` in `ProfileOverviewTab.tsx` | The same |
| `src/test/brief235.test.tsx:290–292` | "a pro keeps no Honours section: the existing !proMember rule still guards it" | The same |
| `src/test/honoursPhase3.test.tsx:173` | `const statusShown = isPersonal && !profilePros.isLoading && !proMember && !!profile?.id;` | Item 5: the hero line for a teaching pro |
| `src/test/honoursPhase3.test.tsx:176` | `statusLine={heldStatus ? <StatusLine status={heldStatus} … : undefined}` | Item 5: passing the Top coach line into the hero |

What I did instead, so nothing existing changed:
- `HONOUR_ORDER` is untouched. A separate `PRO_HONOUR_ORDER` (wins, top10s, world_rank, golfers_improved, golfers_coached) is consulted first, so the order a member sees is the brief's. If you want the five inside `HONOUR_ORDER` itself, line 214 needs your word.
- Nothing is mounted on a pro's profile yet. Every part is built and tested as a component; the page wiring listed under "Not built" waits on the five lines above.

## STOP — the brief and the mock disagree on the order of a pro's Closest next

- Brief, item 2: "Closest next ranks it by next_at / value (not value / next_at)". Item 3: "the fill list (closestNextWithFill) is wins, top10s, world_rank for a tour pro … placeholder rows count for the fill only."
- Mock 1 (Sam Carter): Top 10s (30%), Best world ranking (45%), Wins (0 of 1). Top 100 · GB&I at 27 of 50 (54%) is a tile but not a row. Mock 4 (Tom Mercer): Golfers coached (87%), Golfers improved (48%), Courses rated (52%).
- By the brief's rule (closest first, then fill) mock 1's data gives Top 100 · GB&I, Best world ranking, Top 10s, and Wins is never reached; mock 4's gives Golfers coached, Courses rated, Golfers improved.
- One rule fits all four mock states (1, 3, 4, 6): a pro's Closest next is exactly their three fill kinds, in the fill order, with nought rows last. That is not what the brief says.
- Built to the brief's words. The screenshots for states 1, 4 and 6 show the difference. It is a one-function change either way once you rule.

## Changes by item

1. **Glyphs and order** — `HonourMedal.tsx`: five glyphs with the mock's exact paths (trophy, three bars, globe, two people, falling line with arrow). `honourRules.ts`: `PRO_HONOUR_ORDER` ahead of the existing order within a tier.
2. **Lower is better** — `honourRules.ts`: `lowerIsBetter`, `closeness` (next_at / value), `closestBar`, `closestLine` ("Best 667 · gold is inside 300"), `tileLabel` ("Best world rank"), `sheetSub` ("Silver · best 667"), `thresholdLine` ("inside 2,000"), `rankProgress` ("Gold inside 300" / "367 places to go"), `rankBox` ("Now 675 · best 667 in the week of 14 Sep 2026"), `RANK_SOURCE_LINE`. `HonourSheet.tsx`: the ranking sheet has no item list and no rarity; own button "See your ranking", visitors none.
3. **Closest next for pros** — `TOUR_PRO_FILL`, `TEACHING_PRO_FILL`, `fillFor`; `closestNextWithFill` takes the fill list. Wins at nought reads "0 of 1 · your first win is bronze". `HonoursSection.tsx` takes `pro`: a pro is never given the not-connected tiles or the connect card, and their list is filled from their own kinds in both the earned and the nothing-earned states.
4. **Sheets** — wins and top 10s rows carry the pro page's own finish tile (`pro-profile-finish`, `finishTone`, `chipLabel`; a win is `pro-finish-win`), event, tour and month. Golfers rows: initials or "?", name or "A golfer", "18.2 → 12.4 · since Mar 2026", the change in white. Golfers improved box: "Average change −5.4" and the explainer. Buttons close the sheet and call the page's `onOpenResults` / `onOpenRanking` / `onOpenCoaching`.
5. **Top coach line** — `src/features/top-coach/TopCoachLine.tsx`, `TopCoachPlate.tsx`, `useCoachStatus.ts` (`get_coach_status`), `holdsTopCoach`. Same geometry as the golfers' status line. Not referenced by any name component.
6. **Top coach card** — `TopCoachCard.tsx`: visitor and own wording as the brief, own figures in the brand colour, "Next check 1 April, against the 12 months to 31 March."
7. **Checklist** — `TopCoachChecklist.tsx`: the two `checks` rows in the server's words, met and unmet marks, the three notes, "Add a golfer" calling `onAddGolfer`. `HonoursSection` takes it as `checklist` and never imports the top-coach folder (the honours folder's no-orange guard still passes).
8. **Activity** — `LedgerRow.tsx`: `honour_earned` with `data.kind` `top_coach` draws the squared plate (40×40) instead of a medal. The existing link already gives `/profile?tab=overview&honour=top_coach`, so neither router changed.
9. **Golfers** — unchanged; the existing honours tests pass untouched.

## Not built (waits on the stops above)

- `ProfilePageV2.tsx` / `ProfileOverviewTab.tsx` / `TourProOverview.tsx`: mounting Honours on tour pro and teaching pro Overviews, passing `pro`, the checklist and the three sheet destinations.
- The hero: reading `get_coach_status` for a teaching pro and passing `TopCoachLine` as the status line, with the first-paint freeze the status line has.
- `?honour=top_coach` opening the card on your own profile, and the card's "See coaching results" going to the Coaching tab.
- "Add a golfer" opening the existing `AddGolferSheet`.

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

Command: `bunx vitest run --shard=N/4 --maxWorkers=2` (N = 1, 2, 3, 4), with JSON output and default reporter.

| Part | Tests | Files | Failed | Save recorded by the runner |
|---|---:|---:|---:|---|
| 1 | 3,966 | 308 | 0 | `07af9aec2c` |
| 2 | 4,042 | 308 | 0 | `7036a05d34` |
| 3 | 4,272 | 308 | 0 | `f6c34a1521` |
| 4 | 4,203 | 308 | 0 | `01e8c52995` |
| Total | **16,483** | **1,232** | **0** | |

Before: Brief 244 final ruling, **16,445 tests / 1,231 files / 0 failed**. After: **16,483 / 1,232 / 0 failed**. The +38 checks are exactly +37 in new `brief245.test.tsx` and +1 generated `weightCanonSweep.test.ts` case for the new `src/features/top-coach` scope (181 → 182). No existing test was edited, removed or renamed. The new test's 37 named assertions are in `src/test/brief245.test.tsx`.

The background runner's completion record reports each commit before the next part started. Those four objects are readable with `git show`, but the current branch snapshot at report time ends at `baecb7242f`, not at the runner's fourth commit. All four original result files have therefore also been preserved on the current branch with this report; this is a snapshot preservation step, not a claim that retrospective saves replace the original sequential commits.

`oj typecheck -b --noEmit` exited 0 after the final code save. No platform build-errors log was available, so the explicit typecheck was necessary. The browser script re-ran against localhost:8080 with fixture responses and passed all nine requested states (1, 3, 4, 6, 7, 8, 9, 11, 12), with no captured page errors. The side-by-side contact sheet was inspected; the order conflicts and frozen geometry differences above remain, not silently changed.

## Screenshots — fixture data, mock left / app right

These are component fixtures, not signed-in member profile checks. No live member read or write, profile navigation, AddGolferSheet integration or push delivery was exercised. The profile mounting remains blocked as listed above.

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

