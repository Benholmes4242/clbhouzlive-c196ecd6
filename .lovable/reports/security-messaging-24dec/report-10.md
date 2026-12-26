# Security and messaging follow-up — report 10 (26 Dec 2026, statement 12)

Nothing changed in the app, no SQL run, nothing deployed, no tests changed. Last full suite: 16,829 tests / 1,246 files / 0 failed.

## Statement 12 (Ben's results)
- trigger_watch_editorial_blurb_refresh(): returns void, SECURITY DEFINER, one overload, no table attachment. Not a trigger.
- Caller: cron job 53 refresh-watch-editorial-picks-weekly, `0 3 * * 1`, active. Chain: cron → wrapper → the three weekly picks → generate-course-mood-blurb → course_mood_blurbs.
- Live acl closed to client roles (postgres, service_role only).
- Live body reads INTERNAL_FN_SECRET from the vault and raises when absent; carries a second, literal Bearer value.

## Finding one — the Bearer literal
- What it is for: generate-course-mood-blurb has no entry in supabase/config.toml, so the platform's own sign-in check applies and the request needs a valid project key in Authorization before the function runs. The function itself authorises only on x-internal-secret (index.ts:44–45, requireInternalSecret); it never reads the Bearer.
- What the saved copy holds: the last saved definition (migration 20260422174809, line 479) carries the project's PUBLIC (anon) key, decoded role claim "anon", project ref matching. No saved migration carries a service-role key literal.
- What is live: unconfirmed from here. Statement 13 (chat) reads the role claim of the live literal without printing it.
- Severity: an anon key is the public key shipped in every app build, so at rest in the function catalogue it discloses nothing. A service-role key there would be serious (readable by anyone able to read function source, full database access) and would need rotating after the replacement is in.
- Fix direction: move it to the vault with the same absent-means-raise guard, in the same replacement that switches the wrapper to the editorial selector, so the wrapper is replaced once. No rotation before Ben has run and verified the replacement.

## Finding two — the two sibling picks (saved definitions; live unconfirmed)
- get_clip_of_the_week() and get_video_of_the_week(): no parameters, STABLE SECURITY DEFINER, search_path public (migration 20260422195345:597, :652). Earlier saved grant: anon, authenticated (20260422174809:298, :376).
- Neither accepts a user id, so neither shares the unchecked-id flaw. Each returns one global pick: post, author username/display name/avatar/verified, course name, counts, blurb.
- Neither reads user_course_activity.
- No caller anywhere in the app or edge functions for either, nor for get_watch_of_the_week: the wrapper is the only caller of all three.
- To check in the live bodies: the saved candidates filter is status = 'published', more than 10 likes, course with 5+ reviews, last 14 days; it has no post-visibility or private-profile test, so a followers-only or private post could be picked and shown to any caller. The saved get_watch_of_the_week file does test visibility elsewhere (line 324–326).
- Consequence for the selector: the siblings need no selector for identity reasons. Because nothing but the wrapper calls them, the simpler end state is all three closed to client roles; whether to do that is Ben's decision.

## Finding three — sequencing (agreed)
Editorial selector (service role only) → wrapper switched to it and verified on a Monday-equivalent run → only then the member-facing get_watch_of_the_week refuses a sessionless call. No null-session exception in the member function.

## Business membership — settled
Reuse msg_can_act_as(text, uuid) for the viewer-actor pair in the five feeds. No extraction, no second copy.

## Report only, not urgent — business team functions with a PUBLIC grant
delete_business_team_member, is_business_owner (both overloads), is_business_team_member, notify_business_team_added, remove_from_business_team, sync_business_member_delete, sync_business_member_to_team, upsert_business_team_member (both overloads). The SECURITY DEFINER ones check auth.uid() and raise. upsert_business_team_member(uuid, uuid, business_team_role) is not SECURITY DEFINER and has no authorization check, relying wholly on business_team_members RLS: closer look later. No action now; revokes to be briefed after the current work.

## Correction
business_team_role is a type, not a missing table: struck from the missing-objects list.

## Unchanged and outstanding
Statement 5 → nightly switch → statement 6. Fourteen repairs (null = caller, refuse mismatch, msg_can_act_as, authenticated only, names no minimum with per-member can_view_played_courses, three for both rating averages). Typing drops. onboarding-nudge-sequence hardcoded secret. Missing-object list. get_friend_rounds_since_last_visit limit bug. anon grants on course_ratings and gam_round_stats. View fix secondary.
