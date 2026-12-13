# Brief 174 — Two reads survive a failed private-fields lookup

Status: **COMPLETE** — 13,851 / 1,130 → 13,863 / 1,131.

## Build
- `src/hooks/useUserProfile.tsx` (another member): `withProfilePrivate(..., { lenient: true })`. A failed or non-array
  `get_profile_private` answer leaves home_club, primary_club_id, eg_handicap_index, manual_handicap_index and gender null;
  the profile loads with no error state. The main read still throws; the `public_profiles` fallback path is unchanged.
- `src/hooks/gam/useCircleLatestRounds.ts`: same option. Every round still returns with `player_club_id: null`.
  The main rounds read and the safe-column profile read still fail the query.
- `src/lib/profiles/profileReads.ts`: `readProfilePrivate(ids, { arrayOnly })`; `withProfilePrivate` passes it when lenient,
  so a non-array answer counts as no answer for the lenient callers (also useBusinessAccessRequests, mentions search and
  the two golfPostReads lists, which already ignored a failed lookup). Strict callers (`useSingleReviewContext`,
  `useCircleClubs`, `useCoachActorGender`) call it without the option and are unchanged; `join-request` untouched.

## Clause that did not match the code (ruled by Ben)
§2 says "each member's club and handicap read as not available". In this read only the club comes from
`get_profile_private`; the handicap comes from `whs_connections` / `whs_handicap_snapshots` and `hcp_at_time`.
Ben's answer: leave the handicap alone. Only the club reads as not available.

## Tests
No existing test edited. New `src/test/brief174.test.tsx`, 12 cases (the brief lists 5; the extras are two controls,
two more non-array shapes, the circle non-array case, the unchanged fallback and the safe-column failure):
1. useUserProfile: control merge; lookup errors; non-array ×3 (null, an object carrying the member, a string);
   main read errors; public_profiles fallback unchanged.
2. useCircleLatestRounds: control merge; lookup errors; lookup answers a non-array; main read errors;
   safe-column profile read errors.
Mutation check (leniency removed from profileReads): 8 passed, 4 failed, then restored to 12/12.

## Runs
`bunx vitest run <files|--shard=n/4> --maxWorkers=2 --reporter=json`
| Run | Total | Passed | Failed | Files | Commit |
|---|---|---|---|---|---|
| brief174.test.tsx | 12 | 12 | 0 | 1 | 2108356918 |
| related | 2,866 | 2,866 | 0 | 164 | a93c4a3f45 |
| s1 | 3,274 | 3,274 | 0 | 283 | 31ef12e601 |
| s2 | 3,335 | 3,335 | 0 | 283 | 5a85e4d011 |
| s3 | 3,597 | 3,597 | 0 | 283 | 64cc2f6a75 |
| s4 | 3,657 | 3,657 | 0 | 282 | (s4 commit) |

## Reconciliation against brief173
**13,851 / 1,130 → 13,863 / 1,131** (+12, +1 file), compared by file and full case name (`reconciliation.json`):
sole delta `src/test/brief174.test.tsx` 0 → 12; nothing removed or renamed.

Not checked: nothing was exercised signed in against the live backend.
