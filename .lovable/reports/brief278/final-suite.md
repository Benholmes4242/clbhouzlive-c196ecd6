# Brief 278 — final fallback and suite

Implementation commit: `260a9e38e8`.

## Authorised existing-test update

`src/test/brief278HeroRank.test.ts`, “two regional lists: Global alone when held, otherwise no line, never a chosen one” was updated in place. The previous assertion that Global plus two regional memberships returns null was replaced with:

```ts
expect(line([row(67, GLOBAL), row(30, GBI), row(12, EUROPE)])).toBe('Global #67');
expect(line([row(30, GBI), row(12, EUROPE)])).toBeNull();
```

Reason: preserve the true Global half while suppressing only the ambiguous regional half. Both expectations are literals. Two assertions before and after; six tests before and after. No other test changed this request; none deleted or added.

## Full suite

Command for each part (i = 1, 2, 3, 4):

```sh
bunx vitest run --shard=$i/4 --maxWorkers=2 --bail=1 --reporter=json --outputFile=/tmp/brief278-final-suite/part$i.json
```

| Part | Files | Tests | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| 1 | 318 | 4,118 | 0 | 0 |
| 2 | 318 | 4,205 | 0 | 0 |
| 3 | 318 | 4,399 | 0 | 0 |
| 4 | 317 | 4,379 | 0 | 0 |
| Total | 1,271 | 17,101 | 0 | 0 |

Baseline: 1,270 files / 17,095 tests. Delta: exactly one new file, `brief278HeroRank.test.ts`, with its six tests from the earlier rank implementation. The fallback update adds no tests. Expected and actual totals are identical. Shard allocation changed with the new file; there is no unexplained total movement.

All four parts ran sequentially in one task and exited successfully. Process deviation: part results were not committed between runs; all final results are saved together after completion, rather than satisfying the standing per-part commit rule. This is not a claim of sequential per-part commits.

## Compilation and stop

`oj typecheck -b --noEmit`: exit 0. Platform build-errors.log was absent, so compilation was checked directly. No new browser check was run for this pure fallback change; its two branches were exercised by the focused and full suites.

No deployment, SQL, migrations, generated-type changes or edits to the 86 orphaned US regional_rank values. Stop here as requested.
