# Brief 100 — implementation checkpoint; voice ruling and existing focused checks complete

## Status

The requested Courses presentation is implemented as a checkpoint, not accepted as complete. The earlier voice-test stop is resolved by the exact 4 Dec 14:24 UTC ruling. Only eight authorized assertions in profileCoursesVoice.test.tsx changed; its one test remains one test. Courses-only unnamed visitor fallback uses they/their, never Member. All requested existing focused files have passed individually. No fixture, SQL, migration, feed_config, round_pool_cap, export helper, share path or AGENTS.md edits. No full shards started.

## Earlier exact failure — resolved by approval

`src/test/profileCoursesVoice.test.tsx:34:16`

Test: `Courses names the other member, with third-person fallbacks and no viewer-addressed copy — BRIEF_PROFILE_TABS_VOICE`

Tool's words:

```text
AssertionError: expected 'Courses1 course in England0Top 100In …' to contain 'Andrew\'s golf, plotted'
    at /dev-server/src/test/profileCoursesVoice.test.tsx:34:16
```

This fixture has one country. Brief 100 §2 hides Where below two countries, so the old map title is deliberately absent. The original failed JSON/log remain committed beside this report. The 4 Dec voice ruling approved lines 34, 35, 36, 38, 39, 43 and 46 as proposed, line 44 with How they rate, and explicitly rejected changing line 45. Approved changes are listed below; no other test edit was made.

## Executed checks and counts

Each file ran separately:

```text
bunx vitest run src/test/profileCoursesRecord.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief100-profileCoursesRecord.json > /tmp/brief100-profileCoursesRecord.log 2>&1
bunx vitest run src/test/profileCoursesVoice.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief100-profileCoursesVoice.json > /tmp/brief100-profileCoursesVoice.log 2>&1
```

| File | Passed | Failed | Exit | Unhandled / Vitest caught / export is defined |
|---|---:|---:|---:|---|
| profileCoursesRecord.test.tsx | 8 | 0 | 0 | No hits |
| profileCoursesVoice.test.tsx (original stopped run) | 0 | 1 | 1 | No hits |
| profileCoursesVoice.test.tsx (approved rerun) | 1 | 0 | 0 | No hits |
| profileCoursesArchive.test.tsx | 13 | 0 | 0 | No hits |
| profileCoursesSignature.test.tsx | 8 | 0 | 0 | No hits |
| brief50Played.test.tsx | 20 | 0 | 0 | No hits |
| brief50ProfileCourses.test.tsx | 7 | 0 | 0 | No hits |
| brief37ProfileSectionTitles.test.tsx | 5 | 0 | 0 | No hits |
| brief58Profile.test.tsx | 7 | 0 | 0 | No hits |
| courseLegacyCard.test.tsx | 6 | 0 | 0 | No hits |
| DossierCard.metaLines.test.tsx | 8 | 0 | 0 | No hits |
| proSeasonForm.test.tsx | 43 | 0 | 0 | No hits |
| proLabelCoverage.test.ts | 73 | 0 | 0 | No hits |

Baseline: **11,790 tests / 1,047 files** from Brief 99. Brief 100 changes no test count: profileCoursesVoice.test.tsx remains **1 → 1**; eight assertions were replaced, none deleted. No other existing test changed, and profile100.test.tsx has not been added yet. Intervening Brief 101 checkpoint 2d9a209826 added tourSyncBatching.test.ts, **+9 tests / +1 file** (9/9 focused pass); current nominal combined inventory is **11,799 / 1,048**, not a verified full-suite after-total. Future full reconciliation must name this addition separately rather than attribute it to Brief 100.

This request executed **191 tests / 11 files, all passing**, one file per call, voice first. Including the previously passing profileCoursesRecord file, all 12 requested existing files are green: **199 tests**. The earlier failed voice run is historical and is not counted as a passing result or extra inventory. Full per-file reconciliation and the new Brief 100 test file remain pending.

Approved rerun command:

```text
bunx vitest run src/test/profileCoursesVoice.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief100-voice-approved.json > /tmp/brief100-voice-approved.log 2>&1
```

Each subsequent file used `bunx vitest run <file> --maxWorkers=2 --reporter=json --outputFile=/tmp/brief100-<name>.json > /tmp/brief100-<name>.log 2>&1`, in table order. DossierCard.metaLines is at `src/components/profile/courses/DossierCard.metaLines.test.tsx`; proLabelCoverage is `.test.ts`; the others are in `src/test/` and `.test.tsx`. Every new JSON/log/exit is copied into this report directory; approved voice evidence uses voice-approved.*. All eleven new runs exit 0, JSON success true, with zero requested marker hits.

The latest harness entry observed after the voice edits was `build OK` at 2026-12-04T14:26:48Z. No manual build or typecheck ran in this focused-only continuation. Earlier intermediate missing-prop/refetch errors were resolved before the focused checks.

## Rulings applied

- Visitor kicker uses the named member: `How {name} rates`; never the mock typo `How he rate`. With no usable display name, the 4 Dec voice ruling uses `How they rate`; title/lede/possessives use They/they/their with correct verbs, never Member. Own copy and default/pro branches remain unchanged.
- Filtered year meta always counts displayed course/country populations, with singular forms.
- Recent order, printed date and year grouping use one rowDate: latest valid owner analytics last_played, activity played_at and rating review_date. Visitor analytics are excluded.
- The visible new share card retains cardRef. No hidden old copy. Export helper and share path stay unchanged.
- Transparency outside the rounded PNG corners was approved; the card interior remains opaque.

## Approved existing-test edits — exact old → new

Only `src/test/profileCoursesVoice.test.tsx` changed. Original line numbers below remain valid because each replacement is one line.

| Line | Old | New |
| --- | --- | --- |
| 34 | `expect(text).toContain("Andrew's golf, plotted")` | `expect(container.querySelector('[data-testid="pc100-where"]')).toBeNull()` |
| 35 | `expect(text).toContain('HOW Andrew RATES')` | `expect(container.querySelector('[data-testid="your-signature"] .ov48-kicker')?.textContent).toBe('How Andrew rates')` |
| 36 | `expect(text).toContain('What Andrew actually rewards')` | `expect(container.querySelector('[data-testid="your-signature"] h2')?.textContent).toBe('Andrew rewards design')` |
| 38 | `expect(text).toContain('AVERAGE RATING')` | `expect(container.querySelector('.pc100-tiles > :nth-child(2) > span')?.textContent).toBe('Average')` |
| 39 | `expect(text).toContain("That’s Andrew's journey so far.")` | `expect(container.querySelector('.pc100-footer')?.textContent).toBe('1 course')` |
| 43 | `expect(text).toContain('Their golf, plotted')` | `expect(container.querySelector('[data-testid="pc100-where"]')).toBeNull()` |
| 44 | `expect(text).toContain('HOW THEY RATE')` | `expect(container.querySelector('[data-testid="your-signature"] .ov48-kicker')?.textContent).toBe('How they rate')` |
| 46 | `expect(text).toContain('That’s their journey so far.')` | `expect(container.querySelector('.pc100-footer')?.textContent).toBe('1 course')` |

Lines **37, 40, 45, 47 and 50** are byte-unchanged, including `expect(text).toContain('They are a design voter')`. No test/mocks/fixtures were deleted or renamed, and no other assertion changed. These replacements follow the approved one-country hiding, named signature heading, neutral average label and archive count; line 44 follows the explicit unnamed exception.

Courses-only app correction: trim the resolved owner name to null when unusable; pass that nullable identity rather than Member to the Top 100 section; use Their strongest list, They reward/rate, They are, and the unnamed empty-state They haven't / When they play or rate. Signature's named and own verb agreement stays intact. The retained line 45 and approved line 44 test the requested unnamed lede and kicker together.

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

## Final acceptance

- `src/test/profile100.test.tsx` added: 20 tests (pure rules, structure, accordion, default/pro regression); 20/20 on its own. One failure on the −1.25 tie was fixed in the app (`signed()` symmetric half-away-from-zero, commit `52f2b68b40`) per Ben's ruling; the assertion was not changed.
- Full suite, four sequential JSON shards (`npx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`):
  - Shard 1: 2,925/2,925, 263 files — `0f1e8bdea9`
  - Shard 2: 2,855/2,855, 263 files — `b184f36be4`
  - Shard 3: 2,912/2,912, 263 files — `670a49902f`
  - Shard 4: 3,134/3,134, 260 files — `00e80b760c`
- Total: 11,826 tests / 1,049 files, all passed. Before (Brief 101 after-total): 11,806 / 1,048.
- Per-file reconciliation: every file's test count and pass count is identical to Brief 101 except the added `src/test/profile100.test.tsx` (+20 tests, +1 file). No tests deleted, renamed or rewritten in this final step.
- Preview: the export card was checked in an isolated browser capture (above). Signed-in tab behaviour at 320/390px (navigation, scroll-to-rate, sort, filters, accordion, real share) was not checked here; Ben checks it on his device.

## Open items

- Ben's signed-in 320/390px device check.
