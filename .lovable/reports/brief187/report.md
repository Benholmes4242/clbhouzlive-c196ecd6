# Brief 187 — Team page fixes, phase one (part 2): honest activity lines

## Changed
- `activityLine` adds `stale` to the never-posted branch: true only for a non-owner with a recorded join date at least 56 calendar days ago. Missing dates and owners are not stale; every other activity branch is preserved.
- A stale never-posted line with a non-empty member menu ends with the existing “ · Review access” button, opening that member's menu. Self wording and compact business-name fitting are preserved; the link's width participates in the fit.
- The ready Team activity card begins with “Team activity” and “Last 90 days”, using the existing kicker and window styles. Loading, empty and error states have no kicker; Recent team activity is unchanged.
- Added the two English keys under `business.team.sectionFour` and only their corresponding en-XA values.

## Existing test edits
Ben ruled “Yes, update both” after the brief's no-existing-test-edit clause conflicted with two cases in `src/test/brief186.test.tsx`. Only those two cases changed; the complete diff is in `test-edits.diff`.

- Renamed “ready: one card, no kicker, every line with no cap and no footer” to “ready: one card, the kicker row, every line with no cap and no footer”. Replaced `expect(card().querySelector('.team-request-kicker')).toBeNull();` with `expect(card().querySelectorAll('.team-request-kicker')).toHaveLength(1);`. Replaced `expect(card().firstElementChild?.className).toContain('team-s4-act--first');` with `expect(card().firstElementChild?.className).toBe('team-request-kicker');` and `expect(card().children[1]?.className).toContain('team-s4-act--first');`. Reason: §3 adds the kicker before the first activity line; the uncapped-line and no-footer assertions remain.
- In “the compact short-name variant of your own never-posted line uses the self wording too”, changed `expect(shown('eve')).toBe("Hasn't posted as Royal Example yet");` to `expect(shown('eve')).toBe("Hasn't posted as Royal Example yet · Review access");`. Reason: this existing stale editor fixture qualifies for §2's link. The self assertion and fixture remain unchanged.

No test was deleted or rewritten. `brief186.test.tsx` remains 25 cases, with one authorised rename. New `brief187.test.tsx`: 20 cases; reverse-patching the implementation produces 12 failures and eight passes, recorded in `mutation.txt`.

## Tests
Commands: `bunx vitest run <focused files> --maxWorkers=2 --reporter=json`; `bunx vitest related --run <changed files> --maxWorkers=2 --reporter=json --outputFile=/tmp/b187-related.json`; `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b187-sN.json`. Focused filenames are recorded in `focused.json`. Related scope: `teamList.ts`, `TeamListSection.tsx`, `BusinessActivityPage.tsx`, English and en-XA common locale files, `brief186.test.tsx` and `brief187.test.tsx`.

| Run | Passed / executed | Files | Commit |
|---|---|---|---|
| Focused | 191 / 191 | 11 | d4caf7ca0a |
| Related | 8,110 / 8,110 | 548 | adb3bff5c7 |
| Shard 1 | 3,310 / 3,310 | 286 | 8c181dd6fd |
| Shard 2 | 3,442 / 3,442 | 286 | 570371dbf3 |
| Shard 3 | 3,638 / 3,638 | 286 | 90c52b1058 |
| Shard 4 | 3,699 / 3,699 | 286 | dfbc439706 |

Full suite: **14,069 tests / 1,143 files → 14,089 tests / 1,144 files**. Sole count delta: `src/test/brief187.test.tsx`, 0 → 20. Every existing file's count is identical to Brief 186; the only existing name difference is the authorised `brief186.test.tsx` rename above. No duplicate files occur across the four shards. Full by-name reconciliation is in `reconciliation.json`. Each shard result was committed separately before the next began.

Typecheck: `oj typecheck -b --noEmit`, exit 0, recorded during implementation. No source changed during this test/report continuation. No SQL, migration, deployment or publishing.

## Run chronology
Brief 187 was held until Ben authorised both conflicting test edits. Its implementation and focused checks were committed before Brief 186's remaining checks completed. Brief 186's accepted related and full-suite runs used its isolated implementation copy; Brief 187's related and four quarters ran in the current project after Brief 186's report was saved. All accepted runs passed without an unexpected test failure.

## Readings and not checked
- Ben states that joining the team no longer counts as activity in `get_business_team_activity`, and that `get_business_team_feed` returns the last 90 days, up to 200 events. These are supplied server facts, not definitions inspected here; no SQL was run.
- No signed-in preview or phone verification was performed. Live server readback and on-device fitting remain unverified.