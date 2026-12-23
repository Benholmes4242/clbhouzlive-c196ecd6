# Brief 249 — Security: admin invitations, and two findings to ignore

23 Dec 2026. No database change, no migration, no app screen change. "Fix all" not used.

## 1. The change

`supabase/functions/admin-invite-manage/index.ts:481–507`, action `accept_invite`, after the existing checks (expiry at :456, already accepted at :465, invited account at :472) and before the role is granted (:510).

Refuses with `410 {"error":"This invitation is no longer valid"}` when:
- (a) `:488` `inv.status` is anything other than `pending`;
- (b) `:490–498` the sender (`inv.invited_by`) has no `admin_memberships` row with role `full` and `expires_at` null or in the future;
- (c) `:500–507` the sender's `user_profiles.is_suspended` is true and `suspended_until` is null or in the future.

A failed read of either sender row refuses too (fail closed). A sender with no profile row is not treated as suspended. On success the row was already set to `status: 'accepted'` alongside `accepted_at` (:521); unchanged.

Because the new checks sit after the existing ones, an already accepted invitation still answers 400 "Invitation already accepted" and another account still answers 403, as before.

The accept screen (`src/pages/AdminInviteAcceptPage.tsx:50`) already shows "This invite has expired or is no longer valid." for any refusal other than 403, so a 410 reads correctly with no screen change.

## 2. Deployed

`admin-invite-manage` only, 11:19 UTC. Probe with a made-up token: 401 Unauthorized. The 410 paths sit behind sign-in and were not run live; the new tests cover them.

## 3. Findings

- **Ignored — cloudflare-stream-details** (`lov_finding_321e01731f8b4a55`): "By design. An id the database has never seen must reach Cloudflare so a just-uploaded video can be read; the answer is returned only when the video's creator is the caller or it is on something the caller can see (canAccessStream), so nothing leaks."
- **Ignored — public.user_season_stats (Error)** (`lov_finding_0fcf5e6f1fad6e63`): "Fixed live by security fixes 21 and 22 on 23 Dec: user_season_stats has no member rules or grants and archive_season_podium is server-only. The finding reads old migration files."
- Left open, not marked: the "old invitation can gain admin access" warning (`lov_finding_c16351f9f2b9f768`) that item 1 addresses; the next scan will re-read it.

## 4. Tests

New: `src/test/brief249.test.ts`, 16 checks (accepts a pending invitation from a current full admin; refuses revoked and other non-pending statuses; sender now limited; sender's membership expired; sender with no membership; sender suspended with no end date or until a future date; either read failing; existing checks kept; order in source). No existing test changed.

Command: `bunx vitest run --shard=N/4 --maxWorkers=2`, each part saved before the next.

| Part | Save | Tests | Failed | Files |
|---|---|---|---|---|
| 1 | 84b66d277d | 3,995 | 0 | 309 |
| 2 | eb95d61f08 | 4,062 | 0 | 309 |
| 3 | 24353f5242 | 4,276 | 0 | 309 |
| 4 | c0ad47bd3b | 4,278 | 0 | 309 |

Before (Brief 248): 16,595 / 1,235 / 0. After: **16,611 / 1,236 / 0**. By-file difference: `src/test/brief249.test.ts` +16, nothing else.

## 5. Other places the same rule meets (read, not changed)

- `create_invite` (:259–264): its "already has a pending invite" check reads `status = 'pending'`. Follows the rule.
- **`resend_invite` (:296–332): does not follow it.** It checks only `accepted_at`, so resending a revoked invitation moves its expiry, sends the email and the in-app notice again and answers "Invite sent again", while the link will always be refused. Not changed: the brief named `accept_invite` only.
- `revoke_invite` / `revoke_bulk`: delete rows; unaffected.
- Admin Users list (`UsersPage.tsx`): rows come from the database function `get_admin_members_overview`, which cannot be read from here. Whether it still lists revoked invitations as open is unchecked.
- Activity `admin_invite` row and its push route: open the accept screen, which now refuses correctly.

## Not checked

A real signed-in acceptance of a revoked invitation; the live database marking invitations revoked (security_fix_22).
