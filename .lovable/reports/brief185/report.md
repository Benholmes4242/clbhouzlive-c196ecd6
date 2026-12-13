# Brief 185 — Your businesses: "Posts" counts posts published in the period

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json` (related: `bunx vitest related --run <changed files> …`; shards `--shard=N/4`).

## Built
- §1 `src/hooks/useBusinessPostReach.ts`: `BusinessPostReach.posts_in_period: number | null`; `parsePostReach` sets it to `Number(p.posts_in_period)` when the field is present and finite, else null. Nothing else in the hook changed. Insights (`InsightsPostsSection.tsx`) does not read it and is untouched.
- §2 `src/components/business/home/BusinessPostsPanel.tsx`: Posts = `posts_in_period ?? rows of posts with created_at within the last period_days days`. Reached, Engagements, best post, the empty rule (`posts.length === 0`) and the rest are unchanged.
- No SQL, no migration, no existing test edited, nothing added to buttonBaseClassGuard's KNOWN.

## Readings
- "Present and a finite number": null, an empty string and a boolean count as absent (`Number()` would turn them into 0 or 1 and show a wrong figure); a numeric string is accepted.
- The fallback measures "the last period_days days" from the device clock at render (`Date.now()`), and a row with an unreadable date is not counted.
- An empty list with a non-zero `posts_in_period` is still the empty state, as §2 keeps the empty rule on the list.

## To rule on
`brief184.test.tsx` › "three figures: posts in the period, reached, likes plus comments" has no `posts_in_period`, so it runs the fallback, and its rows are dated three days before a fixed 13 Dec 2026 while the fallback reads the real clock. It passes today and will fail from about 9 January 2027 (expects "3", will read "0"). Not edited: the brief authorises no test edit. The fix is one line in that test's fixture (give its rows dates relative to the real clock, or add `posts_in_period: 3`); it needs your authorisation.

## Tests
New `src/test/brief185.test.tsx`, 9 cases, the real `parsePostReach` feeding the panel; 7 fail with the two source files restored (the two that pass assert unchanged behaviour: the rest of the parse, and the empty rule).

| Run | Passed | Files | Commit |
|---|---|---|---|
| Focused | 80 / 80 | 3 | b3a782ded6 |
| Related | 234 / 234 | 13 | e37392bc5f |
| Shard 1 | 3,298 / 3,298 | 286 | 21ece99c5a |
| Shard 2 | 3,425 / 3,425 | 286 | 597aa2d294 |
| Shard 3 | 3,633 / 3,633 | 286 | e0792f0713 |
| Shard 4 | 3,688 / 3,688 | 284 | 9a732749be |

Suite: 14,035 / 1,141 → 14,044 / 1,142 (+9, +1 file). By name (reconciliation.json): `brief185.test.tsx` 0 → 9; every other file identical. Typecheck (`oj typecheck -b --noEmit`) exit 0.

## Not checked
Nothing was checked signed in or in a browser: the live function returning `posts_in_period`, and the figure on a real business.
