# Brief 286 — open guest browsing

Exact patch `brief286_open_guest_browsing.patch` (sha256 65c06db8ba836b9c07cd330515878f2415b76d1ff981160c7cba42a128659f3e, 2,641 lines, 48 files: 40 changed, 5 new, 3 deleted), replayed strictly, commit `2299af1e28`. Commit-versus-patch comparison printed nothing.

1. Focused: 20 files / 210 tests / 210 passed (nine named files plus all 13 guest*.test.tsx).
2. Typecheck: build OK.
3. ESLint on 43 changed .ts/.tsx files: 13 errors, identical per file to the base (YourHolesSheet 3, FeedCard 2, ProfilePageV2 3, ChromeIsland 1, TourSlot 1, CoachingSection 1, WhoToFollowRail 1, guestCopy 1).
5. Preview as a real guest: not run. Automated browsers never mint a guest session (guestSession.ts:45).

## Full suite

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief286/suite/partN.json`. Each part is committed before the next starts.

| Part | Files | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|
| 1 | 321 | 4,159 | 4,159 | 0 | 0 |
| 2 | 321 | 4,238 | 4,238 | 0 | 0 |
| 3 | 321 | 4,436 | 4,436 | 0 | 0 |
| 4 | 318 | 4,374 | 4,374 | 0 | 0 |
| **Total** | **1,281** | **17,207** | **17,207** | **0** | **0** |

## Reconciliation

Last full run on this branch: 1,282 files / 17,193 tests, all passing (`6796916000`). Now 1,281 / 17,207. Files −3 +2; tests +14.

- New: `brief286.test.tsx` +28 (T1–T28); `brief286Island.test.tsx` +2 (I1–I2).
- Deleted files (authorised; every test a scroll lock): `guestStage27.test.tsx` −5, `guestStage27SwitchOff.test.tsx` −1, `guestScrollLockShortPage.test.tsx` −5.
- `guestStage23.test.tsx` 10 → 6: four §2 sheet-lock tests replaced by one register/release test (−3); "a course scroll card is cleared when another tab is opened" deleted (−1).
- `guestBrowsing.test.tsx` 28 → 27: "lock once and stay locked for the session" (the "surface locks" describe) deleted (−1); four tests rewritten in place.
- `pf1bPostGolfContext.test.tsx` and `pf3bVideoDetails.test.tsx`: one test each rewritten in place, counts unchanged.

30 − 11 − 4 − 1 = +14.

Ben's baseline (1,279 / 17,181, 18 failures) was taken on `6f64d9fc`; this branch has since cleared all 18 and added three files / 12 tests net, none touched by this patch.
