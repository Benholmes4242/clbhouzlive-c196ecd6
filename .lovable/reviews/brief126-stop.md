# Brief 126 — STOP: affected-file failures (no existing test edited)

Baseline: Brief 125 verified **12,883 / 1,074**. App implementation commit `fa61493c28`. New `src/test/coursesPage126.test.tsx`: 24/24 pass.
Affected run (69 files): **919/952 passed, 33 failed** (record `.lovable/reports/brief126/affected-run1.json`). Typecheck: 5 errors, all in test files. Every failure asserts behaviour the brief removes or changes; each was named as likely in brief §8.

## Runtime failures and proposed corrections
**Hero label "Course record" → "Lowest gross"; sub "Lowest gross of n" → "Best of n"; empty sub "…sets it"**
1. courseHeroesMatch "keeps detail flow reference… (record true, modal false)" L76 `expect(Boolean(screen.queryByText('Course record'))).toBe(record)` → query `'Lowest gross'`.
2. same, (record true, modal true) — same change.
3. courseHeroesMatch "renders the record in the glass card with Course record…" — `getByText('Course record')` → `'Lowest gross'` (rename title).
4. coursePageStates87 "S2: no rounds…" — `toContain('Course record')` → `'Lowest gross'`; any `'…sets the record'` → `'The first member round sets it'`.
5. coursePageTop82 "glass record keeps both names…" — `'Lowest gross of 1,707 rounds'` → `'Best of 1,707 rounds'`.
6–7. coursesTab118 "shows the shared record glass…" and "uses the shared viewer-owned amber record state" — `'Course record'` → `'Lowest gross'`.
8. cs1CourseLately "(j) hero label reads Course record" — expect `'Lowest gross'`; rename "(j) hero label reads Lowest gross".
9. whatsBeenPlayedHero "hero record row shows…" — `toBe('Course record')` → `toBe('Lowest gross')`.

**Head bones 22/mt6 → 21/mt5**
10. coursesTab118 "uses local 34px shells with visible-line-safe head bones" — source string `width: 180, maxWidth: '70%', height: 22` (with marginTop 6) → `height: 21` / `marginTop: 5`.

**NEW tag removed**
11. brief78PlayedRails "(d) opening a sheet marks seen drops NEW without moving the card" — drop the NEW-present precondition; keep the "card does not move" order assertion.
12. brief78PlayedRails "(h) NEW tag is dark glass with amber letters" — delete (tag and NEW_TAG_STYLE removed); also removes TS2305 import at L32.
13. courseRailAutoplay "RegionRails spreads its layer into the scrim, count badge and text block" — layer count `4` → `3` (NEW tag was the fourth).

**Lower rails: Abroad only**
14. coursesRecentlyPlayed79A "Your county renders below the default For you rail…" — delete (county rail removed); covered by coursesPage126.
15. "initial For you courses never appear in any lower rail" — fixture courses moved to an abroad nation so the exclusion is still exercised with abroad rails (assert length 3 on `data-region-rail="abroad"`).
16. "background promotion excludes current For you…" — expected `['county']` → `['abroad']` with an abroad fixture as in #15.
17. "background activity refreshes lower cards…" — same abroad fixture; text assertion unchanged.

**Comparison: top-10 views replace "10 biggest gaps"; See all at n>10 in the toggle row; key on its own row**
18. brief73Top100OneChart "(b) both caption variants…" — capped lead → `comparisonLead(19,'Global','official')` text.
19. top100GolfersVersus "19 caps at 10 in official order…" — lead string to the new official top-10 lead; ten rows listRank 1–10.
20. "12 shows all without cap or link" → "10 shows all without cap or link" using 10 rows (12 now caps).
21. "the key has Official and Golfers items without agreement" — scope the count to `.t100b-key` (the toggle's segments are new buttons/items); expect 2.
22. "the see-all button sits in the key row…" — parent class `'t100b-keyrow'` → `'t100b-togglerow'`; rename "…sits in the toggle row".
23. "chart controls have only their scoped class" — add `'t100b-segment'` to the allowed set.
24. "saved GB&I member has one argument section…" — lead string → new GB&I official top-10 lead.
25. option C "'Golfers agree' joins the key only…" — scope the count to `.t100b-key` as #21.
26. top100Tab119 "only sets above twelve cap the comparison at ten" → "sets above ten cap…": 12 rows now cap to 10; use 10 rows for the uncapped length check.
27. top100Tab119 "lead figures identify all twelve in the uncapped set" — use 10 rows, expect `['10','2']`.

**One rating away / leaderboard / near removed**
28. top100GolfersVersus "the unrevealed gate shows comparison, one-rating-away and list-head shells…" — expect `['comparisonShell','listHeadShell']`.
29. "a list remembered without a comparison leaves that shell out" — replace `[data-near-shell]).not.toBeNull()` with `.toBeNull()`.
30. "storage that throws still renders the full fallback" — same near assertion → absent.
31. "a settled list writes its remembered shape once revealed" — `{cmp:true, near:false}` → `{cmp:true}`.
32. top100Tab119 "the retired standalone hundred block is not mounted" — `[data-t119-hundred]).not.toBeNull()` → `.toBeNull()` (leaderboard removed).
33. src/components/courses/Top100CoursesHubPanel.test.tsx "the leaderboard card shows with four played" — delete (Top100Leaderboard no longer rendered).

## Typecheck-only (test files)
34. brief78PlayedRails L32 TS2305 `NEW_TAG_STYLE` import — removed with #12.
35. coursesRecentlyPlayed79A L39 and L182 TS2322 `isNew` prop — drop `isNew` from the PlayedCard props.
36. portraitReviewCards80A L28 TS2322 `isNew` — drop the prop.
37. top100Tab119 L103 TS2322 `near` on Top100PageShell — drop `near`.

If approved: deletions #12, #14, #33 (−3) and +24 new → expected **12,904 / 1,075**.
