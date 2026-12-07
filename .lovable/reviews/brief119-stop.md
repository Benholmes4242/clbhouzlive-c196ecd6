# Brief 119 — affected gate STOP

**No corrections applied. No rerun or full-suite shard started.**

Baseline full suite: **12,751 / 1,071**. Affected: **1,467/1,486 passed across 105 files; 19 failed; zero pending**. New `top100Tab119.test.tsx`: **51/51 passed**, including both signed-off rulings. Expected inventory: **12,802 / 1,072**, solely +51 tests/+1 new file; not a verified full-suite after-total.

Command:
```text
bunx vitest run $(cat .lovable/reports/brief119/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief119/affected.json > .lovable/reports/brief119/affected.log 2>&1
```

The failures concern prior presentation expectations or a missing mock export. No app regression has been demonstrated; the two mock errors require completion before their subject behavior can be judged. The full exact messages and stacks are retained in affected.json and failures-by-case.json. Proposed changes below are unapplied and require Ben’s permission.

## 1. src/test/brief51EveryPlayedCourse.test.tsx
Case: `Brief 51 every played course Top 100 unscored rounds do not show the no-rounds state`

Location: `/dev-server/src/test/brief51EveryPlayedCourse.test.tsx:98:73`

Tool error:
```text
AssertionError: expected '9.6' to be '36' // Object.is equality
```

Original assertion/source line:
```tsx
expect(container.querySelector('.course-list-figure')?.textContent).toBe('36');
```

**Proposed only:** Change only the Top 100 rated fixture's lead expectation from '36' to '9.6'; preserve the no-rounds absence check and all other lens assertions.

## 2. src/test/brief55FreshGate.test.tsx
Case: `Brief 55 fresh cached Top 100 progress reveals fresh cached figures without waiting for an after-mount refetch`

Location: `/dev-server/src/components/courses/top100/Top100Leaderboard.tsx:152:141`

Tool error:
```text
Error: [vitest] No "YOUR_HUNDRED_MIN" export is defined on the "@/features/played/YourHundredBlock" mock. Did you forget to return it from "vi.mock"?
```

Original assertion/source line:
```tsx
if (viewerId && !board.isPlaceholderData && settled(board) && frozenHundred.current === null) frozenHundred.current = (me?.value ?? 0) >= YOUR_HUNDRED_MIN;
```

**Proposed only:** Complete the YourHundredBlock mock by preserving its existing component and adding YOUR_HUNDRED_MIN: 5 (or a full partial mock). Preserve both freshness/readiness assertions unchanged.

## 3. src/test/brief55FreshGate.test.tsx
Case: `Brief 55 fresh cached Top 100 progress holds stale cached figures until the refetch completes`

Location: `/dev-server/src/components/courses/top100/Top100Leaderboard.tsx:152:141`

Tool error:
```text
Error: [vitest] No "YOUR_HUNDRED_MIN" export is defined on the "@/features/played/YourHundredBlock" mock. Did you forget to return it from "vi.mock"?
```

Original assertion/source line:
```tsx
if (viewerId && !board.isPlaceholderData && settled(board) && frozenHundred.current === null) frozenHundred.current = (me?.value ?? 0) >= YOUR_HUNDRED_MIN;
```

**Proposed only:** Same shared mock correction as #2; preserve stale hold and refetch-completion assertions unchanged.

## 4. src/test/brief73Top100OneChart.test.tsx
Case: `Brief 73 — one chart (b) both caption variants end "Tap a course to see why."`

Location: `/dev-server/src/test/brief73Top100OneChart.test.tsx:38:75`

Tool error:
```text
AssertionError: expected undefined to be 'The 10 biggest gaps of the 19, in off…' // Object.is equality
```

Original assertion/source line:
```tsx
expect(capped.container.querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');
```

**Proposed only:** Retarget the two caption selectors to [data-ct118-lead], and expect the full new Global leads for 19 and 8 courses. Preserve the two capped/uncapped render paths and final Tap sentence.

## 5. src/test/courseListCardV2.test.tsx
Case: `Course list V2 conditional content Top 100 order with official reference undefined leads with 900`

Location: `/dev-server/src/test/courseListCardV2.test.tsx:55:78`

Tool error:
```text
AssertionError: expected '8.3' to be '900' // Object.is equality
```

Original assertion/source line:
```tsx
expect(view.container.querySelector('.course-list-figure')?.textContent).toBe(value);
```

**Proposed only:** Change only the undefined-official-reference parameter's expected lead from '900' to '8.3'; retain the 12-reference case and both cases' assertion structure.

## 6. src/test/courseListCardV2.test.tsx
Case: `Course list V2 conditional content Top 100 no rounds suppresses lead, faces and record`

Location: `/dev-server/src/test/courseListCardV2.test.tsx:75:63`

Tool error:
```text
AssertionError: expected <div class="course-list-lead">…(1)</div> to be null
```

Original assertion/source line:
```tsx
expect(view.container.querySelector('.course-list-lead')).toBeNull();
```

**Proposed only:** Retitle the case to describe rated no-rounds content; expect the existing no-rounds node, a present rating lead with 8.3, and absent record. Preserve the fixture and other cases.

## 7. src/test/coursesListPhotoCards.test.tsx
Case: `courses list photo cards — the card body Top 100 replaces its members best-by line and photo height`

Location: `/dev-server/src/test/coursesListPhotoCards.test.tsx:259:40`

Tool error:
```text
AssertionError: expected 'Royal AshdownKent, England8.724 ratin…' to contain '14 members'
```

Original assertion/source line:
```tsx
expect(view.container.textContent).toContain('14 members');
```

**Proposed only:** Change only the Top 100 side-count expectation from '14 members' to '40 rounds' (the fixture's rounds:40); keep record/name/photo assertions unchanged.

## 8. src/test/top100GolfersVersus.test.tsx
Case: `comparison chart 19 caps at 10 in official order and opens all 19`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:66:330`

Tool error:
```text
TestingLibraryElementError: Unable to find an element with the text: The 10 biggest gaps of the 19, in official order. Tap a course to see why.. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.
```

Original assertion/source line:
```tsx
it('19 caps at 10 in official order and opens all 19',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(10);expect(chartRows(rows).map(c=>c.listRank)).toEqual(chartRows(rows).map(c=>c.listRank).sort((a,b)=>a-b));expect(screen.getByText('The 10 biggest gaps of the 19, in official order. Tap a course to see why.')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'SEE ALL 19'}));expect(screen.getByRole('dialog').querySelectorAll('.t100b-crow')).toHaveLength(19);});
```

**Proposed only:** Retarget the capped lead assertion to [data-ct118-lead] and the new full Global lead for 19; retain ten-row cap, official order and opening all nineteen.

## 9. src/test/top100GolfersVersus.test.tsx
Case: `comparison chart 12 shows all without cap or link`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:67:271`

Tool error:
```text
AssertionError: expected undefined to be 'In official order. Tap a course to se…' // Object.is equality
```

Original assertion/source line:
```tsx
it('12 shows all without cap or link',()=>{const {container}=render(<Top100CompareChart rows={rows.slice(0,12)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-crow')).toHaveLength(12);expect(container.querySelector('.t100b-caption')?.textContent).toBe('In official order. Tap a course to see why.');expect(container.querySelector('.t100b-see-all')).toBeNull();});
```

**Proposed only:** Retarget .t100b-caption to [data-ct118-lead] and the new full Global lead for 12; preserve all-twelve and no-See-all assertions.

## 10. src/test/top100GolfersVersus.test.tsx
Case: `comparison chart the key has exactly one item, Official rank`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:70:212`

Tool error:
```text
AssertionError: expected …(2) to have a length of 1 but got 2
```

Original assertion/source line:
```tsx
it('the key has exactly one item, Official rank',()=>{const {container}=render(<Top100CompareChart rows={rows} onOpenCourse={vi.fn()} />);const items=container.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(1);expect(items[0].textContent).toBe('Official rank');expect(items[0].querySelectorAll('.t100b-official')).toHaveLength(1);expect(container.querySelector('.t100b-key .t100b-member')).toBeNull();});
```

**Proposed only:** Retitle the one-item key case; require two key items, Official and Golfers, with the ring and member dot, and no agree item for this fixture.

## 11. src/test/top100GolfersVersus.test.tsx
Case: `one rating away caps the rail at eight`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:78:212`

Tool error:
```text
AssertionError: expected …(11) to have a length of 8 but got 11
```

Original assertion/source line:
```tsx
it('caps the rail at eight',()=>{const {container}=render(<Top100OneRatingAway courses={near} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(8);});
```

**Proposed only:** Retitle the capped rail case to uncapped eligible rail, expect 11 rather than 8; fixture/exclusion rules unchanged.

## 12. src/test/top100GolfersVersus.test.tsx
Case: `Your hundred and active-list identity saved GB&I member has one argument section across placeholder Global and GB&I switches`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:87:334`

Tool error:
```text
AssertionError: expected undefined to be 'The 10 biggest gaps of the 19, in off…' // Object.is equality
```

Original assertion/source line:
```tsx
const check=(list:string,label:string)=>{const sections=container.querySelectorAll('[data-golfers-versus]');expect(sections).toHaveLength(1);expect(sections[0].getAttribute('data-golfers-versus')).toBe(list);expect(sections[0].querySelector('.t100b-sub')).toBeNull();expect(sections[0].querySelector('.t100b-caption')?.textContent).toBe('The 10 biggest gaps of the 19, in official order. Tap a course to see why.');};check('gb-i','GB&I');
```

**Proposed only:** Retarget only the shared caption selector/expectation to [data-ct118-lead] and the full capped lead using the check function's current label; preserve list identity, placeholder and switch assertions.

## 13. src/test/top100GolfersVersus.test.tsx
Case: `option C: full names, the agree mark and the aligned rail the head has no sub-line under the headline`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:95:296`

Tool error:
```text
AssertionError: expected undefined to be 'Golfers put b 1st. The list has it 2n…' // Object.is equality
```

Original assertion/source line:
```tsx
it('the head has no sub-line under the headline',()=>{const {container}=render(<TheArgumentSection rows={mixed} listLabel="GB&I" renderedList="gb-i" onOpenCourse={vi.fn()} />);expect(container.querySelector('.t100b-sub')).toBeNull();expect(container.querySelector('.t100b-title')?.textContent).toBe('Golfers put b 1st. The list has it 2nd.');});
```

**Proposed only:** Retarget .t100b-title to the Head86 title selector .ov48-h2; headline and no-old-sub-line assertions unchanged.

## 14. src/test/top100GolfersVersus.test.tsx
Case: `option C: full names, the agree mark and the aligned rail a row prints the full shortened name and its style never truncates`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:96:365`

Tool error:
```text
AssertionError: expected [ …(3) ] to include 'Royal County Down (Championship)'
```

Original assertion/source line:
```tsx
it('a row prints the full shortened name and its style never truncates',()=>{const long=compareRows([input('Royal County Down Golf Club (Championship)',1,9),input('Parkstone',2,8),input('Tralee',3,7)]);const {container}=render(<Top100CompareChart rows={long} onOpenCourse={vi.fn()} />);expect([...container.querySelectorAll('.t100b-name')].map(n=>n.textContent)).toContain('Royal County Down (Championship)');const rule=cssRule('t100b-name');expect(rule).not.toBe('');expect(rule).not.toContain('text-overflow');expect(rule).not.toContain('white-space:nowrap');});
```

**Proposed only:** Read only each .t100b-name's direct name text (excluding its new rating-count child); preserve full-name and no-truncation CSS assertions.

## 15. src/test/top100GolfersVersus.test.tsx
Case: `option C: full names, the agree mark and the aligned rail "Golfers agree" joins the key only where an agreeing row is on screen`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:100:228`

Tool error:
```text
AssertionError: expected …(2) to have a length of 1 but got 2
```

Original assertion/source line:
```tsx
it('"Golfers agree" joins the key only where an agreeing row is on screen',()=>{const {container}=render(<Top100CompareChart rows={reversed(13)} onOpenCourse={vi.fn()} />);expect(container.querySelectorAll('.t100b-key-item')).toHaveLength(1);fireEvent.click(screen.getByRole('button',{name:'SEE ALL 13'}));const dialog=screen.getByRole('dialog');const items=dialog.querySelectorAll('.t100b-key-item');expect(items).toHaveLength(2);expect(items[1].textContent).toBe('Golfers agree');expect(items[1].querySelector('.t100b-agree')).not.toBeNull();});
```

**Proposed only:** Expect two page key items (Official/Golfers), three sheet key items with Golfers agree at index 2; preserve conditional agreement and agree-mark checks.

## 16. src/test/top100GolfersVersus.test.tsx
Case: `option C: full names, the agree mark and the aligned rail Rate it is pinned to the card bottom so every button lines up`

Location: `/dev-server/src/test/top100GolfersVersus.test.tsx:101:613`

Tool error:
```text
AssertionError: expected 'One rating awayHelp decide where thes…' to contain 'Officially 5th · 1 of 2 ratings'
```

Original assertion/source line:
```tsx
it('Rate it is pinned to the card bottom so every button lines up',()=>{const rail=[{...gbi19[0],id:'q0',name:"Rosapenna Golf Resort - St Patrick's Links",publishedRank:5,ratingCount:1},{...gbi19[0],id:'q1',name:'Parkstone',publishedRank:4,ratingCount:1},{...gbi19[0],id:'q2',name:'Tralee',publishedRank:3,ratingCount:1}];const {container}=render(<Top100OneRatingAway courses={rail} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />);expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(3);expect(container.querySelectorAll('.t100b-rate')).toHaveLength(3);expect(container.textContent).toContain('Officially 5th · 1 of 2 ratings');expect(container.querySelector('.t100b-sub')?.textContent).toBe('3 GB&I courses have one golfer rating. A second puts each into the comparison.');expect(cssRule('t100b-near-rail')).toContain('align-items:stretch');expect(cssRule('t100b-near-card')).toContain('flex-direction:column');expect(cssRule('t100b-near-line')).toContain('margin-bottom:9px');expect(cssRule('t100b-rate')).toContain('margin-top:auto');});
```

**Proposed only:** Assert Officially 5th and 1 of 2 ratings in their separate .t100b-near-line/.t119-pips nodes; retarget the lead to [data-ct118-lead]. Replace only the removed margin-bottom:9px expectation with the new .t119-rate-foot margin-top:auto and padding-top:10px ownership; preserve rail stretch/card column/rate auto/three-card and three-action checks.

## 17. src/test/top100Leaderboard.test.tsx
Case: `page card a guest sees the leader and the member count`

Location: `/dev-server/src/test/top100Leaderboard.test.tsx:84:30`

Tool error:
```text
AssertionError: expected 'Andrew Yetzes leads on 39. 35 members…' to contain 'Who\'s played the most'
```

Original assertion/source line:
```tsx
expect(card.textContent).toContain("Who's played the most");
```

**Proposed only:** Move the title assertion to the Head86 title outside the card; expect the guest card text without the inner title, retaining leader/member figures and three-avatar check.

## 18. src/test/top100Leaderboard.test.tsx
Case: `page card the viewer on the board reads their position of the field`

Location: `/dev-server/src/test/top100Leaderboard.test.tsx:109:87`

Tool error:
```text
AssertionError: expected 'Andrew Yetzes leads on 39. You\'re 4t…' to contain 'Andrew Yetzes leads on 39. You\'re 4t…'
```

Original assertion/source line:
```tsx
expect(screen.getByRole('button', { name: /Who's played the most/ }).textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35.");
```

**Proposed only:** Change only the page-card sentence expectation to Andrew Yetzes leads on 39. You're 4th of 35, 16 behind.; fixture and placement assertions unchanged.

## 19. src/test/top100Leaderboard.test.tsx
Case: `leaderboard sheet opens on the page list, and switching tabs changes the metric but not the page list`

Location: `/dev-server/src/test/top100Leaderboard.test.tsx:148:68`

Tool error:
```text
AssertionError: expected 'Andrew Yetzes leads on 39. You\'re 4t…' to contain 'Andrew Yetzes leads on 39. You\'re 4t…'
```

Original assertion/source line:
```tsx
expect(container.querySelector('.t100b-lb-card')!.textContent).toContain("Andrew Yetzes leads on 39. You're 4th of 35.");
```

**Proposed only:** Change only the final page-card sentence expectation to include , 16 behind; preserve every sheet tab/metric/page-list assertion and all frozen sheet tests.
