Brief 193 — Insights page fixes, part two. How visits and impressions are recorded, where a visit came from, and three lines of copy. Ben runs the server half by hand before this brief (fix_insights_page.sql: "Saw you" now counts every golfer who came across the business, follower totals leave out the team, post likes and comments leave out the team). This brief is front end only and reads nothing new.

Standing rules: no SQL, no migration, no new or changed server function. Never touch feed_config or get_suggested_feed_v3. Font weights only 400/500/600/700. Never add to buttonBaseClassGuard's KNOWN list. Never read a locked user_profiles column. Any unexpected test failure: STOP AND REPORT. Do not edit any existing test without authorisation, and never apply an existing-test edit before asking.

§1 Directory impressions record who saw them (src/lib/businessAnalyticsTracking.ts)
Today useBusinessImpression calls trackBusinessAnalyticsEvent with no userId, so every business directory impression is stored with user_id null, and the Insights "Saw you" count (which counts golfers, so needs a user) never includes the directory.
1. In trackBusinessAnalyticsEvent: when params.userId is undefined (not passed at all), read the current session with supabase.auth.getSession() and use session.user.id, or null when there is no session. When params.userId is passed, including an explicit null, use it as given. A failed session read falls back to null and never stops the insert.
2. No caller changes for this.

§2 A profile visit is recorded once, after sign-in has settled (src/pages/BusinessProfilePage.tsx)
Today the visit effect depends on [business?.id, user?.id, visitSource]. When the business loads before the session (a cold start or a link), it records a signed-out visit and then a second visit once the user arrives.
1. Record only when authLoading (from useSupabaseSession) is false and business?.id is set.
2. Record once per business per mount: keep a ref of the business id last recorded and skip when it matches. Navigating to a different business on the same mounted page records that one.
3. Pass user?.id ?? null and visitSource as now.

§3 Say where a visit came from on links out of a business's own posts and videos
Today all 22 golfer visits to clbhouz in the last 30 days were stored as "direct" and show as "Somewhere else", although clbhouz posts most days. These links open a business profile with no source. Add the state below to each, only when the target is a business; personal profile links are unchanged.
a) src/components/loop-tab/LoopCard.tsx, both author buttons (avatar and name, navigate(postAuthorRoute(postAuthor(post)))): when postAuthor(post).kind is 'business', navigate(route, { state: { source: 'content' } }).
b) src/features/explore-magazine/watch/WatchLead.tsx, openCreator: the business branch passes { state: { source: 'content' } }.
c) src/features/explore-magazine/watch/CreatorSpotlight.tsx, openProfile: when row.actor_type is 'business', pass { state: { source: 'content' } }.
d) src/features/explore-magazine/watch/forYouBusiness.tsx, BusinessCard openProfile: pass { state: { source: 'content' } }.
e) src/components/courses/course-detail/NearbySection.tsx, the business button (navigate(route)): pass { state: { source: 'course_page' } }.
Do not tag a business that is only tagged in, or commented on, someone else's post: "content" reads "Your posts" on the Insights page, so it must only mean the business's own post or video.

§4 Copy (src/locales/en/common.json, and en-XA by the repo's existing process)
1. business.insights.funnel.subSaw: "your posts and the business directory" becomes "your posts, your profile, search or the directory". The server now counts all of these.
2. business.insights.visits.fine: "\"Somewhere else\" is a visit the app couldn't trace, such as a saved or typed link." becomes "\"Somewhere else\" is any other way in, such as a message, a notification, a suggested follow or a saved link."
3. business.insights.reviewsCard.fine: "From reviews on clbhouz. A county rank shows once a course has 5 reviews." becomes "From reviews on clbhouz. A county rank shows once a course has 5 reviews and at least 5 courses in its county do." This is the rule the server already applies: Sundridge's East Course has 5 reviews but shows no rank.

§5 Tests
New file src/test/brief193.test.tsx:
- §1: no userId passed → the insert carries the session user id; no session → null; userId passed as null → null without reading the session; a session read that throws → null and the insert still happens.
- §2: auth still loading → nothing recorded; loading finishes → exactly one call with the user id; a later re-render with the same business → no second call; a different business id → one more call.
- §3: each of a)–e) navigates with the stated state for a business target, and with no state for a personal target (a, b, c).
- §4: the three keys hold the new English text.
Any existing test that fails because one of the §3 calls now carries a second argument, or because §2 changes when trackBusinessProfileVisit is called: STOP AND REPORT with each test name, the assertion, and the exact change you propose. Do not apply it until approved. Any other failure: STOP AND REPORT.

§6 Report
Save the report to .lovable/reports/brief193/ in the usual shape (s1–s4.json from the four shards, totals, the new file's count) and list every existing test you edited with the before and after line.