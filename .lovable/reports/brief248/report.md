# Brief 248 — Honours live: Top coach and status wording, the club welcome sheet, three security items

23 Dec 2026. App code and one edge function. No database change, no migration, no SQL run, "Fix all" not tapped.

## Counts
Command: `bunx vitest run --shard=N/4 --maxWorkers=2`, each part saved before the next.

| Part | Save | Tests | Files | Failed |
|---|---|---|---|---|
| 1 | 55a715a240 | 3,999 | 309 | 0 |
| 2 | 40d7f70a28 | 4,055 | 309 | 0 |
| 3 | 4d45e0e807 | 4,279 | 309 | 0 |
| 4 | 95caea1b20 | 4,262 | 308 | 0 |
| **Total** | | **16,595** | **1,235** | **0** |

Before (Brief 247 rulings): 16,563 / 1,234 / 0. Difference by file: `src/test/brief248.test.ts` +32, nothing else. TypeScript check and build pass.

## Files changed
1. `src/features/top-coach/topCoachRules.ts` — `heroLine` is "Top coach"; `VISITOR_NOTE`, `ownNote`, `checklistEyebrow` and `trackNote` carry the signed-off wording; no quarter field is read. `checkDay` / `dayBefore` are kept (an existing test still covers them) and are no longer used by the app.
2. `src/features/top-coach/TopCoachCard.tsx` — own and visitor bodies without the quarter.
3. `src/features/status/statusRules.ts` — `SOURCE_LINE`.
4. `src/features/course-status/courseStatusTypes.ts` — `reason?: 'moved' | 'claimed' | null` on the unseen read.
5. `src/features/course-status/courseStatusRules.ts` — `momentClaimed`, `momentCourse` (the course card's `shortName`).
6. `src/features/course-status/CourseStatusMoment.tsx` — the claimed body; moved or missing is exactly as before. Title, plate, Share and See Insights untouched. Activity rows untouched (they never read `data.reason`).
7. `supabase/functions/audio-proxy/audioKey.ts` (new) and `supabase/functions/audio-proxy/index.ts` — 400 `{"error":"Invalid key"}` after the caller check and the missing-key check, before anything is fetched.
8. `src/utils/discoverTimeline.ts` — the message listener is registered only when `import.meta.env.DEV`, and ignores any origin that is not the page's own or a Lovable editor origin over https. `DEBUG_ENABLED` unchanged.
9. New: `src/test/brief248.test.ts` (32 checks), `src/test/fixtures/brief248Shots.tsx`, `src/test/brief248Shots.browser.py`.

## Existing test lines changed (src/test/brief245.test.tsx only)
| Line | Before | After |
|---|---|---|
| 398 | `.toBe('Top coach · January to March 2027')` | `.toBe('Top coach')` |
| 440 | `'Tom is a Top coach for January to March 2027. Over the last 12 months, …'` | `'Tom is a Top coach. Over the last 12 months, …'` |
| 444 | `"Every coach on clbhouz is checked on 1 January, April, July and October, against the last 12 months. …"` | `"Every coach on clbhouz is checked live against the last 12 months. …"` |
| 457 | `'For January to March 2027. Over the last 12 months, 12 of the 13 golfers you coached improved, by 5.4 on average.'` | `'Over the last 12 months, 12 of the 13 golfers you coached improved, by 5.4 on average.'` |
| 459 | `'Next check 1 April, against the 12 months to 31 March. Keep both to stay Top coach.'` | `'Checked live against the last 12 months. Keep both to stay Top coach.'` |
| 477 | `.toBe('Top coach · Next check 1 April')` | `.toBe('Top coach · Checked live')` |
| 488 | `.toBe('On track to stay Top coach for April to June.')` | `.toBe("Both met: you're a Top coach.")` |
| 491 | `it('not held and on track: "On track to be Top coach"', …` | `it('not held and on track: no track line', …` |
| 493 | `expect(text('[data-top-coach-track]')).toBe('On track to be Top coach for April to June.');` | `expect(q('[data-top-coach-track]')).toBeNull();` |

440 and 457 are the two card-body assertions. No other test file changed. Not changed, for your information: the test names at 394, 433 and 456 still mention the quarter and next check in their titles; the Activity fixture at 550/562 keeps "For January to March 2027" because that text comes from the database; `src/test/brief245Shots.browser.py:96` (a screenshot script, not in the suite) still expects the old track line and would fail if re-run.

## Deployed
`audio-proxy` only, 08:57 UTC. Probe: no sign-in 401, public key 401. The key rule itself could not be probed live (it sits behind the admin check); it is covered by the 21 key checks.

## Findings
- Ignored: sportradar-sync, "Full admins can query an arbitrary tour and year" — "Full admins only, by design. The sync is an admin tool and its data allowance spend is accepted."
- Not touched: `user_season_stats` and `decrement_slots_if_available`. No scan has run since this work was saved (the code scan reads the last save), so they wait for the next scan as the brief says.
- The audio-proxy and Discover timing findings are fixed in code and will be re-judged by the next scan.

## Screenshots (fixture data, 390px)
`brief248-line.png`, `brief248-card-own.png`, `brief248-card-visitor.png`, `brief248-checklist.png`, `brief248-status.png`, `brief248-welcome-claimed.png`, `brief248-welcome-moved.png`. All seven passed their wording checks in the browser with no page error and no sideways overflow.

## Not checked
A real signed-in coach, golfer or club: the live reads, the welcome sheet arriving with reason "claimed", and the Activity row. Nothing published.
