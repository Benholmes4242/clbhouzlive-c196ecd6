BRIEF 110 — Business profile (every business that is not a golf club)

Reference mock (signed off by Ben, 6 Dec): mock110_business_profile.html, attached. The mock is the spec: match it exactly, in every state it shows. It moves the non-club business page into the same language as the golfer and teaching pro profiles. There is no SQL in this brief. Do not write or run any SQL or migration. Brief 109 must be committed before you start (report d56659bfa3).

SCOPE
- Only the NON-CLUB path of src/pages/BusinessProfilePage.tsx changes (isClub false). The golf club page (isClub true) must look and behave exactly as it does today. ClubProfileHero.tsx is not edited. Where a component is shared with clubs (ClubVisiting, ClubFromTheClub, PostsTabContent, ProfileCoverBand), every change sits behind a prop that only the non-club path passes, and the club output stays byte-identical. The one exception is the loading skeleton (section 9), because the page doesn't know whether it is a club until the profile loads.
- New files: src/components/business/hero/BusinessProfileHero.tsx, src/lib/business/businessFormat.ts (the pure rules in section 2), src/components/skeletons/BusinessProfileSkeleton.tsx, src/test/businessProfile110.test.tsx.
- Changed files: BusinessProfilePage.tsx (non-club branch and skeleton), ProfileCoverBand.tsx (one optional prop), BusinessYouCard.tsx, BusinessNearbyCourses.tsx, BusinessFollowersCard.tsx, BusinessMentionsRail.tsx (+ businessMentions.css), ClubVisiting.tsx (nonClub path only), ClubFromTheClub.tsx (non-club props only), PostsTabContent.tsx (one optional prop).
- Copy: follow the existing business components and use t(key, { defaultValue }) under business.* keys. No locale files need editing.
- Design rules, as in Briefs 108 and 109: no amber anywhere on the non-club page (the hero's amber evidence line goes; see 1 and 6), font weights ≤ 700, press feedback is opacity only, use native <button> elements (never <Button> with a single-class layout rule, and never add to buttonBaseClassGuard's KNOWN list), and nothing may overflow at 320 or 390. Green #3DDC97 and red #F0544A keep their meanings (better / index up). Member names and avatars open /profile/{id}.
- Keep every existing data- attribute on any element that still means the same thing (data-business-you, data-nearby-row, data-nearby-all, data-nearby-sheet, data-nearby-name, data-nearby-meta, data-nearby-rating, data-nearby-top100, data-nearby-foot, data-followers-mix, data-band, data-band-me, data-band-you, data-band-fill, data-band-value, data-followers-courses, data-followers-course, data-followers-meta, data-followers-foot, data-business-mentions, data-mentions-count, data-mention-open, data-mention-menu, data-visiting-row=…, data-club-feed, data-club-feed-empty, data-club-feed-post, data-club-feed-count, data-club-feed-title, data-coach-*). New elements get new attributes as named below.

1. HERO (BusinessProfileHero, non-club only)
The hero is the golfer profile hero (Brief 98), built from the same pieces and CSS so the two cannot drift: ProfileCoverBand for the cover, kicker, avatar, name and social line, followed by the pf98 classes for actions, bio, More and tiles (profile98.css). Do not copy the styles; reuse the classes.
- ProfileCoverBand gains one optional prop, verified?: boolean. When it is passed, the tick shows exactly when it is true and the personal useVerifiedMembers lookup is not used for the tick. When it is omitted, behaviour is unchanged (personal profiles are unaffected). Pass nameRef through so the island back-name keeps working (useIslandBackName).
- Cover: business.cover_image_url (the page's existing heroUrl). With no cover, ProfileCoverBand's existing FallbackCover (the flat muted green) shows.
- Kicker (subline): businessPlaceLine(businessCategoryWord(category), businessPlace(...)) using the NEW businessPlace from section 2. Examples: "Golf travel · Tavira, Portugal", "Oxted, England" (category Other has no word), "Hotel · Deal, Kent".
- Avatar: a 56px square with the same radius as the golfer avatar. If there's a logo, show it on #F4F4F2 (as today); if not, show first and last initials on the app's dark avatar fallback fill (Ben's avatar rule). Tapping it opens the existing logo lightbox.
- Name and tick: verified={business.is_verified}. The name wraps to two lines and then ends in an ellipsis (see the mock's 320 state).
- Social line (data-biz110-social): "{followers} followers · {posts} posts" using the pf98-social markup (bold figures, "·" separator). Any part that is 0 is left out; if both are 0 there is no line. "followers" opens /business/{slug or id}/followers. "posts" scrolls to the posts section (scrollToBusinessFeed). For a coaching business showing tiles (below), posts move to the tile, so the line shows followers only.
- The amber evidence line is NOT on the hero any more. It moves to the Verified business row (6).
- Actions row (data-biz110-actions), class pf98-actions, with pf98-action cells (44px tall, radius 14, 13px/600, as the golfer profile):
  - Visitor (signed in or out): Follow (pf98-action-solid, "Follow") or Following (pf98-action-following, Check icon 15 + "Following"); then the business's own action from businessSecondPill (label, with " ↗" when arrow is true; a 'soon' kind has no arrow and taps to its toast, as today); then Message as an icon-only 44px cell (MessageCircle 18, aria-label "Message"); then ··· (pf98-action-dots, MoreHorizontal 18) opening the existing renderMenu(trigger, true), which includes Share profile now that the Share circle has gone. Columns: minmax(0,1fr) minmax(0,1fr) 44px 44px. With no business action: minmax(0,1fr) 44px 44px.
  - Below 360px of page width (use a container or media query on the row): Message moves into the ··· menu as its first item ("Message", MessageCircle icon), the ↗ glyph is hidden, and the columns become minmax(0,1fr) minmax(0,1fr) 44px (or minmax(0,1fr) 44px with no business action). This is what keeps "Book a lesson" uncut at 320; check it there.
  - Team (any business member, using the existing bizTeam gates): Insights (pf98-action-solid), Post, Edit, ···, with columns repeat(n, minmax(0,1fr)) 44px over the actions the gates allow, in that order. There is no Follow and no business action for the team.
  - Follow, Message and the business action keep their existing handlers and tracking (handleFollowToggle, startConversation, trackBusinessAction). Signed-out taps open sign-in as today.
- Bio: business.description in pf98-bio, clamped to 3 lines (BIO_COLLAPSED_LINES), with the golfer profile's pf98-meta / pf98-more "More" / "Less" control when it overflows. No website link in the hero (the website lives in Visiting).
- Tiles (coaching categories only, isCoachCategory): when get_coach_results is not hidden and coached ≥ 1, show the pf98-tiles row of three: Golfers / "Coached" (coached); Avg change / "Handicap" (formatCoachChange; green if below 0, red if above 0, white if level); and Posts (posts count, including 0). Use the same coach tile markup and arrow as ProfileHero (pf98-coach-tile, coach108-tile-arrow); both coach tiles call scrollToCoachResults. Otherwise there are no tiles. coachStrip is no longer used on the non-club page.
- Section spacing below the hero follows the golfer Overview: each section is a Head86 head (kicker + title) with an optional lead (13px/1.5, rgba(248,250,252,.6), margin 8px 20px 0, the coach108-lead treatment, with bold figures #F8FAFC 600). Sections sit 30px apart. Cards are margin 14px 16px 0, padding 2px 14px, radius 22, background linear-gradient(180deg,#18181D,#131317), border 1px rgba(255,255,255,.06), rows 11px vertical padding with a 1px rgba(255,255,255,.05) rule between rows, exactly as drawn.

2. PURE RULES (src/lib/business/businessFormat.ts, tested directly)
- businessPlace(city, region, country): the place half of the kicker.
  - Region is ignored when it looks like a code: digits only ("08"), or two or three capital letters ("ENG").
  - UK nation codes map to the nation: ENG England, SCT Scotland, WLS Wales, NIR Northern Ireland.
  - The result is "{city}, {region word}". If there's no region word, use "{city}, {nation from code}"; failing that, "{city}, {country}".
  - Country is written out in English. A two-letter code goes through Intl.DisplayNames('en', { type: 'region' }); "GB", "UK" and "United Kingdom" are never shown when a nation is known.
  - A part equal to the city is never repeated, and an empty result is "".
  - Cases to test: Oxted/ENG/United Kingdom → "Oxted, England"; Tavira/08/Portugal → "Tavira, Portugal"; Deal/Kent/United Kingdom → "Deal, Kent"; Tavira/08/PT → "Tavira, Portugal"; London/null/null → "London".
- addressTitle(business): the Directions row title.
  - If address_line1 is set: "{address_line1}, {city}".
  - Otherwise take address_label split on ", " and drop: the postcode, the country, nation names (England, Scotland, Wales, Northern Ireland, United Kingdom, UK), code-like regions (the same test as businessPlace), and any part repeated.
  - Examples: "RH8 9DZ, Oxted, Surrey, England, United Kingdom" → "Oxted, Surrey"; "Urbanização Mato Santo Espírito, 8800-591, Tavira, Portugal" with postcode 8800-591 → "Urbanização Mato Santo Espírito, Tavira".
  - The sub line is [postcode, "Directions"] joined with " · ".
  - The CB107.2 precision rule still decides whether the row shows at all.
- formatPhoneDisplay(raw): for display only; tel: links keep the raw value.
  - Remove spaces and punctuation. If the number starts +44, use 0 plus the national number.
  - UK numbers:
    - 07… → "07xxx xxxxxx" (5+6);
    - 02… → "02x xxxx xxxx" (3+4+4);
    - any other 11-digit 0 number → "0xxxx xxx xxx" (5+3+3).
  - Other "+" numbers become "+{cc} " followed by the rest in groups of three from the left. The cc is 1 digit for 1 and 7; 2 digits for 20, 27, 30–34, 36, 39, 40, 41, 43–49, 51–58, 60–66, 81, 82, 84, 86, 90–95 and 98; and 3 digits otherwise.
  - Anything else is shown unchanged.
  - Tests: +447778352280 → "07778 352280"; +351913425090 → "+351 913 425 090"; 01304612400 → "01304 612 400"; 02079460000 → "020 7946 0000".
- websiteDisplay(url): strip the protocol, a leading "www." and any trailing "/" ("https://www.mastergolf.se/" → "mastergolf.se").
- followSince(iso, now): within the last 30 days → "d Mon" ("2 Dec"); otherwise in the same calendar year → the full month ("March"); otherwise "Mon yyyy" ("Sep 2025"). Use Europe/London.
- followersHeadline(bands, count, viewerBand): the largest band by share; on a tie, the lower handicap band wins. Let p be its rounded percentage.
  - Wording by p: p ≥ 60 "Most play off {band}"; 50–59 "Over half play off {band}"; 40–49 "{p}% play off {band}"; 30–39 "A third play off {band}"; 23–29 "A quarter play off {band}"; below 23 "{p}% play off {band}".
  - Band phrases: under5 "under 5", b5 "5 to 10", b10 "10 to 15", b15 "15 to 20", b20 "20 or more".
  - Lead: "From {count} followers who show their handicap publicly." (1 → "1 follower who shows…"). Then, if viewerBand equals the largest band, add " You're in that group too."; otherwise, if viewerBand is known, add " You're in the {band phrase} group."
- nearbyLead(courses): k = Top 100 courses in the list. k = 1 → "One is in the clbhouz Top 100."; k = 2–9 → "{Two…Nine} are in the clbhouz Top 100."; 10+ uses digits; k = 0 → nothing. Then " The closest is {x} miles away." from the smallest distanceKm, in miles to 1 decimal place (1.0 → "1.0 miles"). Leave out any part whose data is missing.
- openingStatus(hours, now): use the existing opening_hours shape and formatOpeningHours, in Europe/London.
  - Section title: "Closed today"; or "Open today, {open}–{close}" (en dash); or null when there are no hours.
  - Hours row sub: when closed today, "Opens {Weekday} at {time}" for the next open day; when open, "Closes at {close}"; when every day has the same hours, "Every day".

3. "YOU AND {NAME}" (BusinessYouCard, non-club)
- Hidden for the business's own team (membership present) as well as for clubs and signed-out viewers.
- Kicker "You and {name}" (one line, ellipsis), then the title and lead chosen by the existing priority:
  (a) The coach case (the viewer's coach is this business): the title and lead are coachSentences' first and second, as today.
  (b) The nearby case: the title is nearbyTitle's first sentence without its full stop ("You've played 3 of the 8 courses near here"); the lead is its second ("Your best is 79, at Royal St George's.").
  (c) The followed case: title "Followed by {F} golfer(s) you follow" ("Followed by 1 golfer you follow" / "Followed by 3 golfers you follow"). The lead is "Their handicaps average {avg}." only where averageHcp already returns a value (3 or more visible handicaps).
- Golfer rows (cases a–c whenever F ≥ 1; data-biz110-you-row): up to 3 of the followed golfers, most recent first, in a card.
  - Each row: a 40px radius-12 avatar (photo or initials), the name 14.5/600, and "Follows since {followSince(created_at)}" at 12px/0.5.
  - On the right, their index at 15/700 with "INDEX" at 9px/700/.12em/0.45, only when get_visible_handicaps returned one.
  - Tapping a row opens /profile/{user_id}.
  - When F > 3, the card ends with a foot row "and {F−3} more you follow" (12px, rgba(248,250,252,.5)).
- Data changes:
  - Keep created_at in useFollowedGolfers' result.
  - Run get_visible_handicaps whenever there is at least 1 golfer (today it runs only from 3), still in one call for all of them.
  - No other new reads.

4. COURSES NEARBY (BusinessNearbyCourses)
- Kicker "Courses nearby". Title "{N} courses within 10 miles" (N = coursesNear; 1 → "1 course within 10 miles"). Lead nearbyLead(courses).
- In the card: the 3 nearest rows, sorted by distanceKm. The rows keep today's content: thumbnail, name with the TOP 100 chip inline after it (not on its own line), the meta line, and the rating on the right with a "RATING" label.
- When courses.length > 3, a row follows: "All {N} courses near here ›" (13px/600, rgba(248,250,252,.75)), opening the existing sheet.
- Then the existing plays foot (12px/1.45, 0.5).
- The "Within 10 miles" caps label goes.

5. THEIR FOLLOWERS (BusinessFollowersCard)
- Kicker "Their followers".
- With the mix (showMix):
  - Title and lead come from followersHeadline. The viewer's band comes from the existing useWhsConnection/useHandicapTrend read.
  - Card 1 (data-followers-mix) holds the five bands as rows on an 84px | bar | 38px grid. Labels: "Under 5", "5 to 10", "10 to 15", "15 to 20", "20 and over". The bar is 6px, the track rgba(255,255,255,.08), the fill rgba(248,250,252,.35), and the width is the band's share of the LARGEST band, as in the mock. The percentage sits right-aligned. The viewer's band is white with a 9px "YOU" after its label.
  - Card 2 holds the courses, with a header row "Where they play most" / "Last 12 months" (9.5px/700/.13em, 0.5). The foot reads "From followers who show their handicap publicly. A course appears once 3 of them have played it."
- Without the mix (courses only):
  - Title "Where their followers play". Lead: "{shortCourseName(first)} leads, with {n} of their rounds in the last 12 months." (n = 1 → "1 of their rounds").
  - One card with no header row. The foot reads "From followers who show their handicap publicly, over the last 12 months. A course appears once 3 of them have played it."
- Course rows:
  - A 40px radius-12 thumbnail, then the name.
  - On the right, the rounds figure at 15/700 with "ROUNDS" at 9px beneath it.
  - Every row says the same thing: no more "of their rounds in the last 12 months" on the first row only.
  - No chevron, and no second line under the name.
  - The row still opens the course.
- The caps "{n} with a handicap" label goes (the count is in the lead).

6. VISITING / CONTACT (ClubVisiting with nonClub)
- Kicker as today ("Visiting" when there are directions or hours, otherwise "Contact"). Title: openingStatus's title when there are hours, otherwise "Get in touch". It's drawn as a Head86 head above the card, as in the mock.
- Rows, in this order. Each row has a 36px radius-11 icon tile (#1F1F25, 17px icon), a title at 14.5/600, a sub at 12.5px/0.55, and a marker on the right (› or ↗ at 0.4):
  - Verified business (data-visiting-row="verified"): only when is_verified.
    - BadgeCheck icon. The sub is the confirmed signals from the existing confirmedSignals/PHRASE ("Domain confirmed · business registered · listing matched": the first letter is capitalised and the phrases are joined with " · "). With no signals (a pre-Phase-3 approval) there is no sub.
    - Tapping it opens /legal/business-verification. Read the signals through useVerificationEvidence; extend that hook to return the signal list as well as the line, without changing the line.
  - Address/Directions: title addressTitle (wraps to 2 lines, no ellipsis), sub "{postcode} · Directions", marker ↗, the existing directions behaviour.
  - Website: sub websiteDisplay, marker ↗.
  - Call: sub formatPhoneDisplay, marker ›.
  - Email: sub the address, marker ›.
  - Opening hours: sub from openingStatus; the existing expand and week list, with today's day white.
  - Meet the team / Meet the coaches: as today.
  - Then the social circles, and then the amenity chips, as today.
- The booking row is removed from the non-club card. The same action is already the hero's button.
- Every coarser-precision rule from CB107.2 stays, but the non-club place text uses businessPlace.

7. MENTIONED BY GOLFERS (BusinessMentionsRail)
- Kicker "Mentioned by golfers". Title "Tagged in {count} posts" (1 → "Tagged in 1 post"). The caps count label goes.
- Rail: 16px side padding and an 8px gap.
- Each tile is 132×176, radius 16, with the post's image as cover. A gradient runs from transparent at 45% to rgba(10,10,12,.85) at the bottom. In the bottom-left sits a 20px radius-7 avatar (photo or initials, 8.5px/700) and the name at 11.5px/600, on one line.
- The team's manage menu and the Hidden state stay as they are.

8. POSTS (ClubFromTheClub with non-club props)
- The non-club call passes kicker and title so the head reads: kicker "Posts", or "Posts · {n}" when n > 0; title "From {name}" (one line, ellipsis). The data-club-feed-count element stays and carries n.
- Empty, visitor: the lead reads "Nothing posted yet. Follow, and their first post lands in your Clubhouse feed." There is no card.
- Empty, team: the lead reads "Your first post shows here and in your followers' Clubhouse feeds.", then a white "Post" button (36px, radius 12, 13px/700, margin 14px 20px 0, data-club-feed-post) calling onPost.
- With posts: the existing media-first grid, showing the first 6.
  - When n > 6, add a full-width "See all {n} posts" button below (42px, radius 13, #141418, 1px rgba(255,255,255,.08), 13px/600; data-biz110-see-all). Tapping it shows the full list in place, with today's paging.
  - Add an optional previewCount prop to PostsTabContent for this: when set, it renders only that many posts and does not auto-load more. When it's omitted, behaviour is unchanged for every other caller.
- The club call is unchanged.

9. LOADING (BusinessProfileSkeleton)
- It replaces ProfileSurfaceSkeleton on the business page for every business, since the type isn't known yet.
- The shape is the hero, then one section, as in the mock:
  - the cover band with the fallback fill;
  - a kicker bar (46% wide, 10px);
  - a 56px avatar beside two bars (70%/24px and 38%/12px);
  - four action blocks (two flexible, two 44px; 44px tall, radius 14);
  - two bio bars;
  - a section head (three bars);
  - a card with three 40px-thumbnail rows.
- Shimmer rgba(255,255,255,.06).

10. ORDER ON THE PAGE (non-club)
Hero; ListingStatusPanel (unchanged); You and {name}; Coaching (BusinessCoachInvite and BusinessCoachResults exactly as built in 108 and 109); Courses nearby; Their followers; Mentioned by golfers; Visiting/Contact; Posts. Each section renders only when it does today (or by the rules above). The page has no tabs.

11. TESTS
- New file src/test/businessProfile110.test.tsx, with concrete cases:
  - every rule in section 2, with the examples given;
  - the hero for:
    - visitor with a business action;
    - visitor without one;
    - the 360px change (Message moves into the menu, ↗ hidden);
    - the team row with each gate combination;
    - signed out;
    - unverified (no tick);
    - zero followers and posts (no social line);
    - coach tiles shown, hidden and absent, with colours and scroll targets;
  - no amber in the rendered hero, sections or page (search every inline style and class for F7931E or amber);
  - You card:
    - hidden for the team;
    - the three cases' titles and leads;
    - rows with since-dates, index shown or absent, and the "and N more" foot;
    - profile navigation;
  - Courses nearby: title, singular, lead variants, 3 rows sorted, the All row, the chip inline;
  - Their followers:
    - the headline for each threshold and the tie;
    - "that group too" versus "in the … group";
    - the courses-only title, lead and foot;
    - row figures;
  - Visiting:
    - the title for open, closed and no hours;
    - the Verified row with all signals, some and none, and its route;
    - address title and sub for both label shapes;
    - formatted phone with a raw tel: link;
    - website display;
    - the booking row absent;
  - Mentions: title singular and plural;
  - Posts:
    - empty for visitor and for team (copy and the Post button);
    - "Posts · n";
    - the 6-tile preview, See all, and previewCount not auto-paging;
  - the skeleton shape;
  - malformed or missing data handled quietly.
- Club safety: every club test file (cb103ClubHero, cb107ClubVisiting, cb108ClubFeed, and every other file covering the club page) must pass UNCHANGED. A failure there means the club path changed: STOP AND REPORT.
- Existing non-club tests: no edits are authorised. This brief deliberately replaces the CB112–CB119 non-club layouts, so expect failures in cb112BusinessHero, cb113BusinessYouCard, cb114BusinessNearby, cb115BusinessFollowers, cb117BusinessMentions, cb118BusinessVisiting and cb119BusinessPosts. Do NOT stop at the first one. Build everything, run all of those files, then STOP ONCE and report every failing case together. For each case give the file and case name, the exact error, which section of this brief changed that behaviour, and your proposed change (a new assertion against the new spec, or retirement of a case whose behaviour this brief removes). Change nothing in any test until Ben's ruling comes back.
- After the ruling: run each focused file on its own (businessProfile110, the seven files above, the club files above, profile98 and the golfer profile files that cover ProfileCoverBand and PostsTabContent, coach108, coach109, buttonBaseClassGuard). Then run one full suite in four sequential JSON shards, one per call, committing evidence per shard. Baseline is 12,055 / 1,058 (the Brief 109 after-total), or the latest committed full-run total if other work lands first; say which. Reconcile every file by name.

12. REPORT
.lovable/reports/brief110/report.md should include:
- files changed and added;
- the one-stop test report and the ruling applied;
- counts reconciled per file;
- preview screenshots at 320 and 390 of everything the preview can show.

Post the summary with the report commit hash. Keep going until the full run and the report are done. Stop only at the planned single test stop, or for an unexpected failure.
