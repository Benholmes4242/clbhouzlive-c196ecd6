# Brief 231 — last code-scan follow-ups

## Built
1. Expired admins: bypass-golfer-approval, verify-business-request-info and admin-testlab-business-access use `liveFullAdmin` (full, not expired). upload-player-headshot keeps every role and refuses an expired membership through `membershipLive`; because brief229.test.ts pins its role read and no existing test may be edited, the expiry is a second read (Ben confirmed: keep two reads).
2. stream-backup: `internalOrAdmin` straight after the preflight.
3. audio-proxy: `internalOrAdmin` straight after the preflight. No caller found in src, supabase or public.
4. process-image: `checkImageBytes(…, MEMBER_IMAGE_TYPES, MEMBER_IMAGE_MAX_BYTES)` after the allowed-address fetch and before anything is built or stored; 415/413, row marked failed; the type written into the result is the one read from the bytes.

## Behaviour changes to know
- bypass-golfer-approval accepted full and limited admins; it is now full only (brief wording).
- admin-testlab-business-access accepted any admin row; it is now full only (brief wording).

## Checks
| Check | How | Result |
|---|---|---|
| Expired full admin, bypass-golfer-approval → 403 | shared rule + source order | pass |
| Expired full admin, verify-business-request-info → 403 | shared rule + source order | pass |
| Expired full admin, admin-testlab-business-access → 403 | shared rule + source order | pass |
| Expired admin, upload-player-headshot → 403 | headshotCaller run with the expiry rule | pass |
| stream-backup, no key / public key | live probe 12:02 UTC | 401 / 401 |
| audio-proxy, no key / public key | live probe 12:02 UTC | 401 / 401 |
| stream-backup, audio-proxy, member → 403 | shared guard source; not run live | pass (source) |
| process-image refuses .html | checkImageBytes | 415 |
| process-image refuses 25 MB | checkImageBytes | 413 |

Not run live: an expired admin's 403, a member's 403 on the two uncalled functions, a real refused upload through process-image.

## Suite
Command: `bunx vitest run --shard=N/4 --maxWorkers=2`.
Before (Brief 230 final, e75044d717): 16,209 tests / 1,219 files / 0 failed.
After: 16,224 / 1,220 / 0 (parts 3,865 + 3,969 + 4,228 + 4,162; commits 6f685188d8, 92853909b0, 2f375b53fb, 29d0703563).
Delta +15, all in src/test/brief231.test.ts. No test removed, renamed or edited.

## Deployed 12:02 UTC
bypass-golfer-approval, verify-business-request-info, admin-testlab-business-access, upload-player-headshot, stream-backup, audio-proxy, process-image.
