# Brief 264 — Europe collection and country rail

## Application files changed

- collectionRules.ts: EUROPE_SLUG/config/display name/projection and three-scope collection qualification. USA stays HonourSheet.
- Top100CollectionPage.tsx: Europe 150×148 map with viewBox 0 0 76 75.1 and correct image coordinates, projection and existing dots. Europe gbi skeleton has the same smaller map. Real and skeleton country rows share tp100-nrail. data.nations rendered unchanged in response order. Brief 263 claim, Back, logo_url ownership, tabs, sort, grids, seen writes and visitor behaviour retained.
- top100Collection.css: Europe height and specified country rail rules; values/em unchanged. Added will-change:transform to the new mobile scroller per canon.
- HonoursSection.tsx unchanged: every tile/closest-next/list/intent already asks isCollectionTop100Honour, so the shared helper addition covers Europe without another routing branch.
- Test files: permitted brief262/brief259Entry edits plus new brief264.test.tsx only. roadmap and reports track work. No other application file touched.

## Every approved existing-test change

### E1 — brief262 T1 (count unchanged)
Before: expect(listDisplayName('europe')).toBe('GB&I Top 100')
After: expect(listDisplayName('europe')).toBe('Europe Top 100')
Added fallback: expect(listDisplayName('usa')).toBe('GB&I Top 100')
Why: Europe now has a config; an unknown slug still uses GB&I.

### E2 — brief262 T2 (count unchanged)
Before: for (const scope of ['europe', 'usa']) expect(isCollectionTop100Honour('top100', scope)).toBe(false)
After: expect(isCollectionTop100Honour('top100', 'europe')).toBe(true); for (const scope of ['usa']) expect(isCollectionTop100Honour('top100', scope)).toBe(false)
Why: Europe now joins the collection; USA stays a sheet. Test title unchanged as required.

### E3 — brief259Entry parameterised case (minus one test)
Before: it.each(['europe', 'usa'])('keeps the %s honour in HonourSheet', ...)
After: it.each(['usa'])('keeps the %s honour in HonourSheet', ...)
Removed generated test: "keeps the europe honour in HonourSheet". Its assertions were expect(q('[data-collection-page]')).toBeNull() and expect(q('[data-honour-sheet]')?.getAttribute('data-scope')).toBe(scope), with scope europe. Explicitly authorised removal because Europe is now a page.

### E4 — brief259Entry list routing (count unchanged, one renamed/rewritten test)
Before name: "routes the GB&I and global list rows to the page and the europe row to the sheet"
After name: "routes the GB&I, global and europe list rows to the page and the usa row to the sheet"
Before Europe assertions: expect(q('[data-collection-page]')).toBeNull(); expect(q('[data-honour-sheet]')?.getAttribute('data-scope')).toBe('europe')
After Europe assertions: expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('europe'); expect(q('[data-honour-sheet]')).toBeNull()
Added fourth step after cleanup/mount and list-usa click: expect(q('[data-collection-page]')).toBeNull(); expect(q('[data-honour-sheet]')?.getAttribute('data-scope')).toBe('usa')
Before fixture: titles([list('gb-i'), list('global'), list('europe')])
After fixture: titles([list('gb-i'), list('global'), list('europe'), list('usa')])
Why: prove all three list page entries and retained USA sheet.

### E5 — brief259Entry deep link (count unchanged)
Test: "opens a non-GB&I deep link in the existing sheet"
Before: mount({ kind: 'top100', scope: 'europe' })
After: mount({ kind: 'top100', scope: 'usa' })
Assertions unchanged: sheet exists, intent consumed once, page absent.
Why: USA is the remaining noncollection Top 100 scope.

No other existing test edited, renamed, deleted or rewritten. brief259 and brief263 entirely unchanged.

## Eight new cases

brief264.test.tsx contains exactly T1 config/qualification; T2 projection/nulls; T3 Europe map/dots/no progress; T4 19 countries in response order with count markup; T5 rail CSS; T6 intro seen and Spotlight; T7 Europe earned/one-shot intent and USA sheet; T8 skeleton geometry/rail.
T7 uses the real collection page and verifies p_list_slug europe plus Europe heading; mock data-slug assertions for lists remain in the authorised entry test. No component changed just to satisfy mocks.

## Checks

Command: bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx src/test/brief262.test.tsx src/test/brief263.test.tsx src/test/brief264.test.tsx src/test/weightCanonSweep.test.ts --maxWorkers=2
242/242 tests across six files, zero failures, 6.88s from 11:35:42 UTC. 58 collection cases plus 184 weight-guard cases. DB guard refused zero requests and zero realtime connections.
Platform typecheck build OK 11:35:07 UTC after final source/test edit; no tsc run (platform typecheck is authoritative).
Touched TypeScript lint: bunx eslint src/features/top100-collection/collectionRules.ts src/features/top100-collection/Top100CollectionPage.tsx src/test/brief262.test.tsx src/test/brief259Entry.test.tsx src/test/brief264.test.tsx — zero errors / 21 warnings, all existing collection-page warnings. CSS not supported by this eslint configuration; CSS assertions pass.

## Browser and spec/canon

Real component fixture at localhost:8080 with mocked collection RPCs and reference course logos; not a live account. Europe map URL fetched 200, 52,330 bytes, exact URL retained. Browser explicitly decodes the outline before captures. 390×844 and 320×844 screenshots show map and country rail; CDP touch swipe moves rail to scrollLeft 290 (scrollWidth 1443, clientWidth 320) while the collection remains open. All 19 cells present. Saved three screenshots under Files/brief264.
Browser printed two development websocket local-network errors; no page exception, all checks passed. No production networking claim based on this fixture.
Mock sorts/group countries and draws six skeleton country placeholders; the written brief says response order and five placeholders. Written requirements used, no client sorting added. Shared canonical Back/fade/press/font rules remain unchanged, not replaced from unrelated frozen mock areas. Rail's will-change follows mobile-scroll canon. No new press style, amber, schema change or guard-list addition.
Live signed-in Europe reads/seen-marking and physical-device appearance are not verified. Ben's live payload statements accepted as his confirmation, not independently queried. Worldwide country-format switch remains Ben's later step; rail accepts any count now.

## Full suite reconciliation

Last full pass: 16,943 tests / 1,255 files (Brief 263).
E1: 0; E2: 0; E3: −1 generated Europe-sheet case; E4: 0; E5: 0.
New brief264.test.tsx T1–T8: +8 tests / +1 file.
Verified: 16,950 tests / 1,256 files / zero failures. No extra weight-guard case (no new feature folder).
Four parts ran sequentially; each was committed before the next started. All passed.
No SQL, migrations, deployments or secret changes occurred.


## Full suite part 1

4,073 passing tests / 314 files / zero failures; 159.91s from 11:38:22 UTC. Committed before starting part 2. Combined suite incomplete.


## Full suite part 2

4,167 passing tests / 314 files / zero failures; 162.64s from 11:41:52 UTC. Parts 1–2 total 8,240 passing tests / 628 files. Committed before starting part 3. Combined suite incomplete.


## Full suite part 3

4,368 passing tests / 314 files / zero failures; 162.63s from 11:45:25 UTC. Parts 1–3 total 12,608 passing tests / 942 files. Committed before starting part 4. Combined suite incomplete.


## Final verification

Full-suite command for each N=1,2,3,4: bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/brief264-suite/part-N.json

| Part | Passing tests | Passing files | Duration |
|---|---:|---:|---:|
| 1 | 4,073 | 314 | 159.91s |
| 2 | 4,167 | 314 | 162.64s |
| 3 | 4,368 | 314 | 162.63s |
| 4 | 4,342 | 314 | 145.04s |
| Total | 16,950 | 1,256 | 630.22s |

Zero failures; verified from all four JSON reports. Sequential result commits: d1f4a59787, ac89390f70, 16c409d98f, 619ff32be0. Full count reconciles exactly: 16,943 − E3's one generated Europe-sheet case + eight new cases = 16,950; files 1,255 + one = 1,256. E1/E2/E4/E5 change no test count. No extra guard case; no other existing test edited.

DB guard refused 1,861 database requests and one realtime connection across 139 files. No test reached the database. Typecheck after last application/test edit was clean; latest observed platform build OK 11:37:56 UTC. No application/test edits since. Touched-file lint 0 errors / 21 warnings. Three screenshots visually checked and grouped in Brief 264 Europe collection screenshots (all ready).

Brief 264 complete. Live signed-in collection reads/seen writes and physical-device appearance remain unverified; browser used mocked responses and supplied reference logos. Worldwide country-format payload switch is still Ben's later step, not silently implemented here. No SQL, migrations, deployments or secret changes occurred.
