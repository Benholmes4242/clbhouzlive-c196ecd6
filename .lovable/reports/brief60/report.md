# Brief 60 — Find your coach includes verified teaching pros

Status: CLOSED under final rulings; authorized fixture fix and focused checks passed. Phone evidence remains Ben-owned and does not block closeout.

## Historical stops — resolved by rulings 14–18
1. `src/test/cb116NameCoach.test.tsx:16` — typecheck TS2305 on the removed `searchCoachBusinesses` import. FIXED after a platform build-error instruction: the unused name was removed from the import. No assertion changed.
2. `src/test/cb116NameCoach.test.tsx:70` "edit not-set opens find and exact category-filtered search opens name sheet". It asserts the direct business_accounts query:
   `expect(state.filters).toContainEqual(['eq',['is_deleted',false]]); expect(state.filters).toContainEqual(['in',['category',['Golf Academy','Coach / Instructor']]]); expect(state.filters).toContainEqual(['limit',[20]]);`
   and seeds results through `state.search` on `from()`. Fails: the result never appears because the search now goes through `rpc('search_coaches')`.
3. `src/test/brief59EditProfile.test.tsx` "Coach and Golf Academy results render a subtitle that is not the key" (Brief 59 §3.3, added this session, not yet accepted). Its supabase mock serves results from `from().limit()`, so after §2.1 no result renders.
The latest rulings approve and apply these changes: in (1) drop `searchCoachBusinesses` from the import. In (2) seed `search_coaches` in the rpc mock and replace the three filter assertions with `['search_coaches', { p_query: 'Kes' }]`. In (3) serve the two rows as `search_coaches` rpc data (kind 'business', subtitle = category). The structural assertions stay the same.
Brief 59 ep3:55 is also resolved by ruling 11.

## Done
- §1 contracts: `CoachCandidate`, `CoachTarget`. MemberCoach/MyCoach have `kind`, `coach_user_id` and `business_id: string | null`. `kind` and `coach_user_id` are typed optional so existing fixtures still compile; the server always returns them. Added `coachId` and `coachRoute`.
- §2 `searchCoaches` calls `search_coaches({ p_query })` through coachRpc. Query key is `['coach-search', trimmed]`. The direct table read is gone. Rows keep their layout. Pro names go through InlineProMemberName, where PRO takes precedence over the tick. Pro subtitle is `coach.teachingPro` (· club when set); business subtitle uses the Brief 59 keys. Server order is kept. `name_coach` sends exactly one id. Switching line and titles use candidate.name.
- §2.3 searchEmptyBody: updated in en only. de/en-XA/es/ja/ko have no such key, so nothing was added there.
- §3 useInvalidateCoach takes the new and old coach ids. Name, options and stop all pass `coachId`. stop_coach and set_coach_options arguments are unchanged. CoachProfileLine: a business keeps "Coached at" and the business route. A pro shows `coach.coachedBy` + name + PRO badge and goes to `/profile/{slug||id}`. Both use the 18px squircle. New keys were added to all six locales.

## §1.4 readers
- `BusinessYouCard.tsx:160` `coachQuery.data?.business_id === business.id`: a pro's null never matches a business. Correct.
- `BusinessCoachCards.tsx:17` BusinessCoachInvite: the same comparison, correct as is.
- `EditProfileCompletion.tsx:20`: reads only `!!coach.data`.
- `CoachSheets.tsx` CoachManageSheet/YourCoachRow: name and logo_url. Invalidation now uses coachId (was business_id).
- `copy.ts` coachSentences: started_at/index/change only.
- `CoachProfileLine`: now routes through coachRoute.

## Tests
New `src/test/brief60CoachPros.test.tsx`: 8 tests, all pass. Focused coach/edit-profile runs: the three failures above, everything else green.
Baseline 11,090 / 987. With Brief 59 (+16/+1) and 60 (+8/+1), expected 11,114 / 989 once the stops are resolved. Not yet run.

## Screenshots
Delegated to Ben under ruling 20: Thomas search, mixed T results, pro naming sheet and member Coached by line. Exact 390px list in ../brief58-60-rulings/report.md.

## Final authorized test edits
- cb116 `edit not-set opens find and exact category-filtered search opens name sheet`: search_coaches mock now serves the Kestrel business candidate. Replaced exactly `expect(state.filters).toContainEqual(['eq',['is_deleted',false]])`, `expect(state.filters).toContainEqual(['in',['category',['Golf Academy','Coach / Instructor']]])`, and `expect(state.filters).toContainEqual(['limit',[20]])` with `expect(state.calls).toContainEqual(['search_coaches', { p_query: 'Kes' }])`. Reason: ruling 14 makes server search authoritative. All other assertions remain unchanged; the case name remains unchanged.
- cb116 import: removed only `searchCoachBusinesses`; accepted by ruling 16. No assertion change.
- brief59 coach subtitle test now gets the same two rows through search_coaches (ruling 15); both structural subtitle assertions remain unchanged. Its additional-club confirmation helper separately changes the button selector under ruling 13, documented in the 59 report.
- English-only empty-state key and optional kind/coach_user_id accepted by rulings 17/18; no new change.
No tests deleted or renamed. brief60CoachPros remains +8/+1. The 59+60 intermediate 11,114/989 projection was based on the earlier handoff's 11,090; the actual final suite is reconciled from the specifically requested 11,054/981 baseline in ../brief58-60-rulings/report.md.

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

No four-shard rerun or screenshot capture was attempted, per Ben's latest instruction. The earlier shard-1 failure is retained as history, now resolved by the authorized mock fix and focused run. Briefs **58, 59 and 60 are CLOSED for implementation, tests and reports** under the final ruling; absent phone captures do not block closeout. Ben owns signed-in phone and real-device pinch validation. No real push receipt, live server-definition verification or physical-device gesture result is claimed. No push/notification/queue rows were generated for testing. Protected global-list readers and MediaPreviewViewer/touch-action rules were not changed.

Preview build signal: `2026-11-29T23:08:32Z: build OK`; `git diff --check` passed. Preview telemetry also contains an earlier module-load error (`TypeError: Importing a module script failed`, Vite dependency chunk); this test-only closeout does not establish a live-browser resolution and no screenshot/browser capture was attempted. No SQL, migrations, application source edits, deployments or protected configuration changes occurred in this closeout.
