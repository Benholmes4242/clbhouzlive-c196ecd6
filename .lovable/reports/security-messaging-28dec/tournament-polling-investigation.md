# Tournament polling — read-only investigation, 28 December 2026

## Final ruling — 15:49 UTC

Ben confirms Pro and permanently withdraws live-window gating. Tournament-live-sync stays every minute; this flag is closed, not deferred. The open timing-data question is no longer needed for this decision.

Ben's corrected six-hour sample totals 1,770 scheduled invocations reporting no work: 1,000 without a message, 360 no pending notifications, 360 no live tournaments, 36 no metadata backfill, seven no scheduled predictions, six no orphans and one no unmapped WHS courses. Extrapolation is 7,080/day and 212,400 per thirty days, approximately 10.6% of the included two million. This is not actual month-to-date usage or a guarantee that all future invocations stay flat; the fixed scheduled baseline does not scale with membership.

Ben reports no invocation charge, compute/PITR costs and an enabled organization spend cap. Supabase documents that covered usage can be disallowed/restricted after quota exhaustion; compute and PITR are not covered. Before any quota-heavy backfill, retention-free table or storage/egress expansion, flag outage risk and establish headroom. Never disable the cap as a workaround. Source: https://supabase.com/docs/guides/platform/cost-control

The earlier investigation below is retained as historical evidence, not an active recommendation. Durable hourly failure history remains a separate proposal; metadata wrapper drop requires clean 23a. Other open gates remain unchanged.

## Accepted operational evidence

Ben accepts the header-only removal and six deployments. His six-hour response window contains no 401s; jobs 125/126 did not run in that window, so this is not positive evidence for those receivers. He identifies their schedules as Sunday 03:15 and 03:45 and retains his 06:00–09:00 check. No secret equality inferred, no secret read or changed.

Ben's response grouping included a changing duration field: about ten underlying responses, not a hundred independent behaviours. His six-hour sample reports tournament-live-sync returning no live tournaments every minute. The deployed log lookup here independently returns nine consecutive no-live messages at 15:32–15:40 UTC. This bounded sample confirms repeated empty outcomes, not annual usage or absence of other work.

## What the schedule sources can tell us

| Source | Available information | Limitation |
| --- | --- | --- |
| sr_tournaments | start_date, end_date, status, timezone, course_timezone, current_round and current_round_status; linked season | Generated types permit missing dates/status/timezone. These fields alone do not establish first tee within one hour. Actual live values and coverage were not queried. |
| sr_seasons | Tour/year identity used to choose the provider and exclude retired tours | A gate must reuse the shared retirement rule rather than implement its own exclusions. |
| sr_tee_times | tee_time, tournament_id and round_number | Earliest tee can define a scheduled round start when present and parseable. No scheduled finish is established by this source; missing or stale draws cannot mean no play. |

`sportradar-sync/index.ts:345–430` writes schedule dates/status directly from the provider and timezone from course_timezone or venue resolution. `daily-schedule-sync/index.ts:127–149` calls that existing schedule action. The 06:03 cron time is Ben's supplied evidence, not a schedule read here.

`tournament-live-sync/index.ts:833–838` uses created/scheduled events whose date range includes today for status resolution. The per-event gate uses venue-local 05:00–21:00 (`countryTimezoneMap.ts:176–204`), but trusts active status over a passed date range (`index.ts:423–425`). `liveStatus.ts:12–15` includes inprogress, playoff variants and suspended/delayed/weather/holdup states. A date-only or inprogress-only dispatch gate would omit protected cases.

Live timing completeness was not queried. The final ruling removes the need to obtain it for polling; no follow-up investigation remains pending. No SQL run, no migrations written, no private row export attempted.

## Other work behind the empty response

The no-live return is at `index.ts:306–320`, after sync-log insertion, stale-event reconciliation, status resolution, upcoming tee-time work and prediction checks. It also calls dispatchTeeAlerts. Thus “No live tournaments found” is not proof of no provider request or no useful work before the return.

The shared provider cadence already differs from invocation cadence (`sportradarCadence.ts:5–30`): leaderboard every five minutes at offset zero, scorecards every fifteen at offset two, hole stats every thirty at offset seven, in-play draws every thirty at offset twelve, status resolution every five at offset three, and pre-event draws at minute zero every three hours. These are existing rules, not proposed changes.

Any later cadence decision must preserve tee-alert timing, pre-event draw refresh, prediction preparation and final reconciliation, including delays/playoffs and missing-data recovery. Slowing calls to only minute zero would lose existing offset-based work. Adding a new scheduler that copies these mechanisms would violate the existing-mechanism rule.

## Costs: published rates versus this account

The authorized Lovable cost lookup covers 22 December 00:00 to 28 December 15:40:49 UTC. It contains only Build usage, no recorded external Supabase invocation costs. Its Cloud invocation quote is not the price of this user-managed Supabase project and is not used below.

Supabase's published pricing lists 500,000 included invocations on Free and two million on Pro/Team; Pro/Team overage is $2 per million in whole-million packages. Invocations count regardless of response status, except OPTIONS. Quota/billing belongs to the organization, not this one function.

Sources:
- https://supabase.com/docs/guides/platform/manage-your-usage/edge-function-invocations
- https://supabase.com/docs/guides/platform/billing-on-supabase

Conditional arithmetic from Ben's reported one-minute schedule, not an invoice:

| Scenario | Potential calls |
| --- | ---: |
| Every minute | 1,440/day; 43,200 per 30 days; 525,600 per 365 days |
| Illustrative wholly idle period, every thirty minutes | 48/day; 1,440 per 30 days |
| Difference for that illustrative idle month | 41,760 calls, 96.7% fewer |

At the published overage rate, 43,200 calls corresponds to $0.0864 of linear overage-rate equivalent, not an actual monthly charge. Actual marginal bill reduction can be zero within quota or without crossing a whole-million package boundary. All-live months have no savings under the intended rule. Actual plan, total organization usage, invoice and payment evidence are unavailable; no cash saving claimed. Database work and provider quotas are separate from invocation pricing.

These earlier cost scenarios are historical only. Ben's final Pro ruling closes the gating idea permanently; no mechanism is approved or pending and no plan/timing answer is required to continue this closed item.

## Verification and unchanged scope

Latest completed full suite, already run before this upload: 16,965 tests / 1,258 files / zero failures, four sequentially committed parts. This includes the eight header-only cron tests and seven USA collection tests: 16,950 + 8 + 7 = 16,965. It satisfies the request to include the cron change in the full suite before another shipment. No tests added, edited, deleted or rerun in this report-only investigation.

Only this report and roadmap change in the repository; binding rulings updated in project memory. No app code, schedules, deployments, SQL, migrations or secrets changed. Push queue remains per minute; reconciliation remains fifteen minutes. Metadata job 52 success is Ben's evidence; dependency check 23a remains a prerequisite to its wrapper drop. Durable hourly history, overlay siblings and all other listed security/repair/Vault/pacing gates retain their existing scope.