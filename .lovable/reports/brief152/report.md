# Brief 152 — Admin course matching: full-width results

## Changes
- src/features/admin/components/CourseSearchField.tsx: opt-in `popoverSpansRow` (default false). When true the wrapper is `position: static` and the listbox top is `calc(100% + 6px)`; otherwise relative / 40 as before. For every caller: the name wraps (`whiteSpace: normal, overflowWrap: anywhere, lineHeight: 1.3`; nowrap/ellipsis/overflow removed, no clamp); the subline is `[region, sub_country, country]` joined with ` · `; option padding 10px 12px; listbox `maxHeight: min(60vh, 420px), overflowY: auto`. Flag, hairlines, hover, mousedown preventDefault and keyboard focus are unchanged.
- src/features/admin/components/InboxQueueRow.tsx: action row container gets `position: 'relative'` and a `data-action-row` attribute (test hook, no visual effect); the unmatched CourseSearchField passes `popoverSpansRow`. The ··· wrapper is unchanged.
- InboxPage.tsx is unchanged (it picks up the §1 name/subline only). No server, SQL or RPC change.

## Tests
- New src/test/adminCourseSearch152.test.tsx, 4 tests (a–d), with the Supabase client mocked in full (including `SUPABASE_URL`).
- No existing test edited, renamed or deleted. No existing test asserted the old one-line name or the two-part subline.
- While writing the fixture, my own 70-character name was the wrong length (69, then 71). I fixed the fixture string, not the assertion.

## Runs
- related: 233 tests / 23 files, 0 failed.

| Shard | Tests | Files | Failed |
|---|---|---|---|
| s1 | 3,205 | 277 | 0 |
| s2 | 3,248 | 277 | 0 |
| s3 | 3,329 | 277 | 0 |
| s4 | 3,538 | 276 | 0 |

Total 13,320 / 1,107 vs 13,316 / 1,106: +4 tests, +1 file, all from adminCourseSearch152.test.tsx. The file-by-file diff against the brief151 shards shows no other difference. Tests moved between shards only because the new file changed the shard split.

## Screenshot
Not taken. The sandbox browser has no admin account to sign in with, and automated browsers must not create guest accounts. So the 390px Inbox view with "Woodlands golf & country" typed has not been checked visually.
