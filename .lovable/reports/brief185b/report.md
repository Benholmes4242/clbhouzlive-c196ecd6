# Brief 185b — authorised fixture edit in brief184.test.tsx

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json` (related: `bunx vitest related --run <changed files> …`; shards `--shard=N/4`).

## Changed
One line, in `src/test/brief184.test.tsx`, test "three figures: posts in the period, reached, likes plus comments" (exact diff in `test-edits.diff`):

- before: `state.reach = q(reach([post(), post({ post_id: 'p2', reached: 0 }), post({ post_id: 'p3', reached: 0 })]));`
- after: `state.reach = q({ ...reach([post(), post({ post_id: 'p2', reached: 0 }), post({ post_id: 'p3', reached: 0 })]), posts_in_period: 3 });`

`reach()` returns a plain object, so the spread was used exactly as written. The test's name and its assertion, `expect(figs()).toEqual([['posts', '3'], ['reached', '214'], ['engagements', '41']]);`, are unchanged. Why: the fixture had no `posts_in_period`, so the test ran the date fallback against fixed 13 Dec 2026 dates and would have failed from about 9 Jan 2027; it now reads the field, as the live function does. No source file and no other test changed.

## Tests
| Run | Passed | Files | Commit |
|---|---|---|---|
| Focused | 80 / 80 | 3 | e84732b669 |
| Related | 234 / 234 | 13 | f471f2e5e1 |
| Shard 1 | 3,298 / 3,298 | 286 | d9ec44eccf |
| Shard 2 | 3,425 / 3,425 | 286 | 91d5b2421c |
| Shard 3 | 3,633 / 3,633 | 286 | d4d225a606 |
| Shard 4 | 3,688 / 3,688 | 284 | 1f0cec47d0 |

Suite: 14,044 / 1,142 → 14,044 / 1,142 (no delta). By name (reconciliation.json): every file identical to Brief 185, no test added, removed or renamed. Typecheck (`oj typecheck -b --noEmit`) exit 0.

## Not checked
The test was not run against a clock set past 9 Jan 2027; it no longer reads the clock for the Posts figure. The fallback path keeps its own cover in brief185.test.tsx, which dates rows from the real clock.
