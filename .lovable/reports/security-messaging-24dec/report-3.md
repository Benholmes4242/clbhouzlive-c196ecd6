# Security and messaging follow-up, part 3 (24 Dec 2026, 22:01 decisions)

Analysis only. No function source here; statements for Ben are in chat. Nothing was run against the database and no app code changed this round.

## Decisions recorded
- Blocking works: the app writes user_blocks directly (useBlockActions.ts:43). Only the archive side effect of block_user never ran. Downgraded from urgent; no member needs telling.
- get_suggested_dm_users: drop. Any later DM suggestions are written fresh against conversation_members.
- nearby_golfers: drop. user_nearby_status has never held a row (rows_total 0, last_write null).
- block_user: one-to-one conversations only (Ben's version with conversations.type = 'direct').
- Dating the rename: closed, not pursued.

## Statement 6 and the passport field
src/lib/whs/api.ts no longer names friend_passport_id anywhere (removed in the earlier cleanup; pinned by securityMessaging24Dec.test.tsx:102). The leaderboard read is an untyped rpc call, so regenerated database types cannot break the build. generate-handicap-insights already reads as the member with the member's own id, and is deployed. Only the nightly job remains to switch, after statement 5.

## cleanup_open_to_play_every_5_min
Saved history: the edge function cleanup-open-to-play calls cleanup_expired_open_to_play, which sets open_to_play_active to false on rows whose open_to_play_expires_at has passed. Against an empty table it can never change a row.

Ben supplied the production job result at 22:11 UTC on 24 Dec 2026: jobid 83, schedule */5 * * * *, active true. It invokes cleanup-open-to-play and reads x-internal-secret from Supabase Vault (INTERNAL_FN_SECRET), rather than embedding that secret in the command. This closes the request for statement 7's result; it does not prove unscheduling. Recommendation remains: unschedule. No SQL was run here.

Debris if unscheduled: the cleanup-open-to-play edge function and its config.toml entry, the jobNames.ts:13 Health label, cleanup_expired_open_to_play, and the function's row in brief228FunctionMatrix.test.ts (needs Ben's word before it is touched).

Separate outstanding item, reported by Ben at 22:11: onboarding-nudge-sequence still carries a hardcoded secret in its cron command. The cleanup job's Vault lookup does not close that issue. No secret value is recorded here.

## Surfaces that reference nearby / open to play
- src/App.tsx:877 /nearby redirects to /clubhouse; App.tsx:63 and :1129 note the location broadcast was removed; flags.ts:7 LOCATION_BROADCAST_ENABLED false.
- src/review-island (design review tool): nearby states including "Open to Play" and fixed sample golfers (states.ts:7, overrides.ts:6-86). No database.
- Cache keys with no read behind them: feedQueryKeys.ts:129 ['nearby-golfers']; useBlockActions.ts:22 invalidates ['nearby-users'].
- analyticsEvents.ts:190-247: lc_strip_nearby_open and "nearby" as a source value.
- src/locales/en/common.json:1708 a "nearby" copy block, not traced to a screen.
- supabase/functions/generate-handicap-insights/index.ts:357-364 reads lat/lng from user_nearby_status as the member's home location. With no rows it is always null. This is the one live reader of the table: the table must stay, or this read goes, before any table drop.
- Course and business "nearby" features (NearbySection, useNearbyBusinesses, useNearbyCourseStats and so on) are unrelated and work from course coordinates.

## View on the app calling block_user
Recommended, as a later brief. Conditions: keep the direct-insert policy for already-published builds; decide whether friendship and follow removal (separate client requests today) move inside the function; unblock stays as is; confirm an archived one-to-one stays archived when the blocked member writes again.
