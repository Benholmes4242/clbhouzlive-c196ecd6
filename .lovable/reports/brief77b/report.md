# Brief 77B — STOPPED at shard 3

## Stops (shard 3: 2,856 passed / 2 failed; shard 4 not run)
1. `src/test/brief18EyebrowInk.test.tsx:180:68` — "every Part 1 eyebrow declaration computes to rgb(248, 250, 252)":
   `AssertionError: src/components/profile/handicap/whs/connect/CountryScreen.tsx [GROUP_LABEL] is found exactly once: expected +0 to be 1`.
   Cause: the brief removes the "Partnership agreed" / "Not yet open" group labels (GROUP_LABEL) and replaces the old Open now / Everywhere else eyebrows. Fixture `src/test/fixtures/brief18EyebrowSites.json` lists three CountryScreen sites: `GROUP_LABEL`, `country-screen-1`, `country-screen-2`. Not authorised by the brief. Proposed: remove the three sites, `toHaveLength(107)` → 104 (count-neutral — single test case). New heads render solid #F8FAFC.
2. `src/test/fixOverflowSource.test.ts:66:24` — the Brief 77A inline grid on the back island (`Primitives.tsx`), still awaiting your go-ahead (product-only flex fix).

Shards so far: 1 = 2,799; 2 = 2,714; 3 = 2,856 + 2 failed. 77A has no settled total, so no reconciliation yet.

## Clauses implemented differently (reported)
- Eyebrow-only heads ("Open now", "Not open yet" + "16 countries") are a local head copying the mock's `.sh`; `HybridHead` always draws a title row, which pushed the note under the eyebrow.
- Confirmation opens only after the insert succeeds (so a failure never shows it); the pill shows "On the list ✓" while in flight.
- Toast fires on the first return to the list after a fresh join (back or "Choose another country"), not after Leave or opening an already-joined country.
- `pickerBody` for England changed `England Golf / iPlay / iGolf` → `England Golf · iGolf · iPlay` (only CountryScreen reads it).
- `whsConnect.steps.country` changed to "Step 1 · Your handicap" in all six locale files (all held identical English).
- Onboarding `WelcomeHandicap` still toggles join/leave; out of this brief's scope.
- `WaitlistToggle.tsx` deleted (no remaining importers). Collapsible gained opt-in `wrap`/`actionRowStyle` (defaults unchanged).

## Files touched
connect/CountryScreen.tsx, connect/ComingSoonScreen.tsx, connect/useHandicapWaitlist.ts, connect/Primitives.tsx (Collapsible), connect/connect-seat.css, connect/WaitlistToggle.tsx (deleted), WhsConnectScreen.tsx, src/lib/whs/whsCountries.ts, src/locales/{en,en-XA,de,es,ja,ko}/handicap.json, new src/test/brief77bWaitlist.test.tsx (+5: a–e). No existing test edited.

## Screenshots (390px, stubbed session/data)
77b-list.png, 77b-confirm-count.png, 77b-confirm-nocount.png, 77b-toast.png, 77b-fail.png
