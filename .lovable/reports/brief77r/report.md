# Briefs 77A–77E rulings — full run (STOPPED at shard 4)

## Counts (vitest, --reporter=json, sequential, --maxWorkers=2)
| Shard | Tests | Passed | Failed | Files |
|---|---|---|---|---|
| 1/4 | 2,801 | 2,801 | 0 | 256 |
| 2/4 | 2,716 | 2,716 | 0 | 256 |
| 3/4 | 2,858 | 2,858 | 0 | 256 |
| 4/4 | 3,095 | 3,093 | 2 | 256 |
| Total | 11,470 | 11,468 | 2 | 1,024 |

Expected 11,464 + 6 (items 2, 3, 7, 8, 9×2) = 11,470 across 1,024 files. Reconciles exactly.
New tests: hs2ConnectSeat ×2 (ruling 2 no federation names; ruling 3 kicker never repeats title), brief77bWaitlist (f) onboarding second tap never leave(), brief77cSignIn ruling 8 number kept/password cleared, brief77dPayoff ruling 9 ×2.

## Failures (STOP)
1. src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts:322:46 — "handles the same notification types in both files": missingFromPort: ["handicap_country_live"]. Caused by 77E adding the client link while ruling 14 keeps push on the default route. Proposed fix (needs authorisation, test change): add 'handicap_country_live' to CLIENT_ONLY with reason "push-tap routing stays on the default route (ruling 14)". Count-neutral.
2. src/test/brief50Played.test.tsx:163:71 — "Brief 54 freezes the line slot…": expected .pl-you to be null. Untouched by these rulings; passes 20/20 alone. Not a named flake; reported, not edited.

## Changed test assertions
- brief18EyebrowInk.test.tsx: `toHaveLength(107)` → `toHaveLength(104)`; fixture lost CountryScreen GROUP_LABEL, country-screen-1, country-screen-2 (ruling 5).
- brief77dPayoff.test.tsx "below the floor…": counts now `{ rounds: 5 }` (was 235) because ruling 9 makes the floor line thin-record-only.
- brief77eWaitlistNotify.test.tsx: added `expect(spec.tile?.bg).toBe(ACT.NEUTRAL)` and `fg` INK_60 (ruling 13).

## Files touched
Primitives.tsx (flex back button), EmptyStateScreen.tsx (empty kicker "Official handicap"), WelcomeHandicap.tsx (one-way join, toast, inline retry), WhsConnectScreen.tsx + EnglandGolfForm.tsx (number kept after failed sign-in), WelcomeAboardScreen.tsx (floor rule), ledgerKinds.tsx (neutral tile); tests above plus fixtures/brief18EyebrowSites.json.

## Not done
390px screenshots not taken — held behind the stop.
