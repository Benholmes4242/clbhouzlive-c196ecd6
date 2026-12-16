# Brief 213 — STOP

Whole suite: **15064 checks in 1180 files, 9 failing** (baseline 15,039 / 1,179, 0 failing). All nine are checks of rules Brief 213 withdraws. No existing check was edited.

| File | Check | Error |
|---|---|---|
| `seasonRecap.test.tsx` | between-seasons rule 3+ days after the last event with nothing in 21 days → recap | `AssertionError: expected false to be true // Object.is equality` |
| `seasonRecap.test.tsx` | between-seasons rule within 3 days and not final → no recap; final → recap | `AssertionError: expected false to be true // Object.is equality` |
| `seasonRecap.test.tsx` | between-seasons rule 1 January with a loaded next event → upcoming; with none → recap stays | `AssertionError: expected false to be true // Object.is equality` |
| `brief208.test.tsx` | §3 a season is over only when its final event has finished 3.2 mid-season the race head uses the leads wording, never the finished one | `AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]` |
| `brief208.test.tsx` | §3 a season is over only when its final event has finished 3.2 the wording exists for every tour: a leader label, "After n events" and "leads by" | `AssertionError: expected undefined to be '{{name}} leads by {{points}} points' // Object.is equality` |
| `brief208.test.tsx` | §3 a season is over only when its final event has finished 3.2 + 3.3 the card: leader with no trophy or champion styling mid-season; champion only when over | `AssertionError: expected '/** Brief 48C overview adapters. Reca…' to contain 'const winner = !seasonOver || pe` |
| `brief208.test.tsx` | Addendum §13 a finished season is fetched once more, and a pre-final list names no champion 13.2 the champion card never names a leader from a pre-final list; it reads the pending line instead | `AssertionError: expected '/** Brief 48C overview adapters. Reca…' to contain 'const pending = finalStandingsPe` |
| `seasonRecapNextUp.test.tsx` | Season recap Next up shares the three-day results handover: day three is not between seasons, day four is | `AssertionError: expected false to be true // Object.is equality` |
| `seasonRecapNextUp.test.tsx` | Season recap Next up a final race allows the recap one day after the last event | `AssertionError: expected false to be true // Object.is equality` |

## Why each fails
- `seasonRecap.test.tsx` (3) and `seasonRecapNextUp.test.tsx` (2): they call `isBetweenSeasons` with the withdrawn inputs `seasonYear` / `nextStart` and no `seasonOver`. A season not stated as over never shows the review, so every "→ recap" expectation is now false.
- `brief208.test.tsx` 3.2 race head: expects the mid-season keys `points.leads`, `points.levelNow`, `points.leading`, removed by §5.
- `brief208.test.tsx` 3.2 wording: expects `points.leads_other` in the English file, deleted by §5.
- `brief208.test.tsx` 3.2 + 3.3 card: expects the `leader` branch, `&& seasonOver` trophy guard and two `seasonOver=` props, all removed by §5.
- `brief208.test.tsx` 13.2: a source-string check that quotes `finalStandingsPending(tour, seasonOver, data)` and `!seasonOver || pending`; removing the prop (§5) changed those strings. The pending behaviour itself is kept and covered by render.

## Proposed edits
`.lovable/reviews/brief213/proposed-test-edits.diff`. Proved on the working tree, then restored: the three files pass 120/120. No check deleted; 8 renamed:
- seasonRecap: "exports the constants" → "exports the constant" (drops the 21-day constant); "3+ days after the last event with nothing in 21 days → recap" → "3+ days after the final of a finished season, before the midpoint → recap"; "a next event within 21 days → no recap" → "past the midpoint to the next season → no recap"; "1 January with a loaded next event → upcoming; with none → recap stays" → "past the midpoint → upcoming; with no next season loaded → recap stays"; "a next season starting within 21 days of the finale never shows the recap (DP World 2027)" → "a season that is not over never shows the recap, whatever the race status (DP World 2027)".
- seasonRecapNextUp: "a next event ten days away suppresses a recap even thirty days after the last event" → "past the midpoint to the next season the recap ends, thirty days after the last event"; "January first hands back to any loaded next event" → "the midpoint, not January first, hands back to the next season".
- brief208: three §3 names reworded for the withdrawn mode (see diff).
Three of those renamed checks pass today only because the withdrawn inputs are ignored; the diff gives them real inputs.

## Temporary, removed on approval
- `RECAP_NEXT_EVENT_WINDOW_DAYS` still exported (read by no rule) and `seasonYear` / `nextStart` still on the input type, so `seasonRecap.test.tsx` / `seasonRecapNextUp.test.tsx` compile.
- `pointsTitle` swallows extra arguments so `brief208.test.tsx` compiles.
