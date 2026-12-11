# Brief 156b — supabase mock in tourPro114.test.tsx

Change: one line added to `src/test/tourPro114.test.tsx` — a full `vi.mock('@/integrations/supabase/client')` (SUPABASE_URL + supabase with from/rpc/auth/channel/removeChannel), same pattern as Brief 151's searchOverlayYourCourses fix. No assertion changed.

File rerun: 51/51 (unchanged case count). Fetch probe (temporary copy of the file wrapping globalThis.fetch, deleted after): 0 requests after the change. Note: the same probe also showed 0 before the change — the rail's read never reached the network in that file (the session hook never settled), so the mock is protective, not a fix for an observed request.

| Shard | Passed | Files |
|---|---|---|
| s1 | 3,218 | 278 |
| s2 | 3,287 | 278 |
| s3 | 3,365 | 278 |
| s4 | 3,539 | 277 |
| Total | 13,409 | 1,111 |

Against 13,409 / 1,111: no delta; per-file comparison with brief156 shards shows no file changed case count.
