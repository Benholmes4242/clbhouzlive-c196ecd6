Brief 189 — Business Reviews page fixes, phase one (part 1). Fixes only; the page's look and layout are not changing in this brief. File: src/pages/BusinessReviewsPage.tsx.

Standing rules: no SQL, no migration. Never touch feed_config or get_suggested_feed_v3. Font weights only 400/500/600/700. Never add to buttonBaseClassGuard's KNOWN list. Never read a locked user_profiles column. Any unexpected test failure: STOP AND REPORT. Do not edit any existing test without authorisation: see §5.

§1 Filter and sort are separate (today "All" and "Most recent" are the same thing, and a filter can't be combined with a sort)
1. Replace the single CHIPS row with two groups in the same row, same chip style as today, separated by a 1px x 18px divider in HAIR with 4px margin either side: filter chips "All" / "Awaiting reply" (one always selected) and sort chips "Most recent" / "Lowest rated" (one always selected). Selected chips keep today's selected style (INK fill, canvas text).
2. State: filter ('all' | 'unreplied') and sort ('recent' | 'lowest'), independent; changing one never resets the other or the course scope. Pass both to useBusinessReviews.
3. ?filter=unreplied still opens on Awaiting reply (with Most recent). ?reply={id} (Brief 184) unchanged.

§2 Collapsed review text never ends on a blank line
In ReviewCard, while collapsed, render the review with every run of line breaks (and surrounding spaces) replaced by a single space, so the 4-line clamp ends on text, never on an empty line with "…" alone. Expanded ("More") shows the text exactly as written, line breaks kept. The clamped/More detection still runs on the collapsed text.

§3 "out of 10 · 9 reviews"
The summary line uses a middle dot: `out of 10 · {count} review(s)`, replacing the hyphen.

§4 Who replied
The reply header says "You replied · {when}" only when response.responded_by is the viewer; otherwise "{business name} replied · {when}" (the business name from useBusinessProfile, shortened with shortBusinessName when longer than it fits on one line is not needed: use the full name, the header truncates with an ellipsis). The when part is unchanged in this brief.

§5 Tests
1. New src/test/brief189.test.tsx covering: the two chip groups, each with one selected; every filter x sort combination passed to the read; changing sort keeps the filter and the course; ?filter=unreplied opens on Awaiting reply + Most recent; the collapsed text with "\n\n" paragraphs has no line break and the expanded text keeps them; "out of 10 · 9 reviews" and "out of 10 · 1 review"; "You replied" for your own reply and "{business} replied" for a teammate's.
2. Existing tests that assert the old single chip row or the hyphen: do NOT edit them. STOP AND REPORT with a list (file, test, assertion, why it fails, the exact edit you propose) and I will authorise from it. Any other failure: STOP AND REPORT.

Report in .lovable/reports/brief189/ exactly as Brief 188 did.