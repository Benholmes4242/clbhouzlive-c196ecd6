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
