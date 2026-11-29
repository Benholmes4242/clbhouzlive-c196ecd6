# Brief 52 — typecheck stop corrected; brief not closed

## Typecheck correction

The follow-up request explicitly required fixing the preview errors. Changed only the provider setup in `src/test/brief52MessageActions.test.tsx:23`, from `initImmediate: false` to the installed i18next version's supported `initAsync: false`. No test case, name or assertion was rewritten, deleted or added.

Re-ran `bunx vitest run src/test/brief52MessageActions.test.tsx src/test/messagesAmberGlassBubble.test.tsx`: **20 passed / 2 files**, zero failures; output retained in `typecheck-fix-focused.log`. Preview harness telemetry at **2026-11-29T09:16:37Z** records **build OK**, clearing the reported typecheck error.

Test inventory before and after this correction remains **10,928 tests / 968 files** (zero delta). The last completed full-suite baseline remains **10,913 / 967**; Brief 52's +15/+1 inventory and incomplete full-suite execution are reconciled below. Shards 2–4 and requested screenshots remain outstanding, with the signed-off mock awaiting attachment and authenticated checks unavailable. This correction does not claim Brief 52 closed.

## Historical stop signal

The original harness entry in `/tmp/observability/build-errors.log`, timestamped 2026-11-29T09:12:01Z, reported:

```text
src/test/brief52MessageActions.test.tsx(23,29): error TS2769: No overload matches this call.
The last overload gave the following error.
Object literal may only specify known properties, and 'initImmediate' does not exist in type 'InitOptions<unknown>'.
```

This is an agent-authored test-provider setup error, not a failed assertion. Under the standing completed-edit stop rule it is reported without silently changing the test. Shards 2–4 and screenshot work did not proceed after the signal was observed. The supported synchronous-init option needs correcting before continuation; no assertion needs changing.

## Implementation saved

- `src/pages/messaging-v2/messageActionRules.ts`: shared validator filters unsafe routes and empty/non-string labels, filters before the three-row cap, prefers valid array rows, falls back to the legacy action, and suppresses deleted-message actions. Its header records local ownership.
- `src/pages/messaging-v2/MessageBubble.tsx`: multiple independently navigable action rows; 40px minimum row height; preserved outgoing amber top rule; first row separated from the body by the existing 4px bubble gap plus 4px container margin. Removed the floating Flag trigger while preserving 16px incoming padding. Report now follows the time on incoming, non-deleted last-of-run messages and opens the unchanged per-message ReportSheet.
- `src/types/messaging.ts`: added MessageActionMetadata with optional `actions?: MessageAction[]`, retaining MessageAction unchanged.
- `src/locales/{en,en-XA,de,es,ja,ko}/messaging.json`: added `bubble.report`.
- `src/test/brief52MessageActions.test.tsx`: 15 new cases, real translation and router providers; ReportSheet props spy.
- `roadmap.md`: recorded implementation, stop, and remaining checks.
- This report and retained focused/shard logs.

No existing tests were deleted, renamed, or rewritten. No existing test querying the old flag's a11y label was found. `messagesAmberGlassBubble.test.tsx` is unchanged, including case (d).

## Test commands and counts

Last reported full-suite baseline: **10,913 tests / 967 files** (Brief 51).

```text
bunx vitest run src/test/brief52MessageActions.test.tsx src/test/messagesAmberGlassBubble.test.tsx
20 passed / 2 files, zero failures (15 new plus 5 unchanged amber-glass cases).

bunx vitest run --shard=1/4
2,610 passed / 242 files, zero failures.
```

Logs: `focused.log`, `shards/s1.log`. Shards 2/4, 3/4 and 4/4 were **not run**. Executed counts overlap and are not added together as a full-suite total. A full-suite after-total is **not verified**. Inventory arithmetic is **10,928 tests / 968 files**, +15 tests / +1 file, entirely from `brief52MessageActions.test.tsx`; no other case-count delta.

New cases (15):

1. two rows share one bubble in order and navigate independently
2. valid actions suppress the legacy first row without duplication
3. drops absolute and protocol-relative routes but keeps a valid row
4. caps four valid rows at three in display order
5. filters invalid rows before applying the three-row cap
6–8. empty or invalid actions fall back to the legacy row — empty array, invalid-route array, non-array
9. rejects empty, whitespace and non-string labels on both paths
10. rejects an embedded scheme and trims a valid internal route
11. deleted messages render no array or legacy action rows
12. incoming last-of-run reports its own message from the time line
13. incoming non-last bubbles keep the sheet but have no Report trigger
14. outgoing last-of-run has ticks and no Report or report sheet
15. deleted incoming last-of-run has no Report or report sheet

## Visual and signed-in evidence

Only the written brief was attached at implementation time. Ben has said the signed-off `mock52_club_message_actions.html` will arrive in the next message. No exact mock comparison is claimed. No requested 390px or 320px screenshots have been taken.

`lovable auth-session --json --self` refused:

```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials
```

Authenticated club, onboarding and person-to-person thread navigation/ReportSheet flows remain unverified. The focused jsdom cases verify navigation and ReportSheet message ownership using fixtures, not a real account.

## Scope and security

No SQL, migration, backend edits, deployment, schedule, feed_config changes or round_pool_cap changes. No security changes or “Fix all”. The prior Brief 51 report retains the 38 scanner-returned error-level entries; no new scan or claim identifying Ben's four UI findings was made for Brief 52.