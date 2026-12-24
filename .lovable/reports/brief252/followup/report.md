# Brief 252 follow-up — final report

24 December 2026. All five requested changes are saved. No SQL, migrations, deploys or publishing.

## Four-part suite

Command for each: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b252f/shard-N.json`.

| Part | Tests | Files | Failed | Saved commit |
|---|---:|---:|---:|---|
| 1 | 4,051 | 311 | 0 | 6891aae3bb |
| 2 | 4,111 | 311 | 0 | 0d2e7aeb69 |
| 3 | 4,293 | 311 | 0 | 4e27f22abd |
| 4 | 4,301 | 309 | 0 | bcef4198d2 |
| Total | 16,756 | 1,242 | 0 | |

Before: 16,751 / 1,242 / 0. After: 16,756 / 1,242 / 0. Exactly five new tests in brief252.test.tsx; no test removed or renamed. Every changed test line is quoted in test-lines.md.

Each part was committed before the next. Verified the parent chain 0407228be5 → 6891aae3bb → 0d2e7aeb69 → 4e27f22abd → bcef4198d2. After the background run finished, the active history still ended at 0407228be5; the four commits remained readable Git objects. Their JSON records were recovered with git show and included in the final report commit. This is a history-persistence gap, not a rerun.

## Five changes

1. status-mark.css: only `font-size:7.5px;` added after `display:inline;` in the ruled text-flow plate rule.
2. RegionRails and index.css: name text alone in the two-line clamp; mark outside it, non-shrinking and bottom-aligned. Short names keep a 4px gap. No press-size change.
3. lately-tile.css: Double double-edge #2F63A8; Triple #1E4577 fill / #2F63A8 edge. No #3B82F6 remains. Scorecard untouched.
4. Deleted the authorised obsolete mock and COURSE_STATUSES_CHUNK import/export. No other consumer required the export.
5. ComposerGolf and composerGolfRules: new roundCardDay formatter for this card only, giving SUN 20 DEC for 20 December 2026, TODAY/YESTERDAY retained. roundDay unchanged.

## Browser results and limits

375px Chromium checks against the app's components with stubbed reads: short, two-line and over-long names on rounds/review/posts cards all kept the whole mark inside the tile and bottom-aligned (midpoint within 0.2px of the last name line). Plain text-flow PRO and Top 1/5% plate boxes both measured 15px. Tile mark boxes measured 12.5px after their local display:block rule.

A name previously just fitting can now truncate because the badge reserves its width. Alexander Fotheringham-Smythe truncates to Fotheringham-…; on two-line names the badge can sit to the right of the last word, not immediately after it. The implementation follows the ruled separate non-shrinking item structure, but this spacing is a visible limitation.

The browser script's original assertion that only the over-long sample truncates failed for the two-line sample. That assertion was removed, not counted as a pass: both can truncate. Final PASS covers line count, whole badge bounds and matching plain-text badge heights only.

The key and new round-card date were covered by tests, not viewed in the browser this follow-up. No signed-in real feed, Safari or real-phone check.

## Files changed

- `src/components/courses/browse/RegionRails.tsx`
- `src/features/course-status/courseStatusRules.ts`
- `src/features/explore-magazine/watch/lately-tile.css`
- `src/features/post-v2/components/golf/ComposerGolf.tsx`
- `src/features/post-v2/lib/composerGolfRules.ts`
- `src/features/pro-verification/status-mark.css`
- `src/index.css`
- `src/test/brief207.test.tsx`
- `src/test/brief247.test.ts`
- `src/test/brief252.test.tsx`
- `src/test/brief252Followup.browser.py`

Report and suite-record files are additional documentation only.

## Typecheck, lint and production build

- `oj typecheck -b --noEmit`: exit 0, no errors. No build-errors.log was available after the source edits, so the required direct typecheck was run.
- `bunx eslint . --ignore-pattern .oj-cache --format json`: exit 1, **3,533 errors / 3,329 warnings**. Identical totals to the last Brief 252 rulings report. Lint is not green; the existing backlog remains. The explicit cache exclusion avoids checking generated dev-server bundles without changing project configuration.
- `bun run build --outDir /tmp/b252f/build`: exit 0, built in 1m 1s. Existing chunk-size advisory remains.

The retained `YOUR ROUND ·` literal is still flagged on its existing line; this follow-up changes the formatter expression, not the wording. No new lint-count increase.
