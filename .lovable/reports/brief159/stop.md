# Brief 159 — STOP (related run)

Related run: 1,081 / 1,082 across 78 files. Shards not run.

Failing: src/test/memberRadarMessaging.test.tsx:26 — "Member personal conversation handoff uses the usual refusal and never navigates when normal messaging refuses".
Tool's words: expected "spy" to be called with arguments: [ 'Could not start conversation' ] — Received: "You can't message this person".

Cause: the test's msg_start_direct mock rejects with the message 'blocked'; §2e now maps 'blocked' to "You can't message this person" in useStartConversation. No retry, no test edit.
Commit 457e91739b.
