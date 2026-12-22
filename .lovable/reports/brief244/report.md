# Brief 244 — AM (elite amateur) badge removed

No database change, no deploy, nothing run against the database.

## Stop ruling applied (Ben, 22 Dec 2026, 07:06 UTC)

- `src/test/wagrAmBadge.test.tsx:31`: `.toHaveLength(1)` → `.toHaveLength(0)`; `:41`: `toHaveBeenCalledTimes(1)` → `toHaveBeenCalledTimes(0)`. The amateur read those lines counted no longer happens.
- Deleted `src/features/amateur-ranking/useAmateurMembers.ts`, `src/features/amateur-ranking/amateurMembersCache.ts` and `src/test/amateurMembersCache.test.tsx` (7 tests, all on the deleted cache).
- Removed exactly the six set-up lines that imported or called `invalidateAmateurMembers`: `brief40VerifiedTick.test.tsx:14,19`, `brief241.test.tsx:51,71`, `wagrAmBadge.test.tsx:14,21`. Nothing else in those files.
- Approved as built: the removed "cover-band PRO wins when both identities are supplied" case and the two extra `SettingsWagrCard` copy lines (40 and 45).
- Left in place, not authorised to remove: 30 test files still carry a `vi.mock('@/features/amateur-ranking/useAmateurMembers', …)` line for a file that no longer exists. They pass; the line does nothing.

### Final suite (`bunx vitest run --shard=N/4 --maxWorkers=2`, each part saved before the next)

| Part | Files | Tests | Failed | Save |
|---|---|---|---|---|
| 1 | 308 | 3,941 | 0 | `41d1a1769a` |
| 2 | 308 | 4,043 | 0 | `9fbe4a1749` |
| 3 | 308 | 4,263 | 0 | `757d7c082f` |
| 4 | 307 | 4,198 | 0 | `89aa12d626` |

**16,445 tests / 1,231 files / 0 failed.** Against the stopped run (16,452 / 1,232 / 13 failed): −7 tests and −1 file are `amateurMembersCache.test.tsx`; the 13 failures were all `wagrAmBadge.test.tsx` and now pass. Against Brief 243 (16,435 / 1,231 / 0): +20 `brief244.test.tsx`, −7 `amateurMembersCache.test.tsx`, −3 AM-only cases removed in the first pass (listed below) = +10.

### Security (Brief 243 follow-up)

- `public.business_members` Error (`lov_finding_6e52bc4fb8b65327`): recorded as ignored with Ben's `security_fix_19` reason; the tool reported "No security findings remain active".
- `business_verification_requests` (`lov_finding_6f215a5876edf171`): the re-ignore with the revised `security_fix_20` reason was refused: "already ignored; no action needed". The finding still carries the first version's reason; it has to show as restored before the new reason can be recorded.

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

Before (Brief 243): 16,435 / 1,231 / 0. First run: 16,452 / 1,232 / 13 failed. After the stop ruling: **16,445 / 1,231 / 0 failed** (see the top of this report).
Difference +17 tests, +1 file: +20 `brief244.test.tsx`; −1 `memberBadgeCard.test.tsx`; −2 `wagrAmBadge.test.tsx`.

## Screenshot
`feed-header-wagr-top5.png` — fixture data: a golfer with a verified WAGR link and a Top 5% tier shows the 5% plate and no AM. The script (`src/test/brief244Shots.browser.py`) also checks the app never asks for verified amateurs.
