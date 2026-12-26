# Security and messaging — report 13

26 December 2026, 17:12 UTC evidence. Addendum to report 12. Documentation only: no SQL, migration, database function body, application change, deployment, credential rotation or Vault deletion.

## Redacted live bodies now supplied

| Function | Confirmed live behaviour | Consequence |
|---|---|---|
| notify_friend_content_recompute() | SECURITY DEFINER, returns trigger, PUBLIC/anon/authenticated/service_role execution. Returns NEW without HTTP when adjusted_gross is null; otherwise queues an asynchronous HTTP request with score_id, connection_id, play_date, adjusted_gross, is_counter and course_id. Contains a 219-character JWT-shaped literal; no Vault read. | Withdraw the inference that PUBLIC execution alone allows an ordinary anonymous invocation to fire HTTP: a trigger-returning function cannot be called as an ordinary function. Its actual trigger attachments, allowed writes on those relations and destination still determine reachability. The literal's role is not proved by its shape or the service-role comment. Keep it out of reports and replacements until classified. |
| refresh_expired_course_mood_blurbs() | SECURITY DEFINER, returns integer, clients closed. Literal Bearer; reads INTERNAL_FN_SECRET from Vault and raises if absent. Selects expired course_id/user_id/mood rows, oldest first, limit 500; queues HTTP with those fields, sleeps 0.1 seconds per row, returns count queued. | Centralise the Bearer with an absent-means-raise guard, preserving the internal-secret check and pacing. Its role is still unknown: do not assume it matches the separately confirmed anon editorial-wrapper key. Returned count is requests queued, not successful refreshes. |
| trigger_video_metadata_backfill() | SECURITY DEFINER, returns void, clients closed. Builds Authorization using current_setting('supabase.service_role_key', true); catches every exception and emits a warning. Flagged literals are a 37-character path beginning /fun and a 25-character setting name beginning supa, neither JWT-shaped. | Strike the opaque-literal credential finding: these are a URL path and setting identifier, not embedded credentials. No literal credential needs moving. A missing setting is not explicitly refused, and a thrown error is swallowed into a warning. This is a separate credential-source/failure-reporting question, not proof that the scheduled backfill fails live. |

The redactions are not executable SQL: header pairs and endpoint paths were withheld. Do not reconstruct the Notify destination from the function's name or its comment. No credential value is required in chat.

## Receiver checks — repository source only

- `generate-course-mood-blurb/index.ts:44–45` requires the internal secret before reads. Its known editorial caller's confirmed anon Bearer is for the platform gate, not privileged handler authorization. This does not establish the refresher's literal role or redacted live destination.
- `backfill-video-metadata/index.ts:163` calls `requireInternalOrServiceRole`. `supabase/config.toml:96–97` disables the platform JWT gate for that function. `_shared/internalAuth.ts` accepts the internal secret or the exact configured service-role Bearer, refuses public/member tokens, and requires INTERNAL_FN_SECRET to be configured. An anon-only replacement would fail the handler check. Reusing the existing internal-secret path would avoid sending a service-role credential, but is not changed or deployed here.
- No current repository function path matched friend-content-recompute or a Notify receiver. The redacted live endpoint prevents a definitive receiver audit; the comment in gam-evaluator is not a receiver or deployment record.

These checks establish saved behaviour only. They do not establish which receiver version is deployed or successful HTTP responses.

## Refresh identity seam — report, do not silently repair

The supplied refresh loop omits post_id. The saved blurb handler chooses its editorial `(post_id, mood)` branch only when post_id is supplied (`generate-course-mood-blurb/index.ts:223–237`); otherwise it writes the course/user/mood branch with post_id null (`:252–264`). If expired post-scoped rows enter this loop, it cannot target their original post-scoped slot. Live cache shape and affected rows must be checked before asserting current impact or changing selection. Do not bundle a guessed cache repair into credential centralisation, and preserve the per-member user_id for non-editorial refreshes.

## Evidence still needed before coordinated replacements

1. Statements 16–18: live owners/signatures/grants, all-schema Vault writers, function/trigger/policy/cron dependencies. In particular, establish Notify's trigger relations and write paths before judging its PUBLIC grant or proposing a revoke.
2. JWT role claims only for Notify and the expired-blurb refresher; no tokens, raw Vault descriptions or unguarded function definitions. If either is service_role, stop before replacements under the standing ruling; never rotate first.
3. Confirm Notify's destination path without credentials and the receiving handler's deployed authorization. Endpoint names alone do not prove authorization.
4. Full current pick definitions/candidate actor handling remain required for faithful selector and Clip/Video replacements; summaries are not sufficient to reproduce ranking and business authorship.

Metadata is excluded from the embedded-literal change. Any move from its setting-based service-role source to Vault/internal-secret authorization is separately identified, preserves the existing handler contract and needs live caller verification; no inferred privilege upgrade.

## Unchanged sequence and scope

Separate service-role-only Watch selector and public-content filters first; Clip/Video closed to clients; switch the weekly wrapper and centralise confirmed credential purposes in the coordinated replacement; verify before tightening member Watch and the other thirteen authenticated-only readers. Null subject means caller, mismatches refused, msg_can_act_as reused for all five actor pairs. Per-member can_view_played_courses precedes names/counts/averages; names no floor, both averages three distinct eligible members; connection helper unchanged.

Statement 5 → nightly switch → statement 6 remains unchanged. View work remains secondary, not cancelled. Typing cleanup, onboarding cron secret, unnamed Vault references, missing-object coverage, aggregate LIMIT bug, anon table grants and business-team grants retain their existing holds/scopes. Brief 255 remains separately stopped.

No tests added, deleted, renamed, rewritten or run. Last verified full suite remains 16,829 tests / 1,246 files / 0 failed. Brief 255 added 14 tests / one file, all focused checks passed; expected total 16,843 / 1,247 is still not a verified full-suite run. Documentation changes do not alter that count.