# Section E — RPC callers before a member session

## Conclusion

Do not treat “guest” and the PostgreSQL `anon` role as the same thing. Native/opted-in-preview guest browsing calls `auth.signInAnonymously` first (`src/features/guest/guestSession.ts:66`), which supplies an authenticated session. The app-level hold prevents ordinary deep-link reads while that eligible guest session is being minted. On the public web, `AppRoutes` sends non-exempt URLs to `AppDownloadGate` (`src/App.tsx:655`); `/profile/:username` therefore uses `gate_profile_context`, not the full profile read.

True no-session reads still exist. The table below identifies their source callsites; the accompanying CSV deliberately over-lists all other executable RPC and RPC-helper callsites, with file, line, expression and nearby source. UNCERTAIN means exactly that; it is not evidence to revoke or to retain a grant. This is a conservative source inventory, not a proof that every listed call is reachable while signed out. A complete end-to-end route/provider trace of every uncertain entry remains open. No live grant, body, RLS or dependency was queried.

## Confirmed no-session-capable callers

| RPC | Source | Reason |
|---|---|---|
| `pro_results_visible` | `src/features/member-badge/useMemberBadgeFacts.ts:16` | Public name/badge enrichment, including signed-out posts |
| `get_pro_world_rank` | `src/features/member-badge/useMemberBadgeFacts.ts:19` | Public name/badge enrichment, including signed-out posts |
| `get_pro_members` | `src/features/pro-verification/proMembersCache.ts:46` | Public name/badge enrichment, including signed-out posts |
| `get_status_marks` | `src/features/pro-verification/statusMembersCache.ts:46` | Public name/badge enrichment, including signed-out posts |
| `get_verified_members` | `src/features/pro-verification/verifiedMembersCache.ts:40` | Public name/badge enrichment, including signed-out posts |
| `get_story_engagement` | `src/features/stories/useStoryEngagement.ts:81` | Public story/round/review engagement counts, viewer arguments omitted when absent |
| `get_web_home_figures` | `src/pages/gate/home/useWebHomeData.ts:22` | Public homepage/gate read |
| `get_web_course_card` | `src/pages/gate/home/useWebHomeData.ts:33` | Public homepage/gate read |
| `get_web_popular_courses` | `src/pages/gate/home/useWebHomeData.ts:36` | Public homepage/gate read |
| `search_golf_courses` | `src/pages/gate/home/useWebHomeData.ts:44` | Public homepage/gate read |
| `get_web_recent_courses` | `src/pages/gate/home/useWebHomeData.ts:50` | Public homepage/gate read |
| `get_web_popular_courses` | `src/pages/gate/home/useWebHomeData.ts:52` | Public homepage/gate read |
| `gate_invite_context` | `src/pages/gate/useGateContext.ts:42` | Public homepage/gate read |
| `gate_profile_context` | `src/pages/gate/useGateContext.ts:49` | Public homepage/gate read |
| `get_inviter_first_name` | `src/pages/public/JoinLandingPage.tsx:101` | Public invite landing-name read |

## Important boundaries and deliberately over-listed cases

- `get_activity_feed`: `src/features/activity-v2/hooks/useActivityFeedV2.ts:72`, enabled only with both userId and actorId at line 60. Current app does not need a true-anon grant here. This says nothing about whether its body checks the passed identity.
- `has_role` and `is_admin`: PostingAsMenu at lines 68–69 first checks user at line 67 and has enabled user at line 76. `useIsAdmin.ts:14` also requires user. No true-anon need found for these callers.
- `claim_invite_code`: `src/components/invite/inviteClaim.ts:28`, scheduled only from sessions by `useInviteClaim.ts:20–21`. It is post-auth attribution, not a landing-page call. Keep compatibility until its database-side handling of member links is checked by Ben.
- `get_top_ten_block` / `get_top_ten_post_blocks`: `src/components/topTen/useTenBlocks.ts:15,30` permit a null user once auth loading has resolved. Included as uncertain route-dependent public enrichments, not assumed signed-in.
- Course, profile, Tour, search, Watch and collection reads are all retained in the conservative CSV. Many take a subject id or allow a null viewer; a subject id is NOT evidence that the caller has a session.
- Guest hold is conditional on environment/opt-in and does not protect every preview, automation, failed-bootstrap or standalone rendering. Therefore the normal native guest flow is NOT sufficient evidence to revoke all catalogue RPC grants.
- Public `/post/:id` loads the post from tables (`src/lib/publishedPostViewer.ts:12`); its `are_users_blocked` and `viewer_liked_post` calls at 62 and 123 require a viewer. Public PRO/verified/status name enrichment can still call the three cache RPCs.
- Public Tour and Amateur news also use direct table reads. Those are not RPCs and are not covered by an EXECUTE revoke.
- `fetchStoreLinks` reads `app_config` (`src/lib/storeLinks.ts:30`), not an RPC. Public business team links call the `business-invite-context` edge endpoint (`src/pages/gate/BusinessInviteLanding.tsx:60`), not a browser RPC. That endpoint's service-side calls are a different grant audience.
- Onboarding reads requiring user are not pre-auth simply because they occur before profile completion. No claim is made that every onboarding/provider read has been fully traced; they remain in the over-list.
- The five RLS-policy helper exceptions in Ben's brief remain untouched. Absence of a JavaScript call does not make a policy helper safe to drop or revoke.

## Inventory method and limits

Parsed TypeScript/TSX executable call expressions, excluding generated types and test files, covering `.rpc`, cast RPCs, `.call`, local `rpc` wrappers, bound aliases, `webRpc`, `coachRpc`, `profilePeopleRpc` and `useGamRpc`. Named constants for Latest shots and club analytics are expanded. Parameterised wrappers are kept separately; their literal helper callers name the actual endpoints. Comments mentioning an RPC are not treated as calls. No raw `/rest/v1/rpc` call or `.rpc.apply` was found in src. No browser sign-in or guest account was minted for this audit.

Inventory rows after exact duplicate removal: 516 (callsites and wrapper sites, not unique functions).

- UNCERTAIN: conservative over-list; pre-session reachability not fully established: 478
- WRAPPER: see literal helper callsites; not a separate endpoint: 14
- SESSION-GATED: traced current caller requires user/session; anonymous sign-in still counts as session: 9
- NO-SESSION CAPABLE: read gate has no member-session requirement: 15
