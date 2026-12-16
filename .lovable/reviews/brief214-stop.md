# Brief 214 — STOP

Whole suite: 15,108 checks in 1,182 files, **3 failing**. All three are the checks the brief named; no other check fails. None is edited.

| Check | Why it fails |
|---|---|
| `coursesTab118.test.tsx` › renders the place kicker, h1 rank and singular rating venue | Line 196 expects `[data-ct118-rank]` inside the h1 to read "#3". The element is removed. |
| `coursesHeroPlaceScrim.test.tsx` › starts with the list when both locations are absent | Line 90, the same assertion. |
| `brief208.test.tsx` › 11 the rank has a gap before the name | Line 460 looks for the `.ct118-hero-rank {` rule and expects `margin-right:.28em`. The rule is deleted. |

Proposed: `.lovable/reviews/brief214/proposed-test-edits.diff`. Each assertion becomes "the rank is absent" (no `[data-ct118-rank]`, no "#" in the h1; no `.ct118-hero-rank` in the stylesheet, no `data-ct118-rank` in the hero). No check deleted. Two renamed:
- `renders the place kicker, h1 rank and singular rating venue` → `renders the place kicker, an h1 with no rank (Brief 214) and singular rating venue`
- `11 the rank has a gap before the name` → `11 the rank is gone from the hero title, and its rule with it (withdrawn by Brief 214)`

Proved on a copy: the four files pass 118/118. `src/test` restored untouched.
