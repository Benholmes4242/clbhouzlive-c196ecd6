# Shared-round import: suite part 1 (STOPPED)

Command: `bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/share-suite/part1.json`
Commit under test: `eb6f6f4b1e`

321 files / 4,154 tests / 4,152 passed / 2 failed / 0 skipped.

1. Inherited: `src/test/honoursStageB.test.ts:135:71` — "expected [ 'comments_v2', …(28) ] to deeply equal [ 'comments_v2', …(30) ]".
2. UNEXPECTED: `src/test/brief245.test.tsx:309:52` — "Brief 245 §4 the pro sheets wins and top 10s list results with the pro page's finish tile; a win is the solid white tile": `AssertionError: expected 'Oct 2026' to be 'Oct'`.

Neither file, nor anything either test reads, was changed by `eb6f6f4b1e`. Parts 2 to 4 not started.
