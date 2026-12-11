# Brief 156 — tour pros' Top 10 back on Overview

Baseline **13,403 / 1,110** (Brief 155) → **13,409 / 1,111** (+6 tests, +1 file: `src/test/tourProTopTen156.test.tsx` only). Per-file comparison of all four shard JSONs against Brief 155: no other file changed case count, none removed. No unexpected failure. No SQL, no migrations, feed_config / get_suggested_feed_v3 / buttonBaseClassGuard KNOWN untouched.

## Changes
- `src/features/pro-profile/TourProOverview.tsx`: new optional `topTen` prop (onManage, onAddCourse, initialCourseId, initialCommentId, initialParentCommentId, topTenVisibility, ownerName, shareIdentity); renders `<ProfileTopTenRail userId={pro.user_id} isOwnProfile={owner} {...topTen}/>` as the last child into ProOwnerSections — after ranking/form/season-on-season/biggest weeks, before bag/partners/Ask.
- `src/features/pro-profile/tourProTopTen156.ts` (new): pure `tourOverviewGate156` → `{visible, loading}`.
- `src/pages/ProfilePageV2.tsx`: passes the same Top 10 values ProfileOverviewTab gets (manage/add only when isSelf, deep-link ids, `profile.top_ten_visibility`, first name, isSelf shareIdentity). Reads `useTenBlock` and `useTopTenVisibility(profileUserId, viewerId, profile.top_ten_visibility)` for tour pros only; `tourOverviewVisible` replaces `tourPro114.overviewVisible` in showOverview, the redirect condition, its target and the dependency list; the redirect returns early while either read is loading. Deep links keep `tab=overview` and pass the top-ten course/comment ids into the rail, as for golfers.

## Deviation to rule on
The brief says "at least one course". The unchanged rail renders nothing for a visitor below three courses (`!isOwnProfile && block.count < 3`), so with "one course" a visitor would get an empty Overview. The gate uses the rail's own rule: owner any count, visitor ≥ 3. Change to ≥ 1 is one line if you prefer.

## Tests
New `tourProTopTen156.test.tsx` (6): (a)–(f) as briefed. (a)/(b) render TourProOverview with the rail stubbed and supabase fully mocked; (c)–(e) exercise the gate; (e)/(f) also check page source for the early return, showOverview wiring and that ProfileTopTenRail renders once in ProfileOverviewTab and not in the page. No page-level render of ProfilePageV2 (too heavy to mock wholesale) — the redirect itself is covered by source + rule, not by a mounted page.
No existing test edited, deleted or renamed. Note: existing `tourPro114.test.tsx` renders TourProOverview without a supabase mock, so its two Overview cases now run the rail's read against the unmocked client; they pass. Not changed (no authorisation); flagging it.

Related (`vitest related` on the three sources): 572/572, 54 files.

| Shard | Passed | Files |
|---|---|---|
| s1 | 3,218 | 278 |
| s2 | 3,287 | 278 |
| s3 | 3,365 | 278 |
| s4 | 3,539 | 277 |
| Total | 13,409 | 1,111 |

Command: `bunx vitest run --shard=N/4 --maxWorkers=2`, foreground, each committed before the next. Build log: build OK.

## Screenshots
Not available: this environment cannot sign in (user-managed Supabase auth), so Max Ranson's and Mason Essam's Overview were not checked visually.
