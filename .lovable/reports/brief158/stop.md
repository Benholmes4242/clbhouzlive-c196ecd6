# Brief 158 — STOP

Baseline: 13,427 tests / 1,112 files (Brief 157).

## The failure

Related run (`vitest related <31 changed source files> + the 4 test files --run --maxWorkers=2`): **7,053 / 7,054 passed, 510 files** (`related.json`).

```
src/test/messagingHairlineAvatars.test.tsx:49
messaging avatars: hairline everywhere > (c) the fourball wrapper has no 2px solid border
AssertionError: expected 'data-testid="fourball-card"\n …' to match /boxShadow: `0 0 0 1\.5px \$\{SHEET_CARD\}`/
```

## Cause

Brief 158 §7 (New message, four-ball card): "avatars 36 overlapping -8 with 2px RAISED rings".
I changed the avatar ring in `NewConversationSheet.tsx` from
`boxShadow: \`0 0 0 1.5px ${SHEET_CARD}\`` to `boxShadow: \`0 0 0 2px ${RAISED}\`` (RAISED = MSG.RAISED #1E1E23; the card itself is now RAISED too).
The test reads the source and requires the old 1.5px SHEET_CARD ring. It is not one of the §10 authorised edits, so I have not touched it, have not retried, and have not run s1–s4.

The test's first assertion (no `2px solid` border) still holds: the ring is a box-shadow, not a border.

## Options for the ruling
1. Authorise replacing only line 49's regex with `/boxShadow: \`0 0 0 2px \$\{RAISED\}\`/` (brief value), leaving line 48 and the rest of the file unchanged.
2. Keep the old 1.5px SHEET_CARD ring in the app (departing from §7) so the test passes unchanged.

## State of the work
All of §1–§12 is built; typecheck clean. New `src/test/messages158.test.tsx` 46/46. The three authorised files were edited as §10 lists (see report.md). Shards not run.
