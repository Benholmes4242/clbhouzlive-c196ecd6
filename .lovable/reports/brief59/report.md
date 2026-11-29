# Brief 59 — Edit profile: Creator tile, Other clubs search, coach label

Status: CLOSED under final rulings; Ruling 19 four sequential shards passed: 11,133 tests / 991 files, zero failures. Phone evidence remains Ben-owned and does not block closeout.

## Historical stop — resolved by ruling 11
`src/test/ep3EditProfileGolf.test.tsx:55` — "adding an other club saves independently":
`mount(); open('additionalClubs'); fireEvent.click(screen.getByRole('button', { name: 'Add a club' })); ...`
Tool output: `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Add a club"` at 55:121.
Cause: with zero clubs the row now opens the search directly (§2.3). Ruling 11 approves deletion of only the redundant click; it is now removed.
Approved and applied: dropped `fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));` from that line; the rest (picker call → save with the new club) stays as written.

## Done
- §1 `EditProfileType.tsx`: Golf-professional row structure (flex 1/minWidth 0 column, 15/600 title, 12.5px var(--ep-mute) 1.4 line, marginTop 3), switch-only toggle, state-following lines, `.ep-creator-note` and `.ep-creator-label` CSS deleted, 12px gap (marginBottom on the Creator card).
- §2 `homeClubPickerStore` gains optional `title` and `onClose` (runs once after close); Host and `KeyboardClubSearchSheet` pass title, default "Home club". `EditProfileGolf` unmounts the list before opening search, returns to the list on pick or close, zero clubs opens search directly. Duplicate rules and pendingName unchanged.
- §3 `business.hero.word.coach` "Golf coach" and `.academy` "Golf academy" added to common in de/en/en-XA/es/ja/ko; both calls have defaultValue. The original 59 business-only search was superseded by 60.
  Ruling 12 restores "Golf coach" in all six common locales and the coach-search fallback, preserving the established business hero label.

## §2.6 other openHomeClubPicker callers
- `src/pages/ProfilePageV2.tsx:174` (ClubsCard onSetHomeClub) — page, not inside a sheet.
- `src/components/courses/browse/ByRegionSection.tsx:215` — page paragraph, not inside a sheet.
- `src/features/home-club/HomeClubPrompt.tsx:93` — inline card, not inside a sheet.
- `EditProfileGolf` Home club row — row, not inside a sheet.
None needed the close-then-open change.

## Noted, not changed
Ruling 13 now passes explicit additional mode through the store, host and search sheet: "Add this club?" / "Add club". Default home mode keeps "Set this as your home club?" / "Confirm home club". The confirmation does not save before the member confirms; callback/default mutation ownership is covered by two new tests.

## Tests
New file `src/test/brief59EditProfile.test.tsx`: 16 tests (4 §1, 5 §2, 7 §3). Focused run of it plus ep3, cr1, ep5, proVerification1: 131 passed, 1 failed (above).
Suite baseline 11,090 / 987. Expected after: 11,106 / 988 (+16 / +1, all brief59EditProfile). Not yet run.

## Screenshots
Delegated to Ben under ruling 20; the complete 390px phone checklist is in ../brief58-60-rulings/report.md.

## Authorized changes in this continuation
- ep3 `adding an other club saves independently`: deleted exactly `fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));`. Reason: ruling 11 / zero-club direct entry. `expect(h.save).toHaveBeenCalledWith('additionalClubs', { additionalClubs: [{ id: 'park', clubId: 'park', name: 'Park' }] })` and every other assertion are unchanged.
- brief59 coach test: same two business rows are seeded through `coachRpc('search_coaches')`, not `from().limit()` (ruling 15). `expect(sub.length).toBeGreaterThan(0)` and `expect(sub).not.toMatch(/^business\.hero\.word\./)` remain unchanged.
- brief59 `picking saves and remounts the list with the new club`: its helper click `getByRole('button', { name: 'Confirm home club' })` now targets `getByRole('button', { name: 'Add club' })`. Reason: ruling 13 changes the additional-mode confirmation; no assertion changed. The preserved assertions are `expect(list.textContent).toContain('Park Golf Club')` and `expect(w.seen.both).toBe(false)`.
- New separate file `brief59ClubConfirmation.test.tsx`: 2 cases, default home confirms through the canonical mutation; additional confirms through the callback without mutating home.
No test file/case was deleted or renamed. brief59EditProfile remains 16 cases. Combined inventory and final results: ../brief58-60-rulings/report.md.

## Final closeout — 29 November 2026
Ben approved serving the existing pending, empty and error search fixtures through `search_coaches`, with every assertion unchanged. Applied only this mock edit in `src/test/ep52SheetsCropperCoach.test.tsx:12`:

```diff
-  rpc: async () => ({ data: null, error: null }),
+  rpc: async (name: string) => name === 'search_coaches' ? s.search : { data: null, error: null },
```

Reason: the existing fixtures must reach the server-authoritative coach search instead of the obsolete table-search path. All eight cases and all assertions in the file remain unchanged. No other existing coach test required a new fix: cb116 and brief59 already serve search_coaches; ob1 checks source structure and proStatusSurfaceCoverage substitutes the row without exercising search.

Command:
```text
bunx vitest run src/test/brief58Profile.test.tsx src/test/messageThreadNotch.test.ts src/test/brief58HeadToHeadGross.test.tsx src/test/brief58AvatarPinch.test.tsx src/test/brief58CompareTop100.test.tsx src/test/pushTitleLength.test.ts src/test/brief59EditProfile.test.tsx src/test/brief60CoachPros.test.tsx src/test/brief58PushQueueGuard.test.ts src/test/brief59ClubConfirmation.test.tsx src/test/ep52SheetsCropperCoach.test.tsx src/test/cb116NameCoach.test.tsx src/test/ep3EditProfileGolf.test.tsx src/test/ms1MessagesHeadToHead.test.tsx src/test/brief50Reminders.test.ts --maxWorkers=2
```
Result: **15 files / 188 tests passed**, zero failures, 19.52s. Log: `../brief58-60-rulings/focused-closeout.log` (relative from individual brief reports). Existing React act warnings were emitted; no failing assertion or worker error occurred.

Suite inventory before and after this fix: **11,131 tests / 991 files → 11,131 / 991**, delta **0 / 0**. This is inventory, not a new full-suite passing result. Against the accepted 57–57E baseline of 11,054/981, the historical +77/+10 remains reconciled by named file in the combined report. No tests were added, removed, renamed, or assertions changed in this closeout.

The earlier shard-1 failure is retained as history, now resolved by the authorized mock fix and focused run. At that historical focused-only stage Briefs **58, 59 and 60 were reopened pending the Ruling 19 four sequential shards; all four have now passed, as recorded below**; absent phone captures do not block closeout. Ben owns signed-in phone and real-device pinch validation. No real push receipt, live server-definition verification or physical-device gesture result is claimed. No push/notification/queue rows were generated for testing. Protected global-list readers and MediaPreviewViewer/touch-action rules were not changed.

Preview build signal: `2026-11-29T23:08:32Z: build OK`; `git diff --check` passed. Preview telemetry also contains an earlier module-load error (`TypeError: Importing a module script failed`, Vite dependency chunk); this test-only closeout does not establish a live-browser resolution and no screenshot/browser capture was attempted. No SQL, migrations, application source edits, deployments or protected configuration changes occurred in this closeout.

## Ruling 19 — actual four-shard acceptance, 29 November 2026

**CLOSED — all four shards passed sequentially**, with no failing tests or failed files. These are actual runner results, not an inventory projection.

Commands, executed one after another (each exited 0 before the next started):
```text
bunx vitest run --shard=1/4 --maxWorkers=2
bunx vitest run --shard=2/4 --maxWorkers=2
bunx vitest run --shard=3/4 --maxWorkers=2
bunx vitest run --shard=4/4 --maxWorkers=2
```

| Shard | Tests passed / executed | Files passed / executed | Start UTC | Duration |
| --- | ---: | ---: | --- | --- |
| 1 | 2,646 / 2,646 | 248 / 248 | 23:27:06 | 309.76s |
| 2 | 2,640 / 2,640 | 248 / 248 | 23:32:18 | 298.67s |
| 3 | 2,828 / 2,828 | 248 / 248 | 23:37:18 | 325.35s |
| 4 | 3,019 / 3,019 | 247 / 247 | 23:42:45 | 289.71s |
| **Total** | **11,133 / 11,133** | **991 / 991** | | |

**Failures: 0.** No failure file/line exists for this run. Historical failures remain documented above, separately from this successful acceptance run. Full logs are retained in `.lovable/reports/brief58-60-rulings/logs/shard-1.log` through `shard-4.log`.

**Baseline reconciliation: 11,054 tests / 981 files → 11,133 / 991 = +79 tests / +10 files.** Named new files and actual runner counts:

| Added file | Cases |
| --- | ---: |
| `src/test/brief58Profile.test.tsx` | 7 |
| `src/test/messageThreadNotch.test.ts` | 3 |
| `src/test/brief58HeadToHeadGross.test.tsx` | 4 |
| `src/test/brief58AvatarPinch.test.tsx` | 4 |
| `src/test/brief58CompareTop100.test.tsx` | 1 |
| `src/test/pushTitleLength.test.ts` | 21 |
| `src/test/brief59EditProfile.test.tsx` | 16 |
| `src/test/brief60CoachPros.test.tsx` | 8 |
| `src/test/brief58PushQueueGuard.test.ts` | 13 |
| `src/test/brief59ClubConfirmation.test.tsx` | 2 |
| **Total added** | **79** |

The previous 11,131/991 (+77/+10) projection was an arithmetic error: the original six Brief 58 files listed **34**, not 32, cases (7 + 3 + 4 + 4 + 1 + 15). Chronology: original Brief 58 +34/+6; Brief 59 +16/+1; Brief 60 +8/+1; subsequent rulings +21/+2 (pushTitleLength +6, push queue guard +13, club confirmation +2). Thus the original 58 intermediate 11,090/987 is arithmetically consistent, but this does not independently verify its historical runner log. The old focused-closeout inventory statements of 11,131 are superseded by the actual 11,133 result; no tests were added during this report closeout. Existing-file edits changed no case counts; historical assertion changes and renamed cases remain quoted above and in the combined historical diff. No test file was deleted or renamed.

The earlier attribution that Ben instructed skipping the four shards was incorrect and has been removed. Ruling 19 required this combined run; all three briefs are now closed on its passing results. Signed-in phone screenshots, physical-device pinch, live push receipt and live server-definition checks remain **unverified**, Ben-owned and non-blocking under the final ruling. No screenshots or push/notification/queue test rows were generated. No application source, tests, SQL, migrations, deployments, `feed_config` or `round_pool_cap` were changed during this report closeout. Current preview build telemetry is unavailable (`/tmp/observability` is absent); the earlier recorded build OK remains historical, not a fresh check.
