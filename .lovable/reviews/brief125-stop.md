# Brief 125 — STOP: affected-file failures (no test edits made)

App edits done (HybridPhotoFrame, OverviewHybridPhoto, OverviewHybridRecap, tour-overview-hybrid.css). New tourHeroNames125.test.tsx: 12/12 pass.
Affected run: brief47aSkinsFinal 7/7, brief57cTournamentSkins 9/9, brief57aTournamentFinal 8/8, coursePageStates87 pass. tourOverviewHybrid48.test.tsx: 3 failed.

| # | Test (src/test/tourOverviewHybrid48.test.tsx) | Error | Proposed correction |
|---|---|---|---|
| 1 | line 78 "a confirmed stroke champion has one face and a to-par figure" | `AssertionError: Target cannot be null or undefined.` (`expect(c?.faces).toHaveLength(1)`) | Replace with `expect(c).not.toHaveProperty('faces')`; rename "…has no face and a to-par figure" |
| 2 | line 79 "tied live leaders retain the true count and two faces" | `AssertionError: Target cannot be null or undefined.` (`expect(c?.faces).toHaveLength(2)`) | Replace with `expect(c?.name).toBe('2 tied'); expect(c).not.toHaveProperty('faces')`; rename "…true count and no faces" |
| 3 | line 82 "glass faces are capped at three" | `expected  to have a length of 3 but got +0` | Delete the test (faces removed by Brief 125); its absence is covered by tourHeroNames125 |

Net if approved: −1 test in tourOverviewHybrid48, +12 in tourHeroNames125 → expected 12,883 / 1,074.
