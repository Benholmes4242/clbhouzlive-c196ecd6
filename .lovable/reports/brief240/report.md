# Brief 240 — last two scan warnings, Monthly tile wording

No database change. Nothing run against the database. Deployed: `sportradar-sync`, `verify-business-revoke` only.

## Changes by item
1. **Player profile** — `_shared/knownPlayer.ts` (`unknownPlayer`, `PLAYER_CHECKED_ACTIONS = ['player_profile']`, `PLAYER_ID_MAX_CHARS = 100`). `sportradar-sync` returns 400 "Unknown player" straight after the tournament check, before the sync log, the action switch, any Sportradar request and any write. Refused without a read: not text, empty, blank, over 100 characters. Refused after the read: not in `sr_players.sr_id`, or the read failed. No screen in the app calls `player_profile` (only `ContentPage.tsx:751`, action `players`).
2. **Revoke note** — `decisionTextTooLong` added to `_shared/decisionNote.ts`; `verify-business-revoke` trims the note and returns 400 "admin_note must be 1,000 characters or fewer" before any read, write or email. Only the trimmed note is used afterwards (empty becomes null).
3. **Monthly tile** — "of users". Two `brief237.test.tsx` assertions and the screenshot script updated.
- **Claim refusal toast** — `approve-course-claim` already returns the database's sentence in its reply, but the admin toast showed the generic "non-2xx" line. `useVerifications.ts` now reads the reply's `error` for course claims only (`serverErrorText`). The function itself is unchanged and not redeployed.

## Monthly tile widths (fixture figures)
| Width | Tile | "of users" | Result |
|---|---|---|---|
| 390px | 72px | 40.9px | ends 22.1px inside the tile's edge |
| 360px | 65px | 40.9px | ends 14.6px inside the tile's edge |

Seen while measuring, not changed: at 360px the "Monthly" label (48.5px) is 2px wider than the tile's inner width (46.5px), so the small arrow beside it sits 1.4px past the tile's edge. At 390px it fits.

## Tests — `bunx vitest run --shard=N/4 --maxWorkers=2`
| Part | Commit | Tests | Failed | Files | Refused requests | Realtime |
|---|---|---|---|---|---|---|
| 1 | 68a43efb90 | 3,919 | 0 | 307 | 362 | 1 |
| 2 | d8735019f6 | 3,998 | 0 | 307 | 630 | 0 |
| 3 | 1055b95924 | 4,282 | 0 | 307 | 388 | 0 |
| 4 | e503b23816 | 4,182 | 0 | 307 | 410 | 0 |

Before: 16,370 / 1,227 / 0 failed. After: 16,381 / 1,228 / 0 failed. +11 tests and +1 file, all `src/test/brief240.test.ts`. Existing tests changed: only the two "of members" → "of users" assertions in `brief237.test.tsx` (lines 116 and 149). None renamed or removed.

## Deploy (20:24 UTC)
| Function | No sign-in | Public key |
|---|---|---|
| sportradar-sync | 401 Unauthorized | 401 Unauthorized |
| verify-business-revoke | 401 Unauthorized | 401 Unauthorized |

The new refusals sit behind the admin check, so they were not exercised against the live functions; the unit checks cover them.
