# Brief 212 re-run after the approved edits and rulings 2–4

Command, four times: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`

**15,031 checks in 1,178 files, 0 failing.** Before the edits: 15,021 / 1,178, 5 failing. Brief 211 baseline: 14,995 / 1,177.

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,561 | 295 | 0 |
| 2 | 3,755 | 295 | 0 |
| 3 | 3,817 | 295 | 0 |
| 4 | 3,898 | 293 | 0 |

## Reconciliation by name (net +10)

Added (11):
- `src/test/brief212.test.tsx` › Brief 212 ruling 2: a player with another tour keeps their photo it is reading only: no tour code maps to the folder and uploads are still refused
- `src/test/brief212.test.tsx` › Brief 212 ruling 2: a player with another tour keeps their photo the retired folder is read last, after every active folder, on every tour
- `src/test/brief212.test.tsx` › Brief 212 ruling 2: a player with another tour keeps their photo the shared avatar resolver hands that photo on, behind a stored photo
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing a failed read leaves every name as it was, and the player page still answers not found
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing season recap card list: the name stays as plain text, the other player still opens
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing season recap hybrid card list: the name stays as plain text, the other player still opens
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing season recap hybrid points list: the name stays as plain text, the other player still opens
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing season recap points list: the name stays as plain text, the other player still opens
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing upcoming field hybrid your players: the name shows and a tap goes nowhere
- `src/test/brief212.test.tsx` › Brief 212 ruling 3: recap and upcoming-field names of a LIV-only player open nothing upcoming field your players: the name shows and a tap goes nowhere
- `src/test/tourRetirement.test.tsx` › tour retirement and real English labels holds no LIV metadata and omits it from active lists and overview/picker chips

Gone (1):
- `src/test/tourRetirement.test.tsx` › tour retirement and real English labels retains LIV metadata but omits it from active lists and overview/picker chips

## Existing checks edited (approved diff, byte for byte)

- `adminContentV3TourData.test.tsx`: `toEqual(['DP World 3', 'LPGA 2', 'LIV 1'])` → `toEqual(['DP World 3', 'LPGA 2'])`. LIV chip is gone.
- `pk2WinnerChance.test.tsx`: `name:TOUR_MAP.LIV.label` → `name:'LIV Golf'`. The registry holds no LIV entry.
- `tourIsland.test.tsx`: `expect(TOUR_DISPLAY.liv).toBe('LIV Golf')` → `.toBeUndefined()`.
- `tourOverviewDesignA.test.ts`: `'liv'` and `'LIV GOLF'` dropped from the two lists.
- `tourRetirement.test.tsx`: renamed "retains LIV metadata but omits it…" → "holds no LIV metadata and omits it…"; `expect(TOUR_MAP.LIV.retired).toBe(true)` and `expect(TOUR_MAP.LIV.label).toBe('LIV Golf')` → `expect(Object.keys(TOUR_MAP)).not.toContain('LIV')`.

No check deleted.

## Rulings

- Type: `TOUR_MAP` is `Record<TourCode, TourMeta>` again; `retired` field removed.
- Photos: 35 of 59 players with LIV and another tour had a photo only in the old folder. All 35 resolve through `resolvePlayerAvatarCandidates` again (HEAD 200). The folder is read last, reading only; its name comes from the shared rule. Ben ruled LIV-only players' rows on other tours' boards show it too.
- Names: recap points list and card list (both layouts) render plain text for a LIV-only player; "your players" rows in the upcoming field (both layouts) ignore the tap.
- Health: "Player stats: LIV" was a hard-coded label in `jobNames.ts`, already removed. Rows and totals both come from `get_admin_health_jobs`.
