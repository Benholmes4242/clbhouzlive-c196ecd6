# Security and messaging — report 11 (26 December 2026)

Report before replacement statements. No SQL run or written, no app or edge changes, no deployment or rotation. This report supersedes report 10's presentation of closing grants and filtering candidates as alternatives: both are required.

## What this upload establishes

Ben requires both closed editorial execution and public-content-only candidates. Closing grants does not prevent the wrapper publishing a restricted post through course_mood_blurbs. Clip and Video remain outside the fourteen unchecked-member-id repairs: neither takes parameters.

The uploaded text refers to statements 13, 14 and 15 being attached, but contains no result tables, decoded role value, Vault-name list or redacted sibling definitions. It says the saved anon-key reading is the likely answer and describes the conditional response if the live role is anon versus service_role. Therefore the live Bearer role is still unconfirmed here; it must not be reported as verified anon. No rotation is proposed or performed. If the actual role is service_role, stop before replacement statements and handle the dependency/rotation sequence separately.

Future pg_get_functiondef statements must retain the key-literal guard. No such statement is issued in this report. Ben's corrected redaction excludes underscore and hyphen from the long base64-run class, preserving identifiers; raw function definitions must never be returned if the guard detects a key.

## Sibling filter evidence

Saved definitions: supabase/migrations/20260422195345_b06efd71-1bb4-439d-bc63-79d1360f2c32.sql, get_clip_of_the_week at line 597 and get_video_of_the_week at line 652.

Both have no parameters, are STABLE SECURITY DEFINER with public search_path, and select a single global pick. In each, candidates filter on the last 14 days, published status, more than 10 likes and a course with at least five ratings, plus completed media of the relevant format. Neither candidate filter checks the author's is_public, deleted_at or is_suspended, or the post's visibility. The author is left-joined only after the winning candidate is selected. A restricted author's post is therefore eligible in these saved definitions. Ben's latest text confirms the corresponding omission in the live Watch definition. Live sibling confirmation awaits the actual guarded statement 15 output.

Saved grants to anon and authenticated are recorded in 20260422174809_9cfa52b8-4a75-4619-8c44-05594c6efd9f.sql:298 and :376. These are historical source evidence, not verification of current grants.

## Proposed candidate tests — before any replacement is written

The audience is posts.visibility, not publication status or an author's course-history setting. The generated schema declares the post_visibility enum, and src/features/post-v2/lib/golfPostRules.ts:22–29 maps its values:

| Stored value | Member label | Editorial eligibility |
|---|---|---|
| anyone | Everyone | Eligible only if the other author/content checks pass |
| followers | Followers | Excluded: public editorial publication must not depend on someone following the author |
| private | Only you | Excluded: only the author can see it |

The saved posts SELECT policy in 20260629123203_58518a0b-2e4a-4487-8bf5-dee122d4acc8.sql independently confirms these three branches. It is not evidence of the current live policy, and relying on RLS alone is insufficient for a SECURITY DEFINER selector.

For personal posts, before scoring and LIMIT, require a matching author with is_public explicitly true, deleted_at null and is_suspended explicitly false; require visibility = anyone. Null or absent author/public/suspension information fails closed. Preserve the existing publication, time, score, rating and media conditions. Filter before choosing the winner, not after, so an ineligible top-ranked post cannot suppress the next eligible pick.

The schema also carries posts.auto_hidden and posts.moderation_hidden. Public editorial selection should exclude either hidden state, rather than treating published status as proof that moderation permits publication.

posts has actor_type and actor_id as well as user_id. Business composer posts use anyone (useComposerVisibility.ts), but the siblings currently return the uploader's user_profiles identity. The proposed personal-author predicate must not be represented as a complete business-actor policy or silently used to publish an uploader's identity for a business. The live definitions must establish which actor types these selectors support before a replacement preserves or changes business handling.

## Two protections and sequencing

1. Create the separate service-role-only Watch editorial selector with public-candidate checks; no member-id or sessionless exception in the member function.
2. Apply public-candidate checks to Clip and Video and close editorial execution: revoke from public, anon, authenticated and grant service_role, verifying anon/authenticated/service_role with has_function_privilege. For PUBLIC itself inspect proacl; PUBLIC is not a role name accepted by has_function_privilege.
3. Replace the wrapper once: switch Watch to the editorial selector and read the Bearer from Vault beside INTERNAL_FN_SECRET, raising if either value is absent. Await statement 14's names before selecting an existing Vault entry or proposing a new name. Preserve the internal-secret header and scheduled mechanism.
4. Verify the wrapper before tightening the member Watch function with the other thirteen; no null-session exception at any stage.

One grant conflict remains unresolved in the supplied brief: it requires all three picks service-role-only, then get_watch_of_the_week to be tightened alongside the fourteen with authenticated-only grants. If these refer to the same uuid,text signature, both cannot be its final execution grant. The separate editorial selector can be service-role-only while the member function remains authenticated-only, but that distinction requires Ben's confirmation; alternatively Watch is an explicit exception to the fourteen grants. No choice is made silently.

## Fourteen repairs and retirement — unchanged

Derive subject from auth.uid(), reject absent session, null supplied id means caller, refuse a different supplied id. Keep signatures for supported builds. Reuse msg_can_act_as for all five viewer-actor pairs, never extract or duplicate it. Preserve _get_user_friend_set and apply can_view_played_courses per considered member before names, counts and rating averages. Names have no floor; both rating averages require three distinct eligible members, with network_rating_avg raised from two to three. Authenticated guests use their own identity.

Retire each of the ten only after database/scheduled dependencies are removed, the last supported app build requiring its signature is identified, and an enforced minimum supported build excludes that caller (or equivalently reliable compatibility evidence is obtained). Currently the oldest active caller builds are unknown; repair rather than drop them. No PUBLIC grant is retained for compatibility.

## Remaining work and accounting

Statement 5 still awaits Ben, then nightly caller switch/test/deploy, then statement 6. Typing drop execution, onboarding-nudge-sequence hardcoded credential, report-only missing objects/views, aggregate LIMIT bug and anon table grants remain outstanding. Business-team grants remain report-only. user_course_activity view repair is secondary, not cancelled.

No tests changed or ran for this report. Last completed full-suite baseline remains 16,829 tests / 1,246 files / 0 failed. The intervening Brief 255 added brief255.test.tsx (14 passing focused tests); its full suite is held at its separately reported lint stop. Current expected full scope is 16,843 / 1,247, not a verified full-run total. No test was deleted, renamed or rewritten.