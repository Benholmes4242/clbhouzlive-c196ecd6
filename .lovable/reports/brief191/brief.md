Brief 191 — Business Reviews page redesign (phase two). The attached reviews_page_mock.html is signed off and is the spec: build it as an exact match (layout, sizes, weights, colours, spacing, order, copy), every one of its 15 states. Where this brief gives a value it is the mock's value. Files: src/pages/BusinessReviewsPage.tsx, src/hooks/useBusinessReviews.ts, new components under src/components/business/reviews/.

Server side is done (Ben has run it): get_business_reviews_v2 now (a) leaves reviews by the business's current team out of the summary (count, avg, awaiting_reply, reply_rate, this_period, distribution) and out of the course counts, (b) returns is_team (boolean) and photo_count (integer) on every review in the list, (c) leaves team reviews out of the 'unreplied' filter, and (d) returns summary.team_count (team reviews in scope). Team reviews still appear in the 'all' list.

Standing rules: no SQL, no migration, no new server function. Never touch feed_config or get_suggested_feed_v3. Font weights only 400/500/600/700. Never add to buttonBaseClassGuard's KNOWN list. Never read a locked user_profiles column. Any unexpected test failure: STOP AND REPORT. Do not edit any existing test without authorisation: see §11.

§0 Data
1. Types: BusinessReview gains is_team: boolean (missing → false) and photo_count: number (missing → 0); summary gains team_count: number (missing → 0). Parse defensively as today.
2. Two reads. The list read is today's (filter, sort, course from Brief 189's chips). The analysis read is useBusinessReviews(businessId, { filter: 'all', sort: 'recent', courseId, limit: 100 }) and feeds §2–§5; when the list read has the same arguments it shares the cache. "Counted reviews" below = analysis-read reviews with is_team false.
3. Who can reply: canReply = canManage AND business.is_verified (the database refuses replies from an unverified business). Use canReply everywhere a reply action appears.

Page order: course chips (as today, 2+ courses) → §1 Summary → §2 What golfers rate you on → §3 Course against course → §4 Waiting for a reply → the filter and sort chips (Brief 189) → the list (§5) → today's "Only owners and admins can reply" line for non-managers. The old Distribution component and its band labels are removed (the dots replace them).

Card style for §1–§4: margin 12px 16px 0, background #17171B, 1px rgba(255,255,255,0.08), radius 18, padding 16; kicker 11px/700, letter-spacing .16em, uppercase, ink; right-hand kicker text rgba(248,250,252,0.42), letter-spacing .12em.

§1 Summary
1. Top row (flex, align flex-end, gap 12): average 44px/700, letter-spacing -.04em, line-height .9, tabular-nums; beside it a column: "out of 10" 13px/700 ink, then "{n} reviews · {course name or business name}" 12px rgba(248,250,252,0.62) ("1 review" singular; the course name via courseNameWithinClub when one is selected).
2. When summary.team_count > 0: a line, margin-top 8, 12px rgba(248,250,252,0.42): "{n} reviews by your team aren't counted." / "1 review by your team isn't counted."
3. Dots: a 66px-tall strip, margin-top 14. Axis: 1px rgba(255,255,255,0.14) at 18px from the bottom. Each counted review is a 10px white dot centred at (rating − 6) / 4 of the width (ratings below 6 sit at the left edge; 10 at the right); dots of the same rating to one decimal stack upwards 11px apart, the first sitting on the axis. The average: a dashed 1.5px rgba(248,250,252,0.55) vertical line from the axis to the top with "avg" (10px/700, rgba(248,250,252,0.62)) at its top right. Ticks 6, 7, 8, 9, 10 under the axis, 10.5px/600 rgba(248,250,252,0.42), tabular-nums, the first left-aligned, the last right-aligned, the rest centred.
4. Stats strip (as today's StatCell row, restyled to the mock): margin-top 14, background rgba(255,255,255,0.05), radius 12, padding 10px 0, three equal cells divided by 1px rgba(255,255,255,0.08); figure 18px/700 tabular-nums; label 11px/600 rgba(248,250,252,0.62): Waiting (awaiting_reply), Reply rate (rounded %), Last 30 days (this_period).
5. Loading: a 90×40 block, then a full-width 40px block and a full-width 46px block (mock state 11). Error: today's error card replaces the whole page body (state 12). No reviews at all: today's empty state alone (state 7). A course with no reviews: today's course-empty card under the chips (state 8).

§2 What golfers rate you on (not drawn when no counted review in scope has any category score)
Kicker "What golfers rate you on" / right "{n} reviews" (counted reviews with at least one category score; "1 review"). One row per category with at least one score, sorted by its average descending (ties: Design, Condition, Clubhouse, Facilities): margin-top 12 (14 for the first), flex, gap 10; label 13px/600 ink width 78; bar flex 1, height 6, radius 3, track rgba(255,255,255,0.08), fill ink, width = (avg − 6) / 4 clamped 0–100%; value 13px/700 tabular-nums width 28 right-aligned, one decimal. Each average is over the counted reviews that have that score (nulls ignored). Then a line (margin-top 14, padding-top 12, top hairline rgba(255,255,255,0.06), 12.5px, line-height 1.45, rgba(248,250,252,0.72)): All courses: "Golfers rate your {highest} highest ({x}) and the {lowest} lowest ({y})."; a course selected: "On the {course}, golfers rate your {highest} highest ({x}) and the {lowest} lowest ({y})."; one counted review: "From one review so far: {highest} highest ({x}), {lowest} lowest ({y})."; when every category has the same average, "Golfers score every category {x}." Category names lower case in the sentence ("the design", "your clubhouse"), as the mock.

§3 Course against course (All courses only; only when 2+ courses each have at least one counted review)
Kicker "Course against course". A grid of three columns (1fr 64px 64px): header row with the two course names (courseNameWithinClub, the two with the most counted reviews, most first) 11px/700 uppercase letter-spacing .06em rgba(248,250,252,0.62), right-aligned; then rows Overall (label ink 700), Design, Condition, Clubhouse, Facilities, Reviews (count; value in rgba(248,250,252,0.62) 600), each 13px, padding 8px 0, top hairline; values 13px/700 ink tabular-nums right-aligned, one decimal ("–" when a course has no score for a category). The category with the biggest absolute difference gets a highlight (background rgba(255,255,255,0.05), radius 8, margin 0 -8px, padding 8px, label in ink, no hairline). Line under (same style as §2's): "The biggest gap is {category}: the {course} scores {d} higher." When every difference is 0: "The two courses score the same in every category."

§4 Waiting for a reply (owners and admins only)
1. Kicker "Waiting for a reply" / right the number of counted reviews with no response.
2. Some waiting, canReply true: line (margin-top 10, 13px, line-height 1.45, rgba(248,250,252,0.72)) "{n} reviews are waiting. The oldest was written {when}." ("1 review is waiting. It was written {when}."), when = long relative time ("11 months ago", "2 weeks ago", "yesterday", "today") of the oldest waiting review's review_date. Then a row (margin-top 12, padding-top 12, top hairline, flex gap 10, align center): 30px avatar radius 10; text column: "{name} · {rating}" 14px/700, then "{course} · written {d MMM}" 11.5px rgba(248,250,252,0.5) (course only with 2+ courses; year added when not this year); a white Reply pill (height 30, radius 15, 12.5px/700) opening the reply sheet for that review.
3. None waiting: "Every review has a reply." and no row.
4. canManage but not verified: line "Replies unlock when {business name} is verified." then a link row "Get verified ›" (today's link-row style) to /business/{id}/verification. No row, no Reply.

§5 Review cards
Card: margin 12px 16px 0, background #17171B, 1px rgba(255,255,255,0.08), radius 16, padding 14. Keep today's header (avatar, name, HCP · course · when, score 26px/700) with these changes:
1. The "Awaiting reply" label shows only when the filter is All (never under Awaiting reply), and never on team reviews.
2. Team reviews: a "Team" badge after the name (10.5px/700, padding 1px 6px, radius 6, 1px rgba(255,255,255,0.16), rgba(248,250,252,0.62)); no reply button; a line under the scores (margin-top 10, 12px rgba(248,250,252,0.42)): "By your team: not counted in your score, and no reply needed."
3. Text clamps to three lines (Brief 189's collapsed text rules unchanged), "More" as today.
4. photo_count > 0: beside More (margin-left 10), a 12px image icon and "{n} photos" / "1 photo", 11.5px/600 rgba(248,250,252,0.62).
5. Category scores: a two-column grid (gap 6px 14px, margin-top 12, padding-top 10, top hairline). Each: label 12px rgba(248,250,252,0.5) flex 1; value 12px/700 ink tabular-nums; difference from the §2 average for that category in the current scope, 11px/700, width 30, right-aligned: "+0.5" in #34D399 when above, "−0.3" (true minus sign) in rgba(248,250,252,0.42) when below, "=" in the same grey when equal. No difference shown when the category has no average.
6. Write a reply: only when canReply, the review has no response and is not a team review; style as the mock (height 32, radius 11, background rgba(255,255,255,0.07), 12px/700, 13px message icon).
7. Replies: Brief 189/190 header ("You replied" / "{business} replied", " · edited {when}"), Edit and Delete as today for your own reply (Delete in #FF6B6B).

§6 Sheets (canon BottomSheet surface; do not override it)
1. Write: title "Reply to review"; sub-line "Posted publicly as {business name}" (replacing "as the business"); the review quoted in a SHEET_CARD tile as today; the field (SHEET_CARD, 1px var(--team-control-border), radius 16); counter; white "Post reply".
2. Edit: the same sheet titled "Edit your reply", the field filled, button "Save changes".
3. Delete: title "Delete your reply?", line "{first name}'s review will show as waiting for a reply again. You can write a new one at any time." (no name: "This review will show…"), a red (#FF6B6B, #0B0B0D text) "Delete reply" and a "Cancel" text button. Same delete call as today.

§7 Editors and analysts
Everything in §1–§3 and the list; no §4, no Write a reply, no Edit or Delete; today's line about who can reply.

§8 Copy
English only, in src/locales/en/common.json under business.reviews.* with _one/_other plurals where counts appear; regenerate en-XA with node scripts/i18n-pseudo.cjs keeping only this brief's keys.

§9 Do not change
The course chips, Brief 189's filter and sort chips and their behaviour, ?filter and ?reply handling, the reply write/edit/delete calls, the non-club guard page.

§10 Readings to state in the report
Any place the mock could not be matched exactly, and why.

§11 Tests
1. New src/test/brief191.test.tsx covering at least: the two reads and their arguments; canReply needing verification; §1 every line (singular/plural), dot positions (including below 6 and 10), stacking, the average marker, the team line only when team_count > 0; §2 sorting, null scores ignored, each sentence variant, not drawn without scores; §3 shown only on All with 2+ courses with counted reviews, the highlighted row and its sentence, the equal case; §4 each variant (waiting, one, none, not verified, absent for editors/analysts) and Reply opening the sheet for the oldest; §5 the label rules, Team cards, photo count, the differences and their colours, Write a reply conditions; §6 the three sheets' titles, lines and buttons; and the section order per role.
2. Existing tests that assert things this brief removes or changes (for example the Distribution bands and their Brief 190 labels, the four-line clamp, "as the business", the old stat labels or styles): do NOT edit them. STOP AND REPORT with a list (file, test, assertion, why it fails, the exact edit you propose) and I will authorise from it. Any failure not explained by this brief: STOP AND REPORT.

Report in .lovable/reports/brief191/ exactly as Brief 190 did, after the authorised edits and the full suite.