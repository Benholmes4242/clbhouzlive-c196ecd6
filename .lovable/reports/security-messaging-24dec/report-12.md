# Security and messaging — report 12

26 December 2026. Report before replacements. No live SQL, migrations, app changes, deployments, credential rotation or Vault deletion.

## Supplied live evidence

Statement 13 confirms the editorial wrapper's Bearer is the public anon key. Treat centralising it as rotation reliability, not a disclosure incident. Statement 14 names cleanup_secret, INTERNAL_FN_SECRET, push_queue_secret, service_role_key, sync_whs_one_secret and whs_cron_secret; anon_key is absent. The proposed new Vault entry is anon_key; never substitute service_role_key. No entry was created here.

Ben reports 88 unnamed, described secrets, created from 14 May through 24 December over 46 days. Their descriptions and reference checks are not yet supplied. Their creation pattern does not establish deployment provenance or that they are orphaned. Do not delete them.

Ben corrects the private-profile count to five, none with a post satisfying the current candidate filter. On this evidence the editorial disclosure gap is latent, not an established current exposure. The code still needs to exclude ineligible content before selecting a winner.

## Secret-creation inventory — saved source, not deployed inventory

| Writer | Saved location | Creates what / when |
|---|---|---|
| connect-whs storeVaultSecret | supabase/functions/connect-whs/index.ts:152–174, called at 602 | After England Golf authentication succeeds, stores body.password using vault_create_secret with new_name null and a description identifying the member and passport. This is a member credential, not the single-use England Golf token. Each successful passage through this step can create a new unnamed secret. |
| connect-whs fallback | same file:165–170 | If the RPC fails, attempts an insert into vault.secrets with secret and description, then reads the id. This is a second creation path in the same helper, not a deployment hook. Whether the fallback works live is unverified. |
| migration DO block | 20260717110846_38b3b2fb-37e6-4379-a6f7-14d570111fd2.sql:4–16 | Creates named cleanup_secret and whs_cron_secret only when missing. Migration-time creation, with credential literals in saved history; not an unnamed per-deployment writer. Values withheld. |
| create_vault_secret(text,text) | 20260717125728_0a5bab01-0477-4ab2-9125-4e9b90634449.sql:20–34 | Name-scoped INTERNAL_FN_SECRET wrapper; creates a named secret when called. Subsequently dropped in the saved history. |
| upsert_internal_fn_secret(text) | 20260717130226_76f5d5ef-1d4b-491a-83af-20ac4bff3388.sql:4–21 | Creates named INTERNAL_FN_SECRET if absent, otherwise updates it. Subsequently dropped by 20260717130959_2272fe9b-876a-4c9f-ab3b-8f13c13c257b.sql:2. |

No other direct vault.create_secret or vault_create_secret runtime writer was found in src or supabase/functions. The EnglandGolfForm reference is a comment and the generated types are declarations, not writers. The public vault_create_secret function's own live body is absent from saved migration definitions: its exact implementation and other database wrappers require the live writer inventory.

No saved code creates an unnamed Vault secret per deployment or per migration. The connect writer is a plausible source of some or all described rows, not proof of their provenance. The descriptions can contain personal identifiers: do not publish raw descriptions in Files or source reports. Match descriptions and ids to connection/side-table/retry/deletion references privately before calling any row orphaned. Preserve the established deletion ledger and fail-closed rules; no removal in this request.

## Credential-bearing functions

| Function | Supplied live result | Saved evidence / unresolved point |
|---|---|---|
| trigger_watch_editorial_blurb_refresh() | Definer, client-closed, literal anon Bearer, Vault internal secret; job 53 only | Centralise Bearer in anon_key, keep INTERNAL_FN_SECRET, raise when either is absent; switch Watch to the separate selector in that same replacement. |
| notify_friend_content_recompute() | Definer, PUBLIC execution, one JWT, no Vault read | No saved definition. Historical report friends-deletions/report.md F2 names a trigger on whs_scores and a gam-evaluator comment; current source contains only that comment. Actual return type, destination, outbound body, protection and current dependencies remain unverified. If it returns trigger, PostgreSQL refuses a direct ordinary call; PUBLIC execute alone would not prove an anon caller can fire its HTTP request. Establish the live return type before asserting the abuse path. |
| refresh_expired_course_mood_blurbs() | Definer, client-closed, Vault read plus JWT literal | No saved definition. Live redacted body, key purpose, dependencies and destination needed for the shared replacement. |
| trigger_video_metadata_backfill() | Definer, client-closed, long opaque literal, no Vault read | Saved 20260422083011_99498ddd-25ca-475e-b163-505c4dd5effc.sql:217–237 posts to backfill-video-metadata and builds Authorization from a Bearer scheme plus current_setting('supabase.service_role_key', true). That saved body does not establish the new live literal is a credential or UUID. Do not label it either without the live classification. Saved handler catches errors and warns; not evidence of live failure behaviour. |

trigger_process_push_queue is unchanged on Ben's evidence: Vault read, client-closed. checkauthtrigger, disablelongtransactions, enablelongtransactions, lockrow and unlockrows are PostGIS false positives, struck from the credential and missing-object findings. business_team_role remains struck: it is a type.

One coordinated Vault change is required for the confirmed credential-bearing functions, plus the metadata wrapper if its literal is a credential. Use existing names only when the credential purpose matches; create anon_key for the public gate credential. Do not upgrade to service role for convenience. Every required Vault read must raise on absence. The live bodies and credential-purpose classifications are prerequisites, so no replacement bodies are written yet. Ben runs the eventual numbered statements; no migration file or database function body is committed.

## App and edge literal scan

The targeted scan found one JWT literal in runtime app code: src/integrations/supabase/client.ts:7, the generated browser client key. Its public publishable role is intentional; a browser cannot read Vault and this is not a private server credential. No JWT literals were found under supabase/functions. Credential-assignment long-string candidates were confined to three test fixtures (brief163b, brief163c, businessInviteJourney), not runtime credential writers. No tests changed.

This is a targeted static literal scan, not proof against arbitrary assembled/encoded credentials or a live deployed-function inventory. onboarding-nudge-sequence's confirmed hardcoded x-cron-secret is in the database cron command, not proof of a literal in its edge-function source. It remains outstanding. The saved migration-time cleanup/whs secrets above are additional historical literal locations; never edit migration history or reproduce their values.

## Caller correction and execution modes

The actual supplied statement 11a names four call edges, not four callers of Watch:

| Caller | Callee | Saved execution mode |
|---|---|---|
| get_explore_recommendations(uuid,text,integer) | get_explore_hero | SECURITY DEFINER; 20260608095722_067e4ccf-fc27-4219-8a92-94831ae0d742.sql:3 |
| get_explore_recommendations(uuid,text,integer) | get_friend_played_recommendations | Same caller |
| get_explore_hero(uuid,text) | get_friend_played_recommendations | SECURITY DEFINER; 20260531213930_e7702672-00e7-436a-8ebd-eec11cf93a7c.sql:7 |
| trigger_watch_editorial_blurb_refresh() | get_watch_of_the_week | Live SECURITY DEFINER, owned/granted postgres per Ben's supplied wrapper evidence |

The prior live classification also calls the member functions SECURITY DEFINER. Current owner/prosecdef metadata for all overloads is still required before revokes; historical definitions do not prove live ownership. Neither of the first three edges targets Watch. There are no three additional Watch inner callers established by statement 11a. Ben reports the same wrapper calls Clip and Video; no app/edge runtime caller exists for either or for Watch. Obtain the complete live dependency inventory for all three, including policies, before closure. Do not assume revoking a callee is safe for an invoker path.

## Watch retirement bucket

get_watch_of_the_week is in the ten with no direct app/edge caller. Its only supplied current database caller is the weekly wrapper. Moving that caller to the selector makes it a retirement candidate, not an immediate authorised drop: the oldest supported build using it remains unknown, and the existing update prompt is dismissible, not a minimum-version gate. Keep it in the authenticated-only repairs for now, with session-owned subject and mismatch refusal, unless supported-build compatibility evidence establishes no remaining need before its repair is written. No PUBLIC, anon or service-role compatibility grant.

The same retirement condition applies individually to the other ten: clear database/scheduled dependencies and establish that all supported builds exclude the caller, with an enforced update boundary or reliable coverage and an agreed support policy. Missing telemetry is not zero use. Do not invent a future member surface to justify retention.

## Public editorial predicate — proposed before SQL

The schema offers posts.visibility independently of posts.status. Its post_visibility enum is mapped in golfPostRules.ts:22–29: anyone = Everyone, followers = Followers, private = Only you. Only anyone is eligible for public editorial publication. Status published alone is not an audience check.

Before ranking/LIMIT, preserve the existing time, publication, popularity, course-rating and ready-media conditions and additionally require a matching personal author with is_public true, deleted_at null, is_suspended false and email_confirmed true; require visibility anyone and auto_hidden/moderation_hidden false. Missing/null eligibility fields fail closed. email_confirmed exists on user_profiles (generated types:19378); requiring it is a proposed additional publication check, not a claim that the current function does so. Apply to the editorial selector and Clip/Video and preserve equivalent visibility protection in member Watch if retained.

posts.actor_type and actor_id coexist with user_id. A business post must not silently publish its uploader as the author. The uploaded summary lacks full sibling actor handling; that remains a preservation question for the live redacted definitions, not permission to invent a business policy or narrow away business posts silently.

## Sequence and remaining work

1. Complete redacted live body, caller/owner and secret-writer evidence; classify metadata's literal without revealing it.
2. Prepare the service-role-only Watch selector and public-content predicates; close/filter Clip and Video with revokes from public, anon, authenticated and service_role-only grants.
3. In the coordinated Vault change, switch the wrapper and centralise all confirmed literal credentials with absent-means-raise; verify before member tightening. No rotation now.
4. Repair all fourteen (including retained Watch) with authenticated-only grants; reuse msg_can_act_as for all five actor pairs. Preserve the connection set and per-member can_view_played_courses; names have no floor, both rating averages need three distinct eligible members.

PUBLIC execution on notify_friend_content_recompute merits the immediate dependency/return-type check; its revocation follows that evidence. No SQL has run here. Statement 5 → nightly switch → statement 6 remains unchanged. View fix secondary, not cancelled. Typing drops, hardcoded onboarding cron credential, other missing-object/view findings, aggregate LIMIT bug, anon table grants and business-team grants remain open in their agreed scope.

No tests added, deleted, renamed, rewritten or run for this documentation request. Last completed full suite: 16,829 tests / 1,246 files / 0 failed. Brief 255 separately added 14 tests / one file; expected scope 16,843 / 1,247 is not a verified full-suite run.