# Brief 164 — STOP 1: focused video DOM property assertion

## Tool result

Command: `npx vitest run src/test/brief164.test.tsx --reporter=json --outputFile=/tmp/brief164-focused.json`

Result: **8/9 tests passed**. No related test or shard was started. No production or test file was edited after the failure.

- File: `src/test/brief164.test.tsx`
- Line: 243
- Case: `Brief 164 preview video uses local controls, a video-only scrubber and click toggles paused`
- Assertion: `expect(video.disablePictureInPicture).toBe(true);`
- Actual value: `undefined`
- Tool words: `AssertionError: expected undefined to be true // Object.is equality`

The source passes React's `disablePictureInPicture` prop. This jsdom version does not implement the corresponding DOM property, so the assertion does not observe the attribute React emits.

## Held

The authorised existing-test edits are already applied; no other existing test was changed. The new file retains nine cases. Related tests, s1–s4, visual checks and the final report are stopped pending a ruling on this new-test assertion only.
