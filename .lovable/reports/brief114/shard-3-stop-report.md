# Brief 114 — shard 3 STOP AND REPORT

## Accepted evidence before the stop

- Shard 1: **2,989/2,989 tests**, 266 files, exit 0; evidence commit `bdadaed4a0`.
- Shard 2: **3,054/3,054 tests**, 266 files, exit 0; evidence commit `90ed6d539a`.
- Baseline: Brief 113 report commit `8dc89ea1ea`, **12,285 tests / 1,063 files**.

## Exact shard 3 failure

Shard 3 exited **1** after completing all 266 files: **3,123 passed, 1 failed, 3,124 total**. No app or test code was changed after the failure. Shard 4 was not started.

File and case:

```text
FAIL src/test/brief18EyebrowInk.test.tsx > every Part 1 eyebrow declaration computes to rgb(248, 250, 252)
```

Exact assertion error:

```text
AssertionError: src/features/pro-verification/ProfileTourTab.tsx [profile-tour-tab-1] is found exactly once: expected +0 to be 1 // Object.is equality
    at /dev-server/src/test/brief18EyebrowInk.test.tsx:181:68
```

Runner totals:

```text
Test Files  1 failed | 265 passed (266)
Tests  1 failed | 3123 passed (3124)
```

The fixture `src/test/fixtures/brief18EyebrowSites.json` still requires one JSX element in `ProfileTourTab.tsx` carrying `data-eyebrow="profile-tour-tab-1"`. Brief 114 replaced that old flat year eyebrow with the shared `Head86`; its kicker is now the shared `.ov48-kicker` in `src/components/courses/course-detail/about/lower86Bits.tsx`. The old element therefore correctly has zero matches. This is the same inventory situation as Brief 110's authorised Followers/Nearby removals.

## Proposed change — requires Ben's approval

Make only these two test-side changes:

1. Remove exactly this obsolete object from `src/test/fixtures/brief18EyebrowSites.json`:

```json
{
  "file": "src/features/pro-verification/ProfileTourTab.tsx",
  "eyebrow": "profile-tour-tab-1"
}
```

2. In `src/test/brief18EyebrowInk.test.tsx`, change only the inventory count:

```tsx
// Before
expect(sites).toHaveLength(99);
// After
expect(sites).toHaveLength(98);
```

No other fixture entry, assertion, application file or case count would change. The one test case remains; its inventory decreases by one because the Tour year eyebrow now uses the already-centralised Head86 kicker. Brief 114 §§6/8 explicitly authorises replacing old flat pro-profile-heading eyebrow assertions with Head86.

## Evidence

- `full-suite/shard-3.json`
- `full-suite/shard-3.log`
- `full-suite/shard-3-summary.json`

The run is retained as a failed run and is not counted as a pass. The full suite and final `report.md` remain incomplete pending the ruling, an individual rerun of `brief18EyebrowInk`, a clean shard 3 rerun, and shard 4.
