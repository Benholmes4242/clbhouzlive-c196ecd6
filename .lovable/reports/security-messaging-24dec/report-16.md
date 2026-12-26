# Security and messaging — report 16

26 December 2026. Documentation only. No live SQL, migration, deployment, rotation, Vault write/deletion or application change. All function-body analysis below is explicitly of repository copies; cache and drop facts are Ben's supplied live results.

## Confirmed closure and approvals

- Notify: 20a returned no rows, 20b ran, 20c returned zero. Dropped and verified by Ben. The sole privileged literal identified in the supplied live sweep is gone with it; historical copies are not erased by that drop.
- Metadata wrapper: drop approved after a fresh dependency check. Ben runs the check, separate non-CASCADE drop and verification. Job 52 and backfill-video-metadata are unchanged.
- Statement 21 answered: 55 cache rows, every post_id null; bucket 11, foryou 10, friends 12, hero_feature 1, hidden 11, weekend 10. No editorial moods; 31 rows expired at Ben's check.

## Receiver trace: what gets written and where

Source: supabase/functions/generate-course-mood-blurb/index.ts.

| Step | Exact behaviour | Evidence |
|---|---|---|
| Access | Internal-secret check before reads; invalid course/mood refused | 40–54; _shared/internalAuth.ts:18–40 |
| Allowed moods | Six course moods plus watch_of_week, clip_of_week, video_of_week | 8–13 |
| Optional personal context | Reads the supplied member's top five rated courses when user_id exists | 89–106 |
| Optional post context | Reads post and creator only with post_id AND an editorial mood; no visibility validation in this read | 115–142 |
| Generation | Gateway request; on no usable result, local course-fact fallback | 172–217 |
| Expiry | Explicit now + 30 days for usable model text, now + 7 days for fallback | 220–221 |
| Editorial identity | Only post_id + editorial mood enters this branch. Delete matching post/mood, insert course_id, user_id null, supplied post_id, unchanged mood, blurb, generated_at and expires_at | 223–248 |
| Course/member identity | Otherwise upsert course_id / supplied user_id or null / unchanged mood, explicitly post_id null. Conflict target course_id,user_id,mood; on upsert error, delete matching course/member/mood with null post_id and insert | 250–290 |
| Outcomes | Insert failure returns 500 with cache-write error; success returns blurb, used_fallback and ttl_days | 244–248, 286–300 |

Correction, 26 December 18:18 UTC: Ben confirms the live weekly wrapper sends course_id, post_id and mood and skips picks missing either id. The earlier attribution of missing post_id to that wrapper is withdrawn. The live expired-row refresher is the caller that omits post_id. A refresher request with an editorial mood but no post_id enters the receiver's course/member branch and, if successful, writes that same editorial mood with post_id null. It cannot satisfy the picks' post_id/mood/future-expiry join.

Crucial distinction: missing post_id explains why even a successful write would be unusable by the picks; it does NOT explain the complete absence of editorial mood rows. Successful writes from this repository receiver would leave those moods present. Possible remaining causes include no eligible non-null picks, requests refused before receiver execution, HTTP failures, cache constraints or subsequent deletion. None is proved by the supplied cache snapshot.

The latest-log tool returned no logs for generate-course-mood-blurb. That is no diagnostic evidence, not proof of no executions. No endpoint was invoked: an internal call would spend on generation and write cache data. Further receiver investigation is now held for Ben's candidate funnel and format/processing breakdown; zero eligible picks is an unproved hypothesis, not an established fault.

## Scope and history: confirmed versus unproved

The supplied snapshot proves every editorial why_ai join is unmatched NOW and the weekly freshness guard is false for every eligible non-null pick NOW. The wrapper skips missing post/course ids, so it does not necessarily queue three requests on every run. There is no historical cache audit or job/HTTP execution record in the supplied evidence proving every past run had three eligible picks or that an editorial blurb never existed. Do not convert present cache contents into a lifetime claim.

There are two intended logical scopes in one table: course/member/mood and post/mood. The six existing moods match the receiver's course/member branch. This confirms the design and current stored course data, not successful operation of every monthly cycle or which writer created every row.

Saved schema already attempts post scope: 20260422174809_9cfa52b8-4a75-4619-8c44-05594c6efd9f.sql:9–30 adds post_id, nine mood values and a partial post/mood unique index. Older schema uses a COALESCE expression index for course/member/mood, not necessarily an upsert-compatible plain unique constraint (20260421210252_33f870ca-8f98-4dfa-805a-db04660d3135.sql:5–17). The receiver's fallback accommodates an upsert error but is not evidence that the live indexes are correct.

Recommendation: explicit editorial identity and payload, fail-closed public-content checks before selection AND before generation, and verified cache writes/joins. Do not create a separate table merely from the 55-row snapshot: establish live constraints/indexes first. A separate editorial table is an optional later isolation choice, not authorised work in this pass. Preserve course/member moods and existing data.

## TTL versus monthly refresh

The receiver, not the wrapper, explicitly sets expiry: 30 or 7 days. Ben's 18:18 column list confirms the live table default is 30 days; the receiver explicitly sets the seven-day fallback. Constraints/indexes/triggers still await statement 25. Job 51's supplied live schedule is first of month at 03:00. The live refresher only queues rows already expired, capped at 500, paced at 0.1 seconds; its integer is queued requests, never confirmed successful refreshes.

This is a real coverage mismatch. A seven-day fallback refreshed at a monthly boundary expires about 23–24 days before the next run. A 30-day row can still be unexpired at the next monthly check (especially after a 28/29-day month), then expire just after it and wait almost another month. Request delays and failures can widen gaps. The 31/55 expired confirms current missing freshness, not duration for every row or that all members see no blurbs most of every cycle.

No design evidence makes monthly deliberate for uninterrupted coverage. The Courses hero consumes why_ai only when non-empty (CoursesPageHero.tsx:89), and its hook holds data six hours with no mount/focus refetch (useExploreHero.ts:22–29), so cache expiry is not an immediate disappearance on every already-open screen. Ben now requests a non-monthly proposal and authorises carrying post_id through the refresher; report 17 states the proposed cadence and removal of database sleeping. No TTL, cadence, model call or course read behaviour has yet changed.

## Watch retirement: invocation evidence first

No dedicated RPC invocation ledger/count instrumentation was found in src or supabase/functions; no saved migration mentions pg_stat_statements or track_functions. That does not establish live settings or absence of a database-owned ledger.

PostgreSQL has pg_stat_user_functions counters when function tracking is enabled, and pg_stat_statements has statement call counts when enabled. Both have coverage/reset limitations; simple SQL functions may be inlined, statement entries can be evicted, and counters count database execution rather than necessarily client RPC traffic. References: https://www.postgresql.org/docs/current/monitoring-stats.html and https://www.postgresql.org/docs/current/pgstatstatements.html.

Ben's metadata check should establish language/configuration, call counters, reset horizon and extension schema, then inspect retained top-level statement/request evidence without exposing raw query text or request bodies. Calls from the weekly wrapper must be separated from direct /rest/v1/rpc/get_watch_of_the_week requests. A positive total alone can include the known wrapper. Zero since a reset, disabled tracking or unavailable request history does not prove never invoked by an old build.

After selector + verified wrapper switch: demonstrably never invoked by member builds allows drop; positive or inconclusive member-use evidence means repair Watch, authenticated only, for one release cycle, then recheck before retirement. Thirteen other repairs remain. That conditional extra repair is not a silent count discrepancy.

## Ordered work and open evidence

1. Ben: metadata wrapper dependency check/drop/verification, without touching job 52/receiver.
2. Ben: cache columns plus constraints/indexes/triggers, invocation settings/counters and retained HTTP outcomes. No raw credentials or Vault descriptions requested.
3. Separate service-role-only editorial selector; close/filter Clip and Video; all three select only public-author/Everyone eligible posts before ranking. Explicit post scope repair remains a separately stated change, not silently bundled.
4. Current Vault pass: only the two function-body anon literals; preserve schedules, payloads and internal-secret checks. 29 cron commands later. No weekend rotation.
5. Switch wrapper, verify generation/cache/selection behaviour; then thirteen other member repairs and invocation-conditioned Watch retirement/one-release repair. Reuse msg_can_act_as; names no sample floor, per-member can_view_played_courses, both averages three distinct eligible members.
6. Rotation readiness: validate-prediction-field-status must cease preferring the hand-stored key before rotation; gam-course-mapping-echo's fallback is subsequent tidy-up. API-key scheme awaits Ben.

The 88 unnamed Vault rows remain untouched until every writer/reference is accounted for. Statement 5 → nightly switch → statement 6 unchanged. Course-history view repair, typing drops, report-only grants and aggregate LIMIT bug retain their prior scope. Brief 255 remains separately stopped.

## Checks and counts

Documentation only; no tests added, deleted, renamed, rewritten or run. Last verified full suite remains 16,829 tests / 1,246 files / 0 failed. Brief 255 adds 14 tests / one file without a full-suite run (expected combined 16,843 / 1,247, unverified). No application behaviour or blurb fix is claimed exercised.