
## Resolution of the shard-3 STOP (ruled)
Authorised edit, `RequestCourseSheet.tsx` only: added `gridTemplateColumns: 'minmax(0, 1fr)'` to the Close button grid (line 169) and the outcome-circle grid (line 215). No test or assertion changed. Commit `e61ec2edaf`.

## Final checks (all on final code)
- Related (63 prior files + `fixOverflowSource.test.ts`): 1,186 / 1,186 across 64 files.
- s1 3,243/3,243 (279) `5576f7ca19` · s2 3,333/3,333 (279) `1f10c412fa` · s3 3,394/3,394 (279) `6199f33457` · s4 3,574/3,574 (279) `1eaf88d5b4`.
- Total **13,544 / 1,116**, from 13,519 / 1,115: sole delta `src/test/brief161.test.tsx` (+25 / +1).

## Deployment
- `request-course` source SHA-256 `3dc28252…58465dec`.
- `process-push-queue` (bundles `_shared/notifRoute.ts`) source SHA-256 `58e652a7…1891078cc3`.
Not verified with a live request or real push; sheet not visually checked (no session).
