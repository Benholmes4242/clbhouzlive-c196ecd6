# Brief 186 — Team page fixes, phase one (part 1)

## Changed
- Team activity uses `useBusinessTeamFeed` and `feedLines`, rendering every returned line without a client-side cap. Loading, error, empty and ready states remain distinct. Non-managers return to Team after membership settles; bottom navigation is hidden. `TeamActivityLine` is shared with the existing card, whose presentation is preserved. Deleted the unused `src/hooks/useBusinessActivityLog.ts`.
- Invite followers heading reads “Your followers”; invite-row supporting text uses its own locale key, with “Admin, editor, analyst or profile only” as the fallback.
- Own-member activity lines read “You · last active…” and “You · haven't posted as … yet”, including the compact business-name variant.
- Remove from team and Leave use the quiet-action danger red `#FF6B6B`.
- English keys added; only this brief's corresponding en-XA values changed.

## Existing test edits
Only `src/test/cb79InvitePage.test.tsx` changed, with the two authorised edits recorded in `test-edits.diff`:
- “draws the home club group before the follower group, each with its rows”: `expect(texts).toEqual(['Home club: Hartwell Heath', 'Follow Hartwell Heath']);` now expects `['Home club: Hartwell Heath', 'Your followers']`. Reason: the follower heading changes under §2.
- “skips a group with nobody in it”: `await screen.findByText('Follow Hartwell Heath');` now finds `'Your followers'`. Reason: the same heading change.

No existing test was deleted, renamed or rewritten; these are two assertion/lookup edits. New `brief186.test.tsx`: 25 cases; reverse-patching the implementation produces 21 failures and four passes, recorded in `mutation.txt`.

## Tests
Commands: `bunx vitest run <focused files> --maxWorkers=2 --reporter=json`; `bunx vitest related --run <changed files> --maxWorkers=2 --reporter=json`; `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b186-sN.json`. Focused file names are recorded in `focused.json`; changed-file scope is the Brief 186 source/test changes, excluding the deleted hook.

| Run | Passed / executed | Files | Commit |
|---|---|---|---|
| Focused | 170 / 170 | 9 | 19845b207a |
| Related | 8,103 / 8,103 | 548 | bb6363efe4 |
| Shard 1 | 3,310 / 3,310 | 286 | 302b6f5468 |
| Shard 2 | 3,429 / 3,429 | 286 | e1b8c36242 |
| Shard 3 | 3,638 / 3,638 | 286 | 493e664ba5 |
| Shard 4 | 3,692 / 3,692 | 285 | 7e748bb7ca |

Full suite: **14,044 tests / 1,142 files → 14,069 tests / 1,143 files**. Sole delta: `src/test/brief186.test.tsx`, 0 → 25. Every existing file's test names and counts are identical to Brief 185b; no missing or duplicate files. Full by-name reconciliation is in `reconciliation.json`. Each shard result was committed separately before the next started.

Typecheck: `oj typecheck -b --noEmit`, exit 0, recorded during implementation. No SQL, migration, deployment or publishing.

## Run chronology and isolation
The user's accidental Stop cancelled the original related run; it produced no accepted result. The restarted related run and all four shards ran in `/tmp/b186`, an archive of implementation commit `19845b207a` with the project's dependency directory linked in. This preserves Brief 186's exact state while Brief 187's authorised changes are already present in the working project. Accepted results are copied here only after completion. No failure occurred in the accepted runs.

## Readings and not checked
- Ben states in Brief 187 that `get_business_team_feed` returns the last 90 days, up to 200 events. This is supplied server information, not a definition inspected here; no SQL was run.
- Loading tiles remain 34px while ready activity tiles are 24px; the loading geometry was not silently changed.
- The existing “Not active in 8 weeks” self line is untouched because §4 names only the last-active and never-posted lines.
- No signed-in preview or phone verification was performed. Brief 187 separately introduces the activity kicker and stale never-posted Review access link, and records its two authorised changes to Brief 186's tests.