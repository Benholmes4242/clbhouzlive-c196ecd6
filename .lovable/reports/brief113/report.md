# Brief 113 — coaching periods

**Status: verification in progress.** Shards 1, 2 rerun and 3 passed cleanly; shard 4 is running alone. This is not a final passing report.

## Baseline and contract

Baseline: Brief 112 full-run report commit `9597689bd4`: **12,209 tests / 1,062 files**. Expected final inventory: **12,285 / 1,063**, solely `src/test/coach113.test.tsx` (+76 cases / +1 file); final reconciliation pending.

Ben ran the Brief 113 SQL manually and reported `BRIEF 113 SQL OK`. No SQL or migration was written or executed. The implementation uses the supplied whole-month requested/proposed period fields, `period_set`, current/past links, `name_coach`/`coach_add_golfer` date arguments, propose/respond/cancel date RPCs, expanded requests/golfer/results payloads, and dated coach notifications. The server remains authoritative for permissions, overlap, confirmed periods and measurement; malformed reads suppress dependent display. `feed_config` and `round_pool_cap` are unchanged.

## Delivered scope

Shared month/year picker and rules; current and past naming/add-golfer flows; handicap-history preview; overlap/error handling; manage/change-date/cancel flows; legacy-link date prompt; combined requests/date-change waiting list; former-golfer summaries; whole-period results and years chart; guest results with separate cache identity and hidden-result protection; dated Activity responses and routing. Owner lead follows Ben's per-state ruling, including zero-former omission, singular wording and business-page voice. Hero figures stay current-coached and average change.

### Approved owner-lead state ruling

- Waiting requests/date changes: "{coached} golfers now, {former} more over the years, and {k} waiting for you."
- None waiting, results visible: "{coached} golfers now and {former} former. Everyone who visits your profile sees these results."
- None waiting, results hidden: "{coached} golfers now and {former} former. Your results are hidden from visitors."
- With former zero, omit that part and retain the Brief 108/109 wording ("{coached} golfers. Everyone who visits your profile sees these results." / "… and {k} waiting for you."). Singular forms are "1 golfer" and "1 former"; business-team voice substitutes "your page" where Brief 109 already does.

## Approved app-only guard

At `BusinessCoachCards.tsx:42`, `?.scrollIntoView({…})` became `?.scrollIntoView?.({…})`; selector `[data-coach-results]`, smooth behavior and start alignment are unchanged. Results now render for every viewer (Brief 113 4a), giving cb112's coach-tile case a real results element in jsdom, where the method is absent. No test changed for this fix. Commit `ad6a10e582`; cb112 alone **38/38**, exit 0 and no unhandled errors. Automatic preview build status: `build OK`.

The original stopped shard 2 remains saved: 3,010 passing assertions but exit 1 with two uncaught scroll-method errors, **not counted as a clean pass**. Full error evidence and chronology: [stop report](stop-report.md).

## Files added or changed

Compared with baseline (report/evidence files excluded):

```text
M	src/components/profile/overview/ProfileOverviewTab.tsx
M	src/features/activity-v2/components/LedgerRow.tsx
M	src/features/activity-v2/components/ledgerKinds.tsx
M	src/features/activity-v2/utils/activityLinks.ts
M	src/features/coach/AddGolferSheet.tsx
M	src/features/coach/BusinessCoachCards.tsx
M	src/features/coach/CoachActivityBody.tsx
M	src/features/coach/CoachActivityResponse.tsx
M	src/features/coach/CoachGolferSheet.tsx
A	src/features/coach/CoachPeriodPicker.tsx
M	src/features/coach/CoachSheets.tsx
M	src/features/coach/CoachingSection.tsx
M	src/features/coach/coach.css
A	src/features/coach/coachPeriodRules.ts
M	src/features/coach/coaching108Rules.ts
M	src/features/coach/contracts.ts
M	src/features/coach/hooks.ts
M	src/features/coach/readNormalization.ts
M	src/features/coach/requestHooks.ts
M	src/integrations/supabase/types.ts
M	src/test/brief60CoachPros.test.tsx
M	src/test/cb116NameCoach.test.tsx
M	src/test/coach108.test.tsx
A	src/test/coach113.test.tsx
M	supabase/functions/_shared/notifRoute.ts
```

## Existing-test authorisations

[Complete authorised ledger with old assertions quoted](authorised-test-ledger.md). Existing counts stay coach108 **67 → 67**, cb116NameCoach **44 → 44**, brief60CoachPros **8 → 8**. One existing case renamed/reworked: `signed-out has no section or reads` → `signed-out sees results but no personal reads`, to match guest results and exclude personal reads/cards. No existing case deleted. Eleven naming/adding cases gained the approved send click; five approved expected arguments gained dynamic month starts (two Brief 60 checks and three exact-object checks). No buttonBaseClassGuard KNOWN entry added.

New `coach113` retains 76 cases. Earlier corrections were confined to this new file; existing edits were only those explicitly authorised after stop reports.

Historical failures and each approved resolution are consolidated in [failure history](failure-history.md), with the initial twelve cases' exact runner messages preserved in [JSON](failure-history.json). The original shard 2's two identical uncaught exceptions remain in its complete log. The three subsequent expected-object failures are quoted from the contemporary stop report; their original rerun stderr was not retained, and no replacement error text is invented. No app or test code changed after the 17:14 final-report-only instruction.

## Individually run focused files

Each file ran on its own with `bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=<evidence path>` (actual file extension is recorded in its JSON). The three authorised existing files were rerun individually; cb112 was rerun individually after the guard. JSON evidence is under `focused/` and `rerun/`.

| File stem | Latest passed / executed | Failed |
|---|---:|---:|
| brief59EditProfile | 16 / 16 | 0 |
| brief60CoachPros | 8 / 8 | 0 |
| brief62CoachRowMedia | 7 / 7 | 0 |
| businessProfile110 | 126 / 126 | 0 |
| buttonBaseClassGuard | 2 / 2 | 0 |
| cb112BusinessHero | 38 / 38 | 0 |
| cb116NameCoach | 44 / 44 | 0 |
| coach108 | 67 / 67 | 0 |
| coach109 | 52 / 52 | 0 |
| coach113 | 76 / 76 | 0 |
| cr2CreatorProfile | 13 / 13 | 0 |
| ep1EditProfile | 14 / 14 | 0 |
| ep3EditProfileGolf | 26 / 26 | 0 |
| ep52SheetsCropperCoach | 8 / 8 | 0 |
| ep5Completion | 39 / 39 | 0 |
| fixProfileCompare1 | 6 / 6 | 0 |
| fixProfileCompare1Close | 1 / 1 | 0 |
| heroConnectExample | 16 / 16 | 0 |
| heroConnectPanel | 5 / 5 | 0 |
| hh3EntryGate | 3 / 3 | 0 |
| proLabelCoverage | 73 / 73 | 0 |
| proOwnerClubs | 4 / 4 | 0 |
| proProfileOwnerMenu | 4 / 4 | 0 |
| proResultsSwitchPage | 2 / 2 | 0 |
| proStatusSurfaceCoverage | 13 / 13 | 0 |
| profile104 | 4 / 4 | 0 |
| profile98 | 20 / 20 | 0 |
| profileBioFull | 6 / 6 | 0 |
| wagrProfileLinePage | 1 / 1 | 0 |

Focused assertion total: **694 / 694 across 29 files**. This is not the full-suite total.

## Full-suite evidence

Commands use `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=<shard JSON>`; each shard runs in a separate call, sequentially. A pass requires **exit 0 and no unhandled errors**, not merely JSON success or passing assertions.

Ben's 17:14 UTC instruction replaces the earlier mid-run stop rule for this verification: finish all remaining shards even if assertions fail or unhandled errors occur, record every exact error and proposed fix together, and change no app or test code. The consolidated final report is the only stop. The existing shard 2 rerun continues as started; it is not duplicated.

| Shard | Assertions / files | Outcome | Evidence commit |
|---|---|---|---|
| 1 | 2,989 / 266 | Exit 0, accepted | `f21d9baff7` |
| 2 original | 3,010 / 266 | Exit 1, two unhandled errors; rejected | `9a4635c5fc` |
| 2 rerun | 3,010 / 266 | Exit 0, no unhandled errors, accepted | `c1ec046a45` |
| 3 | 3,118 / 266 | Exit 0, no unhandled errors, accepted | `798d577b54` |
| 4 | Pending | Running alone | Pending |

Partial per-file evidence: [partial reconciliation](full-suite/partial-reconciliation.json); final all-file reconciliation pending. Shard membership may shift when a new test file is added, so comparison is against the complete baseline file map, not just same-numbered shards.

## Preview evidence and limits

Real preview opened at `/` in fresh, signed-out browsers at 320×844 and 390×844, redirected to `/auth`; screenshots were visually reviewed. Both have no horizontal overflow and no browser page errors. They show the auth barrier, **not verified coaching-period screens or signed-in profile layouts**. No fabricated session or guest account was minted.

- [320px screenshot](preview/preview-320.png)
- [390px screenshot](preview/preview-390.png)
- [Observed URLs, text, errors and overflow](preview/observations.json)

Signed-in coaching confirmation, live RPC mutation/readback and exact mock-state geometry remain unverified here because the preview lacks a usable signed-in session. Isolated tests do not substitute for live readback.

## Release

No edge function deployment or app publishing performed for Brief 113. `process-push-queue/index.ts` imports the changed `_shared/notifRoute.ts`, so **process-push-queue needs deployment to ship the new coach_dates push destinations**. That deployment was not requested or performed here; deployed notification handling has not been verified. No other importing edge-function entrypoint was found in the source audit.

## Report commit

Pending final reconciliation and accepted shards 2–4. The final commit hash will be supplied in the closing summary (a commit cannot embed its own hash).
