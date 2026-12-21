# Brief 238 — Account deletion only removes the member's own files

No database change. Nothing was run against the database. `delete-account` only was deployed.

## 1. What changed

New shared helper `supabase/functions/_shared/deletionOwnership.ts` (`filterOwnedAssets`), called in
`delete-account/index.ts` after enumeration (step 1) and before the manifest insert (step 2). The
manifest is now built from what the helper returns. Order of steps, sweeps, audit rows and the
response are otherwise unchanged. The version marker reads `2026-12-21T17:30:00Z-v7-own-files-only`.

### Allow-listed buckets (`MEMBER_MEDIA_BUCKETS`)

Nothing in the app writes these sources to storage buckets today: photos go to R2 through
`cloudflare-r2-upload` and videos to Cloudflare Stream. R2 addresses were never collected by this
path (it only reads `/storage/v1/object/...` addresses) and still are not. The buckets below are the
older ones the same sources wrote to, taken from the bucket set-up files in `supabase/migrations`.

| Bucket | Source it holds | Where it is written |
|---|---|---|
| `avatars` | user_profiles photo | set up 20250615064832; member uploads closed by 20250717084656 |
| `profile-images` | user_profiles photo / cover | set up 20250820064959 |
| `profile-media` | profile_media | set up 20250817211413 |
| `profile-backgrounds` | user_profiles background / header | set up 20250728173013 |
| `post-media` | post_media, post_draft_media | set up 20250619204244; still written by `video-compression/index.ts:112–116` to `{member id}/…` |
| `course-media` | course_media | set up 20250621073034 |
| `course-review-media` | course_review_media | policies in 20250717084656 |
| `comment-images` | comments_v2.media_url | set up 20260225204239; read by `CommentImageV2.tsx:29–31` |

Left off on purpose: `logos` (it also holds business and catalogue logos, which the seven sources do
not cover, so the other-member check could not protect them), `business-verification-docs`,
`message-media`, `share-cards`, `comment-voice-notes`, `player-headshots`, and anything not named.

### Skip rules as built

1. **Bucket** (`skipped_bucket`): a storage ref whose bucket is not on the list is dropped with no read.
2. **Shared** (`skipped_shared`): for every remaining Stream id and storage ref, each of the seven
   sources is read (`post_media`, `course_review_media`, `course_media`, `profile_media`,
   `post_draft_media`, `comments_v2`, and the seven `user_profiles` columns). A row refers to a
   Stream id when its `stream_id` equals it or any address column contains it; to a storage ref
   when any address column contains `bucket/key`, as written or percent-encoded, ignoring case.
   The row's member comes from `user_id` / `owner_user_id` / `id`, or from its post, review or draft.
   If any such row names a member other than the one being deleted, the ref is skipped. The
   deleting member's own rows, and rows that name no member, do not count.
3. **Check failed** (`skipped_check_failed`): refs are checked ten at a time. If any read for a group
   errors, returns nothing readable, or reaches the 1,000-row cap, the whole group is skipped. If the
   helper itself cannot run, everything collected is skipped.

Skipped refs are never written to `user_deletion_asset_manifest`. `assetCounts` now carries
`skipped`, `skipped_shared`, `skipped_bucket`, `skipped_check_failed`; the same object is already in
both terminal `admin_audit_log` rows (`completed` and `completed_auth_failed`) and in the response.
`assetCounts.enumerated` is still the number of manifest rows, so it now excludes skipped refs.

## 2. Tests

`bunx vitest run --shard=N/4 --maxWorkers=2`, each part committed before the next.

| Part | Commit | Tests | Failed | Files |
|---|---|---|---|---|
| 1 | 44ff28116c | 3,928 | 3 | 307 |
| 2 | 011da07c63 | 3,999 | 0 | 307 |
| 3 | 8284682ccf | 4,265 | 0 | 307 |
| 4 | cac63699fd | 4,178 | 2 | 306 |
| Total | | **16,370** | **5** | **1,227** |

Before (Brief 237): 16,360 / 1,226 files / 5 failed. After: 16,370 / 1,227 / 5 failed. The +10 and
+1 file are all `src/test/brief238.test.ts`. The five failures are the same five reported in Brief
237 and still await a ruling: three in `viewPost1Composer.test.tsx`, two in `wizardFixes134.test.tsx`.
No existing test was edited, renamed or removed.

A first run of parts 1–3 (commits 0042fb6586, 4edfa19656, d7945c031d) found one failure caused by
this work: `brief173.test.tsx:160` flags any text `table: 'user_profiles'` as a realtime
subscription, and the helper's source list used a field called `table`. The field was renamed to
`from` in the helper (the test was not touched), `delete-account` was redeployed, and all four parts
were run again; the table above is that second run.

## 3. Deploy

`delete-account`, final deploy 17:19 UTC, checked 17:20 UTC: no sign-in 401 ("Missing authorization
header"); public key 401 ("Authentication failed"); ping returns the v7 marker.

## 4. Security view

Ignored with Ben's exact reasons: `lov_finding_823371a664a2a087` (verify-golfer-decision note) and
`lov_finding_9d55d727ad3030fb` (connect-attempt sweep). One finding remains open until a scan reads
this save: `lov_finding_4fbef6cc90b85322` (account deletion). The code-level scan was not started in
this turn: it reads the last saved state and this work is saved only when the turn ends.
