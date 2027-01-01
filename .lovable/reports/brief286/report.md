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
