# Handicap sync cadence: one fetch per member per day — findings

23 Dec 2026. Read-only investigation. No code changed, nothing deployed, no SQL run. No function source is reproduced here.

## Change 1 — what a single 20:00 UTC enqueue picks up
- Selects every connection that is not deleted and whose failure back-off is empty or already due. Nothing else: it does not look at parked status, last success, or the hour.
- Each run is keyed by its London date and hour, so one run a day is simply one key a day. No code treats a run as first or last of the day.
- An expiring or missing shared token is logged and recorded but never stops the enqueue.
- The same-run repair only acts when the enqueue is invoked twice in the same London hour, so under a once-daily schedule it never acts.
- Run-hour readers: the worker's pace read (newest run only) and the admin pipeline card (display).

## Found: quiet hours and a 20:00 run
- 20:00 UTC is 20:00 London in winter and 21:00 in summer; quiet hours start at 22:00. Of the 236-minute window, about 49% (winter) or 75% (summer) falls in quiet hours, so those members' rounds and index are held.
- The morning release asks only for rows carrying that morning's London date. Evening rows carry the previous date. Today the 02:00 run supplies a same-morning row that releases everything held for the member; without it nothing does.
- Unverified: whether the database claim matches the date exactly (definition requested from Ben).

## Change 2 — how rows are claimed and what is lost
- Shared token already unusable at the start of a tick: the worker stops before claiming. Rows are untouched and are picked up when the token is replaced. Nothing is discarded.
- There is no cut-off at the end of the window. The window only sets the pace; past it, the worker claims whatever is left, up to the per-tick ceiling, so catch-up is a burst rather than paced.
- Each claim spends an attempt. A row left claimed (token refused mid-run, or the 90-second budget ran out) is reclaimed after the stale interval, and after the maximum attempts it is neither completed nor failed and, by the documented claim contract, no longer claimable. This is the row that is silently lost.
- A genuine failure retries on the same stale interval and is marked failed at the maximum attempts.
- The worker's claim takes no run argument, so whether older runs' open rows are still claimed depends on the database function (definition requested).

## Change 3 — on-demand refresh
- Not present. The only caller of the per-member sync is the "Sync now" button on the manage screen, with a 60-second cooldown held in the screen only. The function itself has no cooldown, does not check parked status and does not exclude deleted connections.

## Also found
- The older six-hourly sweep still exists in code and fetches from England Golf outside the queue; whether its schedule is active is unknown from here.
- Member-facing wording that states the cadence: the manage screen and disconnect sheet ("every 6 hours") and the consent screen ("Up to four times a day", signed-off wording).
