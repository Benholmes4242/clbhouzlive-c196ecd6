# Brief 107 — Profile POSTS count includes review posts

## Change
- `src/hooks/usePersonalPostsCount.ts`: removed `.is('source_review_id', null)`; doc comment now says the count mirrors `get_profile_posts` with no exceptions; "counted separately" paragraph removed.
- Unchanged: query key `postKeys.actorPostsCount('personal', id)`, invalidation (PostEventsBridge, UploadToastsBridge, usePostDeletion), heroTiles settled/em-dash, `useBusinessPostsCount`. No SQL, no migration, no new query.
- Code commit: `2ee1b45b6e`.

## Tests
- Added `src/test/profilePostsCount107.test.ts` (2 cases): exact filters (status published, post_media inner, post_type <> round, actor_type personal, actor_id) and never `.is('source_review_id', …)`; 2 normal + 3 review media posts → 5.
- Audit: no existing test pinned the review exclusion. No existing test edited.
- Focused runs (new file, profile98, every file mocking/importing the hook): 56/56 passed.

## Full suite (four sequential JSON shards)
| Shard | Tests | Files | Failed | Commit |
|---|---|---|---|---|
| 1 | 2,892 | 263 | 0 | 1c9d82293b |
| 2 | 2,889 | 263 | 0 | 611d9d2f7b |
| 3 | 2,977 | 263 | 0 | 11b1adf43d |
| 4 | 3,152 | 263 | 0 | 198b312ac9 |

Baseline (Brief 106 after): 11,908 / 1,051. After: 11,910 / 1,052.
Delta +2 tests / +1 file, reconciled by name: `src/test/profilePostsCount107.test.ts` (new, 2 cases). Every other file unchanged in case count; full per-file table in `combined-suite/reconciliation.csv`.
