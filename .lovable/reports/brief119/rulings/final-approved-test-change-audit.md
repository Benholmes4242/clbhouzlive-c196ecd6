# Brief 119 — all 19 approved corrections applied

The earlier 18-correction audit below is historical. Ben subsequently approved correction #13 to use `.cp86-title` instead of the mistakenly proposed `.ov48-h2`. Only `.t100b-title` → `.cp86-title` changed in “the head has no sub-line under the headline”; both assertions and the case name stayed otherwise unchanged. No app edits.

Original assertion:
```tsx
expect(container.querySelector('.t100b-title')?.textContent).toBe('Golfers put b 1st. The list has it 2nd.');
```
New assertion:
```tsx
expect(container.querySelector('.cp86-title')?.textContent).toBe('Golfers put b 1st. The list has it 2nd.');
```
Why: the existing shared Head86 renders its title with `.cp86-title`.

Exact selector-only diff:
```diff
diff --git a/src/test/top100GolfersVersus.test.tsx b/src/test/top100GolfersVersus.test.tsx
index 870f8bded5..bd0719efe2 100644
--- a/src/test/top100GolfersVersus.test.tsx
+++ b/src/test/top100GolfersVersus.test.tsx
@@ -92,7 +92,7 @@ describe('Your hundred and active-list identity',()=>{
  it('two ratings at 9.9 now leads the qualifying list',()=>{const result=communityOrder([{id:'two',rating:9.9,ratingCount:2,publishedRank:1},{id:'three',rating:8,ratingCount:3,publishedRank:2}],c=>c,c=>c.publishedRank,c=>c.id);expect(result.rated.map(r=>r.course.id)).toEqual(['two','three']);expect(result.unrated).toEqual([]);});
 });
 describe('option C: full names, the agree mark and the aligned rail',()=>{
- it('the head has no sub-line under the headline',()=>{const {container}=render(<TheArgumentSection rows={mixed} listLabel="GB&I" renderedList="gb-i" onOpenCourse={vi.fn()} />);expect(container.querySelector('.t100b-sub')).toBeNull();expect(container.querySelector('.t100b-title')?.textContent).toBe('Golfers put b 1st. The list has it 2nd.');});
+ it('the head has no sub-line under the headline',()=>{const {container}=render(<TheArgumentSection rows={mixed} listLabel="GB&I" renderedList="gb-i" onOpenCourse={vi.fn()} />);expect(container.querySelector('.t100b-sub')).toBeNull();expect(container.querySelector('.cp86-title')?.textContent).toBe('Golfers put b 1st. The list has it 2nd.');});
  it('a row prints the full shortened name and its style never truncates',()=>{const long=compareRows([input('Royal County Down Golf Club (Championship)',1,9),input('Parkstone',2,8),input('Tralee',3,7)]);const {container}=render(<Top100CompareChart rows={long} onOpenCourse={vi.fn()} />);expect([...container.querySelectorAll('.t100b-name')].map(n=>n.childNodes[0]?.textContent)).toContain('Royal County Down (Championship)');const rule=cssRule('t100b-name');expect(rule).not.toBe('');expect(rule).not.toContain('text-overflow');expect(rule).not.toContain('white-space:nowrap');});
  it('the gap label reads down n, up n or = in the matching tone',()=>{const {container}=render(<Top100CompareChart rows={mixed} onOpenCourse={vi.fn()} />);const badge=(id:string)=>container.querySelector(`button[aria-label="${id}"] .t100b-badge`);expect(badge('a')?.textContent).toBe('↓2');expect(badge('a')?.className).toContain('t100b-down');expect(badge('b')?.textContent).toBe('↑1');expect(badge('b')?.className).toContain('t100b-up');expect(badge('d')?.textContent).toBe('=');expect(badge('d')?.className).toBe('t100b-badge');});
  it('a moving row prints two position numbers, an agreeing row one dim number',()=>{const {container}=render(<Top100CompareChart rows={mixed} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('button[aria-label="a"] .t100b-num')).toHaveLength(2);expect(container.querySelectorAll('button[aria-label="d"] .t100b-num')).toHaveLength(1);expect(container.querySelector('button[aria-label="d"] .t100b-num')?.textContent).toBe('4');});
```

No tests added/deleted in the correction pass; four disclosed case-name changes, no case-count deltas. Full-suite expected before/after remains **12,802 / 1,072**; the sole brief-level baseline delta is the new `top100Tab119.test.tsx` +51/+1. Complete affected rerun passed **1,486/1,486 across 105 files**. Shard 1 stopped on the separate eyebrow fixture failure; no further correction applied.

---

# Brief 119 — approved test-change audit (18 applied, #13 held)

Ben approved all 19 proposals. Only #13 is held because the proposed selector does not exist: `src/components/courses/course-detail/about/lower86Bits.tsx:16` renders `<h2 id={id} className="cp86-title">{title}</h2>`, not `.ov48-h2`. Permission requested for `.cp86-title`; neither selector change has been applied to that case.

No app changes. No tests deleted or added in this correction pass. Full-suite baseline **12,751 / 1,071**; expected before/after these corrections **12,802 / 1,072**, unchanged. The sole brief-level delta remains `top100Tab119.test.tsx` +51 tests/+1 file. No new test execution or shard yet.

Renamed cases (no count delta):
- `courseListCardV2`: “Top 100 no rounds suppresses lead, faces and record” → “Top 100 rated no rounds retains rating lead and suppresses record”.
- `courseListCardV2` parameterized case: “Top 100 order with official reference undefined leads with 900” → same case ending “leads with 8.3”.
- `top100GolfersVersus`: “the key has exactly one item, Official rank” → “the key has Official and Golfers items without agreement”.
- `top100GolfersVersus`: “caps the rail at eight” → “shows every eligible rail course”.

Every affected approved case is named below, with its original assertion/source line, why, and the exact full file diff showing the new assertions. Shared mock correction #2/#3 changes one mock factory and no assertions.

## Correction 1: Brief 51 every played course Top 100 unscored rounds do not show the no-rounds state
File: `src/test/brief51EveryPlayedCourse.test.tsx`

Original assertion/source:
```tsx
expect(container.querySelector('.course-list-figure')?.textContent).toBe('36');
```

Why/change: Change only the Top 100 rated fixture's lead expectation from '36' to '9.6'; preserve the no-rounds absence check and all other lens assertions.

## Correction 2: Brief 55 fresh cached Top 100 progress reveals fresh cached figures without waiting for an after-mount refetch
File: `src/test/brief55FreshGate.test.tsx`

Original assertion/source:
```tsx
if (viewerId && !board.isPlaceholderData && settled(board) && frozenHundred.current === null) frozenHundred.current = (me?.value ?? 0) >= YOUR_HUNDRED_MIN;
```

Why/change: Complete the YourHundredBlock mock by preserving its existing component and adding YOUR_HUNDRED_MIN: 5 (or a full partial mock). Preserve both freshness/readiness assertions unchanged.

## Correction 3: Brief 55 fresh cached Top 100 progress holds stale cached figures until the refetch completes
File: `src/test/brief55FreshGate.test.tsx`

Original assertion/source:
```tsx
if (viewerId && !board.isPlaceholderData && settled(board) && frozenHundred.current === null) frozenHundred.current = (me?.value ?? 0) >= YOUR_HUNDRED_MIN;
```

Why/change: Same shared mock correction as #2; preserve stale hold and refetch-completion assertions unchanged.

## Correction 4: Brief 73 — one chart (b) both caption variants end "Tap a course to see why."
File: `src/test/brief73Top100OneChart.test.tsx`

Original assertion/source:
```tsx
expect(capped.container.querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');
```

Why/change: Retarget the two caption selectors to [data-ct118-lead], and expect the full new Global leads for 19 and 8 courses. Preserve the two capped/uncapped render paths and final Tap sentence.

## Correction 5: Course list V2 conditional content Top 100 order with official reference undefined leads with 900
File: `src/test/courseListCardV2.test.tsx`

Original assertion/source:
```tsx
expect(view.container.querySelector('.course-list-figure')?.textContent).toBe(value);
```

Why/change: Change only the undefined-official-reference parameter's expected lead from '900' to '8.3'; retain the 12-reference case and both cases' assertion structure.

## Correction 6: Course list V2 conditional content Top 100 no rounds suppresses lead, faces and record
File: `src/test/courseListCardV2.test.tsx`

Original assertion/source:
```tsx
expect(view.container.querySelector('.course-list-lead')).toBeNull();
```

Why/change: Retitle the case to describe rated no-rounds content; expect the existing no-rounds node, a present rating lead with 8.3, and absent record. Preserve the fixture and other cases.

## Correction 7: courses list photo cards — the card body Top 100 replaces its members best-by line and photo height
File: `src/test/coursesListPhotoCards.test.tsx`

Original assertion/source:
```tsx
expect(view.container.textContent).toContain('14 members');
```

Why/change: Change only the Top 100 side-count expectation from '14 members' to '40 rounds' (the fixture's rounds:40); keep record/name/photo assertions unchanged.

## Correction 8: comparison chart 19 caps at 10 in official order and opens all 19
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('19 caps at 10 in official order and opens all 19',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(10);expect(chartRows(rows).map(c=>c.listRank)).toEqual(chartRows(rows).map(c=>c.listRank).sort((a,b)=>a-b));expect(screen.getByText('The 10 biggest gaps of the 19, in official order. Tap a course to see why.')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'SEE ALL 19'}));expect(screen.getByRole('dialog').querySelectorAll('.t100b-crow')).toHaveLength(19);});
```

Why/change: Retarget the capped lead assertion to [data-ct118-lead] and the new full Global lead for 19; retain ten-row cap, official order and opening all nineteen.

## Correction 9: comparison chart 12 shows all without cap or link
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('12 shows all without cap or link',()=>{const {container}=render(<Top100CompareChart rows={rows.slice(0,12)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(12);expect(container.querySelector('.t100b-caption')?.textContent).toBe('In official order. Tap a course to see why.');expect(container.querySelector('.t100b-see-all')).toBeNull();});
```

Why/change: Retarget .t100b-caption to [data-ct118-lead] and the new full Global lead for 12; preserve all-twelve and no-See-all assertions.

## Correction 10: comparison chart the key has exactly one item, Official rank
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('the key has exactly one item, Official rank',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);const items=container.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(1);expect(items[0].textContent).toBe('Official rank');expect(items[0].querySelectorAll('.t100b-official')).toHaveLength(1);expect(container.querySelector('.t100b-key .t100b-member')).toBeNull();});
```

Why/change: Retitle the one-item key case; require two key items, Official and Golfers, with the ring and member dot, and no agree item for this fixture.

## Correction 11: one rating away caps the rail at eight
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('caps the rail at eight',()=>{const {container}=render(<Top100OneRatingAway courses={near} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(8);});
```

Why/change: Retitle the capped rail case to uncapped eligible rail, expect 11 rather than 8; fixture/exclusion rules unchanged.

## Correction 12: Your hundred and active-list identity saved GB&I member has one argument section across placeholder Global and GB&I switches
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
const check=(list:string,label:string)=>{const sections=container.querySelectorAll('[data-golfers-versus]');expect(sections).toHaveLength(1);expect(sections[0].getAttribute('data-golfers-versus')).toBe(list);expect(sections[0].querySelector('.t100b-sub')).toBeNull();expect(sections[0].querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');};check('gb-i','GB&I');
```

Why/change: Retarget only the shared caption selector/expectation to [data-ct118-lead] and the full capped lead using the check function's current label; preserve list identity, placeholder and switch assertions.

## Correction 14: option C: full names, the agree mark and the aligned rail a row prints the full shortened name and its style never truncates
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('a row prints the full shortened name and its style never truncates',()=>{const long=compareRows([input('Royal County Down Golf Club (Championship)',1,9),input('Parkstone',2,8),input('Tralee',3,7)]);const {container}=render(<Top100CompareChart rows={long} onOpenCourse={vi.fn()} />);expect([...container.querySelectorAll('.t100b-name')].map(n=>n.textContent)).toContain('Royal County Down (Championship)');const rule=cssRule('t100b-name');expect(rule).not.toBe('');expect(rule).not.toContain('text-overflow');expect(rule).not.toContain('white-space:nowrap');});
```

Why/change: Read only each .t100b-name's direct name text (excluding its new rating-count child); preserve full-name and no-truncation CSS assertions.

## Correction 15: option C: full names, the agree mark and the aligned rail "Golfers agree" joins the key only where an agreeing row is on screen
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('"Golfers agree" joins the key only where an agreeing row is on screen',()=>{const {container}=render(<Top100CompareChart rows={reversed(13)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-key-item')).toHaveLength(1);fireEvent.click(screen.getByRole('button',{name:'SEE ALL 13'}));const dialog=screen.getByRole('dialog');const items=dialog.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(2);expect(items[1].textContent).toBe('Golfers agree');expect(items[1].querySelector('.t100b-agree')).not.toBeNull();});
```

Why/change: Expect two page key items (Official/Golfers), three sheet key items with Golfers agree at index 2; preserve conditional agreement and agree-mark checks.

## Correction 16: option C: full names, the agree mark and the aligned rail Rate it is pinned to the card bottom so every button lines up
File: `src/test/top100GolfersVersus.test.tsx`

Original assertion/source:
```tsx
it('Rate it is pinned to the card bottom so every button lines up',()=>{const rail=[{...gbi19[0],id:'q0',name:"Rosapenna Golf Resort - St Patrick's Links",publishedRank:5,ratingCount:1},{...gbi19[0],id:'q1',name:'Parkstone',publishedRank:4,ratingCount:1},{...gbi19[0],id:'q2',name:'Tralee',publishedRank:3,ratingCount:1}];const {container}=render(<Top100OneRatingAway courses={rail} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(3);expect(container.querySelectorAll('.t100b-rate')).toHaveLength(3);expect(container.textContent).toContain('Officially 5th · 1 of 2 ratings');expect(container.querySelector('.t100b-sub')?.textContent).toBe('3 GB&I courses have one golfer rating. A second puts each into the comparison.');expect(cssRule('t100b-near-rail')).toContain('align-items:stretch');expect(cssRule('t100b-near-card')).toContain('flex-direction:column');expect(cssRule('t100b-near-line')).toContain('margin-bottom:9px');expect(cssRule('t100b-rate')).toContain('margin-top:auto');});
```

Why/change: Assert Officially 5th and 1 of 2 ratings in their separate .t100b-near-line/.t119-pips nodes; retarget the lead to [data-ct118-lead]. Replace only the removed margin-bottom:9px expectation with the new .t119-rate-foot margin-top:auto and padding-top:10px ownership; preserve rail stretch/card column/rate auto/three-card and three-action checks.

## Correction 17: page card a guest sees the leader and the member count
File: `src/test/top100Leaderboard.test.tsx`

Original assertion/source:
```tsx
expect(card.textContent).toContain("Who's played the most");
```

Why/change: Move the title assertion to the Head86 title outside the card; expect the guest card text without the inner title, retaining leader/member figures and three-avatar check.

## Correction 18: page card the viewer on the board reads their position of the field
File: `src/test/top100Leaderboard.test.tsx`

Original assertion/source:
```tsx
expect(screen.getByRole('button', { name: /Who's played the most/ }).textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35.");
```

Why/change: Change only the page-card sentence expectation to Andrew Yetzes leads on 39. You're 4th of 35, 16 behind.; fixture and placement assertions unchanged.

## Correction 19: leaderboard sheet opens on the page list, and switching tabs changes the metric but not the page list
File: `src/test/top100Leaderboard.test.tsx`

Original assertion/source:
```tsx
expect(container.querySelector('.t100b-lb-card')!.textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35.");
```

Why/change: Change only the final page-card sentence expectation to include , 16 behind; preserve every sheet tab/metric/page-list assertion and all frozen sheet tests.

## Exact diff: src/test/brief51EveryPlayedCourse.test.tsx
Tests before/expected after: **9 / 9**, no count delta.
```diff
diff --git a/src/test/brief51EveryPlayedCourse.test.tsx b/src/test/brief51EveryPlayedCourse.test.tsx
index b21cd77b76..79ccf4f20d 100644
--- a/src/test/brief51EveryPlayedCourse.test.tsx
+++ b/src/test/brief51EveryPlayedCourse.test.tsx
@@ -95,7 +95,7 @@ describe('Brief 51 every played course', () => {
   it('Top 100 unscored rounds do not show the no-rounds state', () => {
     const { container } = render(<BrowseCourseCard row={row} variant="top100" onClick={vi.fn()} />);
     expect(container.querySelector('.course-list-no-rounds')).toBeNull();
-    expect(container.querySelector('.course-list-figure')?.textContent).toBe('36');
+    expect(container.querySelector('.course-list-figure')?.textContent).toBe('9.6');
   });
   it('scope rounds sum all rounds, holes multiply by 18, average uses scored rounds', () => {
     const base = { course_id: 'one', region: 'Algarve', sub_country: 'Portugal', name: 'One', image_url: null, played_members: 2 };
```

## Exact diff: src/test/brief55FreshGate.test.tsx
Tests before/expected after: **2 / 2**, no count delta.
```diff
diff --git a/src/test/brief55FreshGate.test.tsx b/src/test/brief55FreshGate.test.tsx
index bccd29e0f1..745631167e 100644
--- a/src/test/brief55FreshGate.test.tsx
+++ b/src/test/brief55FreshGate.test.tsx
@@ -16,7 +16,7 @@ vi.mock('@/hooks/top100/useTop100Race', () => ({
   TOP100_METRIC: { global: 'top_100_worldwide_distinct', 'gb-i': 'top_100_gbni_distinct', europe: 'top_100_europe_distinct', usa: 'top_100_usa_distinct' },
 }));
 vi.mock('@/features/played/WaitingForRating', () => ({ WaitingForRating: () => null }));
-vi.mock('@/features/played/YourHundredBlock', () => ({ YourHundredBlock: () => null }));
+vi.mock('@/features/played/YourHundredBlock', () => ({ YourHundredBlock: () => null, YOUR_HUNDRED_MIN: 5 }));
 
 import Top100CoursesHubPanel from '@/components/courses/Top100CoursesHubPanel';
 import { TOP100_PROGRESS_STALE_TIME } from '@/hooks/useTop100ProgressForUser';
```

## Exact diff: src/test/brief73Top100OneChart.test.tsx
Tests before/expected after: **6 / 6**, no count delta.
```diff
diff --git a/src/test/brief73Top100OneChart.test.tsx b/src/test/brief73Top100OneChart.test.tsx
index fe98b7ca8e..bad2480acf 100644
--- a/src/test/brief73Top100OneChart.test.tsx
+++ b/src/test/brief73Top100OneChart.test.tsx
@@ -35,10 +35,10 @@ describe('Brief 73 — one chart', () => {
 
   it('(b) both caption variants end "Tap a course to see why."', () => {
     const capped = render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />);
-    expect(capped.container.querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');
+    expect(capped.container.querySelector('[data-ct118-lead]')?.textContent).toBe('The 10 biggest gaps among the 19 Global courses with 2 or more golfer ratings, in official order. Tap a course to see why.');
     capped.unmount();
     const { container } = render(<Top100CompareChart rows={rows(8)} onOpenCourse={vi.fn()} />);
-    expect(container.querySelector('.t100b-caption')?.textContent).toBe('In official order. Tap a course to see why.');
+    expect(container.querySelector('[data-ct118-lead]')?.textContent).toBe('The 8 Global courses with 2 or more golfer ratings, in official order. Tap a course to see why.');
   });
 
   it('(c) baseline 2 places lower than memberRank shows ↑2 this month, tone up', () => {
```

## Exact diff: src/test/courseListCardV2.test.tsx
Tests before/expected after: **25 / 25**, no count delta.
```diff
diff --git a/src/test/courseListCardV2.test.tsx b/src/test/courseListCardV2.test.tsx
index 3292b088b6..819dc587b7 100644
--- a/src/test/courseListCardV2.test.tsx
+++ b/src/test/courseListCardV2.test.tsx
@@ -50,7 +50,7 @@ describe('Course list V2 conditional content', () => {
     const view = render(<BrowseCourseCard row={{ ...row, name }} onClick={() => {}} />);
     expect(view.container.querySelector('.course-list-name')?.textContent).toBe(shortCoursePart(name));
   });
-  it.each([[undefined, '900'], [12, '8.3']] as const)('Top 100 order with official reference %s leads with %s', (officialRank, value) => {
+  it.each([[undefined, '8.3'], [12, '8.3']] as const)('Top 100 order with official reference %s leads with %s', (officialRank, value) => {
     const view = render(<BrowseCourseCard variant="top100" row={row} officialRank={officialRank} rank={1} onClick={() => {}} />);
     expect(view.container.querySelector('.course-list-figure')?.textContent).toBe(value);
   });
@@ -69,10 +69,11 @@ describe('Course list V2 conditional content', () => {
     const view = render(<BrowseCourseCard row={{ ...row, played_members: 0 }} players={[{ id: 'h', name: 'Ada', photoUrl: null }]} onClick={() => {}} />);
     expect(view.container.querySelector('.course-list-members')).toBeNull();
   });
-  it('Top 100 no rounds suppresses lead, faces and record', () => {
+  it('Top 100 rated no rounds retains rating lead and suppresses record', () => {
     const view = render(<BrowseCourseCard variant="top100" row={{ ...row, rounds: 0, all_rounds: 0 }} holder={holder} recordHolder="Ada" onClick={() => {}} />);
     expect(view.container.querySelector('.course-list-no-rounds')).not.toBeNull();
-    expect(view.container.querySelector('.course-list-lead')).toBeNull();
+    expect(view.container.querySelector('.course-list-lead')).not.toBeNull();
+    expect(view.container.querySelector('.course-list-figure')?.textContent).toBe('8.3');
     expect(view.container.querySelector('.course-list-record')).toBeNull();
   });
 });
\ No newline at end of file
```

## Exact diff: src/test/coursesListPhotoCards.test.tsx
Tests before/expected after: **20 / 20**, no count delta.
```diff
diff --git a/src/test/coursesListPhotoCards.test.tsx b/src/test/coursesListPhotoCards.test.tsx
index 18eeae29e8..e174bd26b3 100644
--- a/src/test/coursesListPhotoCards.test.tsx
+++ b/src/test/coursesListPhotoCards.test.tsx
@@ -256,7 +256,7 @@ describe('courses list photo cards — the card body', () => {
 
   it('Top 100 replaces its members best-by line and photo height', () => {
     const view = render(<BrowseCourseCard row={fx.rows[0] as StatBrowseRow} variant="top100" recordHolder="Thomas" holder={RECORD_HOLDER} players={[]} onClick={() => {}} />);
-    expect(view.container.textContent).toContain('14 members');
+    expect(view.container.textContent).toContain('40 rounds');
     expect(view.container.textContent).not.toMatch(/Best 62 by Thomas/);
     expect(view.container.querySelector('.course-list-record')).not.toBeNull();
     expect((view.container.querySelector('.course-list-photo') as HTMLElement).style.height).toBe('190px');
```

## Exact diff: src/test/top100GolfersVersus.test.tsx
Tests before/expected after: **42 / 42**, no count delta.
```diff
diff --git a/src/test/top100GolfersVersus.test.tsx b/src/test/top100GolfersVersus.test.tsx
index 679ec4eba0..870f8bded5 100644
--- a/src/test/top100GolfersVersus.test.tsx
+++ b/src/test/top100GolfersVersus.test.tsx
@@ -63,11 +63,11 @@ describe('live GB&I qualifying set',()=>{
  it('detail second line wraps with no ellipsis styling',()=>{const rule=cssRule('t100b-detail-line');expect(rule).not.toBe('');expect(rule).not.toMatch(/nowrap|text-overflow|overflow/);expect(rule).toMatch(/line-height:1\.35/);});
 });
 describe('comparison chart',()=>{
- it('19 caps at 10 in official order and opens all 19',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(10);expect(chartRows(rows).map(c=>c.listRank)).toEqual(chartRows(rows).map(c=>c.listRank).sort((a,b)=>a-b));expect(screen.getByText('The 10 biggest gaps of the 19, in official order. Tap a course to see why.')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'SEE ALL 19'}));expect(screen.getByRole('dialog').querySelectorAll('.t100b-crow')).toHaveLength(19);});
- it('12 shows all without cap or link',()=>{const {container}=render(<Top100CompareChart rows={rows.slice(0,12)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(12);expect(container.querySelector('.t100b-caption')?.textContent).toBe('In official order. Tap a course to see why.');expect(container.querySelector('.t100b-see-all')).toBeNull();});
+ it('19 caps at 10 in official order and opens all 19',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(10);expect(chartRows(rows).map(c=>c.listRank)).toEqual(chartRows(rows).map(c=>c.listRank).sort((a,b)=>a-b));expect(container.querySelector('[data-ct118-lead]')?.textContent).toBe('The 10 biggest gaps among the 19 Global courses with 2 or more golfer ratings, in official order. Tap a course to see why.');fireEvent.click(screen.getByRole('button',{name:'SEE ALL 19'}));expect(screen.getByRole('dialog').querySelectorAll('.t100b-crow')).toHaveLength(19);});
+ it('12 shows all without cap or link',()=>{const {container}=render(<Top100CompareChart rows={rows.slice(0,12)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(12);expect(container.querySelector('[data-ct118-lead]')?.textContent).toBe('The 12 Global courses with 2 or more golfer ratings, in official order. Tap a course to see why.');expect(container.querySelector('.t100b-see-all')).toBeNull();});
  it('selection dims others, opens the course and clears on repeat',()=>{const open=vi.fn();const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={open} />);const target=chartRows(rows)[0];fireEvent.click(screen.getByRole('button',{name:target.name}));expect(container.querySelectorAll('[data-dim=true]')).toHaveLength(9);fireEvent.click(screen.getByRole('button',{name:/View course/}));expect(open).toHaveBeenCalledExactlyOnceWith(target.id);expect(container.querySelectorAll('.t100b-detail')).toHaveLength(1);fireEvent.click(screen.getByRole('button',{name:target.name}));expect(container.querySelector('.t100b-detail')).toBeNull();});
  it('all-sheet detail closes before the course opens',()=>{const open=vi.fn();render(<Top100CompareChart rows={rows} onOpenCourse={open} />);fireEvent.click(screen.getByRole('button',{name:'SEE ALL 19'}));const dialog=screen.getByRole('dialog');fireEvent.click(within(dialog).getByRole('button',{name:rows[0].name}));fireEvent.click(within(dialog).getByRole('button',{name:/View course/}));expect(screen.queryByRole('dialog')).toBeNull();expect(open).toHaveBeenCalledWith(rows[0].id);});
- it('the key has exactly one item, Official rank',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);const items=container.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(1);expect(items[0].textContent).toBe('Official rank');expect(items[0].querySelectorAll('.t100b-official')).toHaveLength(1);expect(container.querySelector('.t100b-key .t100b-member')).toBeNull();});
+ it('the key has Official and Golfers items without agreement',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);const items=container.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(2);expect(items[0].textContent).toBe('Official');expect(items[1].textContent).toBe('Golfers');expect(items[0].querySelectorAll('.t100b-official')).toHaveLength(1);expect(items[1].querySelectorAll('.t100b-member')).toHaveLength(1);expect(container.querySelector('.t100b-key .t100b-agree')).toBeNull();});
  it('no detail card or tap hint until a row is tapped; it opens inside that row, moves to another and goes on repeat',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);expect(container.querySelector('.t100b-detail')).toBeNull();expect(container.querySelector('.t100b-hint')).toBeNull();const [first,second]=chartRows(rows);fireEvent.click(screen.getByRole('button',{name:first.name}));expect(container.querySelectorAll('.t100b-detail')).toHaveLength(1);expect(container.querySelector(`[data-compare-row="${first.id}"] .t100b-detail`)).not.toBeNull();fireEvent.click(screen.getByRole('button',{name:second.name}));expect(container.querySelectorAll('.t100b-detail')).toHaveLength(1);expect(container.querySelector(`[data-compare-row="${second.id}"] .t100b-detail`)).not.toBeNull();fireEvent.click(container.querySelector(`[data-compare-row="${second.id}"] .t100b-detail`) as HTMLElement);expect(container.querySelector('.t100b-detail')).toBeNull();});
  it('the see-all button sits in the key row, nothing follows the chart and the sheet has no sticky card',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);const see=container.querySelector('.t100b-see-all');expect(see?.parentElement?.className).toBe('t100b-keyrow');expect(screen.queryByText(/COMPARED/)).toBeNull();expect(container.querySelector('.t100b-chart')?.lastElementChild?.className).toBe('t100b-rowwrap');fireEvent.click(screen.getByRole('button',{name:'SEE ALL 19'}));const dialog=screen.getByRole('dialog');fireEvent.click(within(dialog).getByRole('button',{name:rows[0].name}));expect(dialog.querySelector('.t100b-sheet-detail')).toBeNull();expect(dialog.querySelector(`[data-compare-row="${rows[0].id}"] .t100b-detail`)).not.toBeNull();expect(cssRule('t100b-sheet-detail')).toBe('');});
  it('chart controls have only their scoped class',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);fireEvent.click(screen.getByRole('button',{name:chartRows(rows)[0].name}));for(const button of container.querySelectorAll('button'))expect(['t100b-crow','t100b-see-all','t100b-view']).toContain(button.className);});
@@ -75,7 +75,7 @@ describe('comparison chart',()=>{
 describe('one rating away',()=>{
  const near=Array.from({length:12},(_,i)=>({...gbi19[0],id:`near${i}`,publishedRank:12-i,ratingCount:1,ratedByYou:i===0}));
  it('exactly one only, viewer exclusions and published order',()=>{expect(oneRatingAway([...near,{...near[0],id:'zero',ratingCount:0},{...near[0],id:'two',ratingCount:2}]).map(c=>c.id)).toEqual([...near].reverse().filter(c=>!c.ratedByYou).map(c=>c.id));});
- it('caps the rail at eight',()=>{const {container}=render(<Top100OneRatingAway courses={near} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(8);});
+ it('shows every eligible rail course',()=>{const {container}=render(<Top100OneRatingAway courses={near} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(11);});
  it('empty eligible set is hidden',()=>{const {container}=render(<Top100OneRatingAway courses={[]} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.firstChild).toBeNull();});
  it('rate action carries course id',()=>{const rate=vi.fn();render(<Top100OneRatingAway courses={[near[1]]} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={rate} />);fireEvent.click(screen.getByRole('button',{name:'Rate it'}));expect(rate).toHaveBeenCalledWith('near1');});
 });
@@ -84,7 +84,7 @@ describe('Your hundred and active-list identity',()=>{
  it('23 of 100, 3rd of 35 and only the sheet mounts race and courses',()=>{const {container}=render(<Top100YourHundred played={23} total={100} position={3} members={35}>{()=> <><div data-top100-race /><div data-your-courses /></>}</Top100YourHundred>);expect(container.textContent).toContain('23 of 100 · 3rd of 35');expect(container.querySelector('[data-top100-race]')).toBeNull();fireEvent.click(screen.getByRole('button'));expect(screen.getByRole('dialog').querySelector('[data-top100-race]')).not.toBeNull();expect(screen.getByRole('dialog').querySelector('[data-your-courses]')).not.toBeNull();});
  it('saved GB&I member has one argument section across placeholder Global and GB&I switches',async()=>{
  sessionStorage.setItem('top100-last-filters',JSON.stringify({list:'gb-i'}));const {container,rerender}=render(<Top100CoursesHubPanel />, {wrapper});
- const check=(list:string,label:string)=>{const sections=container.querySelectorAll('[data-golfers-versus]');expect(sections).toHaveLength(1);expect(sections[0].getAttribute('data-golfers-versus')).toBe(list);expect(sections[0].querySelector('.t100b-sub')).toBeNull();expect(sections[0].querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');};check('gb-i','GB&I');
+ const check=(list:string,label:string)=>{const sections=container.querySelectorAll('[data-golfers-versus]');expect(sections).toHaveLength(1);expect(sections[0].getAttribute('data-golfers-versus')).toBe(list);expect(sections[0].querySelector('.t100b-sub')).toBeNull();expect(sections[0].querySelector('[data-ct118-lead]')?.textContent).toBe(`The 10 biggest gaps among the 19 ${label} courses with 2 or more golfer ratings, in official order. Tap a course to see why.`);};check('gb-i','GB&I');
  for(const [label,slug] of [['Global','global'],['GB&I','gb-i']]) {f.placeholder=true;fireEvent.click(screen.getByRole('tab',{name:label}));expect(container.querySelectorAll('[data-golfers-versus]')).toHaveLength(1);f.placeholder=false;await act(async()=>rerender(<Top100CoursesHubPanel />));check(slug,label);}
  /* The YOUR HUNDRED row, race shell and dropdown no longer mount on this page (Top 100 leaderboard Option B); with an empty board the leaderboard card is absent too. */
  expect(container.querySelector('[data-top100-race]')).toBeNull();expect(container.querySelector('[data-your-courses]')).toBeNull();expect(screen.queryByRole('button',{name:/YOUR HUNDRED/})).toBeNull();expect(container.querySelector('.t100b-lb-card')).toBeNull();
@@ -93,12 +93,12 @@ describe('Your hundred and active-list identity',()=>{
 });
 describe('option C: full names, the agree mark and the aligned rail',()=>{
  it('the head has no sub-line under the headline',()=>{const {container}=render(<TheArgumentSection rows={mixed} listLabel="GB&I" renderedList="gb-i" onOpenCourse={vi.fn()} />);expect(container.querySelector('.t100b-sub')).toBeNull();expect(container.querySelector('.t100b-title')?.textContent).toBe('Golfers put b 1st. The list has it 2nd.');});
- it('a row prints the full shortened name and its style never truncates',()=>{const long=compareRows([input('Royal County Down Golf Club (Championship)',1,9),input('Parkstone',2,8),input('Tralee',3,7)]);const {container}=render(<Top100CompareChart rows={long} onOpenCourse={vi.fn()} />);expect([...container.querySelectorAll('.t100b-name')].map(n=>n.textContent)).toContain('Royal County Down (Championship)');const rule=cssRule('t100b-name');expect(rule).not.toBe('');expect(rule).not.toContain('text-overflow');expect(rule).not.toContain('white-space:nowrap');});
+ it('a row prints the full shortened name and its style never truncates',()=>{const long=compareRows([input('Royal County Down Golf Club (Championship)',1,9),input('Parkstone',2,8),input('Tralee',3,7)]);const {container}=render(<Top100CompareChart rows={long} onOpenCourse={vi.fn()} />);expect([...container.querySelectorAll('.t100b-name')].map(n=>n.childNodes[0]?.textContent)).toContain('Royal County Down (Championship)');const rule=cssRule('t100b-name');expect(rule).not.toBe('');expect(rule).not.toContain('text-overflow');expect(rule).not.toContain('white-space:nowrap');});
  it('the gap label reads down n, up n or = in the matching tone',()=>{const {container}=render(<Top100CompareChart rows={mixed} onOpenCourse={vi.fn()} />);const badge=(id:string)=>container.querySelector(`button[aria-label="${id}"] .t100b-badge`);expect(badge('a')?.textContent).toBe('↓2');expect(badge('a')?.className).toContain('t100b-down');expect(badge('b')?.textContent).toBe('↑1');expect(badge('b')?.className).toContain('t100b-up');expect(badge('d')?.textContent).toBe('=');expect(badge('d')?.className).toBe('t100b-badge');});
  it('a moving row prints two position numbers, an agreeing row one dim number',()=>{const {container}=render(<Top100CompareChart rows={mixed} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('button[aria-label="a"] .t100b-num')).toHaveLength(2);expect(container.querySelectorAll('button[aria-label="d"] .t100b-num')).toHaveLength(1);expect(container.querySelector('button[aria-label="d"] .t100b-num')?.textContent).toBe('4');});
  it('an agreeing row renders one agree mark and no separate dots',()=>{const {container}=render(<Top100CompareChart rows={mixed} onOpenCourse={vi.fn()} />);const agree=container.querySelector('button[aria-label="d"]') as Element;expect(agree.querySelectorAll('.t100b-agree')).toHaveLength(1);expect(agree.querySelectorAll('.t100b-dot')).toHaveLength(0);const moving=container.querySelector('button[aria-label="a"]') as Element;expect(moving.querySelectorAll('.t100b-agree')).toHaveLength(0);expect(moving.querySelectorAll('.t100b-dot.t100b-official')).toHaveLength(1);expect(moving.querySelectorAll('.t100b-dot.t100b-member')).toHaveLength(1);});
- it('"Golfers agree" joins the key only where an agreeing row is on screen',()=>{const {container}=render(<Top100CompareChart rows={reversed(13)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-key-item')).toHaveLength(1);fireEvent.click(screen.getByRole('button',{name:'SEE ALL 13'}));const dialog=screen.getByRole('dialog');const items=dialog.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(2);expect(items[1].textContent).toBe('Golfers agree');expect(items[1].querySelector('.t100b-agree')).not.toBeNull();});
- it('Rate it is pinned to the card bottom so every button lines up',()=>{const rail=[{...gbi19[0],id:'q0',name:"Rosapenna Golf Resort - St Patrick's Links",publishedRank:5,ratingCount:1},{...gbi19[0],id:'q1',name:'Parkstone',publishedRank:4,ratingCount:1},{...gbi19[0],id:'q2',name:'Tralee',publishedRank:3,ratingCount:1}];const {container}=render(<Top100OneRatingAway courses={rail} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(3);expect(container.querySelectorAll('.t100b-rate')).toHaveLength(3);expect(container.textContent).toContain('Officially 5th · 1 of 2 ratings');expect(container.querySelector('.t100b-sub')?.textContent).toBe('3 GB&I courses have one golfer rating. A second puts each into the comparison.');expect(cssRule('t100b-near-rail')).toContain('align-items:stretch');expect(cssRule('t100b-near-card')).toContain('flex-direction:column');expect(cssRule('t100b-near-line')).toContain('margin-bottom:9px');expect(cssRule('t100b-rate')).toContain('margin-top:auto');});
+ it('"Golfers agree" joins the key only where an agreeing row is on screen',()=>{const {container}=render(<Top100CompareChart rows={reversed(13)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-key-item')).toHaveLength(2);fireEvent.click(screen.getByRole('button',{name:'SEE ALL 13'}));const dialog=screen.getByRole('dialog');const items=dialog.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(3);expect(items[2].textContent).toBe('Golfers agree');expect(items[2].querySelector('.t100b-agree')).not.toBeNull();});
+ it('Rate it is pinned to the card bottom so every button lines up',()=>{const rail=[{...gbi19[0],id:'q0',name:"Rosapenna Golf Resort - St Patrick's Links",publishedRank:5,ratingCount:1},{...gbi19[0],id:'q1',name:'Parkstone',publishedRank:4,ratingCount:1},{...gbi19[0],id:'q2',name:'Tralee',publishedRank:3,ratingCount:1}];const {container}=render(<Top100OneRatingAway courses={rail} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(3);expect(container.querySelectorAll('.t100b-rate')).toHaveLength(3);expect([...container.querySelectorAll('.t100b-near-line')].map(n=>n.textContent)).toContain('Officially 5th');expect(container.querySelectorAll('.t119-pips')).toHaveLength(3);for(const pips of container.querySelectorAll('.t119-pips'))expect(pips.textContent).toBe('1 of 2 ratings');expect(container.querySelector('[data-ct118-lead]')?.textContent).toBe('3 GB&I courses have one golfer rating. A second puts each into the comparison.');expect(cssRule('t100b-near-rail')).toContain('align-items:stretch');expect(cssRule('t100b-near-card')).toContain('flex-direction:column');expect(compareCss).toMatch(/\.t119-rate-foot\s*\{[^}]*margin-top:auto;[^}]*padding-top:10px;/);expect(cssRule('t100b-rate')).toContain('margin-top:auto');});
 });
 describe('page loading skeleton',()=>{
  it('the unrevealed gate shows comparison, one-rating-away and list-head shells in page order, none after reveal',()=>{
```

## Exact diff: src/test/top100Leaderboard.test.tsx
Tests before/expected after: **26 / 26**, no count delta.
```diff
diff --git a/src/test/top100Leaderboard.test.tsx b/src/test/top100Leaderboard.test.tsx
index f9f71cd609..a731b340b5 100644
--- a/src/test/top100Leaderboard.test.tsx
+++ b/src/test/top100Leaderboard.test.tsx
@@ -81,8 +81,8 @@ describe('page card', () => {
   it('a guest sees the leader and the member count', () => {
     const { container } = renderCard(undefined);
     const card = container.querySelector('.t100b-lb-card')!;
-    expect(card.textContent).toContain("Who's played the most");
-    expect(card.textContent).toBe("Who's played the mostAndrew Yetzes leads on 39. 35 members have played one.");
+    expect(container.querySelector('.cp86-title')?.textContent).toBe("Who's played the most");
+    expect(card.textContent).toBe("Andrew Yetzes leads on 39. 35 members have played one.");
     expect(container.querySelectorAll('.t100b-lb-av')).toHaveLength(3);
   });
   it('a one-row board reads "1 member has played one."', () => {
@@ -106,7 +106,7 @@ describe('page card', () => {
   });
   it('the viewer on the board reads their position of the field', () => {
     renderCard('me');
-    expect(screen.getByRole('button', { name: /Who's played the most/ }).textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35.");
+    expect(screen.getByRole('button', { name: /Who's played the most/ }).textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35, 16 behind.");
   });
   it('the viewer off the board has not played one yet', () => {
     renderCard('me', 'usa');
@@ -145,7 +145,7 @@ describe('leaderboard sheet', () => {
     expect(f.lastMetric).toBe('top_100_usa_distinct');
     expect(within(dialog).getByRole('button', { name: 'USA' }).getAttribute('aria-pressed')).toBe('true');
     /* The page card still reads the page's GB&I board. */
-    expect(container.querySelector('.t100b-lb-card')!.textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35.");
+    expect(container.querySelector('.t100b-lb-card')!.textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35, 16 behind.");
   });
   it('header copy appears exactly once', () => {
     renderCard('me');
```

