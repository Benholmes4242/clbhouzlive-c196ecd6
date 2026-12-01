# Brief 77E — Tell the waiting list when their country opens

Commit f6adc1b342. Deployed: notify-handicap-waitlist (an unauthenticated POST returns 401). Not invoked with the secret, so no row has been processed yet.

## Function
`notify-handicap-waitlist`. Auth uses x-internal-secret (INTERNAL_FN_SECRET) and fails closed, the same as played-rating-reminders.
- LIVE_COUNTRIES / LIVE_COUNTRY_IDS live in selection.ts (['gb-eng']) and mirror the WHS_COUNTRIES entries with supported: true.
- It selects handicap_authority_waitlist rows with country_id in the live list and notified_live = false (limit 1000 per run).
- Per row:
  1. It claims the row: `update notified_live=true where id=… and notified_live=false`. A row already claimed is skipped.
  2. It inserts a notification: type handicap_country_live, title "{country} is open", message "You can now connect your {body} handicap.", entity_type 'handicap_connect', entity_id null, data.link '/manage/handicap'.
  3. It sends one Resend email: subject "{country} is open on clbhouz", one line, a "Connect your handicap" button to https://clbhouz.co.uk/manage/handicap, from noreply@clbhouz.co.uk.
- Ordering deviation, please rule: the brief says send and then set notified_live. I claim first so that a re-run or two overlapping runs can never send twice. If the notification insert fails, the claim is released for the next run. If only the email fails, it is logged and not retried, because retrying would resend the in-app message.
- Each row runs in its own try/catch, so one failure never stops the batch.

## Recommended schedule
Nightly 03:30 UTC, job name `notify-handicap-waitlist-nightly`, cron `30 3 * * *`. Use net.http_post to https://ybxkehyomcakqjvuhnna.supabase.co/functions/v1/notify-handicap-waitlist with header x-internal-secret set to INTERNAL_FN_SECRET and body '{}'. Ben runs this; nothing is scheduled.

## Inbox
No client function named activityCopy exists. The inbox renders through resolveKind (ledgerKinds.tsx), and getActivityLink (activityLinks.ts) handles taps. I added a handicap_country_live case to both: an amber Flag system tile, and a tap to /manage/handicap. The repo migrations' get_activity_feed has no type allowlist. I can't confirm the live database body.
Not done (outside the brief): push-tap routing in _shared/notifRoute.ts. Changing it would mean redeploying every function that imports it. Push taps use the existing fallback.

## Files touched
- supabase/functions/notify-handicap-waitlist/index.ts (new)
- supabase/functions/notify-handicap-waitlist/selection.ts (new)
- supabase/config.toml (verify_jwt = false block)
- src/features/activity-v2/components/ledgerKinds.tsx
- src/features/activity-v2/utils/activityLinks.ts
- src/test/brief77eWaitlistNotify.test.tsx (new, +3: list mirror, already-notified skip, inbox case renders)

## Shards (stopped)
1: 2,799 · 2: 2,714 · 3: 2,855 passed, 2 failed · 4: not run. These are the same two open 77A/77B failures (brief18EyebrowInk.test.tsx:180:68, fixOverflowSource.test.ts:66:24); there are no new ones. I can't compare totals yet. 77E should add +3 tests and +1 file.
