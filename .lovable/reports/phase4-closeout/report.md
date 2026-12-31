# Phase 4 close-out — 31 December 2026

Historical first-pass report at cd790729b8. Ben authorised the four held tests at 09:22 UTC; Sections A and C continuation and current checks are recorded in continuation.md. The held statuses below describe the earlier pass only.

## Scope and status

Section E was answered before any app edit. This is a source-only caller audit, not a database grant/dependency inspection. No SQL, migration, database function body, generated type or edge-function edit. No publishing or deployment.

Only Section D's heading and inaccurate documentation changed. Sections A and C await the specific protected-test ruling in the question card; Section B stops on live imports as requested. No listed dead-code file was deleted. No existing test was edited, renamed or removed.

## A — invites

### A1/A2 — held, not represented as retired

The shared sheet already supports member-specific SMS and email:

- `src/components/invite/InviteFriendsSheet.tsx:113`: email via `send-member-invite`.
- `src/components/invite/InviteFriendsSheet.tsx:115–116`: reminders via `remind_member_invite`; SMS via `create_member_invite` with `p_channel: 'sms'` and a normalised contact built from the entered number and country code.
- `supabase/functions/send-member-invite/index.ts:25`: email via service-side `member_invite_record_for`, `p_channel: 'email'`, contact from the validated email; caller identity comes from `resolveCaller(req)`, not a request user id.

A generic path DOES still exist: `InviteFriendsSheet.tsx:135` calls `create_generic_invite`, and line 167 renders the share row. This was not removed because three specifically protected Brief 163 tests require that path. The brief deliberately changes its behaviour, but the standing ledger also says to preserve brief163.test.tsx unchanged. A precise ruling was requested rather than silently changing those tests or shipping failing code.

Other retired-object code found:

- `src/lib/whs/api.ts:699–709`: `fetchSentInvites` reads `whs_invite_status` at 704.
- `src/lib/whs/hooks.ts:197–203`: unconsumed `useSentInvites` wraps it. No current app consumer of that hook was found.
- `src/lib/whs/types.ts:104`: `WhsInviteStatus` type supports that old path.
- `supabase/functions/_shared/whsErasure.ts:281–283`: deletes from `whs_invites` and `whs_invite_completions` during erasure. These are cleanup writes, not invitation delivery, and remain unchanged while retirement is held.
- No executable direct app/edge reference to `generic_invite_codes`, `generic_invite_sends` or `invite_link_joins` was found outside generated types/tests; the generic creation RPC is nevertheless a real app write path.

A1/A2 are NOT complete. Contact/channel checks on the existing member path were read, not tested against the live database. No server function body or constraint was inferred from generated types.

### A3 — public landing and claim

**gate_invite_context is live on the public download/invite gate.** `src/pages/gate/useGateContext.ts:42` calls it for an invite state. `AppDownloadGate.tsx:47` consumes that hook; `/i/:code` resolves to that state through `src/pages/gate/gateRoutes.ts:45–53`. Public web routing chooses the gate before the app routes.

**get_inviter_first_name is also an app caller**, at `src/pages/public/JoinLandingPage.tsx:101`, used by PublicLanding/InviteLandingPage. That is a different landing implementation from the public web gate, so its route/environment dependence remains explicit in the pre-session inventory.

**claim_invite_code is live but post-auth, not a signed-out landing-page call.** `src/components/invite/inviteClaim.ts:28`; `useInviteClaim.ts:20–21` schedules only from `getSession` and authenticated state changes. It retains saved `/i/:code` and `/join?ref=` attribution and calls the claim only within the first thirty days. Do not drop this compatibility path merely because generic sends are retired. Ben must check that its database body still claims member-invite links before dropping anything.

### A4 — admin targets

| Surface | Invite data actually consumed | Source |
|---|---|---|
| Command centre, The engine → Invites | `sent`, `joined`, derived conversion percentage | `src/features/admin/pages/DashboardPage.tsx:135`; `useCcEngine.ts:27` → `get_admin_cc_engine` |
| Member Radar, Overview counters | Invited / Brought in | `src/features/admin/components/MemberRadar.tsx:505–506`; `useMembersRadar.ts:217` → `get_admin_member_overview` |
| Member Radar, Behaviour never-opened actions | Adds Invite when `has.invited` is false | `MemberRadar.tsx:254`; `useMembersRadar.ts:227` → `get_admin_member_behaviour` |

`get_admin_command_centre` v1 still has an executable call at `src/features/admin/hooks/useCommandCentre.ts:31`, but **nothing imports/uses its exported useCommandCentre hook**. Current DashboardPage uses v2 and useCcEngine at line 178. It is therefore an unreachable repository caller, not an actively rendered surface; database dependencies and old supported builds still need Ben's check before dropping it.

The current engine renders the returned invite fields even though Ben reports its body reads no invite tables: do not overlook that surface when reworking the database. No database-side source was queried to independently verify that claim.

Admin Users/Settings pending invitations are invitations to administer the app, not member-friend invitation figures. The Analytics page reads only its five analytics RPCs; no explicit member-invite figure was found in its client mapping/rendering.

### A5 — retention

**No app or edge-function path was found that lets a member delete an unredeemed member invite or purges its contact by age.** Reminder and opt-out paths are not evidence of contact deletion. `send-member-invite/index.ts:46` calls `rollback_member_invite_send` after delivery failure, but its deployed body was not read; it cannot be claimed as an expiry/purge mechanism. No live scheduled-job inspection occurred. Ben's scheduled purge remains database work.

## B — required stop

No deletion, because the proposed set is not import-free:

- FriendsPlayedRail has no external import found; it imports useCircleLatestRounds internally.
- FindGolfersSheet has no external import found.
- **useCircleLatestRounds is actively imported and used** by `src/features/explore-magazine/useExploreStreamClient.ts:5,211,221`, `CircleShelf.tsx:11,126`, `src/features/amateur/AmateurHero.tsx:15,170` and `src/features/amateur/hero/useAmateurHeroCards.ts:4,70,77`. `useGolfThisWeek.ts:6,152` is another runtime consumer. Multiple modules also import its CircleRoundRow type, including the feed's roundPostItem.ts.
- **Discover has a remaining lazy import/declaration** at `src/App.tsx:138`, although no Route renders it and `/explore` redirects at 726.

This meets the brief's stop condition. Deleting the hook would break live ExploreMagazine/Amateur content. Neither deleting the two safe-looking files alone nor pruning the Discover declaration was performed without a revised scoped instruction.

## C — held on a protecting assertion

`src/test/messages158.test.tsx:107` asserts the entire incoming menu as `['reply', 'copy', 'report']`. Adding Hide for me deliberately invalidates it. A specific rewrite authorisation was requested; the test and implementation remain unchanged.

Planned against Ben's signature only: `msg_hide(p_message_id, p_as_actor_type, p_as_actor_id)`, actor-specific optimistic removal, no outgoing Hide, no undo. Ben owns the RPC and get_thread filter. Deployment was not checked here. No msg_hide body was created.

The newest-message inbox preview limitation is real in the supplied design: a shared preview is not actor-specific. It is significant because the hidden text may remain visible in that actor's inbox; it is recorded, not worked around in the client.

## D — completed copy change

Actual rendered heading previously said only **Played with**, not “most recent first”; the inaccurate recency claim was in comments. Sorting already remains shared-round count descending at `usePlayedWith.ts:92`.

Changed the heading to **Played with · Most shared rounds first**, through the existing English locale key and fallback, and corrected both documentation comments. No sorting, candidate inclusion or shared-round computation was changed.

App files touched:

1. `src/hooks/messaging/usePlayedWith.ts` — header/order comments only.
2. `src/pages/messaging-v2/NewConversationSheet.tsx` — heading fallback and order comment.
3. `src/locales/en/messaging.json` — the sole rendered `compose.playedWith` heading.

No other use of `compose.playedWith` was found in app source.

## E — answered first

See pre-session-rpc-audit.md and the Files CSV. 516 distinct source RPC/helper sites: 15 no-session-capable sites, 9 traced session-gated sites, 14 parameterised wrapper sites and 478 conservatively over-listed uncertain sites. These are **callsites, not functions**. The inventory is not a blanket grant recommendation; complete route/provider proof for every uncertain site is not claimed. No SQL, function body, live permission or anonymous read of member data was performed.

## F — caller checks

“App caller” excludes generated declarations, comments and tests. “Edge caller” means executable source under supabase/functions. Signature overloads cannot be independently resolved without a database read, but no invocation of either old function name exists.

| Function | App caller? | Edge caller? | Replacement/version conclusion |
|---|---|---|---|
| get_championship_leaderboard, both overloads | No | No | No current caller of either |
| get_championship_leaderboard_alltime | No | No | — |
| get_user_championship_status | No | No | — |
| get_podium_all_time | No | No | — |
| get_podium_seasonal | No | No | — |
| get_user_podium_proximity | No | No | — |
| get_season_race | No | No | — |
| get_pickem_leaderboard | No | No | — |
| get_weekly_pickem | No | No | — |
| get_explore_feed, both overloads | No | No | get_explore_feed_v2 also has no current app/edge caller; Explore uses get_explore_stream at useExploreStream.ts:291 |
| get_top100_course_leaderboard, both overloads | No | No | No _v2 caller found either; do not assume a replacement by name |
| get_long_form_videos | No | No | get_long_form_videos_v2 is the only invoked variant: useHubLongFormVideos.ts:13 and useWatchVideos.ts:31 |
| get_watch_mixed_grid | No | No | get_watch_mixed_grid_v2 only: useHubMixedGrid.ts:31 |
| get_watch_shorts | No | No | get_watch_shorts_v2 only: useHubQuickClips.ts:13 and useWatchClips.ts:32 |
| is_following_actor | No | No | is_following_actor_v2 also has no current app/edge caller; following uses shared follow state and user_follows rather than those RPCs |

Old Watch names remain in explanatory comments; those are not calls. Generated type declarations are not calls. These findings support deletion only as an app/edge caller audit; policies, functions, views, cron and older clients remain Ben's separate checks. Nothing was dropped here.

## Deployed-definition drift

There is a practical owner-operated CLI workflow: in a properly linked separate checkout with Docker available, `supabase db pull --remote --schema public` captures remote schema differences as generated migration(s). The documented current command also updates remote migration history after confirmation; it is **not just a read-only export**. Review the generated diff, function signatures, grants, dependencies and possible embedded credentials before accepting it; it should record already-live changes, not reapply them to production.

Source: https://supabase.com/docs/reference/cli/supabase-db-pull and https://supabase.com/docs/guides/local-development/cli-workflows.

This conflicts with the standing project rule “no database function body in any committed file.” Capturing the bodies in repository migrations therefore requires Ben to explicitly replace that rule as a separate process decision. No pull, migration repair, dump, push or definition capture was executed here.

## Protecting tests and checks

Held authorisation request, with all existing tests untouched:

- brief163.test.tsx:62, “empty state has no figures and keeps share and quiet end copy”: `expect(document.querySelector('.mi-share button')).not.toBeNull()` — requires the generic affordance Section A retires.
- brief163.test.tsx:64, “cancelled generic share never fires invite_sent”: `expect(h.share).toHaveBeenCalled()` — requires the retired generic sharing mechanism.
- brief163.test.tsx:65, “successful generic share fires link analytics after sharing”: `expect(h.track).toHaveBeenCalledWith('invite_sent', { source: 'settings', channel: 'link', is_reminder: false })` — requires generic link creation and analytics.
- messages158.test.tsx:107, “theirs”: `expect(menuItems(msg({ sender_actor_id: 'x' }), false)).toEqual(['reply', 'copy', 'report'])` — exact incoming-menu assertion excludes Hide for me.

Command run unchanged: `bunx vitest run src/test/messages158.test.tsx src/test/messages159.test.tsx --maxWorkers=2 --bail=1 --reporter=json --outputFile=/tmp/phase4-messaging-tests.json`.

Result: **2 files / 63 tests / 0 failures / 0 skipped** (46 + 17). Those tests do not exercise the new compose heading because messages159 mocks NewConversationSheet. Compilation was checked separately. Live signed-in rendering was not checked.

Full-suite baseline before: **1,275 files / 17,120 tests** from Brief 282. No test source changed; expected after remains **1,275 / 17,120**. The full suite was not rerun and a verified after-total is not claimed. No tests deleted, rewritten or renamed.

Latest platform compilation entry read after edits: build OK, 2026-12-31T09:18:47Z. Only the three app files listed in D changed; bookkeeping files: roadmap.md, .lovable/reports/phase4-closeout/pre-session-rpc-audit.md and .lovable/reports/phase4-closeout/report.md. Memory ledger was appended outside the repository.
