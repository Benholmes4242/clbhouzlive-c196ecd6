# Brief 257 verification

The Big ones cards and clbhouz Ten #1 tile and rows now have no darkening, fade or tap highlight. Full chart retains its fade. Pointer travel and scroll-based swipe suppression are unchanged; shared Button is untouched.

## Files changed

- src/features/tourhub/overview/sections/OverviewBigOnes.tsx
- src/features/tourhub/overview/sections/bigOnes.css
- src/components/courses/browse/clbhouzTenBand.css
- src/test/brief257.test.tsx (new)
- roadmap.md
- .lovable/reports/brief257/verification.md (new)

Project memory records the superseding Brief 257 ruling in the existing ledger and index, outside the repository.

No file deleted, no migration written, no SQL run, no existing test changed, and no buttonBaseClassGuard KNOWN entry added.

## Checks

Typecheck: build OK at 2026-12-27T07:23:01Z. Initial new-test type errors were corrected before the finished verification: missing venue_name and React Testing Library's unsupported exact option.

Command: `bunx vitest run src/test/brief257.test.tsx src/test/brief222.test.tsx src/test/brief223.test.tsx src/test/brief256.test.tsx --maxWorkers=2`

| File | Passed | Failed |
| --- | ---: | ---: |
| brief257.test.tsx | 5 | 0 |
| brief222.test.tsx | 115 | 0 |
| brief223.test.tsx | 57 | 0 |
| brief256.test.tsx | 40 | 0 |
| Total (4 files) | 217 | 0 |

No database request or realtime connection attempted in the focused run.

Full-suite command: `bunx vitest run --maxWorkers=2`. Completed with exit 0: 16,882 passed / 0 failed across 1,249 passed / 0 failed files. Started 07:23:45 UTC, duration 599.29 seconds. Previous verified baseline: 16,877 passed / 0 failed across 1,248 files; the increase is entirely the five tests in new brief257.test.tsx. No deleted, renamed or rewritten existing test or assertion. The database guard refused 1,861 requests and one realtime connection across 139 files; no live test access was permitted.

Changed-file ESLint: before 0 errors / 0 warnings, after 0 errors / 0 warnings. Before covers the existing changed TSX; after additionally covers the new test. CSS and Markdown are not ESLint targets. CSS changes are covered by the new tests and running-app computed styles.

Running app: signed-out, live data, Chromium at 1280 × 1800. Held pointer press leaves opacity, background, foreground, transform, width and height identical on Big ones, Ten #1 and a Ten row. Each has opacity 1, transform none and transparent tap highlight. Big ones remains 268 × 380. Full chart becomes opacity .7 while pressed. Big ones pointer swipe does not navigate; a plain tap on Big ones and Ten #1 opens the course page. This is a browser check, not a physical-device touch check.

Unrelated preview console output observed and not changed: 401 responses; development data-lov-id attributes on React.Fragment in ListScopeHeader/StatBrowse; a signed-out content_reactions read refused for whs_friend_matches. No access grant was widened.

Brief 256's prior conditional-menu screenshot stop remains independent and unresolved; this request does not authorise changes to it.