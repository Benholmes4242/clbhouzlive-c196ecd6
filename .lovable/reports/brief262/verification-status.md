# Brief 262 — verification status

Implementation committed as `552609cb38`. Full-suite verification passes. Not complete: the required world-outline asset is unavailable.

## Changed application files

- `src/features/top100-collection/collectionRules.ts`: exactly two list configurations; compatible GB&I exports retained; Worldwide names, collection-scope helper and projection added.
- `src/features/top100-collection/Top100CollectionPage.tsx`: slug-owned names, Worldwide paired fields/full-width map/skeleton, existing GB&I layout retained; progress component and skeleton bar removed. Title page, Spotlight, sheet and seen calls use the selected list.
- `src/features/top100-collection/top100Collection.css`: progress rules removed; Worldwide field/map rules added; count animation and reduced-motion rule retained.
- `src/features/honours/HonoursSection.tsx`: GB&I/global entrypoints share slug state; Europe/USA and other honours retain HonourSheet.

## Every approved existing-test change

No existing file was deleted. No edits outside E1–E5 were made.

- E1, `brief259.test.tsx`, `keeps count animation classes separate from progress-bar ticks after landing`: replaced `expect(qa('.tp100-track .tp100-tick')).toHaveLength(3);` with `expect(q('[data-collection-progress]')).toBeNull();`. Every other line is unchanged; the bar is now intentionally absent.
- E2, `brief259Entry.test.tsx`: the page mock now carries `data-slug`; no case-count change.
- E3: removed only generated case `keeps the global honour in HonourSheet`. Its assertions were `expect(q('[data-collection-page]')).toBeNull();` and `expect(q('[data-honour-sheet]')?.getAttribute('data-scope')).toBe(scope);`. Global now opens the collection. Europe/USA cases and their bodies stay unchanged.
- E4: renamed `routes the GB&I Top 100 list row to the page and the global row to the sheet` to `routes the GB&I and global list rows to the page and the europe row to the sheet`. Old global assertions expected no page and sheet scope `global`; now GB&I/global assert the matching page `data-slug`, global asserts no sheet, Europe asserts no page and sheet scope `europe`. Added only the authorised Europe list fixture.
- E5: `opens a non-GB&I deep link in the existing sheet` now supplies scope `europe` instead of `global`; existing assertions are unchanged.

## Checks and count reconciliation

- Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx src/test/brief262.test.tsx src/test/weightCanonSweep.test.ts --maxWorkers=2` — **232/232 across four files**, including **48 collection tests** (29 + 7 + 12) and the unchanged **184-case weight guard**. Zero database/realtime requests.
- Added exactly T1–T12 in `src/test/brief262.test.tsx`; names and assertions follow the brief's twelve requirements.
- Full command: `bunx vitest run --maxWorkers=2` — **16,936 tests / 1,253 files / zero failures**, started 09:27:42 UTC, 659.96s. db-guard refused 1,861 database requests and one realtime connection across 139 files. No application or test changes followed the run.
- Reconciled actual totals: **16,925 − 1 E3 case + 12 new cases = 16,936 tests**. Files **1,252 + one new file = 1,253**. No additional generated guard cases; every delta is accounted for.
- Platform typecheck: **build OK, 09:26:42 UTC, 28 Dec 2026**, after the finished application and test edits. Used the required project check, not tsc.
- Changed-file ESLint: **0 errors / 28 warnings** (literal-copy and existing Fast Refresh export warning); not warning-free. No copy or export suppression changed to satisfy lint. CSS is outside ESLint coverage.

## Browser evidence and asset stop

Real component in the running browser, mocked collection RPCs, reference-supplied logos and synthetic owner/count/date: Worldwide desktop at 1280×1800 and phone at 390×844, Collected/All, logo sheet, visitor, empty, title page, Spotlight; GB&I map geometry, absent tier bar and Back close action. Nine captures retained under `/tmp/browser/brief262/screenshots`. These do not verify live authenticated reads, live seen writes, physical-device notch behaviour or the missing world outline.

**Blocked asset:** `collectionRules.ts` Worldwide config uses the brief's exact URL ending `/course-logos/maps/world.svg`. Direct fetch returned HTTP **400** with `{"statusCode":"404","error":"not_found","message":"Object not found","code":"NoSuchKey"}`. Browser capture shows correctly projected dots but no world outline. Need Ben to place the file at the specified location or supply its working URL. No substitute, upload, database write or migration was attempted. This stop is scoped to the outline; independent checks continue.

Frozen GB&I/header/avatar/sort/chrome/press behaviour was not restyled from older/dead mock rules; the written brief and existing canon remain authoritative. No new canon override was introduced.

No SQL, migrations, deployments, feed_config changes or security actions occurred.

## Update 09:47 UTC, 28 Dec 2026 — world outline resolved

Ben placed `world.svg` at the brief's exact URL. Direct fetch now returns HTTP **200**, `image/svg+xml`, 108,948 bytes, `viewBox="0 0 350 120"`. The URL in `collectionRules.ts` is unchanged. The browser fixture was re-run in full and passed; the Worldwide header now shows the outline beneath the projected dots at desktop and 390px. Nine fresh captures are in Files under `brief262/`.

Logos: every logo on the page is drawn from the read's `logo_url` (mapped once in `useTop100Collection.ts`, passed to `CollectionLogo`); no logo path is built in code. The only storage URLs in the folder are the two map outlines. No app change was needed for the logo move.

No application or test file changed after the 16,936 / 1,253 full-suite pass, so that result stands. Brief 262 is complete. Still unverified: live authenticated reads, live seen-marking and physical-device appearance.
