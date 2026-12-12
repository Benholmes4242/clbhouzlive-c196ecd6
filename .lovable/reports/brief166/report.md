# Brief 166 — Edit profile and sign-up: privacy, saving and error fixes

## Result
- Full suite: **13,582 tests / 1,122 files → 13,601 tests / 1,123 files**, 0 failures.
- Sole count delta by name (`reconciliation.json`): `src/test/brief166.test.tsx` 0 → 19 (ten numbered cases; (2) expands to 3 and (8) to 8).
- Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=…`

| Run | Tests | Files | Commit |
|---|---|---|---|
| Related (49 files) | 808/808 | 49 | `ca87c31626` |
| s1 | 3,259/3,259 | 281 | `d81e09da6d` |
| s2 | 3,313/3,313 | 281 | `8859fc206c` |
| s3 | 3,451/3,451 | 281 | `1092641150` |
| s4 | 3,578/3,578 | 280 | `68463c6c57` |

Implementation commit: `8bad4d33a5`. Each shard JSON was committed alone before the next shard started.

## File-by-file difference against Brief 165b
- `src/components/profile/hooks/useProfileClubs.ts` — §1: RPC called before the home club resolves; `canSeeHomeClub` follows `primary_visible`, falls back to the row only when the field is absent, and fails closed for non-owners on an RPC error; two optional fields added to `ClubsRpcResult`; comment above the call. `isPrivate` unchanged.
- `src/features/pro-profile/useProAsk.ts` — §2: `public` only when visibility is `'public'`.
- `src/hooks/useProfileSave.ts` — §3 one `set_my_other_clubs` call; §4 full-form path removed; §5 fixed catch message; §6 `socialHandle` for all four handles.
- `src/features/edit-profile/linkPrivacyRules.ts` — §6 `socialHandle` added and exported.
- `src/pages/Welcome.tsx`, `src/features/home-club/useSetHomeClub.ts` — §5 fixed messages; each logs the original with `console.error` (Welcome had none before, one was added).
- `src/test/brief166.test.tsx` — new.
- `src/test/ep3EditProfileGolf.test.tsx` — authorised edit 1 (see deviation below).
- `src/test/ob1Welcome.test.tsx` — authorised edit 2.
- `src/integrations/supabase/types.ts` — appears in the range diff (+9) but was not hand-edited; it already carried `profile_part_visible` and `set_my_other_clubs`.

## §4
The full-form path was **removed**. No existing test exercised it: every `useProfileSave` test passes `profileFields`, and every app caller passes `photoField`, `profileFields` or `welcomeFields`. `updatePayload` is reduced to `{ updated_at }`; `isOnboarding` stays in the opts type and is no longer read; `useProfileSave.ts` contains no `.from('user_home_clubs')` and no `has_completed_onboarding`.

## Deviation awaiting Ben's ruling
The authorised line `rpc: vi.fn(async () => ({ data: { ok: true, count: 1 }, error: null }))` failed the type check: `src/test/ep3EditProfileGolf.test.tsx(25,102): error TS2554: Expected 0 arguments, but got 2.` It currently reads `vi.fn(async (_n: string, _a: unknown) => …)`. Assertions, behaviour and counts are identical. A question card is open; if Ben prefers the brief's exact text, that one line is restored.

## Notes
- A social link with no path segment (e.g. `https://instagram.com`) yields an empty handle; the brief's examples do not cover this case.
- §7: no screen, layout, sheet, Welcome step or copy changed beyond the three §5 error messages.
- No SQL run, no migration written, nothing deployed.
- Not verified: nothing was checked in the running app with a signed-in member, and the database functions were not exercised against the live backend.
