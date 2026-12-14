# Brief 192 — Insights page fixes, part one

All six frontend fixes are complete. No SQL, migrations, server functions, hook queries or parsing were changed. Protected feed functions and configuration remain untouched.

The headline reserves nobody for four zero figures, otherwise leading with openers or actions when saw is zero. The chart omits its posted-day legend without posted days. Audience Most requires a strict majority; single-band rows are omitted without losing regions. Older reached posts have their explanatory sentence. On the course no longer repeats its rounds total, and visitor notes show only when adding information. English and the matching brief-only en-XA entries are saved.

## Verification

New command: `bunx vitest run src/test/brief192.test.tsx --maxWorkers=2 --reporter=json` — **30/30**, new.json. Mutation scratch run: **16 of 30 fail** without the changes; mutation.txt records it. Focused Insights run **216/216 in 12 files** (focused.json); its initial 214/216 reached exactly the two authorised failures, recorded in focused-before-edits.json.

Related command: `bunx vitest related --run src/components/business/insights/InsightsFunnel.tsx src/components/business/insights/InsightsVisitsSection.tsx src/components/business/insights/InsightsAudienceSection.tsx src/components/business/insights/InsightsPostsSection.tsx src/components/business/insights/InsightsCourseSection.tsx src/locales/en/common.json src/test/brief192.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/b192-related.json` — **8,273/8,273 in 551 files**.

Full-suite command: `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b192-sN.json`.

| Quarter | Tests passed/executed | Files | Original commit | Retained snapshot commit |
|---|---:|---:|---|---|
| 1 | 3,403/3,403 | 288 | 64a253561c | 45f64082cc |
| 2 | 3,478/3,478 | 288 | 5a85f4df96 | f18daa764d |
| 3 | 3,646/3,646 | 288 | 636f55da77 | c624c112d6 |
| 4 | 3,750/3,750 | 285 | 3e9a6444dd | 077ade13ae |

Each quarter ran sequentially and its JSON was committed before the next began. The resumed snapshot did not retain those working files, so each exact completed JSON was separately restored and committed. Full-suite **14,247 / 1,148 → 14,277 / 1,149**, solely 30 new brief192 cases. Every case name and file reconciles in reconciliation.json; no case deleted, renamed or rewritten.

## Existing test edits — exactly the two authorised lines

- cb84InsightsAudience.test.tsx: renders the returned bands exactly… — `expect(container.querySelector('[data-title]')!.getAttribute('data-title')).toBe('most')` becomes `…toBe('biggest')`. The fixture is exactly half, not a majority. The data-band assertion stays unchanged.
- cb99InsightsCourse.test.tsx: query key and arguments include each picker period… — `expect(v.container.querySelector('[data-total="38"]')).not.toBeNull()` becomes `expect(v.container.querySelector('[data-golfers="17"]')).not.toBeNull()`. The removed kicker total is replaced by the same snapshot's golfers figure. No name/count changes.

Exact before/after text is in test-edits.diff. No other existing test was edited. Typecheck exited 0; preview build was OK at 11:58:23 UTC. Signed-in and phone checks and actual server data were not verified. Ben states that the server half has already been run by hand; this report does not independently verify it. The old course rounds locale key remains intentionally untouched.
