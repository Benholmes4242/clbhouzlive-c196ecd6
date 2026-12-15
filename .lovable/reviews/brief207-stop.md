# Brief 207 — STOP: 10 existing tests fail, none edited

The code is built and committed (`249a2941d8`). The whole suite ran in 4 shards before any test edit.
Every failure below is explained by a clause of Brief 207. Exact replacements, verified (67/67 in the three
files) and then restored, are in `.lovable/reviews/brief207/proposed-test-edits.diff`.

## src/test/playedMemberMediaAutoplay.test.tsx (5) — §1.3, §2.1
| Test | Why it fails | Clause | Proposed |
|---|---|---|---|
| rail card member media › is lazy: no read for a card that has not come near the viewport | Asserts `expect(f.rpc).toHaveLength(0)` and one IntersectionObserver. The read now starts at once. | §1.3 | Renamed "asks at once: one read … and no viewport watcher"; asserts 1 read, 0 observers. |
| … › signed out, reads get_course_media_v2 with a null user and one row, then draws the newest member photo | Calls `near()` on an observer that no longer exists (`Cannot read properties of undefined (reading 'cb')`). | §1.3 | Drop the `near()` call; assertions unchanged. |
| … › signed in passes the user id | Same `near()` call. | §1.3 | Drop the `near()` call; assertions unchanged. |
| … › keeps the course image while pending and when there is no member media | `near()`, and asserts `[data-rail-card] img` exists while pending. | §1.3, §2.1 | Renamed "shows no image while pending, and the course image when there is no member media"; pending asserts no img and the shimmer; settled asserts the stock src. |
| … › a video card renders HoleInlineVideo in courses-member-shots with its poster, and the tap still opens the sheet | Same `near()` call. | §1.3 | Drop the `near()` call; assertions unchanged. |

## src/test/coursesRecentlyPlayed79A.test.tsx (4) — §3.1
| Test | Why it fails | Proposed |
|---|---|---|
| 79A Stage 5 displayed media › same-course displayed rounds owner change refreshes media through the existing query key | Asserts the img becomes `/after.jpg` after the owner changes. The picture is pinned. | Renamed "… refreshes the rows through the existing query key and keeps the painted picture"; still asserts two reads and the one key; img stays `/before.jpg`. |
| … displayed review owner change … | as above | as above |
| … displayed posts owner change … | as above | as above |
| … › a new displayed round refreshes rows but undisplayed activity reuses the cache | Asserts the img becomes `/new-round.jpg`. | Renamed "…; the painted picture stays"; reads unchanged; img stays `/before.jpg`. |

These four depend on the open §3.1 question. §3.1 says both "keeps that exact picture … even if the media
rows … are invalidated by cardActivityIdentity" and "a map keyed by course id + cardActivityIdentity". Built
to the first sentence and the §6 test ("after a cardActivityIdentity change, the same media_url stays").
If the ruling is the keyed reading instead, these four pass unedited and need no change.

## src/test/proVerification2B.test.tsx (1) — §1.3 (not one of the brief's examples)
| Test | Why it fails | Proposed |
|---|---|---|
| Brief 2B mounted member names › course members: verified-only labels with one batched screen read | `[vitest] No "windowStartIso" export is defined on the "@/components/courses/browse/usePlayedRounds" mock` at RegionRails.tsx (PlayedCard). The file's mock replaces the whole module with one export. Before, the card's rows never arrived in a test (nothing scrolled near), so the card never called `windowStartIso`; now they settle at once. | Make the mock partial (spread the real module, override `usePlayedRounds`). No assertion changes. |
