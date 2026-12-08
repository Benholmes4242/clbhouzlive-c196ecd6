# Brief 123 — affected rerun stop

Baseline and target: Brief 119 **12,802 / 1,072**; Brief 123 target **12,872 / 1,073**.

Only the authorized assertion/comment edit was attempted in `src/test/cb116NameCoach.test.tsx`: `toHaveLength(5)` → `toHaveLength(6)` with `// Brief 123: results sheet has six points`. No app file or other test changed.

## Failure

Command: `bunx vitest run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief123/affected-run2.json $(cat .lovable/reports/brief123/affected-files.txt)`

The affected rerun stopped with exit code 1. JSON record: `.lovable/reports/brief123/affected-run2.json` (567,019 bytes, present on disk).

- 86 affected files represented: 85 passed; `cb116NameCoach.test.tsx` failed to parse.
- 1,940 assertions passed; 0 assertions failed. The unreadable file's 45 tests were not collected, accounting for the difference from the expected 1,985.
- No shard started; no test was rerun.

Exact parser message:

```
src/test/cb116NameCoach.test.tsx:90:1
  x Expected '}', got '<eof>'
  x Unexpected eof
Caused by: Syntax Error
```

Preview build signal at 2026-12-08T08:04:03Z:

```
src/test/cb116NameCoach.test.tsx(91,1): error TS1005: '}' expected.
```

Cause: the authorized `//` comment was inserted within the existing one-line test. It comments out the remaining assertion and the test's closing `});` on that same physical line. The approved six-point assertion itself is unchanged.

## Minimal correction requiring approval

Change only that comment delimiter from inline `// Brief 123: results sheet has six points` to inline `/* Brief 123: results sheet has six points */`, leaving every assertion and all other text untouched. This allows the remainder of the existing line to execute.

No correction has been applied and no further test command has run.
