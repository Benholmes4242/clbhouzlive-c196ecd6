# Security and messaging — report 14

26 December 2026, 17:25 UTC brief. Report only. No live SQL, migration, deployment, rotation or Vault change.

## Accepted from Ben
- Statement 19: the Notify literal's role is service_role; the expired-blurb refresher's is anon.
- Statement 18: no trigger is attached to the Notify function. With its trigger return type there is no path that executes it. The exposure is the key at rest in the database.
- Return type is part of every function sweep from now on.

## Question 1 — friend content recompute: RETIRED, not an outage
- The receiving endpoint was removed from the repository on 20 Dec 2026 (commit c8694df223, "unused friend-content endpoint removed"). The security report of 19–20 Dec records: "Its database function is dropped by Ben in the same change."
- The endpoint is undeployed: an unauthenticated OPTIONS probe returns 404 (the blurb endpoint returns 200 on the same probe).
- Nothing in src or supabase/functions reads or writes the friend featured-round or rivalry outputs it produced. Rivals were retired by Brief 224.
- So the trigger went on purpose and the function is the leftover half of that drop. Recommendation: drop it (statement 20). Nothing to restore, no outage to date.

## Correction — the service key is not in the repository
- Current tree: 17 JWT-shaped literals in saved migrations, every one role anon, this project's ref. No migration defines the Notify function; the placeholder comment appears nowhere.
- Whole saved history, all refs: 31 added JWT literals, every one anon, same ref, 208 characters. No 219-character or service_role literal was ever committed.
- The function was created by hand outside saved migrations. The key is therefore in the database catalogue and in any database dump or backup taken since, not in repository clones. Values were decoded for the role claim only and never printed.

## Question 2 — key scheme: what can and cannot be confirmed here
- Confirmed: the app ships a legacy JWT anon key (HS256, generated client file). No publishable/secret-format key appears anywhere in the repository. Edge functions read the legacy environment names.
- Not confirmable from here: whether the newer independently rotating keys are available or enabled on this project, and what rotating the legacy secret does on it. That is read on the project's API keys page. Until Ben reads it, plan as though a rotation replaces both keys at once.
- Consumers that must read from a managed source before any rotation:
  - Edge functions: 138 files read SUPABASE_SERVICE_ROLE_KEY, 49 read SUPABASE_ANON_KEY (platform-managed, follow a rotation automatically).
  - Two functions read a separate hand-stored copy, SUPABASE_SERVICE_ROLE: validate-prediction-field-status (index.ts:27) and gam-course-mapping-echo (index.ts:74). A hand-stored copy does not follow a rotation.
  - Vault entry service_role_key (statement 14) and the setting supabase.service_role_key (metadata wrapper; an older saved migration, 20260114141744, uses the same setting).
  - Anon literals in database functions and cron commands (editorial wrapper, expired-blurb refresher, and whichever of the saved anon-literal cron commands are still live).
  - The browser and phone builds: the anon key is compiled in.
  - backfill-video-metadata and other internal receivers compare the caller's Bearer with the exact service key.

## Expired-blurb refresher
- post_id omission confirmed live. Cache impact is unmeasured: statement 21 counts it. No repair included.
- The returned count surfaces nowhere in the app or edge functions (generated types only). It can only be seen in the scheduler's run record. Recommendation: rename it as a queued count; counting confirmed refreshes needs the receiver to record them and is a larger change.
- Its definition is not in saved migrations; its caller is unknown from the repository (statement 22).
- Logged, not urgent: a per-row sleep holds a connection for about fifty seconds on a full 500-row run; pacing belongs in the receiver or the schedule.

## Metadata wrapper
- Agreed: second argument false so a missing setting raises. The handler should stop downgrading that refusal to a warning, otherwise the raise is swallowed by the same handler. Whether to read the Vault copy instead is a separate decision.

## Standing correction
- "The three inner callers of get_watch_of_the_week" is not what statement 11a shows. Only the editorial wrapper calls Watch. The three other edges are Recommendations to Hero, Recommendations to Friend recommendations, and Hero to Friend recommendations. Those two caller functions are the ones to name with prosecdef before revokes on Hero and Friend recommendations.

## Order
Notify drop (independent, any time) · selector, wrapper switch with the Vault anon_key, verify, fourteen member repairs · statement 5, nightly switch, statement 6. No rotation until every consumer above reads from a managed source.
