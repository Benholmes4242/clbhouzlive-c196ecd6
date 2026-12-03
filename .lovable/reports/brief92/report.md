# Brief 92 · Media tab conversion — report

Suite: before 11,684 tests / 1,039 files (9a690761); after 11,709 / 1,040.
Shards (sequential, foreground, json, --maxWorkers=2): 1/4 2,884 / 260 · 2/4 2,805 / 260 · 3/4 2,892 / 260 · 4/4 3,128 / 260. All passed, no failures at any point.
Delta +25 tests / +1 file = src/test/media92.test.tsx (25 tests). The three edited files keep their test counts (mediaEmptyAddFlow 13, mediaEmptyStates 9, mediaV3 18). Per-file counts: per-file.json.

Pre-authorised edits (only these):
a) mediaEmptyAddFlow.test.tsx "title is the same in the %s state" → "title follows the %s state": `toBe("How it really looks, from the golfers who've played it")` → per-case `toBe(title)` with tagged / nothing tagged = "How Hollow Down really looks", no shots / no rounds = "Nobody has shown Hollow Down yet".
b) mediaEmptyStates.test.tsx: `'Nobody has added a photo or video of Hollow Down yet. Add yours and tag it to a hole, the clubhouse, the food or anything else.'` → `'Add a photo or video and tag it to a hole, the clubhouse, the food or anything else.'`; `'Nobody has added a photo or video of Old Head yet. Add yours and tag it to the clubhouse, the views or anything else. Holes open up once rounds are logged here.'` → `'Add a photo or video and tag it to the clubhouse, the views or anything else. Holes open up once rounds are logged here.'`
c) mediaV3.test.tsx: `/\.media-v2-place-tile \{[^}]*height:164px; width:128px/` → `/…height:160px; width:118px/`; title "128 by 164" → "118 by 160". Conditions chip assertion unchanged.

New tests (media92.test.tsx, 25): tiles (40/Shots/8 videos, 9/Of 18 holes/9 to go, 1/Places/Practice; none with no shots); hole card widths 4032×3024→187, 3024×4032→118, null→118; width follows the shown shot after an error, load never changes it; par foot scored/unscored; hardest open hole caption + link → onAddFirst(7), none when photographed; head titles shots/none/signed out; hole-by-hole title; Around the club one/three; + opens add flow not /rate; Everything 40 shots / 8 videos / All shots; admin row; not-live row; signed out → /auth; loading shell; grid error card; rules (ordinals, caption, tiles, place list, places/head/Everything/width, isWideMedia 0.95 boundary vs railTileWidth); source guard.

Files: CourseMediaTabNew.tsx, HoleWalk.tsx, CoursePlaceTiles.tsx, ReadyShotCover.tsx (onShown, CoverShot width/height), CourseMediaEmptyStates.tsx (NoShots, NotLive), AdminHoleTagging.tsx (block markup), CourseMediaCanonGrid.tsx (isError branch), media-v2.css, media-v3.css, new media92.css, new src/lib/courseMedia/media92Rules.ts, railTileHeights.ts (isWideMedia export), en + en-XA courses.json.
Notes: no brief/mock conflicts found. The page head lead-in is GolfClubView's TAB_LEAD_IN (22px), the same seam the Course tab uses; media-v2-top padding is 0. Retag link restyle lives in media92.css as a doubled selector. No KNOWN-list entries added.

Browser: not run. The sandbox could not reach a course page signed out (the course list never rendered a course link) and has no signed-in session, so the 320/390 checks of every state go to Ben's device; unit tests cover the states.
