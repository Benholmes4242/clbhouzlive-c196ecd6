# Phase 4 close-out — authorised continuation

Ben's 31 Dec 2026 09:22 UTC answer authorises only the three Brief 163 generic-share tests and messages158's incoming-menu assertion. Existing test counts are retained.

## Result

A1/A2: Invite friends no longer offers generic sharing and never calls create_generic_invite. New sends use the existing member-specific SMS/email path, guarded against an invalid/missing contact at the handler as well as the button. SMS passes p_channel and the normalised contact; email passes the entered contact to send-member-invite, which records its channel through the existing server path. Reminders retain their existing member-invite id and contact/channel authority. No public invite landing/claim compatibility changes.

Removed the unused WHS sent-invite reader, hook, key and status type. Removed the two retired invite cleanup writes from the shared handicap erasure helper, so account/handicap erasure no longer tries those stores. Its connection, round, consent and course-record cleanup order remains unchanged. No executable reference to the six retired stores or create_generic_invite remains in src or supabase/functions outside generated types/tests. Legacy declarations and unrelated invite helper types were not regenerated.

C: Incoming messages offer Reply, Copy where applicable, Report, Hide for me. Outgoing messages retain Delete only. Hide calls msg_hide with p_message_id, p_as_actor_type and p_as_actor_id. A disabled, actor-keyed query overlay immediately filters the thread; it does not remove rows from shared server pages or another actor's cache. It survives concurrent/refetched pages; success invalidates the thread and failure removes only that overlay entry and shows a generic failure message. No undo, unhide, hidden list or inbox-preview workaround.

The shared conversations.last_message_preview limitation is unchanged: the newest hidden message may still appear in that actor's inbox preview. This weakens the expectation implied by Hide for me outside the thread, and remains explicitly deferred to Ben's per-actor preview decision.

Ben owns msg_hide and the get_thread filter. No implementation, deployed-definition or live permission check occurred. No new function acts for a member; the existing client passes the active actor, with server guard authority left to Ben. The WHS erasure helper is shared by delete-account, delete-whs-data and disconnect-whs; deploying affected consumers remains Ben's work, and nothing was deployed.

B remains blocked: useCircleLatestRounds has live Amateur/ExploreMagazine callers and Discover retains its declaration. No listed file was deleted. A3–A5, E and F retain the earlier source audit; no new database claim or blanket grant recommendation.

## Every changed existing test (authorised)

1. brief163.test.tsx, “empty state has no figures and keeps share and quiet end copy” renamed to “empty state has no figures or generic share and keeps quiet end copy”. Old assertion: `expect(document.querySelector('.mi-share button')).not.toBeNull()`. New assertion: `expect(document.querySelector('.mi-share')).toBeNull()`. Reason: generic share is retired; all other assertions in this test stay.
2. brief163.test.tsx, “cancelled generic share never fires invite_sent” replaced by “opening the sheet never creates or shares a generic invite”. Old assertion: `expect(h.share).toHaveBeenCalled()`. New assertions: `expect(h.rpc.mock.calls.some(([name]) => name === 'create_generic_invite')).toBe(false)`, `expect(h.share).not.toHaveBeenCalled()`, and absence of `.mi-share`. Reason: there is no generic mechanism to cancel.
3. brief163.test.tsx, “successful generic share fires link analytics after sharing” replaced by “without a contact there is no generic send or link analytics”. Old assertion: `expect(h.track).toHaveBeenCalledWith('invite_sent', { source: 'settings', channel: 'link', is_reminder: false })`. New assertions: send disabled; click creates neither member nor generic invite; `expect(h.track.mock.calls.filter(([name]) => name === 'invite_sent')).toHaveLength(0)`; sharing never called. Reason: every new invite needs a contact/channel, not a generic link.
4. messages158.test.tsx, “theirs” unchanged name, expectation extended. Old: `expect(menuItems(msg({ sender_actor_id: 'x' }), false)).toEqual(['reply', 'copy', 'report'])`. New: `expect(menuItems(msg({ sender_actor_id: 'x' }), false)).toEqual(['reply', 'copy', 'report', 'hide'])`. Reason: incoming messages gain Hide for me only.

No other existing test was changed, removed or renamed. No KNOWN list changed. Existing react-i18next mocks remain intact; the new file copies the complete initReactI18next/defaultValue mock.

## Checks and exact counts

Command: `bunx vitest run src/test/brief163.test.tsx src/test/brief178.test.tsx src/test/messages158.test.tsx src/test/messages159.test.tsx src/test/whsErasure.test.ts src/test/phase4Closeout.test.tsx --maxWorkers=2 --bail=1 --reporter=json --outputFile=/tmp/phase4-continuation-tests.json`.

| File | Before | After | Result |
|---|---:|---:|---|
| brief163.test.tsx | 33 | 33 | Passed |
| brief178.test.tsx | 12 | 12 | Passed, unchanged |
| messages158.test.tsx | 46 | 46 | Passed |
| messages159.test.tsx | 17 | 17 | Passed, unchanged |
| whsErasure.test.ts | 41 | 41 | Passed, unchanged |
| phase4Closeout.test.tsx | 0 | 8 | New, passed |
| Total focused | 149 / 5 files | 157 / 6 files | 0 failures / 0 skipped |

Before counts are retained source/baseline counts, not a new before-run. JSON assertion totals count files, not Vitest's nested describe suites. Database guard: 0 database requests and 0 realtime connections. Latest platform build after source and tests: build OK, 2026-12-31T09:26:00Z. git diff --check passed.

Full-suite last verified baseline: 1,275 files / 17,120 tests (Brief 282). Expected after: 1,276 files / 17,128 tests. Delta is solely phase4Closeout.test.tsx with eight named tests: immediate hide with intact shared pages; business/personal isolation; failure rollback; no actor; refetch and actor-switch visibility; single-tap Hide; incoming-media/outgoing/system/deleted menu rules; absence of retired invite reads/writes. Full suite was not rerun; expected after is not a verified full-suite result.

Signed-in browser verification could not run: `lovable auth-session --json --self` returned `gateway_error`: “this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it”. No credentials requested and no user/account created. Invite delivery, message hiding and reload persistence were not exercised against deployed services. Mocked tests exercise those client paths, not Ben's RPC implementation or delivery provider.

No SQL, migrations, generated-type changes, database-function bodies, publication or deployment.

## Files touched

- `src/components/invite/InviteFriendsSheet.tsx`
- `src/lib/whs/api.ts`
- `src/lib/whs/hooks.ts`
- `src/lib/whs/types.ts`
- `supabase/functions/_shared/whsErasure.ts`
- `src/hooks/messaging/threadCache.ts`
- `src/hooks/messaging/useMessageActions.ts`
- `src/hooks/messaging/useThread.ts`
- `src/pages/messaging-v2/threadRules.ts`
- `src/pages/messaging-v2/MessageActionsMenu.tsx`
- `src/pages/messaging-v2/MessageBubble.tsx`
- `src/pages/messaging-v2/ThreadV2Page.tsx`
- `src/locales/en/messaging.json`
- `src/test/brief163.test.tsx`
- `src/test/messages158.test.tsx`
- `src/test/phase4Closeout.test.tsx`
- `roadmap.md`
- `.lovable/reports/phase4-closeout/report.md`
- `.lovable/reports/phase4-closeout/continuation.md`

## Ben’s deployment confirmation — 31 Dec 2026, 10:03 UTC

Ben confirms msg_hide is deployed with the exact brief signature and get_thread filters hidden messages. Section C is clear to deploy; the earlier database-deployment hold is superseded. This records Ben’s confirmation, not an independent signed-in live verification. No app publication or function deployment was performed by this confirmation update.
