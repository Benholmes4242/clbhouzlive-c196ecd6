# Brief 73 — Top 100: one chart, higher/lower lists removed

## Files touched
- src/components/courses/top100/TheArgumentSection.tsx — ArgumentGroup and both renders deleted; section = kicker, title, Top100CompareChart; chart always renders from `rows ?? [...higher, ...lower]`; baseline passed through.
- src/components/courses/top100/Top100CompareChart.tsx — caption always renders (two variants ending "Tap a course to see why."); optional `baseline` threaded Top100CompareChart → Chart → CompareRow → Detail for page and SEE ALL sheet; Detail renders `.t100b-move` (up/down) only for a non-zero move.
- src/components/courses/top100/top100Compare.css — `.t100b-move` rules as specified.
- src/components/courses/top100/top100Shells.tsx — argument row removed from ArgumentShell and ComparisonShell; ComparisonShell gains a one-line caption bar above the key row; comments updated.
- src/components/courses/Top100CoursesHubPanel.tsx — dead higher/lower derivation and props removed.
- src/test/fixtures/brief18EyebrowSites.json — "the-argument-section-1" removed (authorised); `src/test/brief18EyebrowInk.test.tsx` `toHaveLength(108)` → `toHaveLength(107)` to match (count-neutral).

## Removed as dead
- `ArgumentGroup`, `ARGUMENT_THUMB`, `ARGUMENT_ROW_GAP` (only TheArgumentSection and top100Shells used them).
- `ratedCount` prop on TheArgumentSection (only fed ArgumentGroup's whyLine; the chart uses its own n).
- Panel: `argumentGroups` import, `argumentHigher`/`argumentLower`, `higher`/`lower`/`ratedCount` props passed to the section.
- Not removed: `higher`/`lower` stay as optional props because the brief keeps the `rows ?? [...higher, ...lower]` fallback (brief clause 1 asks both to remove the props and to keep that fallback — I kept the fallback; Ben to rule). `argumentGroups()` in theArgument.ts is kept (exported, still tested). The `.t100b-argument-button` CSS selector is now unused; left in the shared reset list.
- Old "No change" trend wording is gone with the lists (Detail renders nothing on zero, per brief).

## Tests
Before (Brief 72): 11,441 tests / 1,015 files. After: 11,435 / 1,016. Shards 2,753 / 2,730 / 2,853 / 3,099, 0 failed, 0 skipped, each run once (JSON here).
Delta −6 tests, +1 file:
- +7 new `src/test/brief73Top100OneChart.test.tsx` (a ×2, b, c ×3, d).
- −13 deleted from `TheArgumentSection.test.tsx` (all asserted the removed lists' rows): "a riser reads…", "a faller reads…", "group labels are eyebrows with no coloured dot" (asserted `screen.getByText('Golfers rate higher')`), "a group with no rows renders no head", "baseline 5 against memberRank 2 reads ↑3 this month in green", "baseline 8 against memberRank 11 reads ↓3 this month in red", "a baseline equal to the member rank reads No change in dim", "a long course name with a trend line keeps the delta fully visible", "prints published rank 71…", "each row has one wrapping rank line…", "tapping a row opens its course id" (`getByRole('button', { name: 'Queenwood, open course' })`), "every row is a named course button", "each course button has an aria-hidden chevron". The move behaviour they covered is now covered in the Detail by the new tests. `ratedCount={19}` dropped from the render helper.
- Count-neutral edits:
  - top100GolfersVersus.test.tsx: caption `'The 10 biggest gaps of the 19, in official order'` → `'… in official order. Tap a course to see why.'` (two places); `expect(container.querySelector('.t100b-caption')).toBeNull()` → `.textContent).toBe('In official order. Tap a course to see why.')`; `ratedCount={…}` removed from two renders.
  - Top100CoursesHubPanel.test.tsx: three tests now open the chart row first (`fireEvent.click(getByRole('button', { name: 'Course 4' }))`); the GB&I check collects each row's Detail line and expects it to contain `'Officially ranked 3rd, but golfers rank it 2nd'`; the tap test clicks `'View course ›'` instead of `'Course 4, open course'`.

## Screenshots (390px, signed out, Chromium)
- brief73-rest.png — section at rest.
- brief73-open.png — Royal County Down open. No row shows a move: the signed-out preview's baseline returned no movements, so a moved row could not be captured; the move line is covered by tests (c) and (d). Ben to check on phone.
- The capped caption wraps to two lines at 390; the shell's one-line caption bar only grows into it.
