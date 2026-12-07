# Brief 116 — final test report

Date: 7 December 2026

Baseline from Brief 115: **12,375 tests / 1,065 files** at report commit `c7ca5dc14a`.

## Final result — all four shards passed

**12,413 tests passed across 1,066 unique files; zero failed, skipped or pending tests.** The complete file-by-file comparison against the retained Brief 115 baseline confirms exactly one inventory change: `src/test/profileOnly116.test.tsx`, **+38 tests / +1 file**. All **1,065 existing files retain their baseline test counts**; no test file was deleted or renamed.

The requested affected-file gate passed **1,211/1,211 tests in 51 files** after the approved corrections. Every approved test/mock correction and its exact before/after is retained in `authorised-case-ledger.md`; every file's case count remained unchanged. The shared-router correction left the 92-case parity test untouched.

| Sequential shard | Passing tests | Passing files | Evidence commit |
|---|---:|---:|---|
| 1/4 | 3,018 | 267 | `9492c06a46` |
| 2/4 | 3,041 | 267 | `bf930a159f` |
| 3/4 | 3,159 | 267 | `8a847ca9fc` |
| 4/4 | 3,195 | 265 | `5b6cd096f9` |
| **Total** | **12,413** | **1,066** | |

Each shard ran once for this final suite, sequentially with two workers, in one execution call per shard. No unexpected failure occurred and no source or test changed between shards. Shard 4 resumed after the conversation pause without rerunning shards 1–3.

Exact commands, in execution order:

```sh
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief116/full-suite/shard-1.json
bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief116/full-suite/shard-2.json
bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief116/full-suite/shard-3.json
bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief116/full-suite/shard-4.json
```

Evidence is retained in `full-suite/shard-{1,2,3,4}.json`, matching `.log`, `-summary.json` and `-reconciliation.csv` files. `full-suite/reconciliation-all-files.csv` names every baseline/current file and its count delta; `full-suite/after-by-file.json` is the final 1,066-file inventory. `full-suite/reconciliation.json` records the verified totals, sole addition and absence of removed or changed existing-file counts.

## Edge function requiring redeployment

`supabase/functions/process-push-queue/index.ts` is the **only edge function importing `_shared/notifRoute.ts`**. Redeploy **`process-push-queue`** so push notifications use the new `team_profile_invite` business destination and activity fallback. No deployment was performed in this build.

## Delivery and limitations

This continuation added only shard evidence, reconciliation and reporting; no application or test source changed after the approved affected-file gate. No SQL, migrations, `feed_config` changes, deployment or publishing occurred; `round_pool_cap` was not changed.

The last recorded preview signal remains **2026-12-06T22:24:55Z — build OK**. Signed-in 390px/320px invite, management, Activity and Settings visual checks remain unverified because the user-managed Supabase project cannot mint a Lovable preview session. Automated tests are not represented as signed-in visual verification.

## Historical stop reports and approval chronology

The sections below preserve the initial failures, compiler repair and pending-approval language verbatim for audit. They describe earlier states, not the final passing result above.

# Brief 116 — consolidated affected-test and typecheck STOP

Date: 6 December 2026. Baseline: **12,375 tests / 1,065 files**, Brief 115 report commit `c7ca5dc14a`.

## Status

Implemented the profile-only feature using the seven already-deployed RPCs only. No SQL or migration was written or executed. No database table reads were added for business_profile_people; no membership role or access grant was added. feed_config and round_pool_cap were untouched. No deployment or publishing command was run.

The requested affected-file run completed once, covering **51 files / 1,211 tests**: **1,202 passed / 9 failed**, plus **one unhandled error**. New `src/test/profileOnly116.test.tsx`: **38/38 runtime tests passed**. Its seven initial TypeScript diagnostics were subsequently corrected by the mandatory preview-build repair below, with **38/38 passing again and no count change**. No existing test file or assertion was edited. No correction to the nine failed existing cases was applied, and no full-suite shard or browser check was run after the failure.

Current state is **STOP on nine failed existing cases and one unhandled history-mock error**, not full test completion. The preview now reports **build OK**; the initial seven diagnostics remain below as historical evidence. The full affected log and all nine case messages are retained in focused/affected.log and focused/failures.json.

## Implemented surfaces

- A UI-only Profile only choice after Analyst; email-disabled state; trimmed, required, 60-character title; separate add_profile_person submission and refusal handling. Existing membership invite paths retain their original payloads and behavior.
- Manager-only profile list under the unchanged management team list, status/created_at ordering, separate native menus, title editing, confirm removal and declined Ask again.
- Activity type with business-logo visual, business-name/title sentence, server-read personal listing state, accept/decline pending guard and pointer/click propagation isolation, accepted Settings destination and removed-state absence.
- Settings listings after Privacy, pending acceptance and confirmed self-removal, business navigation elsewhere in the row.
- Public page count, ClubTeamSection and both Visiting/See all public sheets use get_business_people; no fallback to useBusinessTeam. Management screens keep useBusinessTeam. Existing legacy ClubTeamSection members prop is accepted only for source compatibility and ignored; public data always comes from the RPC.
- Central write invalidation of public people, viewer-scoped admin people and viewer-scoped personal listings. Failed reads suppress dependent surfaces even with cached payloads.
- New semantic CSS tokens and native controls, with opacity-only feedback and no amber. The new module's data/permission ownership is documented in its api.ts and hooks.ts headers. The root AGENTS.md pointer save exceeded its protected size budget and was skipped; no existing rule was compressed or changed.

## Execution

```sh
mapfile -t tests < .lovable/reports/brief116/focused/affected-files.txt
bunx vitest run "${tests[@]}" --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief116/focused/affected.json
```

All 51 file names are retained in focused/affected-files.txt and their baseline/current counts in focused/reconciliation.csv. The affected scope includes the invite, team, club and non-club profile mounts, public sheets, Settings integration, Activity ledger/kinds and routing, native-button and no-press-scale guards. No full suite was claimed or run.

## Every failed case and proposed correction — none applied

### 1. `src/test/brief24bPendingClub.test.tsx:141:66`

**Brief 24B C — team invite row owner sees the invite row and it opens invite**

```text
Error: [2mexpect([22m[31melement[39m[2m).toHaveTextContent()[22m

Expected element to have text content:
[32m  Admin, editor or analyst[39m
Received:
[31m  Invite someoneAdmin, editor, analyst or profile only[39m
```

Proposed: Replace only the old invite-subline expectation `Admin, editor or analyst` with `Admin, editor, analyst or profile only` in the owner/admin parameterized case. Keep locked-state, navigation and all other assertions; 16 cases remain 16.

### 2. `src/test/brief24bPendingClub.test.tsx:141:66`

**Brief 24B C — team invite row admin sees the invite row and it opens invite**

```text
Error: [2mexpect([22m[31melement[39m[2m).toHaveTextContent()[22m

Expected element to have text content:
[32m  Admin, editor or analyst[39m
Received:
[31m  Invite someoneAdmin, editor, analyst or profile only[39m
```

Proposed: Replace only the old invite-subline expectation `Admin, editor or analyst` with `Admin, editor, analyst or profile only` in the owner/admin parameterized case. Keep locked-state, navigation and all other assertions; 16 cases remain 16.

### 3. `src/test/cb107ClubVisiting.test.tsx:272:80`

**CB107 page integration Team stays conditional in its own section and leaves Visiting**

```text
AssertionError: expected null to be truthy
```

Proposed: In this one team integration case, make the RPC mock return one get_business_people row `{ kind: 'member', user_id: 'u1', display_name: 'Team member', username: 'team-member', profile_photo_url: null, job_title: null, role: 'editor' }` for get_business_people, otherwise the existing null response. Keep the management fixture and every section/navigation assertion; 22 cases remain 22.

### 4. `src/features/business/profilePeople/rules.ts:8:14`

**CB79.2 invite history Team Invite pushes fromTeam, page back returns Team and its next back returns Manage without a loop**

```text
TypeError: people is not iterable
```

Proposed: Add one branch to the existing shared RPC mock: get_business_profile_people_admin returns `{ data: [], error: null }`; preserve get_business_invite_suggestions and the membership invite success response exactly. The current default object is not the admin read's array contract. Keep all history, toast and invalidation assertions; 3 cases remain 3.

### 5. `src/test/cb792InviteHistory.test.tsx:76:11`

**CB79.2 invite history successful send pops to Team with one persistent toast, invalidations unchanged, then back returns Manage**

```text
Error: Unable to find an element by: [data-testid="history"]
```

Proposed: Add one branch to the existing shared RPC mock: get_business_profile_people_admin returns `{ data: [], error: null }`; preserve get_business_invite_suggestions and the membership invite success response exactly. The current default object is not the admin read's array contract. Keep all history, toast and invalidation assertions; 3 cases remain 3.

### 6. `src/test/club115.test.tsx:159:891`

**followers and team team orders teaching then tour then others, caps five and reads coaching only for visible teachers**

```text
AssertionError: expected null not to be null
```

Proposed: Preserve the real profilePeople/hooks exports via importOriginal and override only useBusinessPeople in this test file, returning `{ data: state.team.filter(m => m.is_public === true).map(m => ({ kind: 'member', user_id: m.user_profile_id, display_name: m.user_profile?.display_name ?? null, username: m.user_profile?.username ?? null, profile_photo_url: m.user_profile?.profile_photo_url ?? null, job_title: m.job_title, role: m.role })), isError: false }`. This reuses the existing member fixtures in the new public RPC shape, not an app fallback. Keep the three cases' ordering/coaching/no-read/navigation assertions unchanged; 39 cases remain 39.

### 7. `src/test/club115.test.tsx:160:388`

**followers and team non-teaching rows never read coaching and hidden results show a chevron**

```text
Error: Missing .club115-team-chevron
```

Proposed: Preserve the real profilePeople/hooks exports via importOriginal and override only useBusinessPeople in this test file, returning `{ data: state.team.filter(m => m.is_public === true).map(m => ({ kind: 'member', user_id: m.user_profile_id, display_name: m.user_profile?.display_name ?? null, username: m.user_profile?.username ?? null, profile_photo_url: m.user_profile?.profile_photo_url ?? null, job_title: m.job_title, role: m.role })), isError: false }`. This reuses the existing member fixtures in the new public RPC shape, not an app fallback. Keep the three cases' ordering/coaching/no-read/navigation assertions unchanged; 39 cases remain 39.

### 8. `src/test/club115.test.tsx:161:139`

**followers and team team-only Add your team opens management**

```text
Error: Missing [data-club115-team-empty] button
```

Proposed: Preserve the real profilePeople/hooks exports via importOriginal and override only useBusinessPeople in this test file, returning `{ data: state.team.filter(m => m.is_public === true).map(m => ({ kind: 'member', user_id: m.user_profile_id, display_name: m.user_profile?.display_name ?? null, username: m.user_profile?.username ?? null, profile_photo_url: m.user_profile?.profile_photo_url ?? null, job_title: m.job_title, role: m.role })), isError: false }`. This reuses the existing member fixtures in the new public RPC shape, not an app fallback. Keep the three cases' ordering/coaching/no-read/navigation assertions unchanged; 39 cases remain 39.

### 9. `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts:323:46`

**notifRoute handled-type coverage handles the same notification types in both files**

```text
AssertionError: expected { …(2) } to deeply equal { Object (missingFromPort, extraInPort) }
```

Exact diff: expected `missingFromPort: []`; received `missingFromPort: ["team_profile_invite"]`; `extraInPort: []` unchanged.

Proposed: Do not weaken or edit the parity test. Proposed minimal shared push-router app correction: in supabase/functions/_shared/notifRoute.ts, add `if (type === 'team_profile_invite') { const id = data.business_slug || data.business_id; return id ? `/business/${id}` : FALLBACK; }` beside the business-notification branches. This preserves the current parity assertion and all 92 cases, matches the existing client destination, and requires no SQL or migration. No such backend/shared-router edit has been applied; it requires Ben's approval.

### Unhandled error (same history mock cause)

`src/features/business/profilePeople/rules.ts:8:14` — `TypeError: people is not iterable`; caller `ProfileOnlySection.tsx:19:16`. Vitest associates it with `src/test/cb792InviteHistory.test.tsx`, latest case `successful send pops to Team with one persistent toast, invalidations unchanged, then back returns Manage`. The existing catch-all mock returns an invite-success object for the new array read. The proposed history-mock correction above covers both failed cases and this unhandled error; do not modify the component to accommodate that mock.

## Initial compiler diagnostics — new test only, now resolved

```text
=== build 2026-12-06T22:20:44Z ===
--- typecheck ---
src/test/profileOnly116.test.tsx(78,211): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/profileOnly116.test.tsx(79,161): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/profileOnly116.test.tsx(79,339): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/profileOnly116.test.tsx(84,100): error TS2740: Type 'ProfileListing' is missing the following properties from type 'ProfileListing[]': length, pop, push, concat, and 29 more.
src/test/profileOnly116.test.tsx(85,179): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/profileOnly116.test.tsx(86,205): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
src/test/profileOnly116.test.tsx(86,370): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'exact' does not exist in type 'ByRoleOptions'.
```

Proposed new-test-only corrections, keeping **38 cases / 38 cases** and all assertion expectations:

1. Remove only the unsupported `exact: true` property from the six ByRoleOptions objects at lines 78, 79 (two), 85 and 86 (two). String `name` matching is already exact by default. Do not change selectors, actions or assertions.
2. Replace the line-84 table `it.each([[], [listing('declined')]])` with `it.each<{ rows: ProfileListing[] }>([{ rows: [] }, { rows: [listing('declined')] }])`, destructuring `({ rows })` in the same callback. Keep both visibility assertions and both rows/cases. This also prevents empty array rows from being spread into a missing argument; no component change.

These new-test type/fixture-definition corrections were applied under the mandatory preview-build repair. Every assertion expectation is unchanged and every legacy test remains untouched. The nine failed existing cases and shared push-router proposal still await approval.

## Count reconciliation

- Baseline full suite: **12,375 / 1,065** at `c7ca5dc14a`, verified in the prior report.
- New file `src/test/profileOnly116.test.tsx`: **+38 tests / +1 file**. No existing test file has changed.
- Expected full inventory: **12,413 / 1,066**, not yet verified by the four shards.
- Current executed affected scope: **1,211 tests / 51 files**, **1,202 passing / 9 failing**, one unhandled error. The 50 existing affected files contain 1,173 cases before and after; new-file 38 cases supply the sole scope delta.
- No test deleted, renamed or rewritten in this implementation. Proposed corrections above retain every file's case count.

## Visual verification and limitations

Signed-in preview verification was attempted before the failed test run with `lovable auth-session --json --self`. The tool refused: `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. No credentials were requested or invented.

Therefore 390px/320px signed-in invite, management section, activity states and Settings screenshots are unavailable/unverified. No mock screenshots are represented as real signed-in evidence. Ben checks those screens on device after publishing. No publishing performed.

## Next gate

Await approval of the exact existing-test/mock corrections above and the one matching shared push-router branch. The new-test type corrections are already applied and verified. Then rerun all 51 affected files together. Only after they pass and the preview typecheck passes, run the four full-suite JSON shards sequentially, one call per shard, against 12,375 / 1,065, expected 12,413 / 1,066, committing each shard's evidence and named reconciliation. No next shard/test/edit is running.

## Mandatory preview-build repair — exact before/after

Only the new test file was changed; no existing failed test or application code was corrected. Removed unsupported ByRoleOptions properties and supplied a typed object-row table so both empty/declined fixtures are arrays. The visibility assertion remains `expect(view.container.querySelector('[data-profile-listings]')).toBeNull()`. All response, disabled-state and removal assertions are unchanged.

```diff
diff --git a/src/test/profileOnly116.test.tsx b/src/test/profileOnly116.test.tsx
index ee51f1c9fe..a606e9523b 100644
--- a/src/test/profileOnly116.test.tsx
+++ b/src/test/profileOnly116.test.tsx
@@ -75,15 +75,15 @@ describe('Profile-only management', () => {
 describe('Profile invite activity', () => {
   it.each(['pending', 'accepted', 'declined'] as const)('uses the personal listing state %s', async status => { f.mine = [listing(status)]; activity(); await waitFor(() => expect(node('[data-profile-invite-state]').getAttribute('data-profile-invite-state')).toBe(status)); expect(node('[data-profile-invite-logo] img').getAttribute('src')).toBe('/logo.png'); expect(document.querySelector('img[src="/actor.png"]')).toBeNull(); });
   it('has no actions when the listing was removed', async () => { activity(); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('get_my_profile_listings', undefined)); expect(document.querySelector('[data-profile-invite-state] button')).toBeNull(); });
-  it.each([true, false])('responds accept=%s without row navigation', async accept => { f.mine = [listing()]; activity(); const button = await screen.findByRole('button', { name: accept ? 'Accept' : 'Decline', exact: true }); fireEvent.pointerDown(button); fireEvent.click(button); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_profile_person', { p_id: 'p1', p_accept: accept })); expect(node('[data-location]').textContent).toBe('/'); });
-  it('disables both responses while saving', async () => { f.mine = [listing()]; activity(); const button = await screen.findByRole('button', { name: 'Accept', exact: true }); f.held = new Promise(() => {}); fireEvent.click(button); await waitFor(() => expect(button).toBeDisabled()); expect(screen.getByRole('button', { name: 'Decline', exact: true })).toBeDisabled(); });
+  it.each([true, false])('responds accept=%s without row navigation', async accept => { f.mine = [listing()]; activity(); const button = await screen.findByRole('button', { name: accept ? 'Accept' : 'Decline' }); fireEvent.pointerDown(button); fireEvent.click(button); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_profile_person', { p_id: 'p1', p_accept: accept })); expect(node('[data-location]').textContent).toBe('/'); });
+  it('disables both responses while saving', async () => { f.mine = [listing()]; activity(); const button = await screen.findByRole('button', { name: 'Accept' }); f.held = new Promise(() => {}); fireEvent.click(button); await waitFor(() => expect(button).toBeDisabled()); expect(screen.getByRole('button', { name: 'Decline' })).toBeDisabled(); });
   it('opens canonical Settings from the accepted line', async () => { f.mine = [listing('accepted')]; activity(); fireEvent.click(await screen.findByRole('button', { name: 'Undo in Settings' })); expect(node('[data-location]').textContent).toBe('/edit-profile?tab=settings'); });
   it('routes the row to the business, never the asking actor', () => { expect(getActivityLink(notification)).toBe('/business/biz'); expect(getActivityLink({ ...notification, data: { ...notification.data, business_slug: 'test-club' } })).toBe('/business/test-club'); });
 });
 describe('Settings profile listings', () => {
-  it.each([[], [listing('declined')]])('hides empty or declined-only listings %j', async rows => { f.mine = rows; const view = mount(<SettingsProfileListingsCard />); await waitFor(() => expect(f.rpc).toHaveBeenCalled()); expect(view.container.querySelector('[data-profile-listings]')).toBeNull(); });
-  it('accepts a pending listing', async () => { f.mine = [listing()]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'Accept', exact: true })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_profile_person', { p_id: 'p1', p_accept: true })); });
-  it('confirms then removes an accepted listing', async () => { f.mine = [listing('accepted')]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'Remove', exact: true })); expect(f.rpc).not.toHaveBeenCalledWith('remove_profile_person', expect.anything()); fireEvent.click(screen.getAllByRole('button', { name: 'Remove', exact: true }).at(-1) as HTMLElement); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'p1' })); });
+  it.each<{ rows: ProfileListing[] }>([{ rows: [] }, { rows: [listing('declined')] }])('hides empty or declined-only listings %j', async ({ rows }) => { f.mine = rows; const view = mount(<SettingsProfileListingsCard />); await waitFor(() => expect(f.rpc).toHaveBeenCalled()); expect(view.container.querySelector('[data-profile-listings]')).toBeNull(); });
+  it('accepts a pending listing', async () => { f.mine = [listing()]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'Accept' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_profile_person', { p_id: 'p1', p_accept: true })); });
+  it('confirms then removes an accepted listing', async () => { f.mine = [listing('accepted')]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'Remove' })); expect(f.rpc).not.toHaveBeenCalledWith('remove_profile_person', expect.anything()); fireEvent.click(screen.getAllByRole('button', { name: 'Remove' }).at(-1) as HTMLElement); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'p1' })); });
   it('opens the business from the listing', async () => { f.mine = [listing()]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'View Test Club' })); expect(node('[data-location]').textContent).toBe('/business/test-club'); });
 });
 describe('Public people source', () => {
```

Parameterized case-name changes caused solely by the typed fixture wrapper:
- Before: `Settings profile listings hides empty or declined-only listings %j`
  After: `Settings profile listings hides empty or declined-only listings {"rows":[]}`
  Reason: named object-row fixture preserves both input arrays without variadic spreading. Same assertion and one case before/after.
- Before: `Settings profile listings hides empty or declined-only listings {"id":"p1","business_id":"biz","name":"Test Club","slug":"test-club","logo_url":"/logo.png","job_title":"Course Manager","status":"declined","created_at":"2026-12-01"}`
  After: `Settings profile listings hides empty or declined-only listings {"rows":[{"id":"p1","business_id":"biz","name":"Test Club","slug":"test-club","logo_url":"/logo.png","job_title":"Course Manager","status":"declined","created_at":"2026-12-01"}]}`
  Reason: named object-row fixture preserves both input arrays without variadic spreading. Same assertion and one case before/after.

Verification command: `bunx vitest run src/test/profileOnly116.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief116/focused/profile-only-typefix.json`. Result: **38/38 passed, 1/1 file**, before **38**, after **38**. Full-suite baseline remains **12,375 / 1,065**, expected **12,413 / 1,066** solely the new file +38/+1; full shards remain unrun. Latest preview signal: **2026-12-06T22:24:55Z — build OK**. Initial nine existing-case failures and the history-mock unhandled error remain unresolved pending approval.
