Brief 190 — Business Reviews page fixes, phase one (part 2). Run after Brief 189. Server side is done: get_business_reviews_v2 now returns response.edited_at (null until a reply is edited). File: src/pages/BusinessReviewsPage.tsx and src/hooks/useBusinessReviews.ts.

Standing rules: no SQL, no migration. Font weights only 400/500/600/700. Never add to buttonBaseClassGuard's KNOWN list. Any unexpected test failure: STOP AND REPORT. Do not edit any existing test without authorisation: list any that break (file, test, assertion, why, exact proposed edit) and STOP.

1. "Edited" only when edited. Add edited_at: string | null to the response type and parse it. The reply header reads "{who} replied · {when written}" and appends " · edited {when}" only when edited_at is set; updated_at is no longer read for this. ("{who}" is Brief 189's You / business name.)

2. "Last 30 days", not "This month". The third stat cell's label becomes "Last 30 days" (the figure counts reviews written in the last 30 days, not this calendar month). The figure is unchanged.

3. Score band labels say what is in them. The server's bands are rating >= 9, >= 7, >= 5, >= 3, below 3. Labels become "9–10", "7–8.9", "5–6.9", "3–4.9", "0–2.9" (en dashes), and the label column widens from 32px to 40px so they sit on one line. Bars, counts and colours are unchanged.

4. Tests: new src/test/brief190.test.tsx covering: a reply with edited_at null shows no "edited"; with edited_at set it shows "edited {when}"; a reply whose updated_at differs from created_at but edited_at is null shows no "edited"; the "Last 30 days" label; the five band labels in order.

Report in .lovable/reports/brief190/ exactly as Brief 189 did.
