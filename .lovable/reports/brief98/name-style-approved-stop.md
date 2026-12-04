# Brief 98 — approved name-style conversions and shard 1 stop

## Approved test edits (this request only)

Only `src/test/profileHeroClubWhite.test.tsx` changed. Its inventory remains **2 → 2 tests**; no test was deleted, renamed or removed, and its mock is unchanged. The existing `expect(name).toHaveClass('pf98-name')` assertion guards the element for all three source checks below.

| Original line | Old assertion | New assertion | Reason |
|---|---|---|---|
| 46 | `expect(name.style.fontWeight).toBe('700')` | `expect(css).toMatch(/\.pf98-name\s*\{[^}]*font-weight:\s*700/)` | Explicitly approved: weight belongs to the stylesheet, not inline styles. |
| 47 | `expect(name.style.letterSpacing).toBe('0')` | `expect(css).toMatch(/\.pf98-name\s*\{[^}]*letter-spacing:\s*-(?:0)?\.04em/)` | Standing approval for this file: assert Brief 98's exact -0.04em value in the class rule. |
| 48 | `expect(name.style.lineHeight).toBe('1.1')` | `expect(css).toMatch(/\.pf98-name\s*\{[^}]*line-height:\s*1\.04/)` | Standing approval for this file: inspect the Brief 98 name class's 1.04 line height. |

The inline empty text-shadow assertion remains unchanged. No application code or other test file was edited. Prior authorized changes are recorded in `club-white-stop.md`, `approved-stop.md`, and the approval reviews; this report does not authorize any further edits.

## Focused result

Command:

```sh
bunx vitest run src/test/profileHeroClubWhite.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-club-white-approved.json
```

**2 executed / 2 passed / 0 failed, 1 file. Exit 0.**

## Sequential full-suite restart — stopped at shard 1

Command:

```sh
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-after-1.json
```

The command returned **exit code 1**, despite the JSON reporting **2,896 executed / 2,896 passed / 0 failed**, **262 files**, and `success: true`. This is an unexplained runner failure, not an assertion failure. No file/line or error stack was emitted; none can truthfully be supplied.

The tool's exact result was `Exit code: 1`; its output ended:

```text
Browserslist: browsers data (caniuse-lite) is 18 months old. Please run:
  npx update-browserslist-db@latest
  Why you should do it regularly: https://github.com/browserslist/update-db#readme
JSON report written to /tmp/profile98-after-1.json
```

No rerun or shards 2–4 were started. No failure workaround, dependency update or additional test edit was made.

## Inventory reconciliation

The four saved hotfix baseline JSON files reconcile to **11,741 tests / 1,045 files**. Every executed shard-1 file has the same assertion count as that baseline; **zero per-file deltas in shard 1**. The full after-total remains unavailable. The projected Brief 98 addition remains `src/test/profile98.test.tsx` (+17 tests / +1 file), but it is not a verified full-suite total.

## Remaining work

- Resolve the unexplained shard-1 exit status before claiming a clean full run.
- Complete all four sequential JSON shards, full per-file reconciliation and the final Brief 98 report.
- Signed-in 320px/390px profile state checks remain assigned to Ben's device, as previously agreed.

The latest preview signal is `build OK` at 2026-12-04T08:38:54Z. No manual build or typecheck was run this turn. Raw focused and shard-1 JSON and the shard log are saved alongside this report.