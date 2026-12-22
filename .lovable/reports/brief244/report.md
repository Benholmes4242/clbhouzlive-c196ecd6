# Brief 244 — AM (elite amateur) badge removed

No database change, no deploy, nothing run against the database.

## STOP — `src/test/wagrAmBadge.test.tsx`, lines 31 and 41 (13 tests fail, not edited)
Both lines wait for the amateur read that Brief 244 removes, and the brief only allows dropping a name while keeping the expected count.
- Line 31: `await waitFor(() => expect(h.rpc.mock.calls.filter(([name]) => name !== 'get_verified_members' && name !== 'get_status_marks')).toHaveLength(1));` — tool: `AssertionError: expected [] to have a length of 1 but got +0` (5 tests, "shared verified marks").
- Line 41: `await waitFor(() => expect(h.rpc).toHaveBeenCalledTimes(1));` — tool: `AssertionError: expected "spy" to be called 1 times, but got 0 times` (8 tests, InlineProMemberName and ProMemberName "selects only").
The one counted read in each was `get_verified_amateurs`. Clearing them needs the expected count changed from 1 to 0 on those two lines (or the two waits removed).

## Held back — deleting `useAmateurMembers.ts` and `amateurMembersCache.ts`
Nothing in the app imports either file any more. They are still in the project because three listed test files import `invalidateAmateurMembers` in their set-up, which is not one of the four allowed kinds of change:
- `src/test/brief40VerifiedTick.test.tsx:14` (import) and `:19` (call)
- `src/test/brief241.test.tsx:51` (import) and `:71` (call)
- `src/test/wagrAmBadge.test.tsx:14` (import) and `:21` (call)
`amateurMembersCache.test.tsx` is kept for the same reason. With leave to remove those six lines, both files and that test file go.
Also untouched: 24 other test files carry a stand-in line for `useAmateurMembers` that now does nothing.

## Files changed (17 app files)
- `pro-verification/ProLabel.tsx` — no `kind`; PRO only. `ProMemberName` no longer reads amateurs.
- `pro-verification/InlineProMemberName.tsx`, `ProOrVerifiedMark.tsx`, `StatusMark.tsx` — amateur read and AM branch removed; a WAGR-linked member now gets the tick (if verified) and their plate.
- `profile/hero/ProfileCoverBand.tsx`, `ProfileHero.tsx` — `isAmateur` and its read removed.
- `member-badge/memberBadgeRules.ts`, `MemberBadgeCard.tsx`, `useMemberBadgeFacts.ts` — Elite amateur form removed; teaching pro and tour pro unchanged. `amateurFacts` and `amateurYearMove` remain (their tests are outside the allowed kinds) and are now unused.
- `admin/components/AdminVerifiedCard.tsx` — AMATEURS rows keep their place, no AM label.
- `admin/components/MembersList.tsx` — amateur read removed.
- `admin/hooks/useVerifications.ts`, `hooks/admin/useUserDetails.ts`, `amateur-ranking/WagrLinkSheet.tsx`, `SettingsWagrCard.tsx` — no longer clear the amateur cache; the AM label is gone from the found-profile tile and the linked card head.
- `pro-verification/useVerifiedBusinesses.ts`, `useVerifiedMembers.ts` — comment only.
- `components/business/teamFeed.ts` — nothing to change: its only "am" is the time of day.
- Database function `get_verified_amateurs` left in place; the app no longer calls it.

## Copy lines changed (all in `SettingsWagrCard.tsx`)
| Line | Before | After |
|---|---|---|
| 38 | Link your WAGR profile and your ranking, events and the AM badge go on your profile, updated every week. | Link your WAGR profile and your ranking and events go on your profile, updated every week. |
| 40 | Your ranking, events and AM badge come off your profile. You can link again any time. | Your ranking and events come off your profile. You can link again any time. |
| 45 | Off hides your ranking, events and figures from everyone. Your AM badge stays. | Off hides your ranking, events and figures from everyone. |
No other "AM badge", "AM label" or "Elite amateur" text exists in the app or its help copy.

## Test assertions changed or removed
(a) AM shown → not shown, normal mark shown
- `oneMarkPerMember.test.tsx:42` — before `labels 1, tick 0, text 'AM'`; after `labels 0, tick > 0, text without 'AM'`.
- `brief40VerifiedTick.test.tsx:46,52,55` — title; wait for the tick instead of the label; before `tick null, data-kind 'am'`, after `tick present, no .pro-label`.
- `brief53VerifiedTick.test.tsx:71–73` — label count `pro || am` → `pro`; tick count `verified` → `verified || am`; data-kind check `pro || am` → `pro`.
- `brief53VerifiedTick.test.tsx:81–82` — label count `pro || am` → `pro`; tick count gains `|| am` (those conversations are verified).
- `brief241.test.tsx:134,138,141,143` — title; wait for the plate; before `data-kind 'am'` and no plate, after no `.pro-label` and plate `top1`.
- `reviewExcerptTextFlow.test.tsx:16,21` — title; before header `.pro-label` `data-kind 'am'`, after none.
- `reviewExcerptTextFlow.test.tsx:36` — inline snapshot loses the AM label span.
- `wagrSettings.test.tsx:57` and `brief169.test.tsx:196` — before `.pro-label` `data-kind 'am'`, after none.
- `wagrAmBadge.test.tsx:27` — row `['am', true, 'am', false]` → `['am', true, null, true]`.
- `wagrAmBadge.test.tsx:39` — row `['am', 'am']` → `['am', null]`.
- `wagrAmBadge.test.tsx:56,60–62` (admin list) — title; before AM label, small size and `get_verified_amateurs` called; after name shown, no label, that read not made.
(c) removed
- `memberBadgeCard.test.tsx:89–103` — case "amateur: title, name only, body, rank and green improvement".
- `proBadgeMembers.test.ts:95,101–103` — title; the three AM lines of the label case.
- `wagrAmBadge.test.tsx:52–59` — case "cover-band AM occupies the large badge slot, with no creator badge".
- `wagrAmBadge.test.tsx:64–68` — case "cover-band PRO wins when both identities are supplied" (its only subject was PRO over AM; PRO on the header is covered in `brief244.test.tsx`).
(b), (d) none needed: the four read-count lines still pass untouched, and no existing test asserted the settings copy.
Not changed: `likesSheetTiers`, `competitionBoards`, `exploreSheetShell`, `wagrAdmin`, `amateurMembersCache`.

New: `src/test/brief244.test.tsx` (20 checks).

## Test counts
Command: `bunx vitest run --shard=N/4 --maxWorkers=2`, each part saved before the next.

| Part | Save | Files | Tests | Failed | Refused requests |
|---|---|---|---|---|---|
| 1 | `b3948a9094` | 308 | 3,936 | 13 | 348 (+1 realtime) |
| 2 | `7a76a83974` | 308 | 4,042 | 0 | 633 |
| 3 | `5ea7513131` | 308 | 4,272 | 0 | 382 |
| 4 | `217b414b83` | 308 | 4,202 | 0 | 408 |

Before (Brief 243): 16,435 / 1,231 / 0. After: **16,452 / 1,232 / 13 failed**.
Difference +17 tests, +1 file: +20 `brief244.test.tsx`; −1 `memberBadgeCard.test.tsx`; −2 `wagrAmBadge.test.tsx`.

## Screenshot
`feed-header-wagr-top5.png` — fixture data: a golfer with a verified WAGR link and a Top 5% tier shows the 5% plate and no AM. The script (`src/test/brief244Shots.browser.py`) also checks the app never asks for verified amateurs.
