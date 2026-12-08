# Brief 123 — stop report (affected gate)

Baseline: Brief 119 verified final **12,802 / 1,072**.

Build: `build OK` (2026-12-08T07:51:17Z). New file `src/test/coachLevels123.test.tsx`: **70/70**.

Affected gate (86 files, `--maxWorkers=2`): **1,984 / 1,985 passed, 1 failed.** No rerun, no shards started. No existing test edited.

## Failure

`src/test/cb116NameCoach.test.tsx:80:689` — "CB116 coach naming public result and chart preserve server figures and support explanation"

```
AssertionError: expected …(6) to have a length of 5 but got 6
  expect(document.querySelectorAll('[data-coach-how-step]')).toHaveLength(5);
```

Cause: Brief 123 §7 adds the sixth results point (named in §10 as an expected failure). App behaviour is per brief.

## Proposed correction (needs Ben's ruling)

In that case only, change `toHaveLength(5)` → `toHaveLength(6)`, with comment `// Brief 123: results sheet has six points`. Nothing else in the file changes.

After approval: rerun the 86 affected files, then four sequential shards against **12,872 / 1,073** (12,802 + 70 new tests; 1,072 + 1 new file).
