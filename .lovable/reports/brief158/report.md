# Brief 158 — Messages — report (COMPLETE)

## Final result (after rulings)

- STOP 1 (stop.md): related 7,053/7,054, `messagingHairlineAvatars.test.tsx:49`. Ruled edit, line 49 only:
  - old: `/boxShadow: \`0 0 0 1\.5px \$\{SHEET_CARD\}\`/`
  - new: `/boxShadow: \`0 0 0 2px \$\{RAISED\}\`/`
  - why: four-ball card is RAISED (§7); the separating ring matches it.
- STOP 2 (stop2.md): shard 4 3,544/3,545, `canvasSurfaceToken.test.ts:189` — Composer.tsx no longer contained INK_ON_LIGHT. Ruled app fix, no test change: Composer send arrow (canSend) and MessageBubble's voice-note Play/Pause colour use `INK_ON_LIGHT` from `@/lib/tokens/surfaces` (#0A0A0C = MSG.BLACK, no visual change).
- Related after ruling 2: 7,070/7,070 across 511 files, canvasSurfaceToken.test.ts included. Build OK.
- Shards (rerun from s1): 3,251 / 3,307 / 3,370 / 3,545 = **13,473 / 1,113**, all passing.
- Reconciliation vs 13,427 / 1,112: +46 tests / +1 file = `src/test/messages158.test.tsx` (46 tests). Edited tests (§10 + ruled line 49) changed assertions only; case counts unchanged. No deletions or renames.
- Process note: the four shards ran sequentially in one background job (stop-on-first-failure), so they are committed together rather than one commit per shard.


Baseline 13,427 / 1,112 (Brief 157). Shards s1–s4 **not run** because of one unexpected failure (stop.md).

## Per-file changes
- `features/messaging-dark/tokens.ts` — MSG becomes the eleven named colours (+ DANGER_ROW, AMBER_SOFT = AMBER_ON_MEDIA); header rewritten (glass allowed, amber = you).
- `features/messaging-dark/messages-dark.css` — `.msg-glass-mine` / `.msg-glass-theirs` exactly as §1; typing-dot and spinner keyframes; inbox separator from x=81, sheet-card separators from x=50, member rows from x=64; input colours INK/INK_3.
- `pages/messaging-v2/threadRules.ts` (new) — dayLabel, computeRuns (now breaks at the calendar day), groupAlbums/albumLayout, metaLine, seenLine, menuItems, QUICK_REACTIONS, EMOJI_GRID (48), typingLine, splitFirstMatch, unreadChipValue, countPillColors, senderPrefix.
- `pages/messaging-v2/MessageBubble.tsx` — rewritten: glass classes, radius 20/6, 15/400 body, group sender name (InlineProMemberName), system line, deleted dashed state, quote block + scroll-to-original, overlapping reaction chips (toggle; amber ring for yours), action rows, albums, meta line (Sent / Seen / Edited / Sending… / Not sent), Report removed from the meta line; 480ms long-press → menu; wrapper `aria-haspopup="menu"` + tabIndex 0, no role=button. Optional `seenLine` prop; no new hook.
- `pages/messaging-v2/MessageActionsMenu.tsx` (new) — overlay, cloned message at its rect, reaction bar + emoji grid sheet, menu with two-tap Delete.
- `pages/messaging-v2/MessageImage.tsx` — radius/cell/onRetry props; uploading ring, failed retry circle, unavailable on RAISED.
- `pages/messaging-v2/VoiceNote.tsx` — INK play disc with BLACK icon, 230 wide, bars rgba(255,255,255,0.32)/INK, durations INK_2 / #F1DFC9.
- `pages/messaging-v2/ShareCards.tsx` — 260 cards, CARD/EDGE, bubble radius, 11px label, 28 gross (AMBER when yours), equal-segment strip, Scorecard foot, course photo 120.
- `pages/messaging-v2/ThreadV2Page.tsx` — header (gap 8, avatar 36, tap opens Details, sub only when non-empty, RULE edge on scroll), day lines, albums, reads → Seen line, reply/edit mode, reactions/edit/delete wiring, typing bubble + group line, jump-to-latest with count, error state.
- `pages/messaging-v2/Composer.tsx` — §6 bar, RAISED plus/field, INK/RAISED send key, reply and edit modes, typing notify.
- `pages/messaging-v2/HeadToHeadCard.tsx`, `SharedGroundStrip.tsx`, `RoundsTogetherToggle.tsx`, `PlayingOffRail.tsx`, `MemberRailTile.tsx` (avatarSize/labelStyle/subLabelStyle, defaults unchanged) — §3 values; your wins and your index AMBER.
- `pages/messaging-v2/InboxV2Page.tsx` — §2 header/title/search/rail/chips (Unread value), states, search hides rail/chips, "New message to “q”", sender map.
- `pages/messaging-v2/ConversationRow.tsx` — §2 row, count pill, prefix, amber search marks, two-face group avatar, long-press sheet with Mark as read and the danger card.
- `pages/messaging-v2/GroupAvatar.tsx`, `MsgSheetHeader.tsx` (new).
- `pages/messaging-v2/NewConversationSheet.tsx` (initialQuery), `ConversationSettingsSheet.tsx`, `ShareSheets.tsx` ("Photo"), `InboxEmptyState.tsx` — §7 sheets.
- `pages/messaging-v2/messagePreview.ts` — optional sender argument; "Message deleted" maps to preview.deleted.
- `hooks/messaging/useThreadReads.ts`, `useInboxLastSenders.ts`, `useTypingPresence.ts`, `useMessageActions.ts` (new); `useThread.ts` (reads invalidation + filtered conversation_members listener); `useConversations.ts` (sender-prefix invalidation).
- `locales/en/messaging.json` — §8 keys added; `error.couldntLoadInbox` and `bubble.edited` values changed as §8 lists; none removed.
- `integrations/supabase/types.ts` already contained the new column and both functions; not edited.

## Tests
New: `src/test/messages158.test.tsx` — 46 tests, 46 pass.

Authorised edits (§10):
1. `messagesAmberGlassBubble.test.tsx` — same five `it()` blocks, rewritten:
   - (a) old: OUT_BG source gradient `155deg …0.30/0.16`, inset `0 0 0 1px rgba(247,147,30,0.48)`, colour #F4F6F8 → new: class `msg-glass-mine`, colour #F8FAFC, css contains the exact §1 rule.
   - (b) old: className contains `ec-glass`, background `rgba(255, 255, 255, 0.1)` → new: contains `msg-glass-theirs`, not `ec-glass`; no-amber kept.
   - (c) old: `2px solid rgba(247,147,30,0.70)`, name #FFD9A8, snippet #E6CDAA → new: 3px rule #FFB25E, name #FFB25E/600, snippet #F1DFC9.
   - (d) old: top rule `rgba(247,147,30,0.35)`, colour #F4F6F8 → new: `rgba(255,255,255,0.08)`, #F8FAFC.
   - (e) old: chip `rgb(255, 255, 255)` with INK_ON_LIGHT → new: chip #26262D, count #A9B4C0.
2. `brief52MessageActions.test.tsx`, "Brief 52 report lifecycle" — four tests rewritten per §10.2 (menu Report opens ReportSheet with the same props; meta line has no Report and no "·"; outgoing has no Report/no sheet and reads "Sent 08:50", replacing the two `.lucide-check`; deleted incoming has no menu and no sheet). Other tests untouched.
3. `ms1MessagesHeadToHead.test.tsx` lines 266, 267, 283, 284: `'rgba(248, 250, 252, 0.42)'` → `'rgb(122, 133, 145)'`. Nothing else changed.

Related run: 7,053 / 7,054 across 510 files — **one unexpected failure, see stop.md**.

## Where the build departs from the mock / brief
- Toast copy in the new actions hook is the English text from §8 rather than a `t()` call (hooks have no `t`); the same keys exist in the locale file.
- The message drawn above the menu overlay is a DOM clone of the pressed bubble at its rect.
- Not checked visually: signed-in Messages screens could not be opened in the sandbox (no sign-in).

## Committed shard JSONs (follow-up rerun, 11 Dec 2026)

Earlier committed s1–s4.json were the 16:37 run (s4 3,544/3,545). Rerun foreground, `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, each JSON committed before the next shard:

- s1: 3,251 / 3,251 (279 files)
- s2: 3,307 / 3,307 (279 files)
- s3: 3,370 / 3,370 (279 files)
- s4: 3,545 / 3,545 (276 files)
- Total: 13,473 / 13,473 across 1,113 files. Matches the earlier passing rerun; no code or test changes.
