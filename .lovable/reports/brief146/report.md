# Brief 146 — Coach "by starting handicap": no "You" unless coached by this coach

App commit `2cf9b96183`. No SQL, migrations, RPC, feed_config or get_suggested_feed_v3 changes. buttonBaseClassGuard KNOWN list untouched.

## Changes per file
- `src/features/coach/CoachLevelsCard.tsx` (Card): `const you = !data.mine && data.viewer ? data.viewer : null;` → `const you = !data.mine && data.viewer?.kind === 'start' ? data.viewer : null;`
- `src/features/coach/coachLevels123Rules.ts` (levelsLead): deleted the opening `if (!mine && viewer?.kind === 'now') { … }` branch. `leadYouDown/Up/Level` keys remain in the locale, unused.
- New `src/test/coachLevelsYou146.test.tsx` (3 tests: a, b, c). Mocks copied in full from coachLevels123.test.tsx.

## Authorised test edits (`src/test/coachLevels123.test.tsx`)
1. `personal %s` (line 83), three cases kept.
   - Old: `expect(t).toContain('where you are now, at **10 to 15**'); expect(t).toContain(part);`
   - New: `expect(t).not.toContain('where you are now'); expect(t).toBe(levelsLead({ ...base, rows: <same rows>, viewer: null })); void part;` (asserts it equals the general lead.)
2. `%s mark with plus index` (line 105).
   - Old: `it.each([['now', 'You · +1.2'], ['start', 'Your start · +1.2']])`
   - New: `it.each([['start', 'Your start · +1.2']])`
   - Added in the same describe: `it('now viewer renders no you row', …)` asserting `document.querySelector('[data-coach-level-you]')` is null.
   - Net count for the file unchanged (−1 case, +1 test).
No other line in that file changed.

## Affected run
`vitest related` over both changed sources: 1,358/1,358 passed, 71 files.

## Shards (foreground, each JSON committed before the next)
| Shard | Tests | Failed | Commit |
|---|---|---|---|
| 1/4 | 3,175 | 0 | `749de9187f` |
| 2/4 | 3,231 | 0 | `a357327be6` |
| 3/4 | 3,321 | 0 | `f7fb913c1c` |
| 4/4 | 3,512 | 0 | `9f6d673d61` |

## Totals
13,236 / 1,096 → 13,239 / 1,097. File-by-file comparison against Brief 145 shard JSONs: only difference is new `coachLevelsYou146.test.tsx` (+3 tests, +1 file). coachLevels123.test.tsx stays at its previous count (one case removed, one test added).

Not checked in the running app or on a device.
