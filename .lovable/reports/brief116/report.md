# Brief 116 — consolidated affected-test and typecheck STOP

Date: 6 December 2026. Baseline: **12,375 tests / 1,065 files**, Brief 115 report commit `c7ca5dc14a`.

## Status

Implemented the profile-only feature using the seven already-deployed RPCs only. No SQL or migration was written or executed. No database table reads were added for business_profile_people; no membership role or access grant was added. feed_config and round_pool_cap were untouched. No deployment or publishing command was run.

The requested affected-file run completed once, covering **51 files / 1,211 tests**: **1,202 passed / 9 failed**, plus **one unhandled error**. New `src/test/profileOnly116.test.tsx`: **38/38 runtime tests passed**, but its TypeScript definitions have **seven surviving diagnostics** below. No existing test file or assertion was edited. No test was deleted, renamed or rewritten. No correction was applied after the run failed, and no full-suite shard or browser check was run after the failure.

Current state is STOP, not a completed passing build. The latest preview typecheck reports the seven exact diagnostics below. The full log and all nine case messages are retained in focused/affected.log and focused/failures.json.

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

## Every surviving compiler diagnostic — new test only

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

These new-test edits are proposed, not applied. Every legacy test remains untouched; all changed test assertions require explicit approval before continuation.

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

Await approval of the exact test/mock/type corrections above and the one matching shared push-router branch. Then rerun all 51 affected files together. Only after they pass and the preview typecheck passes, run the four full-suite JSON shards sequentially, one call per shard, against 12,375 / 1,065, expected 12,413 / 1,066, committing each shard's evidence and named reconciliation. No next shard/test/edit is running.
