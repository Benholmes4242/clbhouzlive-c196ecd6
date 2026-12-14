Brief 192 — Insights page fixes, part one (Manage business > Insights, src/pages/BusinessInsightsPageV2.tsx and src/components/business/insights/). Front end only. Six fixes, each small and self-contained. Nothing else on the page changes.

Standing rules: no SQL, no migration, no new or changed server function, no change to any hook's query or parsing. Never touch feed_config or get_suggested_feed_v3. Font weights only 400/500/600/700. Never add to buttonBaseClassGuard's KNOWN list. Never read a locked user_profiles column. Any unexpected test failure: STOP AND REPORT. Do not edit any existing test except the two edits authorised in §7, and do not apply even those until the run reaches them; never apply any other existing-test edit before asking.

New copy goes in src/locales/en/common.json under the keys given, and in en-XA by the repo's existing process for that pseudo-locale. Other locales: follow the existing pattern for business.insights keys (they currently have none).

§1 Headline never says "nobody has seen you" when somebody has (InsightsFunnel.tsx)
Today the headline uses the "none" variant whenever saw is 0. Sundridge Park shows "No golfers have seen Sundridge Park Golf Club yet." directly above "Opened your profile 7", "Followed 11" and "Tapped through 1".
1. The "none" variant (headNone + subNone, data-variant="none") is used only when saw, opened, followed and tapped are all 0.
2. When saw is 0 but any of the other three is above 0, the headline is a new variant: span data-variant="opened" data-count={opened} with business.insights.funnel.headOpenedOnly_one "{{n}} golfer opened your profile." / headOpenedOnly_other "{{n}} golfers opened your profile." (same 24px/700 style). When opened is also 0, use headActedOnly_one "{{n}} golfer followed or tapped through." / headActedOnly_other "{{n}} golfers followed or tapped through." with n = followed + tapped and data-variant="acted". The subline in both cases is subPeriod only ("Last {{days}} days."), no top post clause.
3. Nothing else changes: leakLineOf, the "Post as" button rule (still saw === 0), the rows and the bars are untouched.

§2 Profile visits legend only shows "A day you posted" when the chart has a posted day (InsightsVisitsSection.tsx, InsightsVisitsCards)
Today the ring legend shows on a chart with no rings (Sundridge has never posted).
1. Render the second legend item (insights-visits-ring + legendPosts) only when at least one bucket has posts > 0. Give it data-legend="posts"; give the first item data-legend="visits".
2. The legend row itself and the visits item always render as now.

§3 "Your golfers" title only says "Most" when it is most (InsightsAudienceSection.tsx)
Today clbhouz reads "Most play off plus to 5" when that band is 29 of 80 golfers (36%).
1. When the title would be titleMost, use it only when best.count × 2 > with_handicap. Otherwise use a new key business.insights.golfers.titleBiggest "The biggest group plays off {{band}}" (same lowerFirst band label), with data-title="biggest" and the same data-band attribute.
2. Tie and one-band handling is unchanged (titleOneBand).

§4 No single "All handicaps" row (InsightsAudienceSection.tsx)
Today Sundridge shows a "Their handicaps" block with one row, "All handicaps 10", which repeats the title "10 of your followers play off a handicap".
1. When a.bands.length is 1, do not render the "Their handicaps" sub-kicker or the bands rows. Everything else in the card (title, tiles, Where they play, fine print) is unchanged.
2. With 2 or more bands, unchanged.

§5 Your posts says when an older post is in the list (InsightsPostsSection.tsx)
The list is the posts that reached golfers in the period, so a 30-day view can include a post from 25 Oct. That is correct, but nothing on the card says so and the date looks wrong.
1. When any row's created_at is earlier than the start of the period (now minus days × 24 hours), append a second sentence to the fine print, in the same paragraph: a span data-fine-older with business.insights.posts.fineOlder "Older posts are included when they reached golfers in the last {{days}} days." The paragraph's data-fine attribute is unchanged.
2. Only in the list state (not "nothing"), and not when kind is "none".

§6 On the course: no repeated figures (InsightsCourseSection.tsx)
Today the card reads "152 ROUNDS" in the kicker right above "152 rounds in the last 90 days", and "1 visitor played here." under a legend that already says "Visitors from other clubs 1".
1. Remove the kicker's right-hand rounds count (the span with data-total). The kicker is just "On the course".
2. Show the visitor note (data-visitors) only when it adds something: hide it when visitors === visitor_rounds and repeat_visitors === 0. Otherwise unchanged.

§7 Tests
New file src/test/brief192.test.tsx covering each fix:
- §1: saw 0 / opened 0 / followed 0 / tapped 0 → none variant; saw 0 / opened 7 / followed 11 / tapped 1 → data-variant="opened" data-count="7", no "none" variant, no top post; saw 0 / opened 0 / followed 2 / tapped 1 → data-variant="acted" with n 3; saw above 0 → unchanged saw variant; the Post as button still shows for saw 0 with opened above 0.
- §2: no posted days → no [data-legend="posts"]; one posted day → present.
- §3: bands 29/26/18/7 of 80 → data-title="biggest"; bands 30/10/5 of 45 → "most"; exactly half (13 of 26) → "biggest".
- §4: one band → no [data-rows="bands"] and the regions block still renders; three bands → bands rows render.
- §5: a row older than the period → [data-fine-older] present; all rows inside the period → absent; "none" state → absent.
- §6: no [data-total] in the kicker; visitors 1 / visitor_rounds 1 / repeat 0 → no [data-visitors]; visitors 1 / visitor_rounds 1 / repeat 1 → present; visitors 4 / visitor_rounds 6 → present.
Authorised edits to existing tests (these two only, and only these lines):
a) src/test/cb84InsightsAudience.test.tsx, "renders the returned bands exactly…": the fixture's top band is 13 of 26, exactly half, so the expectation data-title 'most' becomes 'biggest'. The data-band expectation stays 'Plus to 12'.
b) src/test/cb99InsightsCourse.test.tsx, "query key and arguments include each picker period…": the old-snapshot check `[data-total="38"]` becomes `[data-golfers="17"]` (the kicker count it read is removed by §6.1; the golfers line carries the same old snapshot).
Any other existing test that fails: STOP AND REPORT with the test name, the assertion and why.

§8 Report
Save the report to .lovable/reports/brief192/ in the usual shape (s1–s4.json from the four shards, totals, the new file's count) and list every existing test you edited with the before and after line.