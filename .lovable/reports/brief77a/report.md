# Brief 77A — STOPPED at shard 3

## Stop
`src/test/fixOverflowSource.test.ts:66:24` — "FIX_OVERFLOW_1 scoped source contracts all non-test inline grids declare columns except the three wizard-owned files":
`AssertionError: expected [ Array(1) ] to deeply equal []`.
Cause: my new immersive back island in `connect/Primitives.tsx` (BackRow) uses inline `display: 'grid'` + `placeItems: 'center'` with no column declaration. Proposed product-only fix (no test change): switch to `display: 'flex', alignItems: 'center', justifyContent: 'center'`. Not applied — awaiting go-ahead.

Shards: 1 = 2,785 passed; 2 = 2,711 passed; 3 = 2,864 passed / 1 failed; 4 not run.

## Conflict (quoted, not resolved)
- Brief: "The seatCountries line stays as a centred 12.5px note" and the mock renders "England is live now, with 16 more countries on the way."
- Brief tests: "no "England" text renders on the intro."
These cannot both hold. Test not added.

## Clauses implemented differently (reported)
- CHROME_CLEARANCE resolves to `0px` on /manage/handicap (no ChromeIsland there), which put the kicker under the back island. Band top is `max(CHROME_CLEARANCE, max(sat,12px)+6+44+18)` (= mock's 112px on a 44px notch).
- "Each stage's Stage padding becomes 0": applied to the intro only. Unconverted stages (country, form, coming soon, sync, declined) keep 24px sides and get an in-flow spacer equal to the old BackRow height under the floating island, so they do not slide under it until their 77 briefs.
- Empty-circle state: kicker and title both read "Connect your handicap" (spec as written).

## Files touched
- new `connect/ConnectBand.tsx`
- `connect/designTokens.ts` (CONNECT_BAND_WASH)
- `connect/EmptyStateScreen.tsx` (band, seat card, seatRows/seatPlacement, circle card, tiles)
- `connect/connect-seat.css`
- `connect/Primitives.tsx` (immersive BackRow island)
- `WhsConnectScreen.tsx` (relative wrapper, spacer)
- `src/test/hs2ConnectSeat.test.tsx`

## Test changes (hs2ConnectSeat.test.tsx)
- `.connect-seat-pills > span` → `.connect-seat-pills .ov48-tile` (length 4 unchanged).
- `expect(container.querySelectorAll('h2, [role="progressbar"]')).toHaveLength(0)` → progressbar 0, `h2` exactly 1 and inside `[data-connect-circle]` (the new "Where you'd sit" head).
- Two cases: stage lookup `headline.parentElement?.parentElement` → `headline.closest('[data-connect-intro]')?.parentElement`.
- Added +4: seat card absent with no index; Between / Above / Below lines.

## Browser (390×844, stubbed session/data)
`circle.png`, `empty.png`. Embedded host screenshot not captured (onboarding host not reachable signed-out).
