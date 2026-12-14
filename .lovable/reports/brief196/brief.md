Brief 196 — Your courses fixes, part one (Manage business > Your courses, route /business/:id/course: src/pages/ClubAnalyticsPage.tsx and src/features/business/clubAnalytics/). Front end only. Three fixes. Nothing else on the page changes.

Standing rules: no SQL, no migration, no new or changed server function, no change to useClubCourseAnalytics or useClubCourseLink. Never touch feed_config or get_suggested_feed_v3. Font weights only 400/500/600/700. Never add to buttonBaseClassGuard's KNOWN list. Never read a locked user_profiles column. Do not change RailChips. Any unexpected test failure: STOP AND REPORT. Do not edit any existing test without asking first, and never apply an existing-test edit before it is approved.

§1 Course chip counts carry thousands separators (src/pages/ClubAnalyticsPage.tsx)
Today the course chips read "East Course 1751" and "West Course 1594" while every other count on the page reads "1,751".
1. The chip value is c.rounds formatted with toLocaleString('en-GB') ("1,751"). Label unchanged.

§2 Every split on the page totals 100% (src/features/business/clubAnalytics/sections.tsx)
Today each share is rounded on its own: How it plays reads Birdie 5%, Par 36%, Bogey 39%, Double+ 21% (101%, plus Eagle <0.1%), and Who plays here totals 100.2%.
1. Add one pure helper, splitShareLabels(counts: number[]): string[], used for a whole split at once. Rows whose true share is under 1% keep today's labels exactly ('<0.1%' under 0.1%, one decimal from 0.1% to under 1%, '0%' at a count of 0). Every other row gets a whole percentage from the largest-remainder method so that, together, they total exactly 100 minus the sub-1% rows' true shares rounded to the nearest whole number: floor each, then give the leftover points one each to the largest remainders (ties to the earlier row). Total 0: every row '0%'.
2. Reuse splitShares from src/components/business/insights/insightsUi.tsx for the largest-remainder step (import it, or move it to a shared module and import it from both places; behaviour unchanged for Insights).
3. Use splitShareLabels for: How it plays (the five outcome rows, plus albatross and hole in one when drawn), the per-hole expanded outcome split, and Who plays here (every band). howItPlaysShare stays for any single-value use.
4. With today's East Course figures: How it plays becomes Eagle <0.1%, Birdie 5%, Par 35%, Bogey 39%, Double+ 21%; Who plays here becomes 9, 17, 31, 28, 12, 3 and 0.2%.

§3 "plays hardest", not "plays 1st hardest" (sections.tsx, Card against course rows)
1. When a flagged row's measuredRank is 1 the line reads "Hole {n} plays hardest"; otherwise today's "Hole {n} plays {ordinal} hardest". Nothing else in the row changes.

§4 Tests
New file src/test/brief196.test.tsx: chip values "1,751" and "1,594" for counts 1751 and 1594; splitShareLabels on [24, 1275, 9725, 10653, 5705] → ['<0.1%', '5%', '35%', '39%', '21%'], on [153, 300, 541, 492, 200, 49, 3] → ['9%', '17%', '31%', '28%', '12%', '3%', '0.2%'], on [0, 0] → ['0%', '0%'], on [5] → ['100%'], and for random splits of 2 to 8 rows with no sub-1% row the whole labels total 100; the How it plays, per-hole and Who plays here rows render those labels; a rank-1 flagged row reads "plays hardest" and a rank-4 row "plays 4th hardest".
Any existing test that fails: STOP AND REPORT with the test name, the assertion and why, and the exact change you propose. Apply nothing until approved.

§5 Report
Save the report to .lovable/reports/brief196/ in the usual shape (s1–s4.json, totals, the new file's count) and list every existing test edited.