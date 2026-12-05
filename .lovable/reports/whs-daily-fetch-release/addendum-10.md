ADDENDUM 10 TO THE WHS SYNC BRIEF — RULINGS, AND THE ADMIN GUARD YOU ASKED FOR

ADMIN GUARD - ANSWERED, UNBLOCK THAT ITEM

get_admin_health_jobs is STABLE SECURITY DEFINER with search_path set to public, pg_temp, and its first statement is:

IF NOT (public.admin_is_full() OR (auth.uid() IS NULL AND session_user <> 'authenticator')) THEN RAISE EXCEPTION 'not authorised'; END IF;

Copy that verbatim into the pipeline card function, including the service-role bypass clause - that clause is what lets cron and server-side callers through, and omitting it would break the card for anything that is not a signed-in admin.

THE FRIEND-CONTENT TRIGGER - FIXED AT THE TRIGGER, NOT IN THE FUNCTIONS

You were right that friend-content-recompute runs on new rounds and would therefore see unreleased data. The trigger has been rewritten to fire only when released_at is not null, on insert or on the release update. The function body is untouched, because it carries a credential being rotated separately.

That closes the path. compute_friend_featured_round, compute_friend_rivalries and detect_shared_rounds all read whs_scores directly, but with the trigger gated and friend_content_nightly moving to 07:30 - by which time nothing in the database is unreleased - no unreleased round can reach any of them. All three go on the DEFERRED list. Do not request DDL for them. If you find a fourth caller that is neither the gated trigger nor the nightly job, report it and that changes.

RULING 1 - PENDING PROMPTS LIVE ON notifications, AS send_after

Your analysis of the two-day reminder job is right and that route is rejected for all four reasons you gave - fabricating played ticks to carry a prompt is the kind of thing that looks clever for a fortnight and then poisons the data.

Take the third option, but build it as a general mechanism rather than a one-off for this prompt: a nullable send_after timestamptz on notifications. auto_queue_push_notification queues to push_notification_queue only when send_after is null or send_after <= now(); a small sweep job queues the ones that have come due. Null means exactly today's behaviour, so every existing notification type is unaffected.

Why this shape rather than a pending column on the evaluator's own tables: quiet-hours is not a rate-prompt problem, it is a notification problem, and every future type that wants to respect a window will want this. One column solves it once. A bespoke pending store solves it for one prompt and the next one re-invents it.

The evaluator then stops dropping. When it determines a prompt is due outside 08:00-20:59, it writes the notification with send_after set to the next window open instead of discarding it. Note again that this is a pre-existing defect - the 02:00 run of sync-whs-due has been silently losing these prompts for as long as it has existed - so fixing it is worth more than the release pipeline that exposed it.

Ben is pulling auto_queue_push_notification and will run the column and trigger change. Report the sweep job you need scheduled and he will add it alongside the other four.

RULING 2 - SHARED SYNC SCOPE

Your proposed signature is right: fetchAndUpsertRounds(sb, connection, token, stampReleased), with backoff, pushes, error codes and initial_sync_complete left in each caller.

On the five you asked about:

Courses and hole details - INTO the core, as you proposed. Agreed, and for your reason.

Friend matches - INTO the core as well. They come from the same England Golf response, and if connect parses them one way and the worker another, friend lists diverge between a member who reconnected and one who did not. That is the same corruption risk as course matching.

Handicap snapshots - stay in each caller. Writing one per sync is a policy decision, and manual sync should not pepper the chart with extra points.

The profile handicap index needs a genuine change rather than a placement decision. The index is derived from the member's rounds, so writing it at fetch time would move a member's index at 05:00 while the round that caused it stays invisible until 07:00 - which is precisely the tell the release is meant to prevent, and the most noticeable one, because a friend sees the number drop with no round behind it. So: the core writes the index only when stampReleased is true. When it is false, it returns the fetched index and the worker stores it on the queue row, and the release job applies it in the same pass that stamps the rounds. Ben will add handicap_index_pending numeric to whs_sync_queue; report when you need it.

Accepted and not gated: friend_handicap_index on whs_friend_matches can move slightly ahead of a friend's released rounds. Gating it would mean staging the whole friend table, which is the pending/live pattern we abandoned for good reason, and nobody reads a friend's index closely enough for two hours to matter.

RULING 3 - MUTE CATEGORY. BUILD THE NEW ONE.

"Your rounds and handicap" is approved. Create it, put rounds_released in it, and move the two orphaned own-handicap notification types into it at the same time - they should have had a home already and this is the moment to give them one.

KNOWN SCALE ITEM, NOT FOR NOW

The release job stamping released_at row by row fires the friend-content trigger once per round, so at ten thousand members 07:00 produces a burst of pg_net calls. At today's volume this is irrelevant. The fix when it matters is to suppress the trigger during the release pass and let the 07:30 friend_content_nightly do the recompute in bulk. Noted so it is not rediscovered as a mystery later.

STILL BLOCKING GO-LIVE

The shared sync built to the shape above. rounds_released with its copy, routes and the new mute category. The send_after mechanism and the evaluator's deferral. Then Ben runs the send_after DDL and the queue column, schedules the four jobs plus your sweep, disables job 87 and moves job 58 to 07:30, in one pass.