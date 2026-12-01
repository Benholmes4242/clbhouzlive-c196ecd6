# Briefs 77 rulings — second follow-up (full run PASSED)

## Changes
1. `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts`: `CLIENT_ONLY = new Set<string>([])` → `new Set<string>(['handicap_country_live'])`, with comment citing 77 rulings item 14 (push taps stay on the default route on purpose). Case count unchanged. No other change to the file.
2. `brief50Played.test.tsx:163` not edited; passed inside shard 4 ("Brief 54 freezes the line slot…" 87.9 ms; sibling 5.5 ms).
3. `WhsConnectScreen.tsx`: main-flow toast now `✓ You’re on the list for {country}`, identical to onboarding.
4. Bounded wait approved as built. 5. Inbox: v_game_types only splits Crowns; handicap_country_live reaches the main inbox, no DB change.

## Screenshots (390×844, stubbed session/data)
`empty-circle-intro.png` (circle 0: no seat stack), `signin-error-number-kept.png` (eg_auth_failed; membership number retained, password cleared).

## Counts (vitest --reporter=json, sequential, --maxWorkers=2)
| Shard | Tests | Passed | Failed | Files |
|---|---|---|---|---|
| 1 | 2,801 | 2,801 | 0 | 256 |
| 2 | 2,716 | 2,716 | 0 | 256 |
| 3 | 2,858 | 2,858 | 0 | 256 |
| 4 | 3,095 | 3,095 | 0 | 256 |
| Total | 11,470 | 11,470 | 0 | 1,024 |

Matches expected 11,470 / 1,024 exactly; delta from previous run 0.
