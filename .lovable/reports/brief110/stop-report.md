# Brief 110 — current report: stopped at full-suite shard 3

**The app and focused verification are complete; full-suite verification is NOT complete.** Two unexpected failures require Ben's ruling. No failed test was edited or rerun; shard 4 did not run. Nothing published or deployed; no SQL or migration, no feed_config change, no buttonBaseClassGuard KNOWN additions.

## Results and exact commands

Baseline: **12,055 tests / 1,058 files**, latest committed full run in Brief 109 (`d56659bfa3`). No intervening full-run baseline was adopted.

Every focused file ran individually with `bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/<file>.json`. Latest passing evidence covers **781/781 tests in 43 distinct files**; `focused-summary.csv` names each file. This total excludes superseded failed attempts, which remain archived.

Full commands: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-N.json` (N = 1, 2, 3).

| Shard | Passed | Failed | Executed | Files | Evidence commit |
|---|---:|---:|---:|---:|---|
| 1 | 2,934 | 0 | 2,934 | 265 | `c1b7440426` |
| 2 | 2,981 | 0 | 2,981 | 265 | JSON in `c1b7440426`; log in `ec3550bee2` |
| 3 | 3,100 | 2 | 3,102 | 265 | `234645b20f` |
| 4 | — | — | Not run: stop rule | — | — |

**Partial executed total: 9,015 passed / 2 failed / 9,017 executed across 795 files.** A passing full-suite after-total cannot be claimed. Expected complete scope is **12,181 / 1,059**, solely +126/+1 from `src/test/businessProfile110.test.tsx`; all executed baseline files retain their counts. `partial-per-file-reconciliation.csv` names every baseline/new file; 264 baseline files are explicitly not executed, not deleted. No existing case was deleted.

Orchestration disclosure: the earlier turn started shards in one sequential shell loop rather than one call per shard. The first two commit attempts rejected ignored logs; those logs were explicitly staged and saved above (the already-staged shard-2 JSON landed with shard 1). The outer loop alone was paused while shard 3 finished uninterrupted, then terminated before shard 4. The task's signal-15 end notice is outer-loop termination, not an interrupted shard-3 test; shard-3 JSON and its complete runner summary show both failures. No shard ran concurrently.

## Exact unexpected failures

### `src/test/brief18EyebrowInk.test.tsx` — every Part 1 eyebrow declaration computes to rgb(248, 250, 252)

```text
AssertionError: src/components/business/BusinessFollowersCard.tsx [business.followers.kicker] is found exactly once: expected +0 to be 1 // Object.is equality
    at /dev-server/src/test/brief18EyebrowInk.test.tsx:180:68
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runFiles (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1787:3)
```

### `src/test/businessHeadingCanon.test.tsx` — Brief 12 close-out a remaining card eyebrow (followers) takes SECTION_EYEBROW at 11px / 0.16em

```text
AssertionError: expected '/**\n * CB115 — "Their followers" for…' to match /<span style=\{\{ \.\.\.SECTION_EYEBRO…/
    at /dev-server/src/test/businessHeadingCanon.test.tsx:78:71
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## Proposed corrections — NOT applied

1. `brief18EyebrowInk.test.tsx:180:68`: section 5 now uses `<Head86 kicker={t('business.followers.kicker', ...)} ... />`, so the fixture's old local inline-colour locator finds zero declarations. Section 4's Nearby entry uses the same moved ownership and should be covered in the same narrowly authorised locator update, not removed. Proposed test/fixture update: retain the 101-site inventory, the exactly-one/resolved-colour checks and the `rgb(248, 250, 252)` assertion, but explicitly follow these two Head86 consumers to their real scoped `.ov48-kicker` CSS. No other site or assertion change.
2. Source tracing also shows the shared `.ov48-kicker` currently inherits `--ov48-soft: rgba(248,250,252,.7)`; the non-club scope supplies no colour override. Proposed APP-only correction: set `.biz110-section .ov48-kicker` to the existing `--biz110-ink` token (opaque #F8FAFC), scoped only to Brief 110 sections. This preserves the standing ink rule without restoring the obsolete inline span or changing club/shared headings. No colour fix has been applied after the stop.
3. `businessHeadingCanon.test.tsx:78:71`: section 5 intentionally replaces the inline `<span style={{ ...SECTION_EYEBROW, color: T.ink }}>` with Head86. Proposed test-only change to this one case: retain its `[11, '0.16em']` token assertion, replace only the obsolete inline-span regex with assertions for the actual Head86 use and canonical kicker 11px/700/.16em ownership; name the case for the shared heading. All 12 cases stay. No app restoration to the old heading.

These require an explicit ruling before any edit or further test run. The colour concern is source-traced, not a claimed authenticated browser measurement.

## Authorised follow-ups completed

- cb107's sole non-club case, **“a non-club adds Visiting contacts with no tabs; From {name} follows Visiting”**: old hero lookup `'[data-club-hero]'` became `'[data-biz110-hero]'`; old `fireEvent.click(within(hero).getByRole('button', { name: 'Book' }))` became a click on `'[data-biz110-action="business"]'`. Reason: Brief 110 replaced only the non-club hero. Every URL, Website, tab/About and feed-after-Visiting assertion, the name and all 22 cases remain unchanged; **22/22 pass**. Recorded in ledger and committed `f48f08ff42`.
- The cb103 fixture proposal was rejected and never applied. Its original 24 cases pass unchanged after the approved APP correction making the business's own action public; Follow and Message still require sign-in.
- `businessProfile110` remains 126/126 after moving only its business-entry sign-in assumption into the approved public-booking case. All seven ruled non-club files retain counts 38/20/19/16/22/37/16 and pass. cb117 remained APP-only, with no test edit.
- The 63-case ruling and old assertion blocks are preserved in `authorised-case-ledger.md`; the original combined 105-pass/63-fail stop, exact logs and subsequent resolved stops remain below as historical evidence, not current status.

## Added and changed files

A = added, M = modified against the baseline:

```text
M	AGENTS.md
M	roadmap.md
M	src/components/business/BusinessFollowersCard.tsx
M	src/components/business/BusinessMentionsRail.tsx
M	src/components/business/BusinessNearbyCourses.tsx
M	src/components/business/BusinessYouCard.tsx
M	src/components/business/ClubFromTheClub.tsx
M	src/components/business/ClubVisiting.tsx
M	src/components/business/businessMentions.css
A	src/components/business/hero/BusinessProfileHero.tsx
M	src/components/business/verification/evidenceLine.ts
M	src/components/business/verification/useVerificationEvidence.ts
M	src/components/posts-tab/PostsTabContent.tsx
M	src/components/profile/hero/ProfileCoverBand.tsx
A	src/components/skeletons/BusinessProfileSkeleton.tsx
M	src/index.css
A	src/lib/business/businessFormat.ts
M	src/pages/BusinessProfilePage.tsx
A	src/test/businessProfile110.test.tsx
M	src/test/cb107ClubVisiting.test.tsx
M	src/test/cb112BusinessHero.test.tsx
M	src/test/cb113BusinessYouCard.test.tsx
M	src/test/cb114BusinessNearby.test.tsx
M	src/test/cb115BusinessFollowers.test.tsx
M	src/test/cb118BusinessVisiting.test.tsx
M	src/test/cb119BusinessPosts.test.tsx
```

Existing edited test files are exactly cb107, cb112, cb113, cb114, cb115, cb118 and cb119, only under their recorded rulings. Their old assertion blocks/reasons are in the ledger; no case retired/deleted. `brief18EyebrowInk`, its fixture and `businessHeadingCanon` remain untouched.

## Preview and remaining limitations

Earlier 320×844/390×844 captures show the new loading skeleton. Fresh captures in `screenshots/final/` show the settled `/business/mastergolf` business-not-found state at both widths, no page errors and no horizontal overflow. Signed-in verification is unavailable: the session tool refuses to mint a token for this user-managed Supabase backend. Business content, the narrow Message menu, bio expansion, Follow/Message, team controls and live readback are **not verified**. No fabricated fixture is represented as real preview evidence.

Latest harness entry: **build OK, 2026-12-06 11:55:25 UTC**. No manual app build/typecheck run. Pending: the exact ruling above, failed focused files, remaining shard/full reconciliation and signed-in real-page verification. This is the current stop report, not a completion claim.

---

# Historical reports and resolved stops

The remainder is archived chronology; its pending statements are superseded by the current status above.

