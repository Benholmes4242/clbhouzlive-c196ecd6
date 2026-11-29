# Briefs 54 + 55 — joint report (STOPPED at shard 4)

## Ruling 1 — scrollTo fallback (app fix, no test edits)
`src/features/played/playedTickPin.ts`: `correctLayout` now calls `setScrollTop(scroller, top)`; it uses `scrollTo({top,left:0,behavior:'instant'})` when it is a function, else `document.scrollingElement.scrollTop` for a window scroller, else `scroller.scrollTop = top`. No test edited. `brief54PlayedTickPin.test.ts` passes 1/1; the `scroller.scrollTo is not a function` error no longer appears in any shard.

## Four sequential shards (logs/shard1-4.log)
| shard | files | tests | result |
|---|---|---|---|
| 1 | 243 | 2,612 | pass, exit 0 |
| 2 | 243 | 2,582 | pass, exit 0 |
| 3 | 243 | 2,786 | pass, exit 0 |
| 4 | 243 | 2,991 | all pass, **exit 1: 1 unhandled error** |
Total 10,971 tests / 972 files, same total as the Brief 55 run (no delta). 

**STOP:** shard 4 unhandled error, untouched by these briefs and not seen before:
```
Error: [vitest-worker]: Timeout calling "onTaskUpdate"
 ❯ Object.onTimeoutError node_modules/vitest/dist/chunks/rpc.-pEldfrD.js:53:10
 ❯ Timeout._onTimeout node_modules/vitest/dist/chunks/index.B521nVV-.js:59:62
```
This is a vitest worker-to-main RPC timeout (shard took 475s), and no test file is named. Not rerun, nothing changed. Brief 54 screenshots and tick recording were not started.

## Ruling 2 — gate diagnosis (no change)
Method: guest, 390px, the in-sandbox dev server. I read each `PageLoadGate`'s committed state (`readyIds`, `revealed`) from the current React fiber every 20ms (trace.py). "Before" = commit 59df5f13bb served from a temporary copy on port 8081. "After" = current code.

Findings:
- **After, 6 Top 100 + 2 Courses runs:** every gate id settled, and each page revealed through `allReady` 1.2–2.7s after the gate mounted. **The failsafe did not fire in any run.** On Top 100 the last id was `enrichment` (`!useTop100Enrichment(...).isLoading`). On Courses the last id was `list` (StatBrowse `!isLoading`).
- **Before, 5 completed Top 100 + 2 Courses runs:** every id settled and each page revealed through `allReady` 1.2–2.5s after mount, with the same last ids. The failsafe was not used either. One cold first run (right after the server started) stopped being sampled at enrichment=false and is inconclusive.
- **Why the earlier figures were over 8s:** they were timed from navigation. The gate itself mounts only about 6–7s after DOMContentLoaded on the dev server (module loading), so a reveal at about 8–9s is not the 8s failsafe. The failsafe timer starts when the gate mounts.
- Probe caveat: an earlier version read the alternate (uncommitted) fiber. It falsely showed one Top 100 run revealing at +7.9s with all ids true. The corrected probe reads `root.stateNode.current`.
- I can't confirm the original Brief 55 timing runs from here, because their per-gate state was not recorded.

## Shard 4 rerun (per ruling, unchanged)
`logs/shard4-rerun.log`: 243 files, 2,991 tests passed, **exit 0**, with no unhandled errors. The four-shard total is **10,971 tests / 972 files, zero failures**. Briefs 54 and 55 are verified.

## Brief 54 screenshots (390px)
- `screenshots/390-course-ten-card.png`: real public course page (8df6dde5…). The clbhouz Ten card shows squircle avatars, the ME fallback and the standard border.
- `screenshots/390-top100-guest.png`: guest Top 100 tab. There is no "Tick off" control (count 0). Guests do not get the Your hundred block, so this is not a capture of that block.
- **Not captured: Activity New with one row, the signed-in Your hundred block, and the tick/untick pin recording.** All three need a signed-in session. This project's backend is user-managed, so no sandbox session can be minted (gateway refusal recorded). These remain Ben's device checks; the pin behaviour is covered by `brief54PlayedTickPin.test.ts`.

Incident: during the gate diagnosis, the temporary "before" server shared `node_modules` and rewrote the Vite dependency cache. The preview then broke on course pages ("Invalid hook call"). I restarted the dev server, removed the temporary copy, and the page renders normally again. No code was involved.

Status: Brief 54 CLOSED, Brief 55 CLOSED (signed-in timing and captures are Ben's device checks).
