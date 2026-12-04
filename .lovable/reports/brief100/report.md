# Brief 100 — implementation checkpoint and focused-test stop

## Status

The requested Courses presentation is implemented as a checkpoint, not accepted as complete. Work stopped at the first failing existing regression file. No test, fixture, SQL, migration, feed_config, round_pool_cap, export helper, share path or AGENTS.md edits. No full shards started.

## Exact failure

`src/test/profileCoursesVoice.test.tsx:34:16`

Test: `Courses names the other member, with third-person fallbacks and no viewer-addressed copy — BRIEF_PROFILE_TABS_VOICE`

Tool's words:

```text
AssertionError: expected 'Courses1 course in England0Top 100In …' to contain 'Andrew\'s golf, plotted'
    at /dev-server/src/test/profileCoursesVoice.test.tsx:34:16
```

This fixture has one country. Brief 100 §2 hides Where below two countries, so the old map title is deliberately absent. No workaround or test edit was made. The complete JSON and stderr log are committed beside this report. Proposed precise assertion changes are in `.lovable/reviews/brief100-voice-approval.md` and remain unapproved.

## Executed checks and counts

Each file ran separately:

```text
bunx vitest run src/test/profileCoursesRecord.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief100-profileCoursesRecord.json > /tmp/brief100-profileCoursesRecord.log 2>&1
bunx vitest run src/test/profileCoursesVoice.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief100-profileCoursesVoice.json > /tmp/brief100-profileCoursesVoice.log 2>&1
```

| File | Passed | Failed | Exit | Unhandled / Vitest caught / export is defined |
|---|---:|---:|---:|---|
| profileCoursesRecord.test.tsx | 8 | 0 | 0 | No hits |
| profileCoursesVoice.test.tsx | 0 | 1 | 1 | No hits |

Baseline: **11,790 tests / 1,047 files** from Brief 99. No test files or assertions changed and no new tests added yet: nominal inventory remains **11,790 / 1,047**, not a verified after-suite total. Focused executed total: 9 tests, 8 passing, 1 failing. Full per-file reconciliation is pending. The other ten requested focused files have not run; new profile100.test.tsx is pending after this stop is resolved.

The latest harness entry was `build OK` at 2026-12-04T14:11:15Z. Earlier intermediate missing-prop/refetch errors were resolved before the focused checks.

## Rulings applied

- Visitor kicker uses the named member: `How {name} rates`; never the mock typo `How he rate`.
- Filtered year meta always counts displayed course/country populations, with singular forms.
- Recent order, printed date and year grouping use one rowDate: latest valid owner analytics last_played, activity played_at and rating review_date. Visitor analytics are excluded.
- The visible new share card retains cardRef. No hidden old copy. Export helper and share path stay unchanged.
- Transparency outside the rounded PNG corners was approved; the card interior remains opaque.

## Files / paths

- `src/components/profile/ProfileCoursesTab.tsx`: page-owned metadata read, existing owner snapshots, two viewer hook reads with existing keys, top tiles, ordered sections, empty/loading/error states and retry.
- `src/pages/ProfilePageV2.tsx`: passes existing viewer ID to the Courses tab.
- `src/hooks/useUserCourseSummary.ts`: exposes the existing failed-query refetch callbacks; no new query.
- `src/components/profile/courses/coursesTab100Rules.ts`: date, title, list-share, count, scoring, ordinal, signed-number and thin-state rules.
- `src/components/profile/courses/profileCourses100.css`: pc100-scoped presentation, no amber values/tokens, no press scaling.
- `src/components/profile/courses/Courses100Bits.tsx`: Head86 wrapper, image fallback, own scoring, Still to rate picker/rail and Highest/Lowest row.
- `src/components/profile/courses/Archive100.tsx`: filters, header sort menu, group counts, one-open accordion, existing rank/tour read paths, 20-row reveal/sentinel/Show all, existing untick and rating/review navigation.
- `src/components/profile/courses/AllCoursesList.tsx`: opt-in pf100 branch using lifted metadata; standalone legacy behavior remains the default.
- `src/components/profile/courses/DossierCard.tsx` and `DossierCard100.tsx`: pf100 branch only; default/pro presentation unchanged. Own panels show scoring, visitor panels never receive it; canonical ReviewScoreRow band and image fallback are reused.
- `src/components/profile/courses/CoursesMapSection.tsx`: opt-in neutral map and bars; Where hidden for one country.
- `src/components/profile/courses/TheChaseSection.tsx`: opt-in strongest-list heading, canonical fixed list labels and neutral rows.
- `src/components/profile/courses/YourSignatureSection.tsx`: opt-in sentence heading and figures; existing buildSignature floor retained.
- `src/components/profile/courses/CourseLegacyCard.tsx`: new visible pf100 card, existing capture/share handler unchanged. Default standalone card remains unchanged, not hidden or rendered alongside the new card.
- `roadmap.md`: only Brief 100 tasks changed.

## Export proof

Before building the other tab sections, the mock card was exercised through the unchanged export helper at device pixel ratios 1 and 3. After implementation, the actual CourseLegacyCard pf100 branch was mounted in an isolated browser capture with illustrative input (not a signed-in user's data) and exported through that same helper.

The PNG now shows a neutral dark gradient card, rounded 22px corners, white lowercase clbhouz, year, large white course count, the full courses/countries/Top 100 line, conditional Best rated/Furthest rows, and uppercase owner name. In the captured fixture, Furthest is absent because no plotted coordinates were supplied; no figure is invented.

- DPR 1 actual export: 1080 × 600 pixels.
- DPR 3 actual export: 1080 × 597 pixels.
- Both: interior centre alpha 255; 2,773 fully transparent pixels outside the rounded corners. Visual inspection shows all corners intact, no clipped content and the gradient filling the card.
- The unchanged helper uses a fixed `pixelRatio: 1080 / 405`, not the current device pixel ratio. This was observed, not changed. Small raster-height differences were recorded, not hidden.

![Actual exported PNG at device DPR 3](./exported-dpr3.png)

`exported-dpr1.png`, `exported-dpr3.png`, `visible-dpr3.png`, `export-results.json` and the browser capture script are preserved beside this report. User-facing PNG copy: `/mnt/documents/brief100-exported-card.png`.

## Open work

- Approval for the obsolete voice assertions, then rerun that file and the remaining existing focused files individually, stopping on any failure.
- Add profile100.test.tsx with concrete pure-rule cases and the requested structure/accordion/default-pro regression cases.
- Verify the real signed-in tab at 320/390px, including navigation, scroll-to-rate, sort, filters, accordion and actual share action. The isolated export fixture is not this end-to-end check.
- Review scoped CSS/default regression guards, then the four sequential JSON shards (eight-way fallback only if the tool limit is reached), committing each result and reconciling per file.
- Finish the verified report and counts.
