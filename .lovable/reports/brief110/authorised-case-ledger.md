# Brief 110 — exact authorised existing-case ledger

Baseline source: `d6892bb3aa` (the stopped draft; existing tests unchanged from Brief 109). Every old case is named below and its old assertion block is quoted verbatim. No case is deleted. All seven expected counts remain 38/20/19/16/22/37/16; they have not yet been rerun.

## Case 1. `src/test/cb112BusinessHero.test.tsx` — CB112 shared hero on the non-club page renders the shared hero; old hero, bio block and action rows are absent

The exact approved proposal is applied: Replace the non-club ClubProfileHero assertions with data-biz110-hero, ProfileCoverBand identity, pf98 bio/actions and the new kicker. Preserve the contact-handler and no-legacy-controls checks.

Old assertion block (verbatim):

```tsx
  it('renders the shared hero; old hero, bio block and action rows are absent', async () => {
    state.business = fixture({ website: 'x.com', phone: '1', primary_action: 'website' });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-profile-subline]')).toBeNull();
    expect(container.querySelector('[data-tee-soon]')).toBeNull();
    expect(screen.queryByRole('button', { name: /read more/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Message /i })).toBeNull();
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    expect(within(hero).queryByRole('button', { name: 'Call' })).toBeNull();
    const calls = screen.getAllByRole('button', { name: /^Call/ });
    expect(calls).toHaveLength(1);
    expect(calls[0].closest('[data-club-visiting]')).not.toBeNull();
    expect(container.querySelector('[data-club-about]')!.textContent).toBe('A long bio about the inn.');
    expect(container.querySelector('[data-club-place]')!.textContent).toBe('Hotel · London');
  });
```

## Case 2. `src/test/cb112BusinessHero.test.tsx` — CB112 category word and place line neither word nor place renders no line

The exact approved proposal is applied: Assert the non-club hero exists and its kicker has no content when both category word and place are absent; stop targeting data-club-hero/data-club-place.

Old assertion block (verbatim):

```tsx
  it('neither word nor place renders no line', async () => {
    state.business = fixture({ category: 'Other', city: null, country: null });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-club-place]')).toBeNull();
  });
```

## Case 3. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules hotel with a booking link: Book a stay with arrow opens it

The exact approved proposal is applied: Target data-biz110-hero and data-biz110-action="business"; assert the ↗ glyph rather than the old data-arrow marker. Use a signed-in viewer for the existing external-action assertion, and retain a separate signed-out sign-in check.

Old assertion block (verbatim):

```tsx
  it('hotel with a booking link: Book a stay with arrow opens it', async () => {
    state.business = fixture({ booking_url: 'https://stay.example' });
    const { container } = renderPage();
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    const btn = within(hero).getByRole('button', { name: 'Book a stay' });
    expect(btn.querySelector('[data-arrow]')).not.toBeNull();
    fireEvent.click(btn);
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example');
    expect(container.querySelector('[data-soon-tag]')).toBeNull();
  });
```

## Case 4. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules academy without a link: Book a lesson + Soon toasts

The exact approved proposal is applied: Target the new hero/business action; replace the removed Soon tag assertion with absence of ↗. Use a signed-in fixture to retain the same lesson-coming-soon toast assertion.

Old assertion block (verbatim):

```tsx
  it('academy without a link: Book a lesson + Soon toasts', async () => {
    state.business = fixture({ category: 'Golf Academy' });
    const { container } = renderPage();
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    const btn = within(hero).getByRole('button', { name: /Book a lesson/ });
    expect(btn.querySelector('[data-soon-tag]')).not.toBeNull();
    fireEvent.click(btn);
    expect(toast).toHaveBeenCalledWith('Lesson booking is coming soon.');
    expect(openExternalUrl).not.toHaveBeenCalled();
  });
```

## Case 5. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules brand with primary website: Website + arrow; none renders no second pill

The exact approved proposal is applied: Target the new hero, business action and ↗ glyph; retain the absence check when no business action is available.

Old assertion block (verbatim):

```tsx
  it('brand with primary website: Website + arrow; none renders no second pill', async () => {
    state.business = fixture({ category: 'Brand / Manufacturer', website: 'brand.com', primary_action: 'website' });
    const r = renderPage();
    const hero = r.container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    const btn = within(hero).getByRole('button', { name: 'Website' });
    expect(btn.querySelector('[data-arrow]')).not.toBeNull();
    r.unmount();
    state.business = fixture({ category: 'Creator' });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-second-pill]')).toBeNull();
  });
```

## Case 6. `src/test/cb112BusinessHero.test.tsx` — CB112 team row Insights white with Post and Edit; no Follow, Message or Your courses

The exact approved proposal is applied: Assert the team action order Insights/Post/Edit/More, pf98 solid Insights, text Post/Edit cells, no Follow/business action/Message and unchanged Insights navigation.

Old assertion block (verbatim):

```tsx
  it('Insights white with Post and Edit; no Follow, Message or Your courses', async () => {
    state.membership = { role: 'owner', canViewInsights: true, canManage: true };
    state.business = fixture();
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-actions="team"]')).not.toBeNull());
    const ins = container.querySelector('[data-insights-pill]') as HTMLElement;
    expect(ins.style.background).toBe('rgb(248, 250, 252)');
    const row = Array.from(container.querySelectorAll('[data-club-actions] button'));
    expect(row).toHaveLength(3);
    expect(row[0]).toBe(ins);
    expect(row[1].querySelector('svg.lucide-plus')).not.toBeNull();
    expect(row[2].querySelector('svg.lucide-pencil')).not.toBeNull();
    expect(row.some((b) => /Your courses|Follow/.test(b.textContent || ''))).toBe(false);
    expect(container.querySelector('[data-club-actions] svg.lucide-message-circle')).toBeNull();
    fireEvent.click(ins);
    await waitFor(() => expect(container.querySelector('[data-loc="/business/b1/insights"]')).not.toBeNull());
  });
```

## Case 7. `src/test/cb112BusinessHero.test.tsx` — CB112 team row an editor without insights sees the Post and Edit circles alone

The exact approved proposal is applied: Assert Post/Edit/More text cells, no Insights/Follow/business action; retire the two-circle/icon-only expectation.

Old assertion block (verbatim):

```tsx
  it('an editor without insights sees the Post and Edit circles alone', async () => {
    state.membership = { role: 'editor', canViewInsights: false, canManage: false };
    state.business = fixture();
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-actions="team"]')).not.toBeNull());
    expect(container.querySelector('[data-insights-pill]')).toBeNull();
    const row = Array.from(container.querySelectorAll('[data-club-actions] button'));
    expect(row).toHaveLength(2);
    expect(row[0].querySelector('svg.lucide-plus')).not.toBeNull();
    expect(row[1].querySelector('svg.lucide-pencil')).not.toBeNull();
  });
```

## Case 8. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip hotel with 6 near and 1 Top 100 still shows Followers · Posts only

The exact approved proposal is applied: Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

Old assertion block (verbatim):

```tsx
  it('hotel with 6 near and 1 Top 100 still shows Followers · Posts only', async () => {
    Object.assign(state, { business: fixture({ lat: 51.4, lng: 0.01 }), nearby: { coursesNear: 6, top100Near: 1 }, followers: 212, posts: 9 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(container)).toEqual(['followers', 'posts']);
    expect(container.querySelector('[data-cell="coursesNear"]')).toBeNull();
    expect(container.querySelector('[data-cell="followers"]')!.tagName).toBe('BUTTON');
  });
```

## Case 9. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip no pin shows Followers · Posts; zero values give no strip

The exact approved proposal is applied: Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

Old assertion block (verbatim):

```tsx
  it('no pin shows Followers · Posts; zero values give no strip', async () => {
    Object.assign(state, { business: fixture(), nearby: undefined, followers: 3, posts: 2 });
    const r = renderPage();
    await waitFor(() => expect(r.container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(r.container)).toEqual(['followers', 'posts']);
    r.unmount();
    Object.assign(state, { business: fixture({ category: 'Creator' }), followers: 0, posts: 0 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-club-strip]')).toBeNull();
  });
```

## Case 10. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip Followers tap navigates; Posts tap scrolls to From {name}

The exact approved proposal is applied: Move both taps from data-cell to data-biz110-stat; keep the exact followers route and scrollToBusinessFeed destination assertions.

Old assertion block (verbatim):

```tsx
  it('Followers tap navigates; Posts tap scrolls to From {name}', async () => {
    Object.assign(state, { business: fixture({ category: 'Creator' }), followers: 3, posts: 2 });
    const r = renderPage();
    await waitFor(() => expect(r.container.querySelector('[data-club-feed]')).not.toBeNull());
    expect(r.container.querySelector('[data-business-tabs]')).toBeNull();
    Element.prototype.scrollTo = vi.fn() as never;
    const spy = vi.spyOn(document, 'querySelector');
    fireEvent.click(r.container.querySelector('[data-cell="posts"]')!);
    expect(spy).toHaveBeenCalledWith('[data-club-feed]');
    spy.mockRestore();
    fireEvent.click(r.container.querySelector('[data-cell="followers"]')!);
    await waitFor(() => expect(r.container.querySelector('[data-loc="/business/fairway/followers"]')).not.toBeNull());
  });
```

## Case 11. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement Follow + Message with no second pill puts 1–2 figures beside, inside the action row

The exact approved proposal is applied: Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

Old assertion block (verbatim):

```tsx
  it('Follow + Message with no second pill puts 1–2 figures beside, inside the action row', async () => {
    Object.assign(state, { business: fixture({ category: 'Creator' }), followers: 48, posts: 7 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    const s = strip(container)!;
    expect(s.getAttribute('data-strip-placement')).toBe('beside');
    expect(s.closest('[data-club-actions]')).not.toBeNull();
    expect(s.style.marginLeft).toBe('auto');
    expect(s.style.gap).toBe('14px');
  });
```

## Case 12. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement a second pill puts the figures underneath

The exact approved proposal is applied: Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

Old assertion block (verbatim):

```tsx
  it('a second pill puts the figures underneath', async () => {
    Object.assign(state, { business: fixture({ booking_url: 'https://stay.example' }), followers: 2, posts: 5 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-second-pill]')).not.toBeNull());
    const s = strip(container)!;
    expect(s.getAttribute('data-strip-placement')).toBe('below');
    expect(s.closest('[data-club-actions]')).toBeNull();
    expect(s.style.gap).toBe('28px');
    expect(s.style.margin).toBe('16px 20px 0px');
  });
```

## Case 13. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement the coach strip caps at three keys, below

The exact approved proposal is applied: Replace the strip expectation with the three tiles Golfers/Avg change/Posts, plus followers-only social line; retain both coaching scroll targets.

Old assertion block (verbatim):

```tsx
  it('the coach strip caps at three keys, below', async () => {
    Object.assign(coachState, { data: { coached: 12, n: 12, avg_change: -2.4 }, isSuccess: true, isError: false });
    Object.assign(state, { business: fixture({ category: 'Coach / Instructor' }), followers: 3, posts: 2 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(container)).toEqual(['coached', 'avgChange', 'followers']);
    expect(strip(container)!.getAttribute('data-strip-placement')).toBe('below');
  });
```

Follow-up ruling (10:39 UTC, 6 December 2026): Ben approved correcting only the spied selector in the authorised case-13 rewrite because canonical `scrollToCoachResults` queries `[data-coach-results]`. Both clicks, the expected two calls, the case name and all 38 cases are retained; no APP change is authorised or made.

Superseded assertion from the first authorised rewrite (verbatim):

```tsx
    expect(spy.mock.calls.filter(([selector]) => selector === '[data-coaching]')).toHaveLength(2);
```

Approved replacement (verbatim):

```tsx
    expect(spy.mock.calls.filter(([selector]) => selector === '[data-coach-results]')).toHaveLength(2);
```

## Case 14. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement coach results without avg change show followers and posts, below

The exact approved proposal is applied: Assert no coaching tiles for coached=0 and the followers/posts social line; retire the old below-strip placement check.

Old assertion block (verbatim):

```tsx
  it('coach results without avg change show followers and posts, below', async () => {
    Object.assign(coachState, { data: { coached: 0, n: 0, avg_change: null }, isSuccess: true, isError: false });
    Object.assign(state, { business: fixture({ category: 'Coach / Instructor' }), followers: 5, posts: 3 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(container)).toEqual(['followers', 'posts']);
    expect(strip(container)!.getAttribute('data-strip-placement')).toBe('below');
  });
```

## Case 15. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states A: nearby played with faces (up to three)

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('A: nearby played with faces (up to three)', async () => {
    nearby6(); golfers(4);
    db.batch = [{ course_id: 'c0', your_rounds: 3, your_best: 78 }, { course_id: 'c1', your_rounds: 0, your_best: null }];
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).not.toBeNull();
    expect(container.querySelectorAll('[data-face]')).toHaveLength(3);
    expect(db.calls.filter(([n]) => n === 'get_course_stats_batch')).toEqual([['get_course_stats_batch', { p_course_ids: ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'] }]]);
    expect((card(container)!.querySelector('.club-you-kicker') as HTMLElement).style.textOverflow).toBe('ellipsis');
  });
```

## Case 16. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states B: nothing played but followed golfers → card, no second sentence

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('B: nothing played but followed golfers → card, no second sentence', async () => {
    nearby6(); golfers(1);
    db.batch = [{ course_id: 'c0', your_rounds: 0, your_best: null }];
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).toBeNull();
    expect(container.querySelectorAll('[data-face]')).toHaveLength(1);
  });
```

## Case 17. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: other category, F ≥ 3 with average and faces row

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('C: other category, F ≥ 3 with average and faces row', async () => {
    golfers(3); db.hcp = [{ user_id: 'g0', handicap_index: 10 }, { user_id: 'g1', handicap_index: 12 }, { user_id: 'g2', handicap_index: 14 }];
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).not.toBeNull();
    expect(container.querySelector('[data-club-you-faces]')).not.toBeNull();
    expect(db.calls.some(([n]) => n === 'get_nearby_courses')).toBe(false);
  });
```

## Case 18. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: average hidden with only two handicaps

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('C: average hidden with only two handicaps', async () => {
    golfers(3); db.hcp = [{ user_id: 'g0', handicap_index: 10 }, { user_id: 'g1', handicap_index: 12 }];
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).toBeNull();
  });
```

## Case 19. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states D: F = 1 or 2 → title only, no faces row

Section 3 now draws golfer rows at F=1 or 2, with indexes only when returned; renamed to "D: F = 1 or 2 → golfer rows, index only when returned".

Old assertion block (verbatim):

```tsx
  it('D: F = 1 or 2 → title only, no faces row', async () => {
    golfers(2);
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(container.querySelector('[data-club-you-faces]')).toBeNull();
  });
```

## Case 20. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states a failed batch drops the nearby sentences and keeps the faces logic

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('a failed batch drops the nearby sentences and keeps the faces logic', async () => {
    nearby6(); golfers(1); db.batchError = { message: 'down' };
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(container.querySelector('[data-club-you-faces]')).toBeNull();
  });
```

## Case 21. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the circle read uses fetchCircleIds, then personal follows of this business

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('the circle read uses fetchCircleIds, then personal follows of this business', async () => {
    golfers(1);
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(fetchCircleIds).toHaveBeenCalledWith('me');
    expect(db.followFilters).toEqual(expect.arrayContaining([
      ['following_actor_type', 'business'], ['following_actor_id', 'b2'], ['follower_actor_type', 'personal'], ['follower_actor_id', ['g0']],
    ]));
  });
```

## Case 22. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the nearby read shares the hero key

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('the nearby read shares the hero key', async () => {
    nearby6(); golfers(1); db.batch = [];
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(qc.getQueryData([...nearbyCountsKey(51.4, 0.01)])).toMatchObject({ coursesNear: 6 });
    expect(db.calls.filter(([n]) => n === 'get_nearby_courses')).toHaveLength(1);
  });
```

## Case 23. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet first four nearest first; All row above 4 with N matching the hero; sheet lists all; row opens course

Section 4 shows three nearest rows; renamed to "first three nearest first; All row above 3 with N matching the hero; sheet lists all; row opens course"; count/sheet/route checks retained.

Old assertion block (verbatim):

```tsx
  it('first four nearest first; All row above 4 with N matching the hero; sheet lists all; row opens course', async () => {
    nearbyN(6);
    const { container } = mount(hotel);
    await waitFor(() => expect(card()).not.toBeNull());
    expect(Array.from(card()!.querySelectorAll('[data-nearby-row]')).map((e) => e.getAttribute('data-nearby-row'))).toEqual(['c0', 'c1', 'c2', 'c3']);
    const all = card()!.querySelector('[data-nearby-all]')!;
    expect(all.getAttribute('data-nearby-all')).toBe(container.querySelector('[data-hero-n]')!.textContent);
    expect(container.querySelector('[data-hero-n]')!.textContent).toBe('6');
    fireEvent.click(all);
    await waitFor(() => expect(document.querySelector('[data-nearby-sheet]')).not.toBeNull());
    const sheetRows = document.querySelectorAll('[data-nearby-sheet] [data-nearby-row]');
    expect(sheetRows).toHaveLength(6);
    fireEvent.click(sheetRows[5]);
    await waitFor(() => expect(container.querySelector('[data-loc]')!.textContent).toBe('/courses/c5'));
  });
```

## Case 24. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet no All row at exactly 4

Section 4 shows All above three; renamed to "All row present at exactly 4", with the exactly-three no-All boundary added only to businessProfile110.

Old assertion block (verbatim):

```tsx
  it('no All row at exactly 4', async () => {
    nearbyN(4);
    mount(hotel);
    await waitFor(() => expect(card()).not.toBeNull());
    expect(card()!.querySelector('[data-nearby-all]')).toBeNull();
  });
```

## Case 25. `src/test/cb114BusinessNearby.test.tsx` — CB114 rating column and Top 100 chip rating with review_count ≥ 1 in INK, absent at 0

The exact approved proposal is applied: Keep rating value 8.2 and absent-at-zero assertions; replace the raw inline rgb assertion with the semantic biz110 ink token/CSS ownership check.

Old assertion block (verbatim):

```tsx
  it('rating with review_count ≥ 1 in INK, absent at 0', async () => {
    nearbyN(2);
    mount(hotel);
    await waitFor(() => expect(card()).not.toBeNull());
    const rows = card()!.querySelectorAll('[data-nearby-row]');
    const v = rows[0].querySelector('[data-nearby-rating-value]') as HTMLElement;
    expect(v.textContent).toBe('8.2');
    expect(v.style.color.replace(/\s/g, '')).toBe('rgb(248,250,252)');
    expect(rows[1].querySelector('[data-nearby-rating]')).toBeNull();
  });
```

## Case 26. `src/test/cb114BusinessNearby.test.tsx` — CB114 shared reads BusinessYouCard's output is unchanged (no nearby card markup inside it)

The exact approved proposal is applied: Replace .club-you-title with the new Head86 title selector; retain the absence of data-nearby-row inside the You section.

Old assertion block (verbatim):

```tsx
  it("BusinessYouCard's output is unchanged (no nearby card markup inside it)", async () => {
    nearbyN(2);
    db.batch = [{ course_id: 'c0', your_rounds: 3, your_best: 78, rounds_tracked: 5, avg_over_par: 2 }];
    mount(hotel, { withYou: true });
    await waitFor(() => expect(document.querySelector('[data-business-you]')).not.toBeNull());
    const you = document.querySelector('[data-business-you]')!;
    expect(you.querySelector('[data-nearby-row]')).toBeNull();
    expect(you.querySelector('.club-you-title')).not.toBeNull();
  });
```

## Case 27. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix count shown only when handicap_count is non-null

The exact approved proposal is applied: Replace the removed caps data-followers-count expectation with the public-handicap count in the Head86 lead when the mix is shown, and the courses-only lead when it is not.

Old assertion block (verbatim):

```tsx
  it('count shown only when handicap_count is non-null', async () => {
    db.result = stateA(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    expect(card()!.querySelector('[data-followers-count]')).not.toBeNull();
    cleanup(); db.result = stateC(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    expect(card()!.querySelector('[data-followers-count]')).toBeNull();
  });
```

## Case 28. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix five bands in order; 3/11 is 27% and fill width is count ÷ total

Section 5 makes the bar denominator the largest band; renamed to "five bands in order; 3/11 is 27% and fill width is count ÷ largest band"; 27% and order retained.

Old assertion block (verbatim):

```tsx
  it('five bands in order; 3/11 is 27% and fill width is count ÷ total', async () => {
    db.result = stateA(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const rows = Array.from(card()!.querySelectorAll('[data-band]'));
    expect(rows.map((r) => r.getAttribute('data-band'))).toEqual(['under5', 'b5', 'b10', 'b15', 'b20']);
    const b10 = rows[2];
    expect(b10.querySelector('[data-band-value]')!.textContent).toBe('27%');
    expect((b10.querySelector('[data-band-fill]') as HTMLElement).style.width).toBe(`${(3 / 11) * 100}%`);
    expect(bandPct(3, 11)).toBe(27);
  });
```

## Case 29. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot first-row meta differs from later rows; rows navigate

Section 5 gives every course the same rounds column; renamed to "every row has a rounds figure without name subline or chevron; rows navigate"; concrete 41/12 and course navigation retained.

Old assertion block (verbatim):

```tsx
  it('first-row meta differs from later rows; rows navigate', async () => {
    db.result = stateA(); const { container } = mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const metas = Array.from(card()!.querySelectorAll('[data-followers-meta]')).map((e) => e.textContent);
    expect(metas[0]).not.toBe(metas[1]);
    expect(metas[0]!.length).toBeGreaterThan(metas[1]!.length);
    fireEvent.click(card()!.querySelectorAll('[data-followers-course]')[1]);
    await waitFor(() => expect(container.querySelector('[data-loc]')!.textContent).toBe('/courses/c2'));
  });
```

## Case 30. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot foot copy has two forms

The exact approved proposal is applied: Replace the removed mix-only footer expectation with the public-handicap lead and no course card; test the two specified footer forms on mix+courses and courses-only states.

Old assertion block (verbatim):

```tsx
  it('foot copy has two forms', async () => {
    db.result = stateA(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const withCourses = card()!.querySelector('[data-followers-foot]')!.textContent;
    cleanup(); db.result = stateB(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const mixOnly = card()!.querySelector('[data-followers-foot]')!.textContent;
    expect(withCourses).not.toBe(mixOnly);
    expect(withCourses!.startsWith(mixOnly!)).toBe(true);
  });
```

## Case 31. `src/test/cb117BusinessMentions.test.tsx` — CB117 business mentions omits zero visible count while retaining hidden team rows

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('omits zero visible count while retaining hidden team rows', async () => { f.payload = { count: 0, posts: [{ ...post, hidden: true }] }; mount({ canManage: true }); await waitFor(() => node('[data-business-mentions]')); expect(document.querySelector('[data-mentions-count]')).toBeNull(); expect(node('[data-mention-post]')).toHaveAttribute('data-hidden', 'true'); });
```

## Case 32. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting address location offers Directions and Visiting

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['address', 'poi', 'postcode'] as const)('%s location offers Directions and Visiting', precision => {
    card({ location: 'Garden Road', location_precision: precision, address_label: 'Garden Road, Bromley, BR1' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe('Garden Road, Bromley, BR1');
    fireEvent.click(row('directions'));
    expect(trackBusinessAction).toHaveBeenCalledWith('b1', 'directions', 'u1');
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=Garden%20Road', 'external');
  });
```

## Case 33. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting poi location offers Directions and Visiting

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['address', 'poi', 'postcode'] as const)('%s location offers Directions and Visiting', precision => {
    card({ location: 'Garden Road', location_precision: precision, address_label: 'Garden Road, Bromley, BR1' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe('Garden Road, Bromley, BR1');
    fireEvent.click(row('directions'));
    expect(trackBusinessAction).toHaveBeenCalledWith('b1', 'directions', 'u1');
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=Garden%20Road', 'external');
  });
```

## Case 34. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting postcode location offers Directions and Visiting

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['address', 'poi', 'postcode'] as const)('%s location offers Directions and Visiting', precision => {
    card({ location: 'Garden Road', location_precision: precision, address_label: 'Garden Road, Bromley, BR1' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe('Garden Road, Bromley, BR1');
    fireEvent.click(row('directions'));
    expect(trackBusinessAction).toHaveBeenCalledWith('b1', 'directions', 'u1');
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=Garden%20Road', 'external');
  });
```

## Case 35. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting pin uses Bromley and ignores the address label

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep all place, omitted coarse address and maps URL assertions; only the heading selector changes. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('pin uses Bromley and ignores the address label', () => {
    card({ lat: 0, lng: 1, location_precision: 'pin', city: 'Bromley', address_label: 'Coarse address' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe(en.business.visiting.directions);
    expect(sub('directions')).toBe('Bromley');
    fireEvent.click(row('directions'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=0,1', 'external');
  });
```

## Case 36. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting precise location without address uses place and omits empty subtitle

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('precise location without address uses place and omits empty subtitle', () => {
    const r = card({ lat: 1, lng: 2, location_precision: 'address', region: 'Kent' });
    expect(sub('directions')).toBe('Kent');
    r.rerender(<ClubVisiting nonClub business={fixture({ lat: 1, lng: 2, location_precision: 'pin' })} />);
    expect(row('directions').querySelector('i')).toBeNull();
  });
```

## Case 37. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse city location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 38. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse region location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 39. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse country location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 40. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse null location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 41. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting hours create Visiting and expand the same seven-day week

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Target the Head86 kicker and the new week presentation; preserve aria-expanded and all seven days. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('hours create Visiting and expand the same seven-day week', () => {
    const { container } = card({ show_opening_hours: true, opening_hours: { Mon: entry } });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(row('hours')).toHaveAttribute('aria-expanded','false');
    fireEvent.click(row('hours'));
    expect(container.querySelectorAll('[data-day]')).toHaveLength(7);
    fireEvent.click(row('hours'));
    expect(container.querySelector('.club-visiting-week')).toBeNull();
  });
```

## Case 42. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting clbhouz city-only Contact retains website email public team and five socials

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old card kicker/social classes with Head86/biz110-socials while preserving five circles, website, email, no Directions and team row. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('clbhouz city-only Contact retains website email public team and five socials', () => {
    render(<ClubVisiting nonClub business={fixture({ club_id: null, name: 'clbhouz', city: 'London', country: 'United Kingdom', location: 'London', location_precision: 'city', website: 'clbhouz.co.uk', email: 'support@clbhouz.co.uk', social_links: { instagram: '@clbhouz', twitter: '@clbhouz', facebook: 'clbhouz', tiktok: '@clbhouz', youtube: 'clbhouz' } })} publicTeamCount={2} />);
    expect(kicker()).toBe(en.business.visiting.contact);
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(sub('website')).toBe('clbhouz.co.uk');
    expect(sub('email')).toBe('support@clbhouz.co.uk');
    expect(document.querySelectorAll('.club-visiting-socials button')).toHaveLength(5);
    expect(row('team')).toBeTruthy();
  });
```

## Case 43. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Hotel / Accommodation booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 44. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Resort booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 45. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Restaurant / Cafe booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 46. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Bar / Pub booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 47. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 48. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 49. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 50. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 51. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy without link offers Soon and the hero toast

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Driving Range'])('%s without link offers Soon and the hero toast', category => {
    card({ category });
    const expected = businessSecondPill({ category }, (key, fallback) => fallback);
    expect(title('book')).toBe(expected?.label);
    expect(row('book').querySelector('.club-visiting-tag')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(toast).toHaveBeenCalledWith(expected?.soonToast);
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(trackBusinessAction).not.toHaveBeenCalled();
  });
```

## Case 52. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor without link offers Soon and the hero toast

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Driving Range'])('%s without link offers Soon and the hero toast', category => {
    card({ category });
    const expected = businessSecondPill({ category }, (key, fallback) => fallback);
    expect(title('book')).toBe(expected?.label);
    expect(row('book').querySelector('.club-visiting-tag')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(toast).toHaveBeenCalledWith(expected?.soonToast);
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(trackBusinessAction).not.toHaveBeenCalled();
  });
```

## Case 53. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range without link offers Soon and the hero toast

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Driving Range'])('%s without link offers Soon and the hero toast', category => {
    card({ category });
    const expected = businessSecondPill({ category }, (key, fallback) => fallback);
    expect(title('book')).toBe(expected?.label);
    expect(row('book').querySelector('.club-visiting-tag')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(toast).toHaveBeenCalledWith(expected?.soonToast);
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(trackBusinessAction).not.toHaveBeenCalled();
  });
```

## Case 54. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting brand without booking has no booking row

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('brand without booking has no booking row', () => {
    card({ website: 'brand.example', primary_action: 'website' });
    expect(document.querySelector('[data-visiting-row="book"]')).toBeNull();
  });
```

## Case 55. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Call and Email invoke existing handlers with non-club titles

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('Call and Email invoke existing handlers with non-club titles', () => {
    const location = { href: '' } as Location;
    const spy = vi.spyOn(window, 'location', 'get').mockReturnValue(location);
    card({ phone: '02000000000', email: 'help@example.com' });
    expect(title('phone')).toBe(en.business.visiting.call);
    expect(title('email')).toBe(en.business.visiting.email);
    fireEvent.click(row('phone')); expect(location.href).toBe('tel:02000000000');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','call','u1');
    vi.mocked(trackBusinessAction).mockClear();
    fireEvent.click(row('email')); expect(location.href).toBe('mailto:help@example.com');
    expect(trackBusinessAction).not.toHaveBeenCalled(); spy.mockRestore();
  });
```

## Case 56. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy team row opens the existing team sheet with matching title

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Brand / Manufacturer'])('%s team row opens the existing team sheet with matching title', category => {
    render(<ClubVisiting nonClub business={fixture({ category })} publicTeamCount={2} />);
    const coach = category !== 'Brand / Manufacturer';
    expect(title('team')).toBe(coach ? en.business.visiting.meetCoaches : en.business.visiting.meetTeam);
    fireEvent.click(row('team'));
    expect(document.querySelector('#club-team-sheet-title')?.textContent).toBe(coach ? en.business.visiting.coaches : en.business.visiting.team);
  });
```

## Case 57. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor team row opens the existing team sheet with matching title

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Brand / Manufacturer'])('%s team row opens the existing team sheet with matching title', category => {
    render(<ClubVisiting nonClub business={fixture({ category })} publicTeamCount={2} />);
    const coach = category !== 'Brand / Manufacturer';
    expect(title('team')).toBe(coach ? en.business.visiting.meetCoaches : en.business.visiting.meetTeam);
    fireEvent.click(row('team'));
    expect(document.querySelector('#club-team-sheet-title')?.textContent).toBe(coach ? en.business.visiting.coaches : en.business.visiting.team);
  });
```

## Case 58. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer team row opens the existing team sheet with matching title

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Brand / Manufacturer'])('%s team row opens the existing team sheet with matching title', category => {
    render(<ClubVisiting nonClub business={fixture({ category })} publicTeamCount={2} />);
    const coach = category !== 'Brand / Manufacturer';
    expect(title('team')).toBe(coach ? en.business.visiting.meetCoaches : en.business.visiting.meetTeam);
    fireEvent.click(row('team'));
    expect(document.querySelector('#club-team-sheet-title')?.textContent).toBe(coach ? en.business.visiting.coaches : en.business.visiting.team);
  });
```

## Case 59. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting empty non-club card is absent

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('empty non-club card is absent', () => { card(); expect(document.querySelector('[data-club-visiting]')).toBeNull(); });
```

## Case 60. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting unusable hours and an incomplete pin cannot create a card

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('unusable hours and an incomplete pin cannot create a card', () => {
    card({ lat: 1, location_precision: 'pin', opening_hours: { Mon: entry }, show_opening_hours: false });
    expect(document.querySelector('[data-club-visiting]')).toBeNull();
  });
```

## Case 61. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting amenities alone retain a Contact card in stored order

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old kicker/amenity classes with Head86/biz110-amenities; keep stored chip order. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('amenities alone retain a Contact card in stored order', () => {
    card({ amenities: ['Parking', 'Restaurant'] });
    expect(kicker()).toBe(en.business.visiting.contact);
    expect(Array.from(document.querySelectorAll('.club-visiting-amenities span'), n => n.textContent)).toEqual(['Parking','Restaurant']);
  });
```

## Case 62. `src/test/cb118BusinessVisiting.test.tsx` — CB118.1 club courses loading identity club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections

Explicit section-9 exception changes only .clb-shimmer-dark to data-business-profile-skeleton; aria-hidden and every absence assertion retained.

Old assertion block (verbatim):

```tsx
  it('club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections', () => {
    delayedCourses(); const { container, client } = mount();
    expect(client.getQueryState(['business-club-courses','c1'])?.status).toBe('pending');
    expect(container.firstElementChild).toHaveAttribute('aria-hidden','true');
    expect(container.querySelector('.clb-shimmer-dark')).not.toBeNull();
    expect(container.querySelector('[data-page-root]')).toBeNull();
    expect(container.querySelector('[data-club-visiting]')).toBeNull();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(container.querySelector('[data-business-nearby], [data-business-mentions], [data-about-content], [data-posts-content]')).toBeNull();
  });
```

## Case 63. `src/test/cb119BusinessPosts.test.tsx` — CB119 non-club page hero Posts figure scrolls to the section

The exact approved proposal is applied: Change the hero Posts tap selector from data-cell="posts" to data-biz110-stat="posts"; retain the exact scrollToBusinessFeed destination assertion.

Old assertion block (verbatim):

```tsx
  it('hero Posts figure scrolls to the section', async () => {
    postsCount = 3;
    const { container } = nonClub({ category: 'Creator' });
    await waitFor(() => expect(container.querySelector('[data-cell="posts"]')).not.toBeNull());
    const spy = vi.spyOn(document, 'querySelector');
    fireEvent.click(container.querySelector('[data-cell="posts"]')!);
    expect(spy).toHaveBeenCalledWith('[data-club-feed]');
  });
```


## Authorised cb107 non-club integration case (22 cases retained)

Case: `a non-club adds Visiting contacts with no tabs; From {name} follows Visiting`.

Old lookup and click (verbatim):
```tsx
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    fireEvent.click(within(hero).getByRole('button', { name: 'Book' }));
```
Only those two selectors changed to `[data-biz110-hero]` and `[data-biz110-action="business"]`, because Brief 110 replaces the non-club hero. Every other assertion, the case name and all 22 cases remain; passed 22/22, evidence `f48f08ff42`. No APP change.

## Shard 3 ruling — 6 December 2026, 12:01 UTC

**Correction 2 rejected; no app or colour change.** Shared Head86 `.ov48-kicker` remains `color:var(--ov48-soft)` with `rgba(248,250,252,.7)`, matching the tour overview, golfer profile, handicap tab and mock110. No business colour override was added. Shards 1 and 2 stand because the app is unchanged.

### Correction 1 — `src/test/brief18EyebrowInk.test.tsx` (1 case before / 1 after)

Case name unchanged: `every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`.

Old assertion (verbatim):
```tsx
  expect(sites).toHaveLength(101);
```
Old fixture entries (verbatim):
```json
  {
    "file": "src/components/business/BusinessFollowersCard.tsx",
    "key": "business.followers.kicker"
  },
  {
    "file": "src/components/business/BusinessNearbyCourses.tsx",
    "key": "business.nearby.kicker"
  },
```
Only those two entries removed; length becomes 99 with a one-line Brief 110/Head86 comment. Reason: sections 5 and 4 no longer own eyebrow declarations; shared Head86 colour is outside this inventory. Every remaining site, exactly-once/resolved-colour checks and `rgb(248, 250, 252)` assertion is unchanged. Inventory delta −2 is not a test-count delta.

### Correction 3 — `src/test/businessHeadingCanon.test.tsx` (11 cases before / 11 after)

Old name: `a remaining card eyebrow (followers) takes SECTION_EYEBROW at 11px / 0.16em`.
New name: `the followers kicker uses shared Head86 at 11px / 700 / 0.16em`.

Old assertion (verbatim):
```tsx
    expect(read('src/components/business/BusinessFollowersCard.tsx')).toMatch(/<span style=\{\{ \.\.\.SECTION_EYEBROW, color: T\.ink \}\}>/);
```
Replaced only that obsolete inline-span assertion with the actual Followers Head86 kicker use and `.ov48-kicker` CSS ownership assertions for 11px / 700 / .16em. Reason: section 5 now uses the shared heading rather than a locally styled span. The `[11, '0.16em']` token assertion and every other case/assertion remain unchanged. No cases deleted; one case renamed; aggregate test-count delta zero.


## Shard 4 unexpected stop — no new authorisation or edit

`src/test/brief53VerifiedTick.test.tsx:120:17`, case `no account-name file imports a local outline verification icon`, failed `expect(bad).toEqual([]);` because the scan returned `["src/components/business/ClubVisiting.tsx"]`. Brief 110 section 6 explicitly specifies the BadgeCheck action icon in BusinessVerifiedRow. Proposed narrowly scoped action-use exception is NOT applied; exact error and proposal are in `shard-4-stop.md`. This file retains 34 cases before/after; no existing test changed in this continuation.

## Final shard-4 ruling — 6 December 2026, 12:45 UTC

Ben rejected the proposed test exception. Brief 110 section 6's "BadgeCheck icon" instruction was an authoring mistake; Brief 53's canonical account-verification glyph governs. APP-only: remove the lucide BadgeCheck import and render VerifiedBadge in BusinessVerifiedRow. The canonical seal uses the existing 17px row-icon geometry centred in the unchanged 36px tile; the shared name-tick component/default dimensions are untouched. `data-visiting-row="verified"`, confirmed-signal sub and `/legal/business-verification` navigation remain exactly as before.

This is the one authorised artwork deviation from mock110: its outline tick becomes the canonical solid seal, per Brief 53. No test exception, rewrite, rename, deletion or count change; `brief53VerifiedTick.test.tsx` is unchanged.

Each focused file ran on its own after this APP fix: brief53VerifiedTick 34/34; businessProfile110 126/126; cb118BusinessVisiting 37/37; cb107ClubVisiting 22/22; cb103ClubHero 24/24; cb108ClubFeed 12/12; cb112BusinessHero 38/38; cb119BusinessPosts 16/16. Total 309/309 in 8 files. These cover every focused file rendering ClubVisiting directly or through BusinessProfilePage; cb113/cb114/cb115 render independent cards, and cb117 checks page source rather than rendering Visiting. All assertions and per-file counts stay unchanged.

Shards 1–3 stand by Ben's explicit ruling; these focused reruns cover the affected Visiting consumers in them. Shard 4 must run once in a separate call; final result is recorded in the current report, not assumed here.
