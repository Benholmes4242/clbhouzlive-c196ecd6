
## First live run
- 12 Dec 2026: set edge function secret `MESSAGE_MEDIA_SWEEP_LIVE` = `1`.
- Attempted one live run with `POST /functions/v1/message-media-sweep`, no body. Full response: status **401**, body `{"error":"Unauthorized"}`.
- Cause: the request carried no Authorization header. This project uses its own connected backend, so the agent's function tool can't attach the preview's admin session, and the agent can't read secret values to send `x-internal-secret`. No files were removed. No code or tests were changed.
- Pending: one admin-authenticated live run (an admin bearer token or the internal secret), with its response recorded here.


## Resume ruling — 12 Dec 2026
- Only NewConversationSheet’s action.createGroup and action.message calls gained the explicitly ruled English defaultValue strings, “Create group” and “Message”. brief165.test.tsx stays byte-for-byte unchanged; no existing test changed, renamed or deleted.
- Focused command: `bunx vitest run src/test/brief165.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief165-focused.json`: **9/9**.
- Related command: `bunx vitest run $(rg -l 'NewConversationSheet|ConversationSettingsSheet|threadRules|useInboxLastSenders|MessageBubble|ConversationRow|groupPhotoUpload' src/test --glob '*test*' | sort) --maxWorkers=2 --reporter=json --outputFile=/tmp/brief165-related.json`: **278/278**.
- Focused/related evidence and label fix committed as `26422cf790`.
- Brief 165 shards exclude only the already-present later `src/test/brief165b.test.tsx`, to verify the chronological Brief 165 inventory against Brief 164. No source or runner configuration is changed for this exclusion.
- Ben’s latest ruling supersedes the pending manual-run instruction above: do not call message-media-sweep again. MESSAGE_MEDIA_SWEEP_LIVE remains 1; Ben specifies the first live run through the nightly 03:17 UTC cron with x-internal-secret from vault. The 401 entry above is preserved verbatim. No secret change, manual sweep, cron change or deployment was performed on this continuation.

- Unchanged test SHA-256: brief165 `3926a67f025f5fee1b98b793902eb11107c918753ac1097e7a576636cd0e0426`; brief165b `6b8dc788b179aab35243c82042aa1b1d17824df1a643d28af1033647ce5ded30`.

## Full suite — 12 Dec 2026
Command per shard: `bunx vitest run --exclude src/test/brief165b.test.tsx --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief165-sN.json`. Each JSON committed alone before the next shard started.

| Shard | Passed | Files | Commit |
|---|---|---|---|
| s1 | 3,258/3,258 | — | `47b8cbe3cc` |
| s2 | 3,320/3,320 | — | `aa23e88cca` |
| s3 | 3,428/3,428 | — | `42f3aa1863` |
| s4 | 3,573/3,573 | 278 | `8ea9c1c5d3` |

Reconciled by name against the Brief 164 shard JSONs (`reconciliation.json`): before **13,570 / 1,120**, after **13,579 / 1,121**. Sole delta: `src/test/brief165.test.tsx` 0 → 9. No test deleted, renamed or rewritten.
