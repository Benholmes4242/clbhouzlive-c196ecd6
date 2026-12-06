# Brief 115 — STOP report (implementation test gate)

Date: 6 December 2026  
Baseline from Brief 114: **12,336 tests / 1,064 files** at report commit `9ba11fcd34`.

## Stop status

The first run of the new `src/test/club115.test.tsx` completed with **36 passed / 3 failed (39 total)**. The latest preview build log says `build OK` at `2026-12-06T20:44:43Z`.

Per the absolute stop rule, work stopped at these failures. No existing test was edited. The existing club files, non-club files, four full-suite shards, browser measurements and final reconciliation have **not run**. No SQL, migration, `feed_config` change, deployment or publishing occurred.

Command:

```sh
bunx vitest run src/test/club115.test.tsx --reporter=verbose
```

Raw output: `/tmp/club115-new.log`.

## Failures and exact proposed corrections

### 1. New pure-rule case used unequal scoring while expecting the same-scoring sentence

- File/case: `src/test/club115.test.tsx` → `clubFormat pure rules > same scoring uses the rounds-weighted signed average`
- Exact error:

```text
AssertionError: expected 'The West plays 1.0 shots harder than …' to be 'The East and the West play the same, …' // Object.is equality

Expected: "The East and the West play the same, +1.8 over par on average."
Received: "The West plays 1.0 shots harder than the East."
```

- Brief rule: section 2 uses the same-scoring sentence only when the rounded difference is below 0.1.
- Cause: the new fixture uses East `1` and West `2`, a difference of `1.0`; its expectation belongs to an equal-scoring fixture.
- Proposed new-test-only correction: in this case alone, change West `avg_over_par: 2` to `avg_over_par: 1`. Keep the expectation unchanged. The weighted average is then `+1.8` from `(1×1 + 2×3) / 4`.

### 2. New by-par expectation disagreed with canonical to-par rounding

- File/case: `src/test/club115.test.tsx` → `clubFormat pure rules > byPar weights each par and signs one decimal`
- Exact error:

```text
AssertionError: expected [ { par: 3, value: '+0.7' }, …(1) ] to deeply equal [ { par: 3, value: '+0.7' }, …(1) ]

- Expected
+ Received

@@ -3,8 +3,8 @@
      "par": 3,
      "value": "+0.7",
    },
    {
      "par": 4,
-     "value": "−0.3",
+     "value": "−0.2",
    },
  ]
```

- Brief rule: section 2 sends by-par values through signed one-decimal `toParParts` formatting.
- Cause: canonical `toParParts` rounds first with `Math.round`; `-0.25 × 10 = -2.5` rounds to `-2`, so the canonical text is `−0.2`.
- Proposed new-test-only correction: change only this case's par-4 expectation from `−0.3` to `−0.2`. Do not change the formatter.

### 3. New team-menu case used click instead of the Radix pointer trigger

- File/case: `src/test/club115.test.tsx` → `hero glass, actions and tiles > team page keeps Edit as the first menu item rather than an action cell`
- Exact error: `Error: Edit is not first` from the `waitFor` callback after 1,065 ms.
- Rendered evidence contains the team action row but no open menu items. `DropdownMenuTrigger` is Radix's trigger, which opens on pointer-down.
- Brief rule: section 1 puts Edit first in the team More menu, not in the action row.
- Proposed new-test-only correction: replace only the More trigger's `fireEvent.click(...)` with `fireEvent.pointerDown(...)`; keep the menu-order assertion, Edit activation and `/business/biz/edit` destination assertion unchanged.

If approved, these three new-test corrections change no test names and no test count: **39 before / 39 after**.

## Implementation currently present

- Club-only Brief 110 hero composition, rating glass, visitor/team actions, loading bones and rounds/members/over-par tiles.
- Pure `clubFormat.ts` rules and new 39-case test file.
- Rebuilt You, one-course-at-a-time How it plays, What golfers say, opt-in club followers, new public Team section, club-variant Visiting and 110 Posts head.
- Club page order is isolated from the unchanged non-club branch.
- Existing `ClubProfileHero` remains for its direct consumers/tests and still owns `LockBadge`, now exported for the new team Post cell.

## Outstanding after the stop

1. Ben's decision on the three proposed new-test-only corrections above.
2. Run every existing club-profile test named by the brief, then the required single consolidated legacy-test stop report. No legacy-test edits are authorised.
3. Run unchanged non-club coverage and all other focused checks.
4. Verify 390px and 320px layouts where access permits; signed-in and named-club checks remain unverified.
5. Run four sequential full-suite JSON shards against 12,336 / 1,064, committing evidence per shard and reconciling every file by name.
6. Complete the final rule-by-rule report and report commit. No publishing.
