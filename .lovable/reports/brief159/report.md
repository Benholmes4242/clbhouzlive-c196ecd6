# Brief 159 — Messages audit fixes — report

Baseline: 13,473 tests / 1,113 files.
Final: 13,490 / 13,490 across 1,114 files.
Shards (bunx vitest run --shard=N/4 --maxWorkers=2, foreground, each committed before the next):
s1 3,251/3,251 (279), s2 3,307/3,307 (279), s3 3,370/3,370 (279), s4 3,562/3,562 (277).
Reconciliation: +17 tests / +1 file = new src/test/messages159.test.tsx (17 tests). No tests deleted or renamed.
Related run: 1,082 / 1,082 across 78 files (related.json).

## STOP
Related run 1,081 / 1,082: src/test/memberRadarMessaging.test.tsx:26 expected 'Could not start conversation', received "You can't message this person" (§2e maps 'blocked'). See stop.md.

## Ruled test edit
src/test/memberRadarMessaging.test.tsx, "uses the usual refusal and never navigates when normal messaging refuses", line 26 only:
- old: expect(mocks.toast).toHaveBeenCalledWith('Could not start conversation');
- new: expect(mocks.toast).toHaveBeenCalledWith("You can't message this person");
The never-navigates assertion is unchanged.

## Departures
- types.ts not edited (platform-generated); push function calls get_message_badge_count untyped.
- 2a padding asserted via data-pad-bottom (jsdom drops calc(env())).
- 6e: no foreground push handler in the repo; OneSignal default applies (unverified).
- No visual check (no sign-in); push function not redeployed.

## Deployment (process-push-queue)
Deployed process-push-queue from commit 457e91739b sources (index.ts, oneSignalBody.ts, outgoingCopy.ts). Submitted source SHA-256: b9aa15af119b502abf4a9a8e7b16943d1977a37717bb243a391d8d186d2da741.
Deployed source confirms:
- oneSignalBody.ts:21–23 — when data.type === 'message' and data.conversation_id is a non-empty string, thread_id and android_group are set to it.
- index.ts:120–124 — get_message_badge_count is read after get_unread_notification_count and added to the badge; if either read fails the badge number is omitted (ios_badgeType 'SetTo' kept).
Not verified with a real push to a device: the function was not invoked, so the queue was not drained.
