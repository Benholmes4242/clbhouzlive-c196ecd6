# Addendum 9 — report (read-only; no code, SQL or deploy)

Ruling 1 and Ruling 2 both require a report before building; Ruling 3 requires the category list before the type ships. Nothing was built.

## Ruling 1 — the existing deferred-prompt mechanism

**What it is.** `played-rating-reminders` (job 157). State lives on `course_played_ticks.reminded_at`; the function sweeps ticks with `reminded_at IS NULL AND created_at <= now()-2d`, applies `selectReminders` (newest tick per member, unrated, not muted, one per 7 days), stamps `reminded_at` first, then inserts a `rate_played_course` notification (push via the existing trigger). Auth `x-internal-secret`. It runs on Ben's schedule, not inside a daylight window — it has no window of its own.

**Can the evaluator prompt be routed through it? Not without changing what members get. Stopped here.** Reasons:
1. *Its pending store is a "played" tick.* The only way to enter the queue is a `course_played_ticks` row — a member's own "I played this" record. Writing one from the evaluator fabricates member data that other surfaces (played/unrated readers via RPCs) treat as the member's action.
2. *Fixed 2-day delay.* Selection rejects anything under 2 days old. The ruling wants the prompt "later in the day"; routed through job 157 it arrives two days later at best.
3. *Different type, copy and mute.* It emits `rate_played_course` with `playedReminder` copy that refers to the tick date. The evaluator prompt is `rate_course_prompt`, muted under "Streaks and achievements". `rate_played_course` is in **no** Settings category, so it cannot be muted at all today. Routing would silently move the prompt out from under the member's existing mute.
4. *Different dedup.* Evaluator: one per (user, course) ever, by unique index, plus 7-day cap on its own type. Job 157: 7-day cap on `rate_played_course`, per-tick `reminded_at`. Merged, the two caps no longer see each other.
5. *No window.* Job 157 sends whenever it is scheduled; it does not provide the "sweep inside the window" the ruling describes.

**What the evaluator does today** (`gam-evaluator/index.ts` `maybeEmitRateCoursePrompt`): guards (unrated, named, 7-day cap) then `isDaylightHour` 08:00–20:59 in `preferred_timezone`; outside it, `return` — dropped, confirming the ruling's diagnosis.

**Smallest fix that reuses the pattern, not the table** (for ruling, not built): keep the evaluator's guards and type; outside the window, record the due prompt as pending, and have a sweep inside the window re-run the same guards and insert. That needs somewhere to persist "pending" — every option is a schema change for Ben (a pending column/table), or reusing `notifications` with a not-yet-pushed state, which would require changing the push trigger. Ruling needed on which.

## Ruling 2 — proposed shared-core shape (not built)

```ts
// _shared/whs-fetch-core.ts — the only shared surface
export async function fetchAndUpsertRounds(
  sb, connection, token, stampReleased: boolean,
): Promise<{ scores: EgScore[]; inserted: number; updated: number }>
```
Owns exactly: `egListScores` / `egListCountedScores` / `egGetScorecard` calls, parsing, `upsertScores` (new rows stamped `released_at = now()` when `stampReleased`, else null; existing rows never touch `released_at`).

Stays in each caller (`connect-whs`, `sync-whs-one`, `whs-sync-worker`): `next_sync_after`/backoff (`computeNextSyncAfter`, `markFailure`), push emission (`maybeEnqueueAnalyticsPush`), response/error codes, `initial_sync_complete`.

**Question for the ruling** — the current `syncOneConnection` also does friends, profile handicap index, handicap snapshots, course mappings and hole enrichment. The ruling's list ("call EG, parse, upsert rounds, stamp") does not mention them. Proposed: courses-from-scores and hole enrichment go in the core (they are round data and would corrupt mappings if forked); friends, profile handicap and snapshots stay per caller as today. Please confirm or move them.

## Ruling 3 — mute categories (current list)

`likes`, `comments`, `mentions`, `followers`, `friends`, `messages`, `games`, `courses` (Course activity — friend reviews/responses), `gamification` (Streaks and achievements, incl. `rate_course_prompt`), `analytics` (Course analytics), `tour` (Tour roundups).

**No fitting category exists.** There is no "your rounds and handicap" group; existing own-handicap types (`handicap_authority_live`, `handicap_country_live`) are in no category at all. Per the ruling, a new category is needed (suggested key `rounds`, label "Your rounds and handicap") — awaiting the decision; `rounds_released` not built.

Approved copy recorded: title "Your rounds are in"; one: "Your round at {course} is ready to look at."; several: "{n} rounds are ready. Most recent at {course}."; route one → that round's scorecard, several → own Rounds tab.

## Deferred — friend functions: YES, invoked outside the nightly job

`compute_friend_featured_round` and `compute_friend_rivalries` are called by the edge function `friend-content-recompute` (lines 132, 135), whose header says it is "Called by the trg_notify_friend_content_recompute trigger" on new `whs_scores` inserts. That fires at insert time — i.e. at 02:00 when rows are unreleased — so both functions do need the filter (Ben's DDL). I cannot confirm the trigger is deployed (no SQL); Ben can check with `select tgname from pg_trigger where tgrelid='public.whs_scores'::regclass;`. No app or other edge caller found.

## Go-live blockers (unchanged count)
1. Shared core — shape awaiting confirmation above.
2. `rounds_released` — awaiting new category decision.
3. Rate-prompt deferral — job 157 not reusable; persistence choice needed.
4. Admin guard — awaiting `get_admin_health_jobs` export.
5. New: friend function filter DDL (Ben).
