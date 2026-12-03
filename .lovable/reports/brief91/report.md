# Brief 91 · Reviews tab conversion — report

Suite: before 11,671 tests / 1,038 files (e22d35de); after 11,684 / 1,039.
Shards (sequential, foreground, json): 1/4 2,884 / 260 · 2/4 2,783 / 260 · 3/4 2,899 / 260 · 4/4 3,118 / 259. All passed.
Delta +13 tests / +1 file = src/test/reviews91.test.tsx (13 tests). No test file removed; the three edited files gained/lost no tests.

New tests (reviews91.test.tsx): ten-plus rated page; sort from eight / none at seven; delta colour by sign; own vs other card; read more at 60/61; meta line date rule; People you know titles + no gold; Add yours card; single-rating CTAs; loading and error; club response inside card; rules; source guard.

Pre-authorised edits:
a) reviewsState2.test.tsx "Add yours calls supplied existing handler once": `screen.getByRole('button', { name: 'Add yours' })` → `screen.getByRole('button', { name: 'Write a review' })`.
b) courseDetailHeadingCanon.test.tsx nobody-rated: `title(heading); eyebrow(heading?.previousElementSibling);` → `expect(heading?.classList.contains('cp86-title')).toBe(true); expect(heading?.previousElementSibling?.classList.contains('ov48-kicker')).toBe(true);`.
c) courseRatingConsistency.test.ts: `expect(file).toContain('<WhatTheyScored aggregates={categoryAggregates} />')` on CourseReviewsTab.tsx → `expect(few).toContain('<WhatTheyScored aggregates={community.categories}')` on FewReviews.tsx; both not.toContain checks kept on the tab and repeated for FewReviews.tsx.

Intermediate (fixed in app code, no test edit): a focused run failed proLabelMemberRows (2 tests) with "No "DARK_HAIRLINE" export is defined on the "@/components/ui/SquircleAvatar" mock" because the new card imported DARK_HAIRLINE. The card now relies on SquircleAvatar's default ring, which is DARK_HAIRLINE, so appearance is identical.

Browser: signed-out 320px — the 5–9 page and the single rating render with no horizontal overflow and no page errors; 390px matched no overflow but the capture landed during loading. Not run (need signed-in session / fixtures): rated page with your rating, 10+ with sort open, own single rating, nobody, loading and error visuals — covered by unit tests only.
