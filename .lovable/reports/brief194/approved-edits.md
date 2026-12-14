# Brief 194 — approved corrections to existing tests

Ben approved every listed edit and removal (items 1–53) on 14 Dec 2026, 14:26 UTC, with four changes. The list below is the list as applied; `test-edits.diff` is the exact change and `apply-test-edits.py` + `edits.json` + `removals.json` reproduce it.

## Ben's four changes

1. **Item 12 (cb86 change mark)** — the nowrap check stays. `.ins-chg` carries `white-space: nowrap`, and the case now asserts `/\.ins-chg \{[^}]*white-space: nowrap/` alongside the two colour checks. The case keeps its name.
2. **Item 24 (cb86 "2% minimum, empty at 0, singular count")** — not renamed: removed. `reachPct` was used nowhere else in `src`, so it and its only constant `REACH_MIN_PCT` are deleted with the case, and `reachPct` leaves the test file's import line (one extra edit, listed as its own item).
3. **Item 49 (cb88 whole file, 18 cases)** — removed together with the `InsightsEngagementSection` component. `engagedPct`, `titleKeyOf` and `ENGAGED_BAR_MIN_PCT` had no other user and are deleted. `ratioOf` stays; its four outcomes are covered by `brief194.test.tsx` › "ratioOf keeps its rules: nothing under 20 reached or at 0, half, exact, about" (absent: `ratioOf(5, 19)`, `ratioOf(0, 40)`; more than half: `ratioOf(11, 20)`; exact: `ratioOf(10, 20)`, `ratioOf(5, 20)`; about: `ratioOf(6, 21)`, `ratioOf(4, 65)`), and drawn in the tiles by the §4 tile cases.
4. **Wording no longer shown** — removed from `en` and `en-XA`: the whole `engagementCard` block (21 keys), `golfers.titleMost`, `golfers.titleOneBand`, `followersCard.saw_7/30/90_one/_other` (6), `reviewsCard.title`, `reviewsCard.newNone/newOne/newMany_7/30/90` (9), `funnel.subTopPost`. 40 keys in each file.

   **STOP AND REPORT (two keys kept, tests untouched):** two existing cases still read wording from this list, so those two keys stay in both files:
   - `src/test/brief192.test.tsx` › "Brief 192 §3 and §4 Your golfers › the new title copy exists" — `expect((en as any).business.insights.golfers.titleBiggest).toBe('The biggest group plays off {{band}}');`
   - `src/test/brief192.test.tsx` › "Brief 192 §5 older posts › the new fine print copy exists" — `expect((en as any).business.insights.posts.fineOlder).toBe('Older posts are included when they reached golfers in the last {{days}} days.');`

   **Ben ruled (14 Dec, 14:32 UTC): "Remove tests and wording".** Both cases are deleted from `brief192.test.tsx` and both keys from `en` and `en-XA` (42 keys removed in each file in all). The two `used('posts.fineOlder')` checks elsewhere in that file read calls, not wording, and stay.

The numbering below is regenerated after these changes (54 items: the 53 reviewed plus the import line), so the old item 24 now sits in group D as a removal and later numbers shift by one or two.

---

## A — Same element, restyled to the mock: only the style name the test looks for changes

### 1. `src/test/brief192.test.tsx`

**Test:** Brief 192 §2 visits legend › no posted days: the legend row and the visits item stay, the posts item is absent

**Why:** §0/§3: the legend is restyled to the mock; same elements, new style names.

**Proposed:**

```diff
- expect(c.querySelector('.insights-visits-legend')).not.toBeNull();
- expect(c.querySelector('.insights-visits-legend [data-legend="visits"] .insights-visits-square')).not.toBeNull();
+ expect(c.querySelector('.ins-legend')).not.toBeNull();
+ expect(c.querySelector('.ins-legend [data-legend="visits"] .ins-sq')).not.toBeNull();
- expect(c.querySelector('.insights-visits-ring')).toBeNull();
+ expect(c.querySelector('.ins-rg')).toBeNull();
```

### 2. `src/test/brief192.test.tsx`

**Test:** Brief 192 §2 visits legend › one posted day inside the chart: the posts item is present with its ring

**Why:** §0/§3: as above.

**Proposed:**

```diff
- expect(c.querySelector('.insights-visits-legend [data-legend="posts"] .insights-visits-ring')).not.toBeNull();
+ expect(c.querySelector('.ins-legend [data-legend="posts"] .ins-rg')).not.toBeNull();
```

### 3. `src/test/brief192.test.tsx`

**Test:** Brief 192 §3 and §4 Your golfers › three bands: the kicker and every band row render

**Why:** §0/§5: rows and sub-headings take the shared mock styles.

**Proposed:**

```diff
- expect(c.querySelectorAll('[data-rows="bands"] .insights-audience-row')).toHaveLength(3);
+ expect(c.querySelectorAll('[data-rows="bands"] .ins-hb')).toHaveLength(3);
- expect(c.querySelectorAll('.insights-audience-sub')).toHaveLength(2);
+ expect(c.querySelectorAll('[data-sub-head]')).toHaveLength(2);
```

### 4. `src/test/brief192.test.tsx`

**Test:** Brief 192 §3 and §4 Your golfers › two bands still render their rows

**Why:** §0/§5: as above.

**Proposed:**

```diff
- expect(c.querySelectorAll('[data-rows="bands"] .insights-audience-row')).toHaveLength(2);
+ expect(c.querySelectorAll('[data-rows="bands"] .ins-hb')).toHaveLength(2);
```

### 5. `src/test/brief192.test.tsx`

**Test:** Brief 192 §6 On the course › the kicker is one label with no rounds count

**Why:** §0/§7: the course kicker uses the shared kicker row.

**Proposed:**

```diff
- expect(c.querySelector('.insights-course-kicker')!.children).toHaveLength(1);
+ expect(c.querySelector('[data-card="course"] .insights-visits-kicker')!.children).toHaveLength(1);
```

### 6. `src/test/cb831InsightsPostCount.test.tsx`

**Test:** CB83.1 busiest-day post counts › all 7 cases (shared sentence helper)

**Why:** §0/§3: the busiest line takes the shared plain-line style; one helper line fixes all seven cases (wording unchanged).

**Proposed:**

```diff
- return container.querySelector('.insights-visits-note')?.textContent;
+ return container.querySelector('[data-card="visits"] [data-post-relation]')?.textContent;
```

### 7. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 ready card › regions render in order, Elsewhere last and dim, fills against the largest including Elsewhere

**Why:** §0/§5: rows take the shared bar-row style.

**Proposed:**

```diff
- const rows = [...container.querySelectorAll('[data-rows="regions"] .insights-audience-row')];
+ const rows = [...container.querySelectorAll('[data-rows="regions"] .ins-hb')];
```

### 8. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 ready card › Elsewhere is omitted when 0

**Why:** §0/§5: as above.

**Proposed:**

```diff
- expect(container.querySelectorAll('[data-rows="regions"] .insights-audience-row')).toHaveLength(3);
+ expect(container.querySelectorAll('[data-rows="regions"] .ins-hb')).toHaveLength(3);
```

### 9. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 not_enough and none › not_enough at 0 uses the zero lead and an empty fill

**Why:** §0/§5: progress track takes the mock style.

**Proposed:**

```diff
- expect((container.querySelector('.insights-audience-progress i') as HTMLElement).style.width).toBe('0%');
+ expect((container.querySelector('.ins-ptrack i') as HTMLElement).style.width).toBe('0%');
```

### 10. `src/test/cb85InsightsPosts.test.tsx`

**Test:** CB85 fold › singular counts reach the strings

**Why:** §0/§4: the fold row takes the mock style.

**Proposed:**

```diff
- const m = (await card(container)).querySelector('.insights-posts-more') as HTMLElement;
+ const m = (await card(container)).querySelector('[data-fold]') as HTMLElement;
```

### 11. `src/test/cb85InsightsPosts.test.tsx`

**Test:** CB85 fold › mixed passes n and z; Show / Show fewer; period change collapses

**Why:** §0/§4: as above.

**Proposed:**

```diff
- const m = () => c.querySelector('.insights-posts-more') as HTMLElement;
+ const m = () => c.querySelector('[data-fold]') as HTMLElement;
```

### 12. `src/test/cb86InsightsFollowers.test.tsx`

**Test:** CB86 title › change: +abs under 20, +% from 20, grey fewer, none when equal, nowrap

**Why:** §0: one shared change mark; green/grey now come from its style rule (still #34D399 up, 42% grey down), not an inline colour. Ben, 14 Dec: the nowrap check stays, on the shared mark.

**Proposed:**

```diff
- expect(el!.style.color).toBe(dir === 'up' ? 'rgb(52, 211, 153)' : 'rgba(248, 250, 252, 0.42)');
+ expect(el!.hasAttribute('data-up')).toBe(dir === 'up');
- expect(css).toMatch(/\.insights-followers-change \{[^}]*white-space: nowrap/);
+ expect(css).toMatch(/\.ins-chg \{[^}]*white-space: nowrap/);
+ expect(css).toMatch(/\.ins-chg \{[^}]*color: var\(--team-dim\)/);
+ expect(css).toMatch(/\.ins-chg\[data-up\] \{[^}]*color: var\(--insights-change-up\)/);
```

### 13. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 courses and rank › CB89.1 a parenthesised course name prints only the course

**Why:** §0/§6: course rows take the mock style.

**Proposed:**

```diff
- expect([...c.querySelectorAll('.insights-reviews-course-name')].map(n => n.textContent))
+ expect([...c.querySelectorAll('[data-course] b')].map(n => n.textContent))
```

### 14. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 courses and rank › CB89.1 a name with no brackets prints unchanged

**Why:** §0/§6: as above.

**Proposed:**

```diff
- expect([...c.querySelectorAll('.insights-reviews-course-name')].map(n => n.textContent))
+ expect([...c.querySelectorAll('[data-course] b')].map(n => n.textContent))
```

### 15. `src/test/cb99InsightsCourse.test.tsx`

**Test:** CB99 server rows › multiple courses use shared labels in server order

**Why:** §7: By course is drawn as bar rows.

**Proposed:**

```diff
- it('multiple courses use shared labels in server order', async () => { const c = await ready(setup().container); expect([...c.querySelectorAll('[data-course]')].map(e => e.getAttribute('data-course'))).toEqual(['e', 'w']); expect([...c.querySelectorAll('.insights-course-name')].map(e => e.textContent)).toEqual(['East Course', 'West Course']); });
+ it('multiple courses use shared labels in server order', async () => { const c = await ready(setup().container); expect([...c.querySelectorAll('[data-course]')].map(e => e.getAttribute('data-course'))).toEqual(['e', 'w']); expect([...c.querySelectorAll('[data-courses] [data-label]')].map(e => e.textContent)).toEqual(['East Course', 'West Course']); });
```

### 16. `src/test/cb99InsightsCourse.test.tsx`

**Test:** CB99 empty and period states › zero rounds with last date has short fine print and link

**Why:** §7: the link row is the mock's full-width row (a plain button, so the shared Button is untouched).

**Proposed:**

```diff
- it('zero rounds with last date has short fine print and link', async () => { const c = await ready(setup({ ...base, rounds: 0, last_round: '2026-10-12' }).container); expect(c.querySelector('[data-state="empty"]')).not.toBeNull(); expect(c.querySelector('[data-last-round="2026-10-12"]')).not.toBeNull(); expect(c.querySelector('[data-fine="empty"]')).not.toBeNull(); expect(c.querySelector('[data-total], [data-split], [data-regions], [data-visitors], [data-change]')).toBeNull(); fireEvent.click(c.querySelector('.insights-course-link') as HTMLElement); expect(nav).toHaveBeenCalledWith('/business/b1/course'); });
+ it('zero rounds with last date has short fine print and link', async () => { const c = await ready(setup({ ...base, rounds: 0, last_round: '2026-10-12' }).container); expect(c.querySelector('[data-state="empty"]')).not.toBeNull(); expect(c.querySelector('[data-last-round="2026-10-12"]')).not.toBeNull(); expect(c.querySelector('[data-fine="empty"]')).not.toBeNull(); expect(c.querySelector('[data-total], [data-split], [data-regions], [data-visitors], [data-change]')).toBeNull(); fireEvent.click(c.querySelector('[data-course-link]') as HTMLElement); expect(nav).toHaveBeenCalledWith('/business/b1/course'); });
```

## B — Brief 194 changes the rule or the wording the test encodes

### 17. `src/test/brief192.test.tsx`

**Test:** Brief 192 §1 headline › saw above 0 keeps the saw variant, the opened clause and the top post

**Why:** §1: the top-post clause is removed from the headline.

**Proposed:**

```diff
- it('saw above 0 keeps the saw variant, the opened clause and the top post', () => {
+ it('saw above 0 keeps the saw variant and the opened clause; the top-post clause is gone', () => {
- expect(c.querySelector('[data-top-post]')).not.toBeNull();
+ expect(c.querySelector('[data-top-post]')).toBeNull();
```

### 18. `src/test/brief192.test.tsx`

**Test:** Brief 192 §5 Your posts fine print › a row older than the period adds the second sentence inside the same paragraph

**Why:** §4: "The Brief 192 §5 fine-print sentence (data-fine-older) is removed: the row label replaces it."

**Proposed:**

```diff
- it('a row older than the period adds the second sentence inside the same paragraph', async () => {
+ it('a row older than the period says so on its own row, not in the fine print', async () => {
- const fine = c.querySelector('.insights-posts-fine')!;
- expect(fine.getAttribute('data-fine')).toBe('reached');
- expect(fine.querySelector('[data-fine-older]')).not.toBeNull();
- expect(c.querySelectorAll('[data-fine-older]')).toHaveLength(1);
- expect(last('posts.fineOlder')?.o).toMatchObject({ days: 30 });
+ expect(c.querySelector('[data-fine]')!.getAttribute('data-fine')).toBe('reached');
+ expect(c.querySelector('[data-post-row="b"]')!.hasAttribute('data-older')).toBe(true);
+ expect(c.querySelector('[data-post-row="a"]')!.hasAttribute('data-older')).toBe(false);
+ expect(c.querySelectorAll('[data-fine-older]')).toHaveLength(0);
+ expect(used('posts.fineOlder')).toBe(false);
+ expect(used('posts.olderPost')).toBe(true);
```

### 19. `src/test/brief192.test.tsx`

**Test:** Brief 192 §5 Your posts fine print › the period is the picker: 10 days old is older in a 7-day view

**Why:** §4: as above; the period rule now shows on the row.

**Proposed:**

```diff
- expect(c.querySelector('[data-fine-older]')).not.toBeNull();
- expect(last('posts.fineOlder')?.o).toMatchObject({ days: 7 });
+ expect(c.querySelector('[data-post-row="a"]')!.hasAttribute('data-older')).toBe(true);
+ expect(c.querySelector('[data-fine-older]')).toBeNull();
```

### 20. `src/test/businessHeadingCanon.test.tsx`

**Test:** Brief 12 business heading canon › an Insights panel eyebrow and title sit at canon with the 5px gap

**Why:** §0: "Card title (h3): margin-top 10, 20px/700, line-height 1.25" and "Letter spacing 0 on titles". This departs from the Brief 12 title canon (21px / -0.035em / 1.05, 5px gap) for Insights card titles only; the eyebrow stays at canon.

**Proposed:**

```diff
- it('an Insights panel eyebrow and title sit at canon with the 5px gap', () => {
+ it('an Insights panel eyebrow sits at canon; its title takes the Brief 194 mock values', () => {
- const title = rule(index, '.insights-reviews-title');
- expect(usesVars(title, 'title')).toBe(true);
- expect(title).toMatch(/margin:\s*var\(--section-title-gap,\s*5px\)\s+0\s+0/);
+ const title = rule(index, '.ins-title');
+ expect(title).toMatch(/margin:\s*10px\s+0\s+0/);
+ expect(title).toMatch(/font-size:\s*20px/);
+ expect(title).toMatch(/font-weight:\s*700/);
+ expect(title).toMatch(/line-height:\s*1\.25/);
+ expect(title).toMatch(/letter-spacing:\s*0\s*(;|$)/);
```

### 21. `src/test/cb82InsightsFunnel.test.tsx`

**Test:** CB82 headline › top-post line cuts at 40 characters with …

**Why:** §1: the top-post clause is removed from the headline; the 40-character rule stays tested on its pure helper.

**Proposed:**

```diff
- it('top-post line cuts at 40 characters with …', () => {
+ it('clipPreview cuts at 40 characters with …; the headline no longer prints the top post', () => {
- expect(container.querySelector('[data-top-post]')!.getAttribute('data-top-post')).toBe(`${long.slice(0, 40)}…`);
+ expect(container.querySelector('[data-top-post]')).toBeNull();
+ expect(clipPreview(long)).toBe(`${long.slice(0, 40)}…`);
```

### 22. `src/test/cb82InsightsFunnel.test.tsx`

**Test:** CB82 rows › no visits sub-line at 0

**Why:** §2: Opened now reads "no visits" at 0, so every row keeps a sub-line.

**Proposed:**

```diff
- it('no visits sub-line at 0', () => {
+ it('the opened row keeps its sub-line at 0 visits', () => {
- expect(container.querySelector('[data-row="opened"] [data-sub]')).toBeNull();
+ expect(container.querySelector('[data-row="opened"] [data-sub]')).not.toBeNull();
+ expect(container.querySelectorAll('[data-sub]')).toHaveLength(4);
```

### 23. `src/test/cb85InsightsPosts.test.tsx`

**Test:** CB85 title › nothing posted uses the period key and drops the right kicker

**Why:** §4: no posts and no last post now reads "You haven't posted yet"; the period title is kept for a business that has posted before.

**Proposed:**

```diff
- it('nothing posted uses the period key and drops the right kicker', async () => {
+ it('never posted uses the never title and drops the right kicker', async () => {
- expect(lastCall('titleNothing_7')).toBeTruthy();
+ expect(lastCall('titleNever')).toBeTruthy();
+ expect(lastCall('titleNothing_7')).toBeUndefined();
- expect(c.querySelector('.insights-posts-fine')).toBeNull();
+ expect(c.querySelector('[data-fine]')).toBeNull();
```

### 24. `src/test/cb86InsightsFollowers.test.tsx`

**Test:** CB86 fine print and none state › total 0 shows only kicker and none title

**Why:** §5: the no-followers state adds the second line "Golfers who follow you see your posts in their Clubhouse feed."

**Proposed:**

```diff
- it('total 0 shows only kicker and none title', async () => {
+ it('no followers shows only the kicker, the none title and its line', async () => {
- expect(c.children).toHaveLength(2);
+ expect(c.children).toHaveLength(3);
+ expect(c.querySelector('[data-line="none"]')).not.toBeNull();
```

### 25. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 new-reviews line › 0 / 1 / many for 7, 30 and 90 days (3 cases)

**Why:** §6: the new-reviews sentence sits beside the average with the mock wording ("{n} new in the last {days} days, averaging {avg}."), one key per case with the period passed in.

**Proposed:**

```diff
- expect((await card(a.container)).querySelector(`[data-new="newNone_${days}"]`)).not.toBeNull(); a.unmount();
+ expect((await card(a.container)).querySelector('[data-score-row] [data-new="none"]')).not.toBeNull();
+ expect(last('scoreNewNone')?.o).toMatchObject({ days }); a.unmount();
- expect((await card(b.container)).querySelector(`[data-new="newOne_${days}"]`)).not.toBeNull();
- expect(last(`newOne_${days}`)?.o).toMatchObject({ avg: '9.0' }); b.unmount();
+ expect((await card(b.container)).querySelector('[data-score-row] [data-new="one"]')).not.toBeNull();
+ expect(last('scoreNewOne')?.o).toMatchObject({ avg: '9.0', days }); b.unmount();
- expect((await card(c.container)).querySelector(`[data-new="newMany_${days}"]`)).not.toBeNull();
- expect(last(`newMany_${days}`)?.o).toMatchObject({ n: '4', avg: '8.3' }); c.unmount();
+ expect((await card(c.container)).querySelector('[data-score-row] [data-new="many"]')).not.toBeNull();
+ expect(last('scoreNewMany')?.o).toMatchObject({ n: '4', avg: '8.3', days }); c.unmount();
```

### 26. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 scores › shown from a single review; only non-null rows; width avg×10; white at every score

**Why:** §6: "the fill runs on a 5–10 scale, width (avg − 5) ÷ 5". 9.0 → 80%, 7.5 → 50%. The white-at-every-score checks are unchanged.

**Proposed:**

```diff
- it('shown from a single review; only non-null rows; width avg×10; white at every score', async () => {
+ it('shown from a single review; only non-null rows; width on the 5–10 scale; white at every score', async () => {
- expect(bar(rows[0]).style.width).toBe('90%');
- expect(bar(rows[1]).style.width).toBe('75%');
+ expect(bar(rows[0]).style.width).toBe('80%');
+ expect(bar(rows[1]).style.width).toBe('50%');
```

## C — Brief 194 moves or merges the thing the test looks for

### 27. `src/test/brief192.test.tsx`

**Test:** Brief 192 §3 and §4 Your golfers › (shared card helper)

**Why:** §5: Your golfers is now the Who they are block and has no title; the helper waits for the block.

**Proposed:**

```diff
- await waitFor(() => expect(container.querySelector('[data-title]')).not.toBeNull());
+ await waitFor(() => expect(container.querySelector('[data-block="who"]')).not.toBeNull());
```

### 28. `src/test/brief192.test.tsx`

**Test:** Brief 192 §3 and §4 Your golfers › one band: no Their handicaps kicker or rows; title, tiles, regions and fine print stay

**Why:** §5: no title; sub-headings, rows and fine print take the shared mock styles.

**Proposed:**

```diff
- it('one band: no Their handicaps kicker or rows; title, tiles, regions and fine print stay', async () => {
+ it('one band: no Their handicaps kicker or rows; tiles, regions and fine print stay', async () => {
- expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('one-band');
- expect(c.querySelectorAll('.insights-audience-sub')).toHaveLength(1);
+ expect(c.querySelectorAll('[data-sub-head]')).toHaveLength(1);
- expect(c.querySelectorAll('[data-rows="regions"] .insights-audience-row')).toHaveLength(2);
- expect(c.querySelector('.insights-audience-fine')).not.toBeNull();
+ expect(c.querySelectorAll('[data-rows="regions"] .ins-hb')).toHaveLength(2);
+ expect(c.querySelector('[data-fine="who"]')).not.toBeNull();
```

### 29. `src/test/cb82InsightsFunnel.test.tsx`

**Test:** CB82 page › OVERVIEW card is gone and the other cards still render

**Why:** §3/§10: How they found you is a block inside the visits card.

**Proposed:**

```diff
- expect(container.querySelector('[data-card="sources"]')).not.toBeNull();
+ expect(container.querySelector('[data-card="visits"] [data-block="sources"]')).not.toBeNull();
```

### 30. `src/test/cb83InsightsLoading.test.tsx`

**Test:** CB83 complete snapshots › waits for the insights / funnel / posts read before drawing both cards (3 cases)

**Why:** §3: one card now holds the chart and How they found you.

**Proposed:**

```diff
- it.each(['insights', 'funnel', 'posts'] as const)('waits for the %s read before drawing both cards', async read => {
+ it.each(['insights', 'funnel', 'posts'] as const)('waits for the %s read before drawing the card', async read => {
- await waitFor(() => expect(view.container.querySelectorAll('[data-card]')).toHaveLength(2));
+ await waitFor(() => expect(view.container.querySelectorAll('[data-card]')).toHaveLength(1));
```

### 31. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 ready card › renders the returned bands exactly, in order, with fills against the largest

**Why:** §5/§10: the card is the Who they are block (data-block="who") with no title.

**Proposed:**

```diff
- await waitFor(() => expect(container.querySelector('[data-card="audience"]')).not.toBeNull());
- expect(container.querySelector('[data-card="audience"]')!.getAttribute('data-state')).toBe('ready');
- expect(container.querySelector('[data-title]')!.getAttribute('data-title')).toBe('biggest');
- expect(container.querySelector('[data-title]')!.getAttribute('data-band')).toBe('Plus to 12');
- const rows = [...container.querySelectorAll('[data-rows="bands"] .insights-audience-row')];
+ await waitFor(() => expect(container.querySelector('[data-block="who"]')).not.toBeNull());
+ expect(container.querySelector('[data-block="who"]')!.getAttribute('data-state')).toBe('ready');
+ expect(container.querySelector('[data-title]')).toBeNull();
+ const rows = [...container.querySelectorAll('[data-rows="bands"] .ins-hb')];
```

### 32. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 ready card › the whole regions block is absent when elsewhere is null

**Why:** §5/§10: block, not card.

**Proposed:**

```diff
- await waitFor(() => expect(container.querySelector('[data-card="audience"]')).not.toBeNull());
+ await waitFor(() => expect(container.querySelector('[data-block="who"]')).not.toBeNull());
```

### 33. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 not_enough and none › not_enough renders the inset, the lead variant and the progress fill

**Why:** §5: not_enough is the wait panel with no title.

**Proposed:**

```diff
- expect(container.querySelector('[data-title]')!.getAttribute('data-title')).toBe('not-enough');
- expect(container.querySelector('.insights-audience-wait')!.getAttribute('data-with-handicap')).toBe('6');
- expect((container.querySelector('.insights-audience-progress i') as HTMLElement).style.width).toBe('60%');
+ expect(container.querySelector('[data-title]')).toBeNull();
+ expect(container.querySelector('.ins-wait')!.getAttribute('data-with-handicap')).toBe('6');
+ expect((container.querySelector('.ins-ptrack i') as HTMLElement).style.width).toBe('60%');
```

### 34. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 page › (shared rpc fixture)

**Why:** §5: Who they are sits inside Your followers, which draws it only when the business has followers; the page fixture needs a followers read.

**Proposed:**

```diff
+ if (name === 'get_business_followers') return Promise.resolve({ data: { total: 94, followers: 94, new: 1, prev: 1 }, error: null });
```

### 35. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 page › the old "Who's viewing you" card is gone; the other cards still render

**Why:** §0/§5: Your golfers is no longer a card of its own.

**Proposed:**

```diff
- await waitFor(() => expect(container.querySelector('[data-card="audience"]')).not.toBeNull());
- expect(container.querySelector('[data-card="audience"]')!.getAttribute('data-state')).toBe('ready');
+ await waitFor(() => expect(container.querySelector('[data-card="followers"] [data-block="who"]')).not.toBeNull());
+ expect(container.querySelector('[data-block="who"]')!.getAttribute('data-state')).toBe('ready');
+ expect(container.querySelector('[data-card="audience"]')).toBeNull();
```

### 36. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 page › the card does not refetch when the 7/30/90 picker changes

**Why:** §5/§10: block, not card.

**Proposed:**

```diff
- await waitFor(() => expect(container.querySelector('[data-card="audience"]')).not.toBeNull());
+ await waitFor(() => expect(container.querySelector('[data-block="who"]')).not.toBeNull());
```

### 37. `src/test/cb85InsightsPosts.test.tsx`

**Test:** CB85 data › query key includes the period; previous data kept during a switch

**Why:** §4: the card now also reads engagement and followers for its tiles; the fixture held back every 7-day read and released the wrong one. It now holds back only the post-reach read.

**Proposed:**

```diff
- rpc.mockImplementation((_n: string, args: { p_days: number }) => args.p_days === 7
+ rpc.mockImplementation((name: string, args: { p_days: number }) => name !== 'get_business_post_reach' ? Promise.resolve({ data: {}, error: null }) : args.p_days === 7
```

### 38. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 courses and rank › one ranked course → rank lead

**Why:** §6: the rank is its own line under the score row.

**Proposed:**

```diff
- expect(c.querySelector('[data-rank="yes"]')).not.toBeNull();
+ expect(c.querySelector('[data-rank-line]')).not.toBeNull();
```

### 39. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 courses and rank › one unranked course → no rank part

**Why:** §6: as above; unranked draws no rank line.

**Proposed:**

```diff
- expect(c.querySelector('[data-rank="no"]')).not.toBeNull();
+ expect(c.querySelector('[data-rank-line]')).toBeNull();
```

### 40. `src/test/cb89InsightsReviews.test.tsx`

**Test:** CB89 page › Reviews & reputation gone; sections 1–6 and REVIEWS render, reviews last

**Why:** §0: the Engagement card is gone; Reviews still follows Your posts.

**Proposed:**

```diff
- it('Reviews & reputation gone; sections 1–6 and REVIEWS render, reviews last', async () => {
+ it('Reviews & reputation gone; the remaining sections and REVIEWS render, reviews after posts', async () => {
- await waitFor(() => expect(container.querySelector('[data-card="engagement"]')).not.toBeNull());
- const eng = container.querySelector('[data-card="engagement"]')!;
- expect(eng.compareDocumentPosition(container.querySelector('[data-card="reviews"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
+ expect(container.querySelector('[data-card="engagement"]')).toBeNull();
+ const posts = container.querySelector('[data-card="posts"]')!;
+ expect(posts.compareDocumentPosition(container.querySelector('[data-card="reviews"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
```

### 41. `src/test/cb99InsightsCourse.test.tsx`

**Test:** CB99 empty and period states › course card follows Reviews; sections one to seven still settle

**Why:** §0: Your golfers and Engagement are no longer cards of their own.

**Proposed:**

```diff
- it('course card follows Reviews; sections one to seven still settle', async () => {
+ it('course card follows Reviews; the remaining sections still settle', async () => {
- for (const selector of ['[data-section="insights-funnel"]', ...['visits', 'audience', 'followers', 'posts', 'engagement', 'reviews', 'course'].map(s => `[data-card="${s}"]`)]) await waitFor(() => expect(v.container.querySelector(selector)).not.toBeNull());
+ for (const selector of ['[data-section="insights-funnel"]', ...['visits', 'posts', 'followers', 'reviews', 'course'].map(s => `[data-card="${s}"]`)]) await waitFor(() => expect(v.container.querySelector(selector)).not.toBeNull());
```

### 42. `src/test/brief18EyebrowInk.test.tsx`

**Test:** Brief 18 eyebrow ink › (site count)

**Why:** §0/§7: one listed site (the course kicker rule) no longer exists.

**Proposed:**

```diff
- expect(sites).toHaveLength(91);
+ expect(sites).toHaveLength(90);
```

## D — Removals: the thing the test covers no longer exists

### 43. `src/test/brief192.test.tsx`

**Test:** Brief 192 §3 and §4 Your golfers › 29/26/18/7 of 80 is the biggest group, not most; 30/10/5 of 45 is most; exactly half (13 of 26) is the biggest group; one more than half (14 of 27) is most

**Why:** §5: "The old Most play off… / biggest group title is not shown." The title these four cases test no longer exists.

**Proposed:** remove.

```ts
  it('29/26/18/7 of 80 is the biggest group, not most', async () => {
    const c = await card(audience([b(0, 0, 29), b(1, 1, 26), b(2, 2, 18), b(3, 3, 7)], 80));
    const title = c.querySelector('[data-title]')!;
    expect(title.getAttribute('data-title')).toBe('biggest');
    expect(title.getAttribute('data-band')).toBe('Plus to 5');
    expect(last('golfers.titleBiggest')?.o).toMatchObject({ band: 'plus to 5' });
    expect(used('golfers.titleMost')).toBe(false);
  });
  it('30/10/5 of 45 is most', async () => {
    const c = await card(audience([b(0, 0, 30), b(1, 1, 10), b(2, 3, 5)], 45));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('most');
    expect(last('golfers.titleMost')?.o).toMatchObject({ band: 'plus to 5' });
    expect(used('golfers.titleBiggest')).toBe(false);
  });
  it('exactly half (13 of 26) is the biggest group', async () => {
    const c = await card(audience([b(0, 1, 13), b(2, 2, 8), b(3, 3, 5)], 26));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('biggest');
    expect(c.querySelector('[data-title]')!.getAttribute('data-band')).toBe('Plus to 12');
  });
  it('one more than half (14 of 27) is most', async () => {
    const c = await card(audience([b(0, 1, 14), b(2, 2, 8), b(3, 3, 5)], 27));
    expect(c.querySelector('[data-title]')!.getAttribute('data-title')).toBe('most');
  });
```

### 44. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 ready card › one band only switches the title to the one-band variant

**Why:** §5: the title no longer exists, so there is no one-band title variant. (One band drawing no bands block stays covered by brief192 and brief194.)

**Proposed:** remove.

```ts
  it('one band only switches the title to the one-band variant', async () => {
    const { container } = renderCard(audience({ bands: [{ from: 0, to: 3, count: 26 }] }));
    await waitFor(() => expect(container.querySelector('[data-title]')).not.toBeNull());
    expect(container.querySelector('[data-title]')!.getAttribute('data-title')).toBe('one-band');
  });
```

### 45. `src/test/cb86InsightsFollowers.test.tsx`

**Test:** CB86 inset › reached of followers with bar width

**Why:** §4/§5: the followers-who-saw-a-post inset moved to a tile in Your posts (covered in brief194 §4).

**Proposed:** remove.

```ts
  it('reached of followers with bar width', async () => {
    const { container } = renderCard(base);
    const c = await card(container);
    expect(c.querySelector('[data-reached]')!.getAttribute('data-reached')).toBe('40');
    expect(last('of')?.o).toMatchObject({ n: '100' });
    expect((c.querySelector('[data-bar]') as HTMLElement).style.width).toBe('40%');
    expect(last('saw_30')?.o).toMatchObject({ count: 100 });
  });
```

### 46. `src/test/cb86InsightsFollowers.test.tsx`

**Test:** CB86 inset › 2% minimum, empty at 0, singular count

**Why:** §4/§5: the inset no longer exists. Ben, 14 Dec: remove the case rather than rename it; reachPct is used nowhere else in src, so it is deleted with the case.

**Proposed:** remove.

```ts
  it('2% minimum, empty at 0, singular count', async () => {
    expect(reachPct(1, 1000)).toBe(2);
    expect(reachPct(0, 100)).toBe(0);
    const { container } = renderCard({ ...base, followers: 1, reached: 0 });
    const c = await card(container);
    expect((c.querySelector('[data-bar]') as HTMLElement).style.width).toBe('0%');
    expect(last('saw_30')?.o).toMatchObject({ count: 1 });
    const en = JSON.parse(fs.readFileSync('src/locales/en/common.json', 'utf8')).business.insights.followersCard;
    expect(en.saw_30_one.startsWith('follower saw')).toBe(true);
  });
```

### 47. `src/test/cb86InsightsFollowers.test.tsx`

**Test:** CB86 (import line)

**Why:** Ben, 14 Dec (item 24): reachPct is deleted with its case, so its import goes.

**Proposed:**

```diff
- import { InsightsFollowersSection, reachPct, lastFollowKind } from '@/components/business/insights/InsightsFollowersSection';
+ import { InsightsFollowersSection, lastFollowKind } from '@/components/business/insights/InsightsFollowersSection';
```

### 48. `src/test/cb86InsightsFollowers.test.tsx`

**Test:** CB86 inset › absent when has_posts is false or followers is 0

**Why:** §4/§5: the inset no longer exists, so "absent when…" passes without testing anything.

**Proposed:** remove.

```ts
  it('absent when has_posts is false or followers is 0', async () => {
    let r = renderCard({ ...base, has_posts: false });
    expect((await card(r.container)).querySelector('[data-inset]')).toBeNull(); r.unmount();
    r = renderCard({ ...base, followers: 0, reached: 0 });
    expect((await card(r.container)).querySelector('[data-inset]')).toBeNull();
  });
```

### 49. `src/test/fixtures/brief18EyebrowSites.json`

**Test:** Brief 18 eyebrow ink › every Part 1 eyebrow declaration computes to rgb(248, 250, 252) (site list)

**Why:** §0/§7: On the course now uses the shared kicker row (already listed twice above it), so its own kicker rule is gone. The site list drops from 91 to 90.

**Proposed:** remove.

```ts
  {
    "file": "src/index.css",
    "selector": ".insights-course-kicker"
  },
```

### 50. `src/test/cb88InsightsEngagement.test.tsx` (whole file, 18 cases)

**Why:** §0: "The page no longer renders InsightsEngagementSection … as cards of their own: their content moves into §4." Every case draws that card. Two fail today (the title change mark's style rule is gone; the page case waits for a card that no longer draws); the other 16 pass only because the unused component is still in the code.

**Proposed:** remove the file, and with it the unused `InsightsEngagementSection` component (its pure rules `ratioOf`, `engagedPct`, `titleKeyOf` stay).

## E — Not failing, but would pass without testing anything (listed so nothing is silently hollow)

### 51. `src/test/cb83InsightsVisits.test.tsx`

**Test:** CB83 … › no sources card when the funnel has no visits

**Why:** Passes today but no longer tests anything: the sources card became a block (§3/§10).

**Proposed:**

```diff
- it('no sources card when the funnel has no visits', () => expect(cards([{ source: 'search', count: 3 }], 0).container.querySelector('[data-card="sources"]')).toBeNull());
+ it('no sources block when the funnel has no visits', () => expect(cards([{ source: 'search', count: 3 }], 0).container.querySelector('[data-block="sources"]')).toBeNull());
```

### 52. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 not_enough and none › none renders no card

**Why:** Passes today but no longer tests anything (§5/§10).

**Proposed:**

```diff
- expect(container.querySelector('[data-card="audience"]')).toBeNull();
+ expect(container.querySelector('[data-block="who"]')).toBeNull();
```

### 53. `src/test/cb84InsightsAudience.test.tsx`

**Test:** CB84 not_enough and none › a failed read renders no card

**Why:** Passes today but no longer tests anything (§5/§10).

**Proposed:**

```diff
- expect(container.querySelector('[data-card="audience"]')).toBeNull();
+ expect(container.querySelector('[data-block="who"]')).toBeNull();
```

### 54. `src/test/cb85InsightsPosts.test.tsx`

**Test:** CB85 fold › no line at four rows

**Why:** Passes today but no longer tests anything: the fold row took the mock style (§0/§4).

**Proposed:**

```diff
- expect((await card(container)).querySelector('.insights-posts-more')).toBeNull();
+ expect((await card(container)).querySelector('[data-fold]')).toBeNull();
```

## Also for your eye (not test changes)

- The period chips are now drawn on this page to the mock, as you ruled; the shared chips are untouched.
- The header's bottom edge is the shared header's own (10% white); the mock shows 8%. Left as is, because the shared header must not change for this page.
- No-access and not-found screens are unchanged, as §9 says; the mock's state 16 shows chips and a white pill there.
- "1 follows you" is used for exactly one follower (the brief gives only "{n} follow you").
- Your posts tiles: if only the engagement read fails, the followers tile alone shows; nothing shows until the engagement read settles.
- Wording no longer shown anywhere but still in the wording file (not deleted): the Engagement card's lines, the Your golfers titles, the followers "saw at least one of your posts" lines, the reviews "Golfers rate…" title and per-period new-review lines, the top-post headline clause and the older-posts fine print. Say if you want them removed.

## What stays untouched

Every other existing test. If you would rather keep any removed case in another form, say which and I will propose it.
