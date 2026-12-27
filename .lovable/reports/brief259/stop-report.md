# Brief 259 — GB&I Top 100 collection: STOP

## Status

Stopped, not complete. The new page and routing are saved, but the required stop rule is active because two existing Brief 225 tests fail after the GB&I destination change. Brief 259 authorises adding tests, not editing these existing assertions.

## Implemented

- Added the full-screen GB&I collection passport under `src/features/top100-collection/`:
  - `collectionRules.ts`: typed response shapes, logo area sizing, three sorts, year grouping, nation labels, dates, how labels, map projection and GB&I entry predicate.
  - `useTop100Collection.ts`: typed `get_top100_collection` read, query key `['top100-collection', userId, slug]`, always-refetch-on-open, and `mark_top100_seen` with refetch.
  - `CollectionLogo.tsx`: measured natural-size logos, capped area fit, ghost masks and name fallbacks.
  - `Top100CollectionPage.tsx`: body-portalled page, history/back handling, paper status-bar colour and restoration, header, map, progress, sort switch, sections, logo sheets, intro and five-course spotlight.
  - `top100Collection.css`: local paper geometry and motion; no accent colour or press feedback.
- `src/features/honours/HonoursSection.tsx`: only `top100` with scope `gb-i` routes to the new page, including earned tiles, Closest next, Top 100 list rows and the `?honour=top100:gb-i` deep link. Other kinds and scopes still use `HonourSheet`.
- `src/lib/zLayers.ts`: added `TOP100_COLLECTION_Z = 1300`.
- Added `src/test/brief259.test.tsx` (12 tests) and `src/test/brief259Entry.test.tsx` (8 tests). No existing test was edited.
- No SQL, migrations, deployments or file deletions.

## Checks

- Latest platform build/typecheck entry: **build OK**, 2026-12-27T15:33:15Z.
- New suites: **20 passed / 0 failed** across 2 files.
- Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx src/test/honoursPhase2.test.tsx src/test/honoursPhase4.test.tsx src/test/brief245.test.tsx src/test/buttonBaseClassGuard.test.ts src/test/noPressScale.test.ts --maxWorkers=2`.
- Focused result: **156 tests / 154 passed / 2 failed**; the two failures are both in `honoursPhase2.test.tsx`. `brief245` 38/38, `buttonBaseClassGuard` 2/2 and `noPressScale` 2/2 passed.
- Database guard: **0 database requests and 0 realtime connections** in the focused run.
- Full suite: **not run after this change**. Last verified full-suite baseline remains **16,887 tests / 1,250 files / 0 failed**. Expected new inventory would be **16,907 tests / 1,252 files**, unverified.
- Changed-file lint: **not run** after the stop.
- Browser screenshots and visual checks: **not run**.

## Exact failures

### 1. GB&I earned tile

`src/test/honoursPhase2.test.tsx:225`:

```ts
await waitFor(() => expect(q('[data-honour-sheet="top100"]')).not.toBeNull());
```

Expected a `HonourSheet`; received `null`, because Brief 259 routes this tile to `Top100CollectionPage`. The following legacy assertions at lines 226 and 228 also expect GB&I `HonourSheet` scope and `get_honour_detail` use.

### 2. GB&I deep link

`src/test/honoursPhase2.test.tsx:559` in `an intent opens that sheet once the section has loaded, and is consumed once`:

```ts
await waitFor(() => expect(q('[data-honour-sheet="top100"]')).not.toBeNull());
```

Expected a `HonourSheet`; received `null`, because the same deep link now opens the collection page. `consumed` is still expected to be called once.

## Awaiting Ben

Rule whether these two Brief 225 assertions may be updated to expect the new collection page, and what fixture the existing test should use for `get_top100_collection`. Do not silently change the tests or mount a hidden legacy sheet to satisfy them. Until then, the full suite, lint and screenshot evidence remain held.
