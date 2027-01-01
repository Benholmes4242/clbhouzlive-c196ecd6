# Phase 4 erasure guard — 1 Jan 2027

## Difference reported before editing

The whole guard and the exact `touched` function were read and executed against the source before editing. Expected-only: `whs_invite_completions`, `whs_invites`. Actual-only: none. The source counts are **31 expected / 29 actual**, not 30/28; the compact Vitest error describes the remaining hidden entries, not the total. Ben confirms both stores retired on 31 December. Both references appeared only in ERASURE_KEPT; the assertion at line 135 reads that constant rather than holding another list.

## ERASURE_KEPT before

```ts
[
  'comments_v2', 'course_hole_media', 'featured_rounds_history', 'friend_featured_round',
  'friend_rivalry', 'gam_course_legends', 'gam_course_legends_pre_purge', 'gam_legend_pulse_events',
  'gam_member_unit_bests', 'gam_notification_outbox', 'gam_round_awards', 'gam_round_feat_rarity',
  'gam_user_milestones', 'notifications', 'post_drafts', 'post_impressions', 'post_likes',
  'post_media', 'post_shares', 'posts', 'push_notification_queue', 'season_podium_archive',
  'second_place_user_id', 'whs_ai_insights', 'whs_connection_consents', 'whs_connections',
  'whs_friend_handicap_snapshots', 'whs_friend_leaderboard_snapshots', 'whs_friends',
  'whs_invite_completions', 'whs_invites',
];
```

## ERASURE_KEPT after

```ts
[
  'comments_v2', 'course_hole_media', 'featured_rounds_history', 'friend_featured_round',
  'friend_rivalry', 'gam_course_legends', 'gam_course_legends_pre_purge', 'gam_legend_pulse_events',
  'gam_member_unit_bests', 'gam_notification_outbox', 'gam_round_awards', 'gam_round_feat_rarity',
  'gam_user_milestones', 'notifications', 'post_drafts', 'post_impressions', 'post_likes',
  'post_media', 'post_shares', 'posts', 'push_notification_queue', 'season_podium_archive',
  'second_place_user_id', 'whs_ai_insights', 'whs_connection_consents', 'whs_connections',
  'whs_friend_handicap_snapshots', 'whs_friend_leaderboard_snapshots', 'whs_friends',
];
```

Every other entry and the assertion itself are unchanged. No reference to either retired name remains anywhere in honoursStageB.test.ts. whsErasure.ts is unchanged.

## Separate replacement-invite gap

Repository account deletion had no explicit member_invites deletion, and DELETE_ACCOUNT_KEPT omitted it. Generated schema types identify inviter_user_id and nullable joined_user_id. Account deletion now runs two existing-style counted, bounded deletes against those columns and only the resolved targetId, before profile/auth deletion. Unrelated rows remain. member_invites is added only to DELETE_ACCOUNT_KEPT, never ERASURE_KEPT. This closes explicit application-side coverage; live FK/cascade behaviour was not queried or assumed. No SQL or schema change was required.

## Existing-test changes (no case deleted or renamed)

- `honoursStageB.test.ts` — “handicap erasure touches every table it did before, minus the dropped ones”: assertion remains `expect(touched(read('supabase/functions/_shared/whsErasure.ts'))).toEqual(ERASURE_KEPT);`. Its expected array drops only the two retired stores (31 → 29), as authorised.
- `honoursStageB.test.ts` — “account deletion touches every table it did before, minus the dropped ones”: assertion remains `expect(touched(read('supabase/functions/delete-account/index.ts'))).toEqual(DELETE_ACCOUNT_KEPT);`. Its expected array adds `member_invites` to guard the separately fixed gap.
- “neither kept list holds a dropped table” consumes the updated arrays; its assertion remains `expect(ALL, t).not.toContain(t);`.

## New tests and counts

`accountInviteErasure.test.ts` adds exactly two cases executing the actual handler's invite-delete block against local rows:

1. “erases invitations sent by the member, including unredeemed ones, without deleting unrelated invitations”.
2. “erases invitations naming the member as joined, preserves other members, and keeps handicap erasure separate”.

Baseline: **1,281 files / 17,191 tests / 17,190 passed / 1 failed / 0 skipped**. Expected after: **1,282 files / 17,193 tests**, +1 file and +2 cases, solely from accountInviteErasure.test.ts. No test removed or renamed; the existing guard retains 8 cases.

Focused command: `bunx vitest run src/test/honoursStageB.test.ts src/test/accountInviteErasure.test.ts src/test/whsErasure.test.ts src/test/brief238.test.ts --maxWorkers=2`.
Result: **4 files / 61 tests / 61 passed / 0 failed**. Database guard: zero requests, zero realtime connections.

Test-file ESLint: exit 0. Platform build: `build OK` at 12:28:23 UTC. Independent code review: clean, zero findings. No live account was deleted and no function was deployed.

## Full suite

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/phase4-erasure-suite/partN.json`.
Each part is recorded and committed before the next starts.

| Part | Files | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|
| 1 | 321 | 4,154 | 4,154 | 0 | 0 |
| 2 | 321 | 4,242 | 4,242 | 0 | 0 |
| 3 | 321 | 4,418 | 4,418 | 0 | 0 |
| 4 | 319 | 4,379 | 4,379 | 0 | 0 |
| Total | 1,282 | 17,193 | 17,193 | 0 | 0 |

All four parts pass in full, including the previously failing Phase 4 erasure guard.

Final reconciliation: **1,281 files / 17,191 tests / 17,190 passed / 1 failed / 0 skipped → 1,282 files / 17,193 tests / 17,193 passed / 0 failed / 0 skipped**. The +1 file / +2 tests are exactly accountInviteErasure.test.ts and its two named cases above. The previously failing handicap-erasure assertion now passes; the existing guard retains all eight tests. No test was deleted or renamed, and every changed expected set is described above.

Final build-log read: the ephemeral log was absent; the last verified platform check after application/test edits was `build OK` at 12:28:23 UTC. Later changes were reports and task tracking only. No live account deletion, database query, SQL, migration, deployment or publication occurred. Independent review remains clean; live verification awaits Ben.


## Anonymising correction and operational close-out — 1 Jan 2027

The earlier two-delete implementation above was superseded by `ea2132b74f`. Sent invitations are deleted; joined invitations are retained with joined_user_id and invitee_first_name nulled and contact_normalised replaced with erased:<row id>. The scrub runs before profile anonymisation and auth deletion. Ben confirmed the placeholder constraints and block_guest_writes permit these service-role operations.

Before this rerun, the current delete-account directory was compared against ea2132b74f: no difference. The unchanged fixed function was redeployed successfully and its non-destructive ping returned HTTP 200. The shared version string cannot distinguish edb2760a4f from ea2132b74f; deployment of the compared source, not that string, establishes the fixed implementation. No live account deletion was performed.

Full-suite command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/erasure-rerun/partN.json`.

| Part | Files | Tests | Passed | Failed | Skipped | Recorded commit |
|---|---:|---:|---:|---:|---:|---|
| 1 | 321 | 4,163 | 4,163 | 0 | 0 | 372e397e29 |
| 2 | 321 | 4,237 | 4,237 | 0 | 0 | de24ba7741 |
| 3 | 321 | 4,428 | 4,428 | 0 | 0 | 4fe9c0257e |
| 4 | 320 | 4,404 | 4,404 | 0 | 0 | af703a5570 |
| Total | 1,283 | 17,232 | 17,232 | 0 | 0 | |

Each part was committed before the next started. Baseline and after are both 1,283 files / 17,232 tests: no count difference, no test edits in this operational rerun. Ben's throwaway-account verification remains outstanding by his choice; jaykcoaching was not used.
