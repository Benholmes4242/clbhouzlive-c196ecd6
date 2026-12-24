# Test reconciliation

Before: 16,737 tests / 1,241 files / 0 failed.
After: 16,753 tests / 1,242 files / 61 failed (16,692 passed).
Delta: +16 tests and +1 file.

## src/test/brief247.test.ts: 55 → 42 (-13)

Removed:
- Brief 247 §2 the plate beside course names one batched read for the rows on screen; only courses holding a status get the plate, after the name
- Brief 247 §2 the plate beside course names tapping the plate opens the card and never the row; tapping the row still opens the row
- Brief 247 §2 the plate beside course names a failed read draws no plate and leaves the row as it was
- Brief 247 §2 the plate beside course names at most 500 ids go in one call, and the name gives way before the plate
- Brief 247 §2 the plate beside course names src/features/search-v2/components/CourseRow.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/CourseSearchSheet.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/CourseDirectorySheet.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/CourseListRow.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/BrowseCourseCard.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/browse/ClbhouzTenSection.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/browse/ClbhouzTenSheet.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/browse/RegionRails.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/top100/Top100CompareChart.tsx wraps its course name
- Brief 247 §2 the plate beside course names src/components/courses/top100/YourHundredSection.tsx wraps its course name
Added:
- Brief 247 §2 the plate beside course names Brief 252: no course list carries the plate; the course page and the club profile keep their lines

## src/test/brief252.test.tsx: 0 → 29 (+29)

Removed:
Added:
- Brief 252 §1 course badges only on the course page and the club profile none of the ten list files renders a course status mark
- Brief 252 §2 the sheet that flicked up and closed on phones a touch tap opens the sheet and the follow-up click on the backdrop leaves it open
- Brief 252 §2 the sheet that flicked up and closed on phones a mouse click still closes it from the backdrop
- Brief 252 §2 the sheet that flicked up and closed on phones a click inside the Pressable, further than 30px away, or after 500ms is untouched
- Brief 252 §2 the sheet that flicked up and closed on phones the guard is touch and pen only, added only after onPress
- Brief 252 §2b the honour sheet and an earlier failed read does not close on mount from a failed read cached by an earlier open
- Brief 252 §2b the honour sheet and an earlier failed read a failed read in this open still closes it
- Brief 252 §3 a record holder opens their profile a Legends row with a user id but no username goes to /profile/{id}; a username wins; neither is not tappable
- Brief 252 §3 a record holder opens their profile the hero record with one holder opens that profile and records the tap
- Brief 252 §3 a record holder opens their profile joint holders open the Legends tab on the Lowest gross board; the empty card is not tappable
- Brief 252 §3 a record holder opens their profile nothing changes size when the card is pressed
- Brief 252 §4 every glass badge takes the squircle shape the PRO label
- Brief 252 §4 every glass badge takes the squircle shape the status plate, with no bronze rule
- Brief 252 §4 every glass badge takes the squircle shape the status mark beside a name and the island PRO
- Brief 252 §4 every glass badge takes the squircle shape the Top coach plate keeps its 13px square, and the review tags
- Brief 252 §4 every glass badge takes the squircle shape no glass badge keeps a pill corner, and nothing moves when pressed
- Brief 252 §5 full names on the played tiles a round: the full name, then "{gross} gross · {to par}" with the gross emphasised
- Brief 252 §5 full names on the played tiles a round with no known par drops the to par; with no gross there is no stat line
- Brief 252 §5 full names on the played tiles a review reads "Rated {rating}/10"
- Brief 252 §5 full names on the played tiles posts read "{n} video(s) · {n} photo(s)": singular at 1, a zero part dropped, none when both are zero
- Brief 252 §5 full names on the played tiles the row and its rules are the signed-off ones; the old figure rules are gone
- Brief 252 §6 Top 10% removed the tiers are Top 1% and Top 5% only, for golfers and courses
- Brief 252 §6 Top 10% removed a golfer with no status aims at Top 5%, and an unrated course reads Top 5% next
- Brief 252 §6 Top 10% removed old Top 10% notices are left out of Activity; Top 1% and Top 5% notices stay
- Brief 252 §6 Top 10% removed no status code path offers the removed tier
- Brief 252 §7 attaching a round to a post Add your round shows with no course tagged and a round 30 days old, read once
- Brief 252 §7 attaching a round to a post the sheet lists 20 rounds across courses; picking one attaches it and tags its course
- Brief 252 §7 attaching a round to a post a round at another course swaps the course and says so; a mismatched course change takes the round off
- Brief 252 §7 attaching a round to a post the rules: any round on file can be attached by a golfer, never by a business; the sheet groups by week, this month, then month
