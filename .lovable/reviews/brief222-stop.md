# Brief 222: STOPPED for approval of test edits

Full suite after the build: 15,591 checks / 1,199 files / 46 failing, in 14 existing files.
Baseline was 15,477 / 1,198 / 0. The 114 added checks are all in the new src/test/brief222.test.tsx and pass.
No existing check file has been edited. The exact proposed edits are in
.lovable/reviews/brief222/proposed-test-edits.diff (applies with `patch -p1`; verified in a scratch
copy: the 14 files pass 229/229 and the typecheck passes). Nothing is deleted. RENAME marks a changed name.

Every one of the 46 pins something Brief 222 changes. One line per edit:

## brief206.test.tsx (14 checks)
1-3. RENAME "at %i wide a card is chartCardSize: %i×%i" (390, 430, 320) -> "at %i wide a card is %i×%i": §1, a portrait card is 220×293 at every width; every portrait card is now under the narrow width.
4. RENAME "the rail hands every card the measured size" -> "every card on both rails is 220×293": §1, rails no longer take the Ten's size.
5-7. "landscape or square media (…) gives a square card of the same height" ×3: 358 -> 293.
8. "portrait media and the stock course image both give the portrait card": 294×358 -> 220×293; playedCardBox called with the media alone.
9. RENAME "the rail has a 10px gap and scroll-snap" -> "the rail has an 8px gap and scroll-snap": §1 rail gap 8.
10. "bottom block, name and place": place 12px -> 13px (§1).
11. "row, golfer and figures": figure 16 -> 18, /10 11 -> 12, label 8.5 -> 9 (§1).
12-13. RENAME "shell at %i: … two card bars at chartCardSize" (430, 390) -> "shell at %i: … the two card bars (a 293 square, a 220 portrait)": §1 shell blocks; gap 10 -> 8.
14. RENAME "the Ten's pending shell carries the measured card size" -> "the Ten's pending shell takes the band's shape: the #1 block and four row blocks": §2.

## brief207.test.tsx (1)
15. "a card still pending stays portrait, then takes its shape from the settled pick": 294 -> 220, 358 -> 293; the retired size argument dropped.

## brief32ClbhouzTen.test.tsx (4)
16. RENAME "uses seven cards and seven ticks and resets to one on cohort switch" -> "draws #1 and rows 2 to 5 with no ticks, and the Pros board on cohort switch": §2, the rail and its ticks are gone.
17. RENAME "consumes canonical heading roles without a week stamp" -> "carries the band head with the week as day and month, never the raw date": §2 puts the week in the eyebrow ("23 NOV"); the raw date still never prints.
18. RENAME "prints the requested seven-card hint" -> "prints the voters line where the swipe hint was": §2 foot.
19. "omits every movement pill for null first-week movements": counts the #1 card and four rows instead of seven cards; no chip and no row movement.

## brief45TenOwnerScore.test.tsx (1)
20. "6. the Courses chart card corner and the share card pills still render": the source line it reads is now the #1 chip, not a TenRailCard corner.

## brief70TenMedia.test.tsx (1)
21. "the Courses chart card passes no media": the Courses chart no longer draws TenRailCard at all; still asserts no media.

## coursesPageV5Sections.test.tsx (1)
22. RENAME "draws two card bars at the clbhouz Ten card size, radius 20, 10px apart, with no sub line" -> "draws two card bars 293 tall (a 293 square and a 220 portrait), radius 20, 8px apart, with no sub line".

## coursesPhotoTopScrims.test.tsx (3, one line)
23-25. The file's stand-in for the rail read answers by read name; 'get_latest_hole_media' -> 'get_latest_course_shots' (§3). No assertion changes.

## coursesRailsUnlimited.test.tsx (7, one line)
26-32. The holes fixture names the read; 'get_latest_hole_media' -> 'get_latest_course_shots' (§3). No assertion changes. The admin-tag refresh check passes because both taggers now also mark the new key stale.

## coursesTab118.test.tsx (2)
33. RENAME "uses Head86 on every section except the headless Picked for you block" -> "… and the Ten's own band head": §2/§6 need the eyebrow on its own line above the title-and-switch row, which Head86 cannot draw; the check now also holds the two new rails to Head86.
34. RENAME "keeps See all as a native Head86 meta button and cohort as meta" -> "… and the cohort switch beside the Ten's title".

## coursesWholePageHold.test.tsx (1)
35. "holds the list and all sections together until the list is ready…": stands in for the two new rails and adds their two gate ids to the ready list (§4.8).

## guestStage22.test.tsx (1)
36. RENAME "get_latest_course_media and get_latest_hole_media fire for a guest, and again after conversion" -> "get_latest_course_media and get_latest_course_shots fire …" (§3).

## latestHolesSection.test.tsx (2)
37. "three cards retain RPC order and the specified query contract": key and read name -> get_latest_course_shots.
38. "the kicker reads "Through members' eyes"": title "Latest holes" -> "Latest shots".

## portraitReviewCards80A.test.tsx (2)
39. "portrait card: the rating is the Rated figure beside the golfer": 294×358 -> 220×293.
40. "landscape card: a square card with the same Rated figure": 358×358 -> 293×293.

## railTileShapes.test.tsx (6)
41-43. RENAME "region member media %s x %s uses %s by 358" ×3 -> "… uses %s by 293": 358 -> 293, 294 -> 220.
44. RENAME "region fallback without member media stays 294 by 358" -> "… stays 220 by 293".
45. "region card widens once on deferred media settlement and never on image load": 294 -> 220, 358 -> 293.
46. "region video width uses the media row geometry, not its poster": 358 -> 293.

Renamed: 19 (1-4, 9, 12-14, 16-18, 22, 33, 34, 36, 41-44). Rewritten with the name kept: 27. Deleted: 0.
