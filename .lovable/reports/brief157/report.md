# Brief 157 — Activity (the notifications page)

Baseline **13,409 / 1,111** (Brief 156b) → **13,427 / 1,112** (+18 tests, +1 file: `src/test/activity157.test.tsx` only). Per-file comparison of all four shard JSONs against brief156b: no other file changed case count, none removed. No SQL, no migrations; feed_config, get_suggested_feed_v3 and buttonBaseClassGuard KNOWN untouched. Build log: build OK.

## Changes per file
- `activity-v2/components/LedgerRow.tsx` — §1 padding 12px 16px, gap 12; sentence 14.5/400/1.4; actor/course/club/business bolds 600 (gold badge/achievement spans also 600, as bolded names in the sentence); time line 12.5/400/1.4 INK_45, margin-top 3. §3 review kinds (friend_course_review, course_review, course_review_received): score = target_review_rating ?? finite Number(data.rating); time line `Rated <b>x.x</b> · age`; course bold in place; trailing full stop dropped; right element = course photo 44×44 r10 from the page's `courseThumbs` (keyed data.course_id, else entity_id on course rows), fallback target_course_image, else none. §4 `revoiceStreak` (streakLabel lower-cased, unknown keys as served) for the three streak types; game rows with data.course_id show the photo. New optional prop `courseThumbs`; `data-activity-sentence` / `data-activity-time` markers.
- `activity-v2/components/ledgerKinds.tsx` — review kinds right = 'thumb' (no 'rating'); composeCommentBody name 700→600. Tiles unchanged.
- `activity-v2/activityFoldRules.ts` — `burstSegments`, `burstKey`, `burstOpenOrder`, `burstTopRated`, `followBurstNames`, `reviewScore`, `rowCourseId`. Existing round-fold functions unchanged.
- `activity-v2/components/ActivityBurstRow.tsx` (new) — review and follow bursts per §2; tap only calls onOpen; no long-press.
- `activity-v2/ActivityPageV2.tsx` — one `useCourseThumbnails` call over every review/game course id on screen; bursts after the round fold on All/New/Friends; opened bursts in place with openFolds + `section:kind:newestId` key and the existing Show less; DockBlur sibling of IslandDock driven by onShownChange; empty/error restyled, error "Try again" outline button calls feed.refetch().
- `components/skeletons/ActivityPageSkeleton.tsx` — row padding 12px 16px; bars 13px / 10px.

## Test edits (authorised: values this brief changes)
`src/test/ac2ActivityFold.test.tsx`, AC2 crown and legend rows:
- L153 `container.querySelector('[style*="line-height: 1.35"]')` → `'[style*="line-height: 1.4"]'` — sentence line height is now 1.4 (§1).
- L155 `span[style*="font-weight: 700"]` → `font-weight: 600` — bold course spans are 600 (§1).
- L159 same 700 → 600, same reason.
- L164 same 700 → 600, same reason.
No test deleted or renamed.

## Runs
- `vitest run src/test/activity157.test.tsx`: 18/18.
- First related run: 359/362 across 20 files — the 3 failures were exactly the authorised assertions above. After the edit: **362/362 across 20 files** (`related.json`).
- Shards, `bunx vitest run --shard=N/4 --maxWorkers=2`, foreground, each committed before the next:

| Shard | Passed | Files |
|---|---|---|
| s1 | 3,218 | 278 |
| s2 | 3,287 | 278 |
| s3 | 3,365 | 278 |
| s4 | 3,557 | 278 |
| Total | 13,427 | 1,112 |

## Notes
- The New count is unchanged (buckets.new length), so a folded burst still counts each unread row it holds.
- Screenshots of mock sections 1 and 2: not taken — this environment cannot sign in.
