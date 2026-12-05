# Addendum 8 — report (stopped before building; no code, SQL or deploy)

## 1. Cron header — CONFIRMED, with one fact Ben must match
All four new functions (whs-sync-enqueue, whs-sync-worker, whs-release, whs-sync-prune) call `cronAuthFailure` in `_shared/whsQueueRuntime.ts:19-23`, which is the same check as sync-whs-due (`index.ts:111-121`): header `x-cron-secret` (query `?secret=` also accepted, as in sync-whs-due), compared to the edge env secret `CRON_SECRET`. No Authorization header or anon key is needed.
The functions never read vault. The match works because jobid 87 sends vault `whs_cron_secret` and that value equals the function env `CRON_SECRET`, which is shown by job 87 not getting 401s. The four new jobs must send the same vault value in the same header.

## 2. auto_queue_push_notification — NO type allowlist
Latest definition (`migrations/20260723065918…sql`): the only type check is the recipient's `muted_types` (business: business_accounts.notification_preferences; personal: notification_preferences). Every other type fans out. rounds_released needs no allowlist entry.
Push tap routing is separate: `_shared/notifRoute.ts` (server) and `activity-v2/utils/activityLinks.ts` (client, parity test `notifRoute.parity.test.ts`) need a rounds_released case. A Settings category entry in `notificationCategories.ts` decides which mute switch covers it. Ruling needed: which category (proposal: the one holding course_analytics_updated, so existing mutes keep applying).

## 3. rounds_released copy — PROPOSED, not shipped (the addendum requires the wording first)
- Title: `Your rounds are in`
- Body, 1 round: `Your round at {course} is on your card.`
- Body, 2+ rounds: `{n} rounds are on your card, latest at {course}.`
- Tap: the member's own Rounds tab.
Nothing ships until Ben approves or replaces this. whs-release still writes course_analytics_updated for now.

## 4. Rate-course prompts — STOP: the premise doesn't match the code
- jobid 157 / played-rating-reminders writes type **`rate_played_course`**, not `rate_course_prompt` (`selection.ts` REMINDER_TYPE; header line 4). Its eligibility is **`course_played_ticks.created_at` ≤ now − 2 days**, `reminded_at` null, the course not already rated, max one reminder per 7 days, respecting muted_types. Auth is `x-internal-secret` (INTERNAL_FN_SECRET), not the cron secret. It never reads whs_scores or play_date.
- The live `rate_course_prompt` type (the 81 rows) is written by **gam-evaluator** (`index.ts:2525-2618`): one per user and course ever, weekly cap, and the 08:00–20:59 local window. This is the prompt that is lost for rounds evaluated at 07:00.
- So changing job 157 to "released_at within 24 h" would change a different notification. It would also take it from a 2-day delay to same-day, and from ticks (which don't come from WHS) to rounds, and it still would not restore rate_course_prompt. Not built.
- Ruling needed: (a) leave the evaluator prompt skipped for 07:00 releases; (b) widen the evaluator window to include 07:00; or (c) apply the released_at rule to job 157 as a deliberate change to rate_played_course, knowing the differences above.

## 5. Health RPC admin guard — CANNOT REPORT from the repo
`get_admin_health_golf/app/jobs/log` (used by `useHealthLenses.ts`) have no definition in `supabase/migrations`, so their guard cannot be read here. `public.admin_guard` exists in the live function list, but I can't confirm the health RPCs use it. Ben: please export `pg_get_functiondef('public.get_admin_health_jobs'::regproc)`.

## 6. Consolidating connect-whs and sync-whs-one — STOP: moving them onto the shared sync changes behaviour
`syncOneConnection` differs from sync-whs-one in ways the brief does not rule on:
1. It writes `next_sync_after` on success and through `markFailure`. sync-whs-one deliberately never writes it ("sweep-owned").
2. Its failures go through markFailure backoff. sync-whs-one only bumps failures on auth_failed and leaves transient errors untouched.
3. It sends a course_analytics_updated push for new rounds when release is "now". Manual sync never pushes today.
4. It treats a failed list-scores/list-friends as `partial`. sync-whs-one fails the whole call with 500 `sync_failed`.
5. The response contract differs. The app reads sync-whs-one's `credentials_invalid` / `eg_connection_refreshing` / `eg_unavailable` / `no_connection` codes and snake_case counts; the shared result is `{status, scoresUpserted…}`.
6. It sets `initial_sync_complete: true`. connect-whs owns that flag around its initial sync (713 lines, with vault storage, attempt recording, `withOneAuthRetry` and its own friend upsert).
Proposal: add options to the shared sync (`schedule: boolean`, `notify: boolean`, `failureMode: "backoff" | "manual"`) with today's sweep defaults. Each endpoint then maps the shared result to its current response codes, and today's behaviour stays exactly the same. Awaiting a yes, or other rulings on items 1–6.

## 7. Recorded, not acted on
- create_round_posts (116): no change, per the addendum.
- friend_content_nightly (58): Ben moves it to 07:30. Its delegate functions are still to be pulled.
- Deferred and not started: the refresh_latest_records_cache laterals, the stat_browse_base whs branch, whs_handicap_distribution.
- jobid 129 literal secret: noted, not ours.
- jobid 87 stays active until cutover.
