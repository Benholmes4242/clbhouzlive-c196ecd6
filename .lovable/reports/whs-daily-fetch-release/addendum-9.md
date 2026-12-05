ADDENDUM 9 TO THE WHS SYNC BRIEF — THREE RULINGS

RULING 1 - RATE-COURSE PROMPTS. NONE OF YOUR THREE OPTIONS. AND THIS IS NOT A BUG WE CREATED.

Your correction is right and both my previous instructions on this are withdrawn. Job 157 writes rate_played_course off course_played_ticks and never reads rounds; the live rate_course_prompt comes from the evaluator, which carries the 08:00-20:59 window.

Note what that means about today, before this pipeline exists: sync-whs-due already runs at 02:00 on its six-hourly schedule, so every member fetched in that run has been silently losing their rate prompt for as long as that job has existed. The window does not defer the prompt, it drops it. We are not introducing that fault, we are making it universal and therefore finally visible.

So do not widen the window and do not accept the loss. Fix the actual defect: when the evaluator determines a rate prompt is due but the clock sits outside the window, it must persist it as pending rather than drop it, and a sweep inside the window emits it.

Do not build new machinery for that. rate_played_course already fires two days after a played tick, so a deferred-prompt mechanism exists in this codebase. Report what it is and whether the evaluator's prompt can be routed through it. If it can, use it. If it genuinely cannot, report why before building anything new.

The member experience this is protecting: 07:00 brings one notification, "your rounds are in". The rating prompt arrives later in the day as its own thing. Two pushes a minute apart is the outcome to avoid, and widening the evaluator window to 07:00 would produce exactly that.

RULING 2 - SHARED SYNC. YES TO YOUR PROPOSAL, BUT RESTRUCTURED.

You are right that forcing three callers onto one behaviour would change error codes the app reads and give manual sync a backoff and a push it does not want. My instruction was too blunt.

But an options bag carrying six behavioural switches is three functions wearing one name, and the drift I was worried about simply moves into the option matrix. So draw the line somewhere better.

The shared module owns exactly this and nothing else: call England Golf, parse the response, upsert the rounds, stamp released_at or leave it null. That is where a divergence between callers would actually corrupt data, and it is the part that must never fork.

Everything in your list of six stays OUTSIDE the shared core, in each caller, where it belongs: next_sync_after and the failure backoff, push emission, the error codes the app reads, and the initial_sync_complete handling. Those are scheduling and presentation policy, they are legitimately different per caller, and nothing breaks if they differ.

That gives you one shared function with one parameter that matters - whether to stamp released_at - rather than an options object. Report the resulting shape before building it.

RULING 3 - NOTIFICATION COPY. APPROVED WITH TWO CHANGES.

Title "Your rounds are in" is right and stays.

Bodies: "on your card" reads as one scorecard rather than the day's rounds, so replace it. One round: "Your round at {course} is ready to look at." Several: "{n} rounds are ready. Most recent at {course}."

Tap route: the member's own Rounds tab is right when there are several. When there is exactly one, deep-link to that round's scorecard instead - the member knows what they shot, what they want is the detail.

Mute category: not the one holding course_analytics_updated. This is the single most-seen notification the app will send and burying it under analytics is wrong. It belongs with the member's own round and handicap notifications. Report the category list and the choice will be made from it; if no fitting category exists, say so and one will be added rather than filed in the wrong place.

CRON

Confirmed and understood: all four functions compare x-cron-secret against CRON_SECRET, no Authorization header, no vault read of their own, and whs_cron_secret already carries that same value. Ben will schedule all four copying job 87's command shape exactly. Nothing is scheduled until the go-live list below clears, so that we do not end up with half a pipeline live.

DEFERRED, PENDING ONE ANSWER

compute_friend_featured_round and compute_friend_rivalries both read whs_scores directly, but friend_content_nightly runs once daily and once it moves to 07:30 nothing in the database is unreleased at the moment it runs, so the filter can never fire. Report whether either function is ever invoked outside that nightly job - from an RPC, an edge function or the app. If it is, both get the filter and Ben runs the DDL. If it is not, both stay on the deferred list with refresh_latest_records_cache, stat_browse_base and whs_handicap_distribution.

STILL BLOCKING GO-LIVE

The restructured shared sync per ruling 2. The rounds_released type with the approved copy, route and a correct mute category. The rate-prompt deferral per ruling 1. The admin guard from get_admin_health_jobs, which Ben is exporting. Then Ben schedules the four jobs, disables job 87 and moves job 58 to 07:30, in one pass.