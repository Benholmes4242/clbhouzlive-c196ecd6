# Brief 253 — Content brand

## Result
Content brand is the seventh and last Golf tile, after University / College, with the Clapperboard icon. It retains the stored value `Creator`. The category label, subtitle and hero fallback are changed exactly as requested. Around golf, facilities, booking and coaching rules are untouched. No CSS was added.

## Full suite
Command for each part: `bunx vitest run --shard=N/4 --maxWorkers=2` (JSON reporting added for saved evidence).

| Part | Tests passed | Files | Failed | Saved commit |
|---|---:|---:|---:|---|
| 1 | 4,036 | 311 | 0 | a181f5b9ce |
| 2 | 4,119 | 311 | 0 | eea5d1c2c2 |
| 3 | 4,299 | 311 | 0 | 311f22ca1e |
| 4 | 4,308 | 310 | 0 | 986f8fb8a8 |

Total: **16,762 tests / 1,243 files / 0 failed**. Baseline: **16,756 / 1,242 / 0**. Delta: five new checks in `contentBrandCategory.test.ts` and one new case in `bc2BusinessCreate.test.tsx`. No test deleted; the authorised BC1 replacement keeps the count unchanged. The BC1 test named “the create picker offers no Creator tile” was rewritten as “the create picker offers Content brand (stored as Creator) as the seventh Golf tile” because the tile is being restored. Its old assertions were `expect(document.querySelector('[data-value="Creator"]')).toBeNull()` and `expect(CREATE_CATEGORY_TILES.some(t => t.value === 'Creator')).toBe(false)`. All other existing test edits are the two BC1 catalogue assertions and the CB112 category table entry authorised by §4; the complete before/after diff is supplied separately.

Each suite part was committed before the next started. The active history retained part 1 and the fixture commit but not parts 2–4; their saved JSON records were recovered with `git show` from the reported commit objects, not by rerunning the suite. This history-persistence gap is recorded rather than claiming all four commits remain in the active ancestry.

## Checks
- Four affected test files: 78 passed.
- Typecheck: `oj typecheck -b --noEmit`, exit 0. Latest platform build log: build OK.
- Lint on all eight changed TypeScript files: exit 0, no findings. One unused lint-disable comment in the screenshot fixture was removed; no test assertion changed for lint.
- Production build: `bun run build --outDir /tmp/b253/build`, exit 0 in 1m 3s. Vite reports the existing large-chunk advisory.
- Browser check at 375px: the app's own What do you do? screen shows Content brand at index 6, alone on the left of Golf row four. Geometry and appearance match its neighbours. Selecting it sets aria-pressed=true and enables Continue.

## Files and scope
App changes are confined to the three named files. Tests follow §§4–5; the supplied new test file is unchanged from the brief. Two additional browser-only evidence files were added: `src/test/fixtures/brief253Shots.tsx` and `src/test/brief253Shots.browser.py`; neither is an app route. The screenshot uses a stand-in session and stubbed reads, not a real business creation. “Four Golfers Media” is the brief's test business, not a created live account.

No SQL, migrations, database functions, edge deployments, publishing or Fix all. A real live creation, Safari and real-phone checks were not exercised. The browser screenshots and every source-file diff accompany this report.
