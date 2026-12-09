# WHS Addendum 15 — release on arrival

## Result
Implemented Ben's queue-identity ruling and the release-model change. No SQL was executed, no migration was written, `feed_config` was untouched, and nothing was published.

- Queue rows now use `(connection_id, run_date, run_hour)`. Both values come from Europe/London at enqueue time. The old release-boundary date rule and enqueue fetch window are gone; backoff eligibility remains.
- The worker makes one quiet-hours decision at claim time from `quiet_start_hour` and `release_hour`. Day runs write released rounds, write the live handicap index/snapshot, mark the queue row released, and emit `rounds_released`. Quiet runs defer those steps. Initial imports retain immediate release.
- Daytime queue `released_at` is the idempotency boundary that prevents the 06:00 release job claiming and notifying a daytime row again.
- `whs-release` retains `claim_whs_release_batch`'s signature and today's local `run_date`; it does not read `run_hour`. The 14-day prune remains keyed on `run_date`.
- Worker and release job share `whsRoundsReleased.ts`. Copy is exactly "Your rounds are in"; one round opens `/round/{id}`, several open `/profile?tab=rounds`, and no row is emitted when there are no new rounds.
- `rounds_released`, `handicap_country_live`, and `handicap_authority_live` share the "Your rounds and handicap" category. `course_analytics_updated`, its producer, routes and parity cases are removed.
- Rate prompts outside 08:00–20:59 now persist with `send_after` at the next local 08:00 instead of being dropped.
- Enqueue logs `preauth_token_expiring` without blocking or refreshing and records separate token state for the pipeline card.
- The read-only admin pipeline card uses `get_admin_whs_pipeline`, with per-run counts, drain duration, error classes, five slowest members and token state. Connection freshness presentation now uses 30 hours.

## Tests
Baseline: **13,154 tests / 1,087 files** from the four committed Brief 138 records.

- Affected run: **630/630 tests across 35 files**, zero failures. Evidence: `addendum-15-affected.json`.
- Application typecheck: passed (`oj typecheck -b --noEmit`).
- Deno check: passed for enqueue, worker, release, prune, process-push-queue, gam-evaluator and sync-whs-due.
- Four sequential foreground shards, each verified and committed before the next:

| Shard | Tests | Files | Commit |
|---|---:|---:|---|
| 1 | 3,174 | 273 | `ea47230880` |
| 2 | 3,199 | 273 | `a54ba5d6cb` |
| 3 | 3,297 | 273 | `b0f5278e0d` |
| 4 | 3,500 | 270 | `8e19975215` |

Final: **13,170 tests / 1,089 files**, zero failures. The exact +16 tests / +2 files reconciliation is:

| File | Before | After | Reason |
|---|---:|---:|---|
| `src/test/whsReleaseModel15.test.ts` | 0 | 11 | New release/copy/notification/category/deferral checks |
| `src/test/whsPipeline15.test.ts` | 0 | 4 | New pipeline mapping and hand-run contract checks |
| `src/test/whsQueueRules.test.ts` | 11 | 12 | Old release-boundary cases replaced by local run identity and quiet-hour cases |

Every other file count is unchanged. In particular, `notifRoute.parity.test.ts` adds two `rounds_released` fixtures and removes the two authorised analytics fixtures, for no net count change; `pushTitleLength.test.ts` and `health.test.ts` also remain unchanged in count.

## Authorised existing-test edits
- `whsQueueRules.test.ts`: replaced old assertions such as `expect(runDateFor(at('2026-12-05T07:00:00Z'), 7)).toBe('2026-12-06');` and the pre-release claim-stop cases with Ben's local-date/local-hour and quiet-hours rules.
- `notifRoute.parity.test.ts`: removed `{ name: 'course_analytics_updated', ... }` and the `course_analytics_updated with entity_type course` shadow fixture; added one-round and several-round `rounds_released` parity fixtures.
- `pushTitleLength.test.ts`: replaced `['course analytics', P.courseAnalyticsUpdated(COURSE), [COURSE]],` with the new rounds-released copy case.
- `health.test.ts`: replaced `expect(titles({ eg: { freshest_hours_ago: 13 } })).toEqual(['danger:No England Golf sync for 13 hours']);` with a no-issue 13-hour assertion and a danger 31-hour assertion, implementing the original 30-hour requirement.

No Settings test edit was needed: adding the new category and removing Course analytics leaves the category total at 11.

## Deployment
Deployment succeeded for:

| Function | Source SHA-256 |
|---|---|
| `whs-sync-enqueue` | `b6e9901012e4f1369a4bdd3a7e78e591e723598268f0edc3948e744dc0749413` |
| `whs-sync-prune` | `b003b9a9dc551d56fdf8e4a9bb3e45c1b9e60c4b19715ca26b3569b7dab35d4e` |
| `whs-release` | `dbd8ab78af0266d7fdc4c23c09b97fe98a434d2735509bc4658551ad6bafdc58` |
| `whs-sync-worker` | `c008421f558e489fb63f5bb6c405e1e7454304f8ac7481beee5b1928557984e9` |
| `process-push-queue` | `032ae99de82661938517fec038dc4c5e20880eddff03383b369ead6b2b265ce8` |
| `gam-evaluator` | `31902b2b7b9025a2f6c55f50ff59a0b35929202f7b38260cac5f1958b09aaf8a` |
| `sync-whs-due` | `a04c2b4ed2bcd496581c439a0ea80cddae9832124e240e0103446a8b6ee5cca8` |

The last two are included because this brief changes their live behavior: evaluator deferral and removal of the legacy analytics-notification caller.

## Ben's hand-run and scheduling steps
- `docs/sql/whs_pipeline_addendum15.sql`: hand-run `get_admin_whs_pipeline`, carrying the approved guard verbatim. Until applied, the new admin card's RPC is unavailable.
- `docs/sql/queue_due_notifications_addendum15.sql`: hand-run the general due-notification sweep. Requested schedule: **every five minutes** (`SELECT public.queue_due_notifications();`). It queues only `send_after <= now()` rows, then clears `send_after`; null rows are untouched.
- **Correction (9 Dec 2026):** the original draft of that file inserted into `push_notification_queue` itself while also clearing `send_after`, which fires `on_notification_queue_push_when_due`, so every deferred notification would have queued twice. It also skipped the business recipient branch, `muted_user_ids`, the non-null `onesignal_external_id` filter and the title/body fallbacks. It was never run. Ben applied a corrected version (due rows, `FOR UPDATE SKIP LOCKED`, limit 500, clear `send_after`, return the count; the trigger does the queuing), and the file now mirrors it.
- Keep the existing 08:00 / 14:00 / 20:00 / 02:00 UTC fetch cadence and schedule `whs-release` at the configured 06:00 local release. At cutover disable legacy job **87** and move friend-content job **58** to 07:30, as Addendum 10 specifies.
- Live cron delivery, real England Golf responses, notification delivery and the signed-in admin card were not exercised here. Deployment confirms submission, not those live checks.

Implementation commit: `1aa34527cd`. Shard commits are listed above.
