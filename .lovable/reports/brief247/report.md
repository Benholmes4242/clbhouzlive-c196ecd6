# Brief 247 — rulings of 22 Dec 2026: final result

Suite, four parts, each saved before the next (`bunx vitest run --shard=N/4 --maxWorkers=2`):

| Part | Tests | Files | Failed | Saved as |
|---|---|---|---|---|
| 1 | 3,979 | 309 | 0 | df71ef9510 |
| 2 | 4,051 | 309 | 0 | f4f73650c0 |
| 3 | 4,278 | 309 | 0 | 13c53d560b |
| 4 | 4,255 | 307 | 0 | a6e022554e |
| **Total** | **16,563** | **1,234** | **0** | |

Before (Brief 247 second run): 16,561 / 1,234 / 0. Delta +2, both in `src/test/brief247.test.ts` (53 → 55): one new check that the club profile hands the line to the hero slot, and the `RegionRails.tsx` row back in the "wraps its course name" list. No other file's count moved. TypeScript check clean.

## 1. Club profile line (wired)

`src/test/honoursPhase3.test.tsx:181`, the one assertion changed:

- Before: `expect(read('src/components/business/hero/BusinessProfileHero.tsx')).not.toContain('statusLine');`
- After: `expect(read('src/components/business/hero/BusinessProfileHero.tsx')).not.toMatch(/\bStatusLine\b|useMemberStatus|features\/status\//);`

It still fails if the business hero names the golfer `StatusLine`, `useMemberStatus` or anything under `features/status/`.

- `src/components/business/hero/BusinessProfileHero.tsx`: new optional `courseLine` node, passed to the cover band's existing status slot. The hero reads nothing itself and imports nothing new.
- `src/pages/BusinessProfilePage.tsx`: the club hero gets `courseLine={<ClubHeroStatus businessId={business.id} enabled={isClub} />}`. The non-club hero gets nothing, so a business with no claimed course makes no read.
- Named line, muted course name and dot, tap opens that course's card, nothing with no tier: as built and tested before (`ClubHeroStatus`).

Mock 5 versus the build (the build's hero geometry wins, per the standing dimension ruling): the mock draws "Golf club · Surrey" under the name with the line under that; the app's club hero carries that sub line as the kicker above the name and the followers line under the name, so the status line is the last line under the name block, the same slot a golfer's status line uses.

## 2. Rail cards (plate back)

- `src/components/courses/browse/RegionRails.tsx`: the card name is wrapped in `CourseNameStatus` again (Picked for you and Further afield both draw `PlayedCard`).
- `src/test/brief207.test.tsx`, lines added (setup only, no assertion changed), at lines 23 24 :
  - `// Brief 247 ruling 2: the rail card's status plate read answers with no statuses, so it is not a card-media request.`
  - `vi.mock('@/features/course-status/useCourseStatuses', () => ({ useCourseStatuses: () => ({ courses: new Map(), isLoading: false }) }));`

## 3. Insights rating status — accepted, unchanged.

## 4. Deploy

Deployed: **process-push-queue** only. It is the only function that imports `supabase/functions/_shared/notifRoute.ts` (`_shared/whsErasure.ts` only names it in a comment). Not verified with a live push.

## 5. Media and review tiles — accepted, no plate.

## Screenshots (fixture data)

- `brief247-state-5-mock-left-build-right.png`: the line in the real club hero, beside mock 5.
- `brief247-rail-card-mock-3-left-build-right.png`: a Picked for you card with a Top 10% plate and one without, beside mock 3 (the mock has no rail card of its own).

All fourteen earlier states plus the new rail card pass in the browser with no page error and no sideways overflow.

## Not checked

A real club profile signed in, a live push for the two club types, and the plate on real Courses-page rails.

---

# Brief 247 — Honours Phase 6: courses and clubs

App code only. No database change, no migration, no function deployed, nothing published, "Fix all" not tapped. `feed_config` and `get_suggested_feed_v3` untouched. No brand orange in any new file. Nothing added to `buttonBaseClassGuard`'s KNOWN list.

## STOP — item 4, the club profile line (needs your ruling)

`src/test/honoursPhase3.test.tsx:181`:

```
expect(read('src/components/business/hero/BusinessProfileHero.tsx')).not.toContain('statusLine');
```

with the comment at `:178` "The hero never reads status itself, and the business hero never receives the line."

The club line has to reach the cover band through `BusinessProfileHero` (the band's existing `statusLine` slot, the same slot a golfer's line uses). With that wiring in place the test failed: "expected '/** Brief 110: non-club hero composes…' not to contain 'statusLine'". I took the wiring back out of `BusinessProfileHero.tsx` and `BusinessProfilePage.tsx` (both are byte-for-byte as before this brief) rather than route the line in under a different prop name, which would only have dodged the check.

What is built and tested, ready to wire: `ClubHeroStatus` (`src/features/course-status/CourseHeroStatus.tsx`) reads `get_business_course_status`, draws nothing with no tier or no claimed course, names the course when `named` is true, and opens that course's card. To finish item 4 I need either that one assertion changed, or your word on another place for the line.

## STOP — item 2, the plate on the Picked for you / Further afield rail cards (needs your ruling)

`src/test/brief207.test.tsx:103` and `:136` list every data request the rail cards make and require it to be exactly the cards' own picture requests:

```
:103  expect(f.calls).toEqual([...picked, ...afield]);
:136  expect(f.calls).toEqual(['c']);
```

With the plate on those cards the one batched status read joined that list ("expected [ 'c', undefined ] to deeply equal [ 'c' ]"). It is the same kind of line as the four you ruled on in Brief 241. I took the plate back off `src/components/courses/browse/RegionRails.tsx` (the file is as it was before this brief); every other list keeps its plate. To finish it I need those two lines allowed to leave the status read out by name.

Also for your ruling: the mock draws the club line "under the club's sub line". In the app the sub line (place line) is the kicker above the name; the cover band's status slot sits under the name and followers line beside the logo, exactly where a golfer's line sits. I would use that slot (canon).

## Changes by item

**The reads.** All six are already in `src/integrations/supabase/types.ts` (that file comes from the database and is never hand-edited): `get_course_status`, `get_course_statuses`, `get_business_course_status`, `get_course_status_team`, `get_unseen_course_status`, `mark_course_status_seen`. New hooks in `src/features/course-status/useCourseStatus.ts`: 60-second stale time, refetch on mount and on focus; the unseen read runs once per app open. The list read is `courseStatusesCache.ts` + `useCourseStatuses.ts`, built like `statusMembersCache`: one batched call for the rows on screen, 500 ids per call, 60-second entries, dropped when the app comes back into view.

**1. Course page hero.** `src/components/golf-club/GolfClubView.tsx:565` (import `:38`): `CourseHeroStatus` under the venue line, above the course record. It is the golfer `StatusLine` build (`.st-line`, small plate, words, chevron). Nothing while the read is out, with no tier, or on a failed read. When the line arrives the name and venue line above it do not move; the line is added below them and the hero grows downward by the line's height (the hero's text flows from the top).

**2. Plates in lists.** `CourseNameStatus` / `CourseStatusMark` (`src/features/course-status/CourseStatusMark.tsx`). A course with no status keeps its name element exactly as it was (no wrapper). The plate is a `role="button"` span that stops the event, as `StatusMark` does, so the row never opens. Components changed:

| List | File:line |
| --- | --- |
| Global search course results (and Your courses rows that reuse the row) | `src/features/search-v2/components/CourseRow.tsx:37` |
| Courses search sheet | `src/components/courses/CourseSearchSheet.tsx:424` |
| Course directory sheet: recents, search results, browse rows | `src/components/courses/CourseDirectorySheet.tsx:264`, `:319`, `:410` |
| Courses list, list view; Top 100 list view | `src/components/courses/CourseListRow.tsx:29` |
| Courses list, card view; Top 100 card view | `src/components/courses/BrowseCourseCard.tsx:74` |
| clbhouz Ten band: number one and rows two to ten | `src/components/courses/browse/ClbhouzTenSection.tsx:59`, `:76` |
| clbhouz Ten sheet rows | `src/components/courses/browse/ClbhouzTenSheet.tsx:28` |
| Top 100: golfers versus the official list rows | `src/components/courses/top100/Top100CompareChart.tsx:48` |
| Top 100: Your hundred rows | `src/components/courses/top100/YourHundredSection.tsx:156` |

Not given a plate: the Picked for you / Further afield rail cards (stopped, see above). Also not given one, for your word: Latest shots tiles, Latest reviews tiles, the Played tile and the Top 100 race photo tiles (media and review tiles, not course rows), and the Hardest section.

**3. The course card.** `src/features/course-status/CourseStatusCard.tsx`, on `BottomSheet` with the `StatusSheet` classes. Large plate, title, place sentence, the two rows, the three-rung ladder with the held rung on, the source line, one wide ghost "Rate this course" that goes to the existing `/courses/{id}/rate` route (its own gate handles a signed-out visitor, as every other entry to that route does). No score anywhere.

**4. Club profile.** Stopped, see above.

**5. Insights.** `src/pages/BusinessInsightsPageV2.tsx:141` (import `:34`): `CourseStatusTeam` at the top of the page, above the headline. `src/features/course-status/CourseStatusTeam.tsx` reuses the `YourNextLine` card classes with white figures. Its read keeps its own state (read on mount, again on return to the app once a minute old) instead of the query client, because `brief194.test.tsx` and `brief195.test.tsx` draw the Insights page with no query client ("No QueryClient set", 64 failures on the first run) and a section must not be able to break that page; states chasing, chasing with tens, at risk (edge from `statusEdge`), Top 1%, not in yet, no ratings (dimmed plate, "Share your rating link"), loading shell; refused, empty or failed draws no section. Two decimals for scores, lines and gaps; one for the rating needed.

**6. The moment.** `src/features/honours/HonourEarnedGate.tsx:84` and `:165–169`; sheet in `src/features/course-status/CourseStatusMoment.tsx`. Read once per app open, queued after titles, status and honours, behind `somethingElseIsOpen`, marked seen as it is shown, never offered twice in one open.

**7. Activity.** `src/features/activity-v2/components/ledgerKinds.tsx:126–127` and the status branch of `resolveKind`; `src/features/activity-v2/utils/activityLinks.ts:192`. Both types draw the existing status plate from `data.tier`, print title and message as written, and open `/business/{data.business_id}/insights`. No unread-count code lists notification types, so nothing changed there.

**8. Fixture states.** `src/test/fixtures/brief247Shots.tsx` + `src/test/brief247Shots.browser.py`: all fourteen states pass in the browser with no page error and no sideways overflow, including the 360px long-name rows.

## Where the mock and the app differ (canon kept, as the brief directs)

- Card sentence: the mock reads "Yas Links is…"; the app's `shortCourseName` gives "Yas Links Abu Dhabi".
- Search rows: the app's course row allows the name two lines, so on a long name the plate sits to the right of the two-line name, centred, rather than at the end of one clipped line.
- Hero: the mock's rating band under the hero and the mock's tab bar on Insights are not the app's; the app's hero and Insights page are kept.
- Not in yet: the mock's body stops after "…takes you into Top 10%."; the brief says "body as chasing", so the built card adds "Lines move with every rating on clbhouz, so they can come to you too."
- The moment: the mock's "See Insights" is drawn without a fill; built solid, as the brief says.
- Activity plate and row type sizes are the app's Activity canon.

## Not done, and why

- **Push route, written but not deployed.** `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts:311` requires the app's and the push worker's destination lists to name the same types, so the two types are also in `supabase/functions/_shared/notifRoute.ts:134–136`. I deployed nothing: a push for these types opens Insights only once you deploy the push worker; until then it opens the worker's default destination unless the queued row carries its route.
- **Notification settings.** The two types are not added to any settings group: Brief 201 fixes the business switches at four, and `honoursPhase1.test.tsx:185` pins the group's list.
- Signed-in checks on a real club (the team read, the moment, a real Activity row, the share sheet on a phone) could not be run from here.

## Tests

Command, each part saved before the next: `bunx vitest run --shard=N/4 --maxWorkers=2`.

| Part | Save | Tests | Files | Failed |
| --- | --- | --- | --- | --- |
| 1 | `c56e6f249a` | 3,979 | 309 | 0 |
| 2 | `2e556f21ec` | 4,051 | 309 | 0 |
| 3 | `3d8ec77692` | 4,278 | 309 | 0 |
| 4 | `6b7f478008` | 4,253 | 307 | 0 |
| **Total** | | **16,561** | **1,234** | **0** |

Before (Brief 246 rulings 2): 16,507 tests / 1,233 files / 0 failed. Difference +54 tests, +1 file, reconciled by file: `src/test/brief247.test.ts` 0 → 53 (new), `src/test/weightCanonSweep.test.ts` 182 → 183 (its generated case for the new `src/features/course-status` folder). No other file's count moved. **No existing test file was changed.**

**First run, for the record: 16,562 tests, 67 failed, in four files.** Each was answered without touching a test:

| File:line | Failed | The tool's words | What I did |
| --- | --- | --- | --- |
| `src/test/brief194.test.tsx` (59), `src/test/brief195.test.tsx` (5) | 64 | "No QueryClient set, use QueryClientProvider to set one" | The team read no longer needs a query client |
| `src/test/brief207.test.tsx:103`, `:136` | 2 | "expected [ 'c', undefined ] to deeply equal [ 'c' ]" | STOP above; plate taken off the rail cards |
| `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts:311` | 1 | "expected { missingFromPort: [ …(2) ], …(1) } to deeply equal { Object (missingFromPort, extraInPort) }" | Added the two types to the push route copy, undeployed |

Earlier, before the first run: `src/test/honoursPhase3.test.tsx:181` (the first STOP). The first run's four part-by-part saves (`fbe9543d98`, `2fe308de33`, `9e3cf590bd`, `75e418128f`) did not survive the gap between two turns; their records are kept as `first-run-shard-1..4.json` and `first-run-status.txt` in this folder. The second run was done inside one turn and its four saves are in the history. The one-test drop from 54 to 53 in `brief247.test.ts` is the rail-card line removed from its own list of wrapped files.

`brief247.test.ts` covers: hero line present / absent / failed and its tap; one batched read, plate after the name, the plate's tap not opening the row, failed read; the card's wording, rows and ladder for each tier, and its Rate button; the club line named and unnamed and absent; every Insights state (chasing, tens, at risk, Top 1%, not in yet, no ratings and its share, several courses, loading, refused, empty, failed); the moment shown once, marked seen, shared, and waiting behind the member's own status; both Activity types' plate and link; folder guards (no brand orange, Pressable only, weights, no figure written down).

TypeScript: `oj typecheck -b --noEmit` clean. Platform build: OK (16:59 UTC).

## Screenshots (390px, fixture data, mock on the left, build on the right)

| State | File |
| --- | --- |
| 1 Course page | `brief247-state-1-mock-left-build-right.png` |
| 2 Course page, no status | `brief247-state-2-mock-left-build-right.png` |
| 3 In lists (global search rows) | `brief247-state-3-mock-left-build-right.png` |
| 4 The course card | `brief247-state-4-mock-left-build-right.png` |
| 5 Club line (drawn on its own; not wired into the club hero) | `brief247-state-5-mock-left-build-right.png` |
| 6 Insights, chasing | `brief247-state-6-mock-left-build-right.png` |
| 7 Insights, at risk | `brief247-state-7-mock-left-build-right.png` |
| 8 Insights, not in yet | `brief247-state-8-mock-left-build-right.png` |
| 9 Insights, loading | `brief247-state-9-mock-left-build-right.png` |
| 10 The moment | `brief247-state-10-mock-left-build-right.png` |
| 11 Activity | `brief247-state-11-mock-left-build-right.png` |
| Insights, Top 1% | `s13-build.png` |
| Insights, no ratings | `s14-build.png` |
| 360px, long course name (search row and Courses list row) | `s12-build.png` |

The browser run also checked: one status read for the whole screenful in state 3, every small plate 16px high, no sideways overflow in any state, and at 360px the plate fully inside its row at full size.
