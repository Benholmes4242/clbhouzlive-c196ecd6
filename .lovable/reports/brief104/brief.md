BRIEF 104 — Golfer profile top: coach avatar matches the head-to-head faces; head-to-head row fits the page with one chevron

Reference: Ben's screenshot of Billy Drummond's profile (Overview). Small fix; no mock. Start after Brief 103's report is committed (it is). No SQL, no migration, no new query.

1. COACH ROW AVATAR (ProfileHero coachLine → CoachProfileLine in src/features/coach/BusinessCoachCards.tsx; only used on ProfilePageV2)
- Remove the hairline ring: CoachProfileLine's avatar no longer passes hairlineRing (or uses no ring at all).
- Make the coach photo identical to HeadToHeadEntryRow's Face: 30px wide, 32px tall, border-radius 34%, 2px solid border in the page canvas colour (A.CANVAS), image object-fit cover; the same fallback as Face when there is no photo (initials on getAvatarFallbackGradient). Ideally render it through one shared face element so the two cannot drift.
- Remove the profile98.css override that forces the coach avatar to 24×24 radius 8 (.pf98-coach-shell .coach-profile-line > div). The row stays 44px tall; everything else in the row (text, PRO badge, single chevron on the right) is unchanged.

2. HEAD-TO-HEAD ROW ON OVERVIEW (HeadToHeadEntryRow inside .pf98-compare)
- Root cause: the .pf98-compare rules in src/components/profile/overview/profile98.css are mostly beaten by HeadToHeadEntryRow's inline styles, so the row is half-restyled: the CSS hides nothing but adds a second "›" (double chevron), and the CSS side margins plus the inline width:100% push the row 32px wider than the page (it runs off the right edge).
- Outcome required: the row keeps exactly the look Ben sees now (the two faces as they render today, the title "You and {First}, head to head", the line under it, the bordered tile), but (a) it sits inside the page's 16px gutters on both sides with no horizontal overflow at 320 and 390, and (b) it ends with ONE chevron: "Compare ›".
- Delete the .pf98-compare rules that fight the inline styles or no longer apply (the [data-hh-entry][data-hh-entry] box rule, the [data-hh-entry-line] display:none, the b font-size, the last-span font-size:0 and its ::after '›', the face size override). Keep only the title suffix (b::after ', head to head') and add whatever is needed for the 16px gutters (e.g. padding 0 16px on .pf98-compare). Do not change HeadToHeadEntryRow's own styles, which other surfaces use.

3. RULES
- Font weights cap at 700. No amber. Press feedback opacity only. Do not add to buttonBaseClassGuard's KNOWN list.

4. TESTS
- New file src/test/profile104.test.tsx: (a) the coach avatar has no hairline ring and is 30×32, radius 34%, 2px border; (b) the Overview head-to-head row renders exactly one "›" and its text is "Compare ›"; (c) the head-to-head row's rendered width plus margins does not exceed its container (no overflow) in the Overview layout; (d) profile98.css no longer contains the removed .pf98-compare rules or the coach 24px override.
- No existing test edits are authorised. If an existing test fails (for example hh3HeadToHead.test.tsx or a profile98/Brief 98 test pinning the removed CSS), STOP AND REPORT the exact error.
- Run the focused files one at a time, then the full suite in four sequential JSON shards (eight-way fallback only on the tool limit), posting one line and committing evidence per shard. Baseline 11,831 / 1,050; reconcile every file. Write and commit .lovable/reports/brief104/report.md and post the summary with the commit hash. Keep going unless an unexpected failure occurs.