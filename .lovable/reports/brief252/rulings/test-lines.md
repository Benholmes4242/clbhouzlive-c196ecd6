# Brief 252 rulings — every test line changed (before → after)


## R1 played-tile stat line

### src/test/brief206.test.tsx
Before:
```
describe('§2.8 figures per lead', () => {
  const figures = (c: HTMLElement) => [...c.querySelectorAll('[data-card-figure]')].map((el) => [el.querySelector('b')?.textContent, el.querySelector('small')?.textContent]);
```
After:
```
describe('§2.8 the stat line per lead', () => {
  const stat = (c: HTMLElement) => c.querySelector('[data-card-stat]')?.textContent ?? null;
```

### src/test/brief206.test.tsx
Before:
```
it('round leads: gross over GROSS, then to par over TO PAR', () => {
```
After:
```
it('round leads: "{gross} gross · {to par}" on the stat line', () => {
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(container)).toEqual([['82', 'Gross'], ['+11', 'To par']]);
```
After:
```
expect(stat(container)).toBe('82 gross · +11');
```

### src/test/brief206.test.tsx
Before:
```
it('round with no gross: no figures; gross but no par: GROSS only', () => {
```
After:
```
it('round with no gross: no stat line; gross but no par: "{gross} gross" only', () => {
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(mountCard(group([round('r', null)])).container)).toEqual([]);
```
After:
```
expect(stat(mountCard(group([round('r', null)])).container)).toBeNull();
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(mountCard(group([round('r', 82, null)])).container)).toEqual([['82', 'Gross']]);
```
After:
```
expect(stat(mountCard(group([round('r', 82, null)])).container)).toBe('82 gross');
```

### src/test/brief206.test.tsx
Before:
```
'review leads: 8.5 /10 over RATED on the %s card'
```
After:
```
'review leads: "Rated 8.5/10" on the %s card'
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(container)).toEqual([['8.5/10', 'Rated']]);
    expect(container.querySelector('[data-card-figure] b i')).toHaveTextContent('/10');
```
After:
```
expect(stat(container)).toBe('Rated 8.5/10');
    expect(container.querySelector('[data-card-stat="review"] em')).toHaveTextContent('8.5');
```

### src/test/brief206.test.tsx
Before:
```
it('posts only: VIDEOS and PHOTOS; 0 drops out; both 0 → none; singular at 1', () => {
```
After:
```
it('posts only: videos and photos; 0 drops out; both 0 → none; singular at 1', () => {
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(mountCard(posts).container)).toEqual([['2', 'Videos'], ['5', 'Photos']]);
```
After:
```
expect(stat(mountCard(posts).container)).toBe('2 videos · 5 photos');
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(mountCard(posts).container)).toEqual([['5', 'Photos']]);
```
After:
```
expect(stat(mountCard(posts).container)).toBe('5 photos');
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(mountCard(posts).container)).toEqual([['3', 'Videos']]);
```
After:
```
expect(stat(mountCard(posts).container)).toBe('3 videos');
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(mountCard(posts).container)).toEqual([['1', 'Video'], ['1', 'Photo']]);
```
After:
```
expect(stat(mountCard(posts).container)).toBe('1 video · 1 photo');
```

### src/test/brief206.test.tsx
Before:
```
expect(figures(none)).toEqual([]);
```
After:
```
expect(stat(none)).toBeNull();
```

### src/test/brief206.test.tsx
Before:
```
expect(container.querySelector('[data-card-golfer] [data-face]')?.getAttribute('data-face-size')).toBe('22');
```
After:
```
expect(container.querySelector('[data-card-row] [data-face]')?.getAttribute('data-face-size')).toBe('22');
```

### src/test/brief206.test.tsx
Before:
```
  it('row, golfer and figures', () => {
    has('.played206-row', 'display:flex', 'align-items:flex-end', 'gap:14px', 'margin-top:12px', 'padding-top:11px', 'border-top:1px solid rgba(255,255,255,.16)');
    has('.played206-who', 'flex:1', 'min-width:0', 'align-self:center', 'gap:8px');
    has('.played206-member', 'font-size:13px', 'font-weight:600', 'white-space:nowrap');
    has('.played206-figure b', 'font-size:18px', 'font-weight:700', 'letter-spacing:-.02em', 'line-height:1.2', 'tabular-nums');
    has('.played206-figure b i', 'font-size:12px', 'font-weight:600', 'color:rgba(255,255,255,.55)', 'margin-left:1px');
    has('.played206-figure small', 'margin-top:2px', 'font-size:9px', 'font-weight:700', 'letter-spacing:.16em', 'text-transform:uppercase', 'color:rgba(255,255,255,.55)', 'line-height:1.2');
    has('.played206-figures', 'flex:none');
  });
  it('320pt: the golfer keeps face + gap + 40px before the figures can squeeze it', () => has('[data-card-narrow] .played206-who', 'min-width:70px'));
```
After:
```
  it('row, golfer and stat line', () => {
    has('.played206-row', 'display:flex', 'align-items:center', 'gap:8px', 'margin-top:12px', 'padding-top:11px', 'border-top:1px solid rgba(255,255,255,.16)');
    has('.played206-whob', 'min-width:0', 'flex:1');
    has('.played206-whob b', '-webkit-line-clamp:2', 'overflow:hidden', 'font-size:13px', 'font-weight:600');
    has('.played206-stat', 'font-size:12px', 'font-weight:600', 'color:rgba(255,255,255,.72)', 'tabular-nums');
  });
  it('320pt: the name column can shrink and the full name wraps onto two lines', () => { has('.played206-whob', 'min-width:0', 'flex:1'); has('.played206-whob b', '-webkit-line-clamp:2'); });
```

### src/test/brief207.test.tsx
Before:
```
expect(v.container.querySelector('[data-card-figure="Gross"] b')).toHaveTextContent('76');
```
After:
```
expect(v.container.querySelector('[data-card-stat="round"] em')).toHaveTextContent('76');
```

### src/test/brief222.test.tsx
Before:
```
golfer 13/600, rating 18 with /10 at 12 and RATED at 9'
```
After:
```
golfer 13/600 and the stat line 12/600'
```

### src/test/brief222.test.tsx
Before:
```
    expect(rule('.played206-member')).toContain('font-size:13px');
    expect(rule('.played206-member')).toContain('font-weight:600');
    expect(rule('.played206-figure b')).toContain('font-size:18px');
    expect(rule('.played206-figure b i')).toContain('font-size:12px');
    expect(rule('.played206-figure small')).toContain('font-size:9px');
```
After:
```
    expect(rule('.played206-whob b')).toContain('font-size:13px');
    expect(rule('.played206-whob b')).toContain('font-weight:600');
    expect(rule('.played206-stat')).toContain('font-size:12px');
    expect(rule('.played206-stat')).toContain('font-weight:600');
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
[data-rail-course="nation"] [data-card-round] b')).toHaveTextContent('79');
```
After:
```
[data-rail-course="nation"] [data-card-stat="round"] em')).toHaveTextContent('79');
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
    expect(container.querySelectorAll('[data-card-round]')).toHaveLength(1);
    expect(container.querySelector('[data-card-round] b')).toHaveTextContent('85');
    expect(container.querySelector('[data-to-par]')).toHaveTextContent('+11');
```
After:
```
    expect(container.querySelectorAll('[data-card-stat="round"]')).toHaveLength(1);
    expect(container.querySelector('[data-card-stat="round"] em')).toHaveTextContent('85');
    expect(container.querySelector('[data-card-stat="round"]')?.textContent).toBe('85 gross · +11');
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
    expect(container.querySelector('[data-card-round] b')).toHaveTextContent('85');
    expect(container.querySelector('[data-to-par]')).toBeNull();
```
After:
```
    expect(container.querySelector('[data-card-stat="round"] em')).toHaveTextContent('85');
    expect(container.querySelector('[data-card-stat="round"]')?.textContent).toBe('85 gross');
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
it('review rating is the Rated figure with no quote or round line', () => {
```
After:
```
it('review rating is the Rated stat line with no quote or round line', () => {
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
expect(container.querySelector('[data-card-rating] [data-card-figure="Rated"]')).toHaveTextContent('9.0/10Rated');
```
After:
```
expect(container.querySelector('[data-card-stat="review"]')?.textContent).toBe('Rated 9.0/10');
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
expect(container.querySelector('[data-card-round], [data-card-quote], [data-card-footer], [data-activity-stat]')).toBeNull();
```
After:
```
expect(container.querySelector('[data-card-stat="round"], [data-card-quote], [data-card-footer], [data-activity-stat]')).toBeNull();
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
it('posts show the latest poster and the media count figures', () => {
```
After:
```
it('posts show the latest poster and the media count stat line', () => {
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
expect([...container.querySelectorAll('[data-activity-stat] [data-card-figure]')].map((el) => el.textContent)).toEqual(['1Video', '15Photos']);
```
After:
```
expect(container.querySelector('[data-activity-stat]')?.textContent).toBe('1 video · 15 photos');
```

### src/test/coursesRecentlyPlayed79A.test.tsx
Before:
```
    expect(container.querySelectorAll('[data-card-round]')).toHaveLength(1);
    expect(container.querySelector('[data-card-rating], [data-activity-stat], [data-card-footer]')).toBeNull();
```
After:
```
    expect(container.querySelectorAll('[data-card-stat="round"]')).toHaveLength(1);
    expect(container.querySelector('[data-card-stat="review"], [data-activity-stat], [data-card-footer]')).toBeNull();
```

### src/test/portraitReviewCards80A.test.tsx
Before:
```
    expect(row?.lastElementChild?.classList.contains('played206-member')).toBe(true);
```
After:
```
    expect(row?.lastElementChild?.getAttribute('data-card-stat')).toBe('review');
```

### src/test/portraitReviewCards80A.test.tsx
Before:
```
    const figure = container.querySelector('[data-card-rating] [data-card-figure="Rated"]');
    expect(figure?.closest('[data-card-rating]')?.previousElementSibling).toBe(row);
    expect(figure?.querySelector('b')?.childNodes[0].textContent).toBe('8.5');
    expect(figure?.querySelector('b i')?.textContent).toBe('/10');
    expect(figure?.querySelector('small')?.textContent).toBe('Rated');
```
After:
```
    const stat = container.querySelector('[data-card-golfer] [data-card-stat="review"]');
    expect(stat?.previousElementSibling?.hasAttribute('data-card-member')).toBe(true);
    expect(stat?.querySelector('em')?.textContent).toBe('8.5');
    expect(stat?.textContent).toBe('Rated 8.5/10');
```

### src/test/portraitReviewCards80A.test.tsx
Before:
```
it('portrait card: the rating is the Rated figure beside the golfer', () => {
```
After:
```
it('portrait card: the rating is the Rated stat line under the golfer', () => {
```

### src/test/portraitReviewCards80A.test.tsx
Before:
```
it('landscape card: a square card with the same Rated figure', async () => {
```
After:
```
it('landscape card: a square card with the same Rated stat line', async () => {
```

### src/test/portraitReviewCards80A.test.tsx
Before:
```
    const member = container.querySelector('[data-card-golfer] .played206-member');
```
After:
```
    const member = container.querySelector('[data-card-golfer] [data-card-member]');
```

### src/test/portraitReviewCards80A.test.tsx
Before:
```
    expect(member?.nextElementSibling).toBeNull();
```
After:
```
    expect(member?.nextElementSibling?.getAttribute('data-card-stat')).toBe('review');
```

### src/test/proVerification2B.test.tsx
Before:
```
querySelectorAll('[data-card-round]').length).toBe(2);
```
After:
```
querySelectorAll('[data-card-stat="round"]').length).toBe(2);
```

### src/test/railTileShapes.test.tsx
Before:
```
querySelector('[data-card-round] b')).toHaveTextContent('70');
```
After:
```
querySelector('[data-card-stat="round"] em')).toHaveTextContent('70');
```


## R2 golfer status (honoursPhase3)

### src/test/honoursPhase3.test.tsx
Before:
```
  nextLineState, ordinal, poolBar, pronoun, scalePosition, statusBestFirst,

```
After:
```
  isStatusTier, nextLineState, ordinal, poolBar, pronoun, scalePosition, statusBestFirst,

```

### src/test/honoursPhase3.test.tsx
Before:
```
const LINES = { top1: -4.6, top5: -2.6, top10: -0.2, top1_text: '+4.6', top5_text: '+2.6', top10_text: '+0.2' };
```
After:
```
const LINES = { top1: -4.6, top5: -2.6, top1_text: '+4.6', top5_text: '+2.6' };
```

### src/test/honoursPhase3.test.tsx
Before:
```
const CHASING = owner({ tier: 'top10', pct: '10%', index: -1.4, index_text: '+1.4', rank: 7, rank_text: '7th', next_tier: 'top5', next_pct: '5%', next_line: -2.6, next_line_text: '+2.6', gap: 1.2, risk_line: -0.2, risk_line_text: '+0.2', margin: 1.2 });
```
After:
```
const CHASING = owner({ tier: 'top5', pct: '5%', index: -4.1, index_text: '+4.1', rank: 7, rank_text: '7th', next_tier: 'top1', next_pct: '1%', next_line: -4.6, next_line_text: '+4.6', gap: 0.5, risk_line: -2.6, risk_line_text: '+2.6', margin: 1.5 });
```

### src/test/honoursPhase3.test.tsx
Before:
```
next_tier: 'top10', next_pct: '10%', next_line: -0.2, next_line_text: '+0.2', gap: 4.8, risk_line: null
```
After:
```
next_tier: 'top5', next_pct: '5%', next_line: -2.6, next_line_text: '+2.6', gap: 7.2, risk_line: null
```

### src/test/honoursPhase3.test.tsx
Before:
```
const AT_RISK = owner({ tier: 'top10', pct: '10%', index: -0.3, index_text: '+0.3', rank: 8, rank_text: '8th', risk_line: -0.2, risk_line_text: '+0.2', margin: 0.1, at_risk: true, next_tier: 'top5', next_pct: '5%', next_line: -2.6, next_line_text: '+2.6', gap: 2.3 });
```
After:
```
const AT_RISK = owner({ tier: 'top5', pct: '5%', index: -2.7, index_text: '+2.7', rank: 8, rank_text: '8th', risk_line: -2.6, risk_line_text: '+2.6', margin: 0.1, at_risk: true, next_tier: 'top1', next_pct: '1%', next_line: -4.6, next_line_text: '+4.6', gap: 1.9 });
```

### src/test/honoursPhase3.test.tsx
Before:
```
  it.each([['top1', 'gold', '1%'], ['top5', 'silver', '5%'], ['top10', 'bronze', '10%']] as const)('%s is the %s plate reading %s', (tier, kind, pct) => {
```
After:
```
  it('Top 10% is gone: it is not a status tier', () => {
    expect(isStatusTier('top10')).toBe(false);
    expect([isStatusTier('top1'), isStatusTier('top5')]).toEqual([true, true]);
  });
  it.each([['top1', 'gold', '1%'], ['top5', 'silver', '5%']] as const)('%s is the %s plate reading %s', (tier, kind, pct) => {
```

### src/test/honoursPhase3.test.tsx
Before:
```
  it.each(['top1', 'top5', 'top10'] as const)('the ladder has three rows with their lines, and only %s is lit when held', (tier) => {
```
After:
```
  it.each(['top1', 'top5'] as const)('the ladder has two rows with their lines, and only %s is lit when held', (tier) => {
```

### src/test/honoursPhase3.test.tsx
Before:
```
toEqual(['top1', 'top5', 'top10']);
    expect(rungs.map((r) => r.textContent)).toEqual(['1%Top 1%+4.6 or better', '5%Top 5%+2.6 or better', '10%Top 10%+0.2 or better']);
```
After:
```
toEqual(['top1', 'top5']);
    expect(rungs.map((r) => r.textContent)).toEqual(['1%Top 1%+4.6 or better', '5%Top 5%+2.6 or better']);
```

### src/test/honoursPhase3.test.tsx
Before:
```
The Top 1%, 5% and 10% switch on by themselves
```
After:
```
The Top 1% and 5% switch on by themselves
```

### src/test/honoursPhase3.test.tsx
Before:
```
toBe('rgba(169,104,58,.45)');
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
```
After:
```
toBe('rgba(142,153,168,.45)');
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
```

### src/test/honoursPhase3.test.tsx
Before:
```
toBe('Top 10% · at risk');
    expect(text('[data-status-next-sub]')).toBe('Your index +0.3 · the line is +0.2');
```
After:
```
toBe('Top 5% · at risk');
    expect(text('[data-status-next-sub]')).toBe('Your index +2.7 · the line is +2.6');
```

### src/test/honoursPhase3.test.tsx
Before:
```
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
    expect(text('[data-status-next-title]')).toBe('Top 5% next');
    expect(text('[data-status-next-sub]')).toBe('You hold Top 10% · 7th of 82 men');
    expect(text('[data-status-own-figure]')).toBe('1.2');
```
After:
```
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
    expect(text('[data-status-next-title]')).toBe('Top 1% next');
    expect(text('[data-status-next-sub]')).toBe('You hold Top 5% · 7th of 82 men');
    expect(text('[data-status-own-figure]')).toBe('0.5');
```

### src/test/honoursPhase3.test.tsx
Before:
```
    /* +1.4 is half way from +0.2 to +2.6: half way from 8% to 92%. */
    expect(q('[data-status-you]')!.style.left).toBe('50%');
```
After:
```
    /* +4.1 is three quarters of the way from +2.6 to +4.6: three quarters of the way from 8% to 92%. */
    expect(q('[data-status-you]')!.style.left).toBe('71%');
```

### src/test/honoursPhase3.test.tsx
Before:
```
      ['Top 10%', '+0.2Top 10%', '8%'], ['you', '+1.4you', '50%'], ['Top 5%', '+2.6Top 5%', '92%'],
```
After:
```
      ['Top 5%', '+2.6Top 5%', '8%'], ['you', '+4.1you', '71%'], ['Top 1%', '+4.6Top 1%', '92%'],
```

### src/test/honoursPhase3.test.tsx
Before:
```
toBe('Your index has to reach +2.6 to make Top 5%. The line moves
```
After:
```
toBe('Your index has to reach +4.6 to make Top 1%. The line moves
```

### src/test/honoursPhase3.test.tsx
Before:
```
it('(e) not in yet: the dimmed 10% plate,
```
After:
```
it('(e) not in yet: the dimmed 5% plate,
```

### src/test/honoursPhase3.test.tsx
Before:
```
    expect(plate.getAttribute('data-status-plate')).toBe('top10');
    expect(plate.getAttribute('data-dim')).toBe('true');
```
After:
```
    expect(plate.getAttribute('data-status-plate')).toBe('top5');
    expect(plate.getAttribute('data-dim')).toBe('true');
```

### src/test/honoursPhase3.test.tsx
Before:
```
toBe('Top 10% next');
    expect(text('[data-status-next-sub]')).toBe('24th of 82 men');
    expect(text('[data-status-own-figure]')).toBe('4.8');
```
After:
```
toBe('Top 5% next');
    expect(text('[data-status-next-sub]')).toBe('24th of 82 men');
    expect(text('[data-status-own-figure]')).toBe('7.2');
```

### src/test/honoursPhase3.test.tsx
Before:
```
      ['you', '4.6you', '30%'], ['Top 10%', '+0.2Top 10%', '92%'],
```
After:
```
      ['you', '4.6you', '30%'], ['Top 5%', '+2.6Top 5%', '92%'],
```

### src/test/honoursPhase3.test.tsx
Before:
```
toBe('Get your index to +0.2 and you hold Top 10%. The line
```
After:
```
toBe('Get your index to +2.6 and you hold Top 5%. The line
```

### src/test/honoursPhase3.test.tsx
Before:
```
await card({ ...NOT_IN, gap, index: -0.2 + gap, index_text: String(gap) });
```
After:
```
await card({ ...NOT_IN, gap, index: -2.6 + gap, index_text: String(gap) });
```

### src/test/honoursPhase3.test.tsx
Before:
```
    await card({ ...CHASING, index: -2.0, index_text: '+2.0' });
    await waitFor(() => expect(state()).toBe('d'));
    expect(parseFloat(q('[data-status-you]')!.style.left)).toBeCloseTo(71, 5);
```
After:
```
    await card({ ...CHASING, index: -3.1, index_text: '+3.1' });
    await waitFor(() => expect(state()).toBe('d'));
    expect(parseFloat(q('[data-status-you]')!.style.left)).toBeCloseTo(29, 5);
```

### src/test/honoursPhase3.test.tsx
Before:
```
pct: tier === 'top1' ? '1%' : tier === 'top5' ? '5%' : '10%', index: -3.1
```
After:
```
pct: tier === 'top1' ? '1%' : '5%', index: -3.1
```

### src/test/honoursPhase3.test.tsx
Before:
```
statusBestFirst([status(1, 'top10'), status(2, 'top1'), status(3, 'top5')]).map((e) => e.id)).toEqual([2, 3, 1]);
```
After:
```
statusBestFirst([status(1, 'top5'), status(2, 'top1'), status(3, 'top5')]).map((e) => e.id)).toEqual([2, 1, 3]);
```

### src/test/honoursPhase3.test.tsx
Before:
```
h.answers.get_unseen_status = [status(1, 'top10'), status(2, 'top5')];
```
After:
```
h.answers.get_unseen_status = [status(1, 'top5'), status(2, 'top1')];
```

### src/test/honoursPhase3.test.tsx
Before:
```
expect(h.track).toHaveBeenCalledWith('status_earned_see', { tier: 'top5' });
```
After:
```
expect(h.track).toHaveBeenCalledWith('status_earned_see', { tier: 'top1' });
```

### src/test/honoursPhase3.test.tsx
Before:
```
h.answers.get_unseen_status = [status(7, 'top10')];
```
After:
```
h.answers.get_unseen_status = [status(7, 'top5')];
```

### src/test/honoursPhase3.test.tsx
Before:
```
notif('status_risk', { tier: 'top10', pct: '10%', index: -0.3, line: -0.2 }, { title: 'Your Top 10% is at risk', message: 'Index +0.3 · the line is +0.2' })
```
After:
```
notif('status_risk', { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 }, { title: 'Your Top 5% is at risk', message: 'Index +2.7 · the line is +2.6' })
```

### src/test/honoursPhase3.test.tsx
Before:
```
getAttribute('data-kind')).toBe('bronze');
    expect(text('[data-status-activity] > b')).toBe('Your Top 10% is at risk');
    expect(text('[data-status-activity] > span')).toBe('Index +0.3 · the line is +0.2');
```
After:
```
getAttribute('data-kind')).toBe('silver');
    expect(text('[data-status-activity] > b')).toBe('Your Top 5% is at risk');
    expect(text('[data-status-activity] > span')).toBe('Index +2.7 · the line is +2.6');
```

### src/test/honoursPhase3.test.tsx
Before:
```
    ['status_risk', { tier: 'top10', pct: '10%', index: -0.3, line: -0.2 }, null, '/profile?tab=handicap&status=next'],
```
After:
```
    ['status_risk', { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 }, null, '/profile?tab=handicap&status=next'],
```


## R2 name marks, badges, notifications

### src/test/brief241.test.tsx
Before:
```
  lines: { top1: 0.4, top5: 2.6, top10: 4.9, top1_text: '0.4', top5_text: '2.6', top10_text: '4.9' } });
```
After:
```
  lines: { top1: 0.4, top5: 2.6, top1_text: '0.4', top5_text: '2.6' } });
```

### src/test/brief241.test.tsx
Before:
```
    it.each([['top1', 'gold', '1%'], ['top5', 'silver', '5%'], ['top10', 'bronze', '10%']] as const)(`${title}: %s shows
```
After:
```
    it(`${title}: Top 10% is gone, so a top10 answer shows no plate`, async () => {
      h.tiers.set('g', 'top10'); h.tiers.set('k', 'top1');
      const { container } = render(<><span data-id="g"><Comp userId="g">Sam Golfer</Comp></span><span data-id="k"><Comp userId="k">Kim Holder</Comp></span></>);
      await waitFor(() => expect(plate(container.querySelector('[data-id="k"]')!)).not.toBeNull());
      await settle();
      expect(plate(container.querySelector('[data-id="g"]')!)).toBeNull();
      expect(container.querySelector('[data-id="g"]')!.textContent).toBe('Sam Golfer');
    });
    it.each([['top1', 'gold', '1%'], ['top5', 'silver', '5%']] as const)(`${title}: %s shows
```

### src/test/brief241.test.tsx
Before:
```
      h.tiers.set('g', 'top10'); h.verified.add('g');
```
After:
```
      h.tiers.set('g', 'top5'); h.verified.add('g');
```

### src/test/brief241.test.tsx
Before:
```
    expect([statusMarkLabel('top1'), statusMarkLabel('top5'), statusMarkLabel('top10')]).toEqual([
      'Top 1% on clbhouz, what this means', 'Top 5% on clbhouz, what this means', 'Top 10% on clbhouz, what this means']);
```
After:
```
    expect([statusMarkLabel('top1'), statusMarkLabel('top5')]).toEqual([
      'Top 1% on clbhouz, what this means', 'Top 5% on clbhouz, what this means']);
```

### src/test/brief244.test.tsx
Before:
```
h.tiers.set('both', 'top10');
```
After:
```
h.tiers.set('both', 'top5');
```

### src/test/brief250.test.tsx
Before:
```
  const tiers = [['top1', 'gold', '1%'], ['top5', 'silver', '5%'], ['top10', 'bronze', '10%']] as const;
```
After:
```
  const tiers = [['top1', 'gold', '1%'], ['top5', 'silver', '5%']] as const;
  it('Top 10% is gone: it is not a status tier, so no plate is drawn for it', () => {
    expect(isStatusTier('top10')).toBe(false);
    expect(tiers.map((t) => t[0])).toEqual(STATUS_TIERS);
  });
```

### src/test/brief250.test.tsx
Before:
```
import type { FeedPost } from '@/components/media-system/types/media';
```
After:
```
import type { FeedPost } from '@/components/media-system/types/media';
import { STATUS_TIERS, isStatusTier } from '@/features/status/statusRules';
```

### src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts
Before:
```
{ name: 'status_risk', row: { notif_type: 'status_risk', data: { tier: 'top10', pct: '10%', index: -0.3, line: -0.2 } } },
```
After:
```
{ name: 'status_risk', row: { notif_type: 'status_risk', data: { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 } } },
```

### src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts
Before:
```
import type { ActivityFeedRowV2 } from '../../hooks/useActivityFeedV2';
```
After:
```
import type { ActivityFeedRowV2 } from '../../hooks/useActivityFeedV2';
import { isRemovedStatusNotice, withoutRetiredActivity } from '../../retiredActivityKinds';
```

### src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts
Before:
```
<end of file>
```
After:
```

describe('Brief 252: a Top 10% status notice is hidden', () => {
  it('a top10 status_risk row is left out of Activity; a top5 one stays', () => {
    const gone = row({ notif_id: 'gone', notif_type: 'status_risk', data: { tier: 'top10', pct: '10%', index: -0.3, line: -0.2 } });
    const kept = row({ notif_id: 'kept', notif_type: 'status_risk', data: { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 } });
    expect(isRemovedStatusNotice(gone)).toBe(true);
    expect(isRemovedStatusNotice(kept)).toBe(false);
    expect(withoutRetiredActivity([gone, kept]).map((r) => r.notif_id)).toEqual(['kept']);
  });
});

```


## R2/R4 course status (brief247)

### src/test/brief247.test.ts
Before:
```
import { invalidateCourseStatuses } from '@/features/course-status/courseStatusesCache';

```
After:
```
(removed)
```

### src/test/brief247.test.ts
Before:
```
  invalidateCourseStatuses();

```
After:
```
(removed)
```

### src/test/brief247.test.ts
Before:
```
const COUNTS = { top1: 2, top5: 14, top10: 26 };
```
After:
```
const COUNTS = { top1: 2, top5: 14 };
```

### src/test/brief247.test.ts
Before:
```
const MORFONTAINE: CourseStatus = { tier: 'top10', pct: '10%', place: 22,
```
After:
```
const MORFONTAINE: CourseStatus = { tier: 'top5', pct: '5%', place: 12,
```

### src/test/brief247.test.ts
Before:
```
  it.each([['top5', 'Top 5% of courses on clbhouz', 'silver'], ['top10', 'Top 10% of courses on clbhouz', 'bronze']] as const)('%s reads its own words and plate', async (tier, words, kind) => {
    h.answers.get_course_status = { ...YAS, tier, pct: tier === 'top5' ? '5%' : '10%' };
```
After:
```
  it('Top 10% is gone: a top10 answer draws no line', async () => {
    h.answers.get_course_status = { ...YAS, tier: 'top10', pct: '10%' };
    mount(e(CourseHeroStatus, { courseId: 'c1', name: 'A course' }));
    await waitFor(() => expect(calls('get_course_status')).toHaveLength(1));
    await settle();
    expect(q('[data-course-status-line]')).toBeNull();
  });
  it.each([['top5', 'Top 5% of courses on clbhouz', 'silver']] as const)('%s reads its own words and plate', async (tier, words, kind) => {
    h.answers.get_course_status = { ...YAS, tier, pct: '5%' };
```

### src/test/brief247.test.ts
Before:
```
    ['top10', MORFONTAINE, 'Morfontaine (Grand Parcours)', 'Top 10%', 'Morfontaine · Grand Parcours is 22nd of the 285 courses golfers rated on clbhouz in the last 12 months.', '10.0', '1'],

```
After:
```
(removed)
```

### src/test/brief247.test.ts
Before:
```
      .toEqual([['top1', String(tier === 'top1'), 'Top 1%', 'top 2 of 285'], ['top5', String(tier === 'top5'), 'Top 5%', 'top 14'], ['top10', String(tier === 'top10'), 'Top 10%', 'top 26']]);
```
After:
```
      .toEqual([['top1', String(tier === 'top1'), 'Top 1%', 'top 2 of 285'], ['top5', String(tier === 'top5'), 'Top 5%', 'top 14']]);
```

### src/test/brief247.test.ts
Before:
```
  it('one wide ghost button opens the existing rate-a-course route for that course', async () => {
```
After:
```
  it('Top 10% is gone: a top10 answer has no card and the ladder has no Top 10% row', async () => {
    h.answers.get_course_status = { ...MORFONTAINE, tier: 'top10', pct: '10%', place: 22 };
    const onClose = vi.fn();
    mount(e(CourseStatusCard, { courseId: 'c1', name: 'Morfontaine (Grand Parcours)', onClose }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(q('[data-course-status-card]')).toBeNull();
    cleanup();
    h.answers.get_course_status = MORFONTAINE;
    mount(e(CourseStatusCard, { courseId: 'c1', name: 'Morfontaine (Grand Parcours)', onClose: vi.fn() }));
    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
    expect(qa('[data-course-status-rung]').map((r) => r.getAttribute('data-course-status-rung'))).toEqual(['top1', 'top5']);
    expect(q('[data-course-status-card]')!.textContent).not.toContain('10%');
  });
  it('one wide ghost button opens the existing rate-a-course route for that course', async () => {
```

### src/test/brief247.test.ts
Before:
```
    h.answers.get_business_course_status = { tier: 'top10', pct: '10%', course_id: 'c-red', course_name: 'St George\'s Hill (Red & Blue)', named: false, place: 26, pool: 285 };
    h.answers.get_course_status = { ...MORFONTAINE, place: 26 };
```
After:
```
    h.answers.get_business_course_status = { tier: 'top5', pct: '5%', course_id: 'c-red', course_name: 'St George\'s Hill (Red & Blue)', named: false, place: 12, pool: 285 };
    h.answers.get_course_status = { ...MORFONTAINE, place: 12 };
```

### src/test/brief247.test.ts
Before:
```
    expect(text('.st-line-text')).toBe('Top 10% of courses on clbhouz');
```
After:
```
    expect(text('.st-line-text')).toBe('Top 5% of courses on clbhouz');
```

### src/test/brief247.test.ts
Before:
```
    h.answers.get_business_course_status = { tier: 'top10', pct: '10%', course_id: 'c-red', course_name: 'St George\'s Hill (Red & Blue)', named: true, place: 26, pool: 285 };
```
After:
```
    h.answers.get_business_course_status = { tier: 'top5', pct: '5%', course_id: 'c-red', course_name: 'St George\'s Hill (Red & Blue)', named: true, place: 12, pool: 285 };
```

### src/test/brief247.test.ts
Before:
```
toBe('Red & Blue · Top 10% of courses on clbhouz');
```
After:
```
toBe('Red & Blue · Top 5% of courses on clbhouz');
```

### src/test/brief247.test.ts
Before:
```
  const CHASING: TeamCourseStatus = { ...base, tier: 'top10', pct: '10%', score: 8.68, place: 15, ratings: 6, avg_rating: 9.1, at_risk: false, hold_line: 8.63, above_line: 0.05, scale_low: 8.63, next_tier: 'top5', next_pct: '5%', next_line: 8.7, to_go: 0.02, one_rating: 8.8, tens_needed: null };
```
After:
```
  const CHASING: TeamCourseStatus = { ...base, tier: 'top5', pct: '5%', score: 9.02, place: 8, ratings: 6, avg_rating: 9.1, at_risk: false, hold_line: 8.7, above_line: 0.32, scale_low: 8.7, next_tier: 'top1', next_pct: '1%', next_line: 9.07, to_go: 0.05, one_rating: 9.6, tens_needed: null };
```

### src/test/brief247.test.ts
Before:
```
  const RISK: TeamCourseStatus = { ...base, course_name: 'Worplesdon Golf Club', tier: 'top10', pct: '10%', score: 8.64, place: 24, at_risk: true, hold_line: 8.63, above_line: 0.01, scale_low: 8.63, next_tier: 'top5', next_pct: '5%', next_line: 8.7, to_go: 0.06, one_rating: 9.4 };
```
After:
```
  const RISK: TeamCourseStatus = { ...base, course_name: 'Worplesdon Golf Club', tier: 'top5', pct: '5%', score: 8.71, place: 14, at_risk: true, hold_line: 8.7, above_line: 0.01, scale_low: 8.7, next_tier: 'top1', next_pct: '1%', next_line: 9.07, to_go: 0.36, one_rating: 9.9 };
```

### src/test/brief247.test.ts
Before:
```
next_tier: 'top10', next_pct: '10%', next_line: 8.63, to_go: 0.01, one_rating: 8.7 };
```
After:
```
next_tier: 'top5', next_pct: '5%', next_line: 8.7, to_go: 0.08, one_rating: 8.7 };
```

### src/test/brief247.test.ts
Before:
```
    expect(card().querySelector('.st-nl-top [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
```
After:
```
    expect(card().querySelector('.st-nl-top [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
```

### src/test/brief247.test.ts
Before:
```
    expect(text('[data-course-team-title]')).toBe('Top 5% next');
    expect(text('[data-course-team-sub]')).toBe('You hold Top 10% · 15th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.02');
```
After:
```
    expect(text('[data-course-team-title]')).toBe('Top 1% next');
    expect(text('[data-course-team-sub]')).toBe('You hold Top 5% · 8th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.05');
```

### src/test/brief247.test.ts
Before:
```
toEqual([['Top 10%', '8.63Top 10%'], ['you', '8.68you'], ['Top 5%', '8.70Top 5%']]);
```
After:
```
toEqual([['Top 5%', '8.70Top 5%'], ['you', '9.02you'], ['Top 1%', '9.07Top 1%']]);
```

### src/test/brief247.test.ts
Before:
```
toBe("On today's lines, one more rating of 8.8 or better takes you into Top 5%. Lines move
```
After:
```
toBe("On today's lines, one more rating of 9.6 or better takes you into Top 1%. Lines move
```

### src/test/brief247.test.ts
Before:
```
    expect(text('[data-course-team-body] b')).toBe('one more rating of 8.8 or better');
```
After:
```
    expect(text('[data-course-team-body] b')).toBe('one more rating of 9.6 or better');
```

### src/test/brief247.test.ts
Before:
```
toContain("On today's lines, 3 more ratings of 10 takes you into Top 5%.");
```
After:
```
toContain("On today's lines, 3 more ratings of 10 takes you into Top 1%.");
```

### src/test/brief247.test.ts
Before:
```
    expect(card().style.getPropertyValue('--st-edge')).toBe('rgba(169,104,58,.45)');
    expect(text('[data-course-team-title]')).toBe('Top 10% · at risk');
    expect(text('[data-course-team-sub]')).toBe('Score 8.64 · the line is 8.63 · 24th of 285');
```
After:
```
    expect(card().style.getPropertyValue('--st-edge')).toBe('rgba(142,153,168,.45)');
    expect(text('[data-course-team-title]')).toBe('Top 5% · at risk');
    expect(text('[data-course-team-sub]')).toBe('Score 8.71 · the line is 8.70 · 14th of 285');
```

### src/test/brief247.test.ts
Before:
```
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-dim')).toBeNull();
    expect(text('[data-course-team-title]')).toBe('Top 10% next');
    expect(text('[data-course-team-sub]')).toBe('Score 8.62 · 30th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.01');
```
After:
```
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
    expect(card().querySelector('[data-status-plate]')!.getAttribute('data-dim')).toBeNull();
    expect(text('[data-course-team-title]')).toBe('Top 5% next');
    expect(text('[data-course-team-sub]')).toBe('Score 8.62 · 30th of 285');
    expect(text('[data-course-team-figure]')).toBe('0.08');
```

### src/test/brief247.test.ts
Before:
```
  it('no ratings: the dimmed bronze plate, no figure,
```
After:
```
  it('no ratings: the dimmed silver 5% plate, no figure,
```

### src/test/brief247.test.ts
Before:
```
      expect(card().querySelector('[data-status-plate]')!.getAttribute('data-dim')).toBe('true');
      expect(text('[data-course-team-title]')).toBe('Top 10% next');
```
After:
```
      expect(card().querySelector('[data-status-plate]')!.getAttribute('data-dim')).toBe('true');
      expect(card().querySelector('[data-status-plate]')!.getAttribute('data-kind')).toBe('silver');
      expect(card().querySelector('[data-status-plate]')!.textContent).toBe('5%');
      expect(text('[data-course-team-title]')).toBe('Top 5% next');
```

### src/test/brief247.test.ts
Before:
```
"St George's Hill · Red & Blue · You hold Top 10% · 15th of 285"
```
After:
```
"St George's Hill · Red & Blue · You hold Top 5% · 8th of 285"
```

### src/test/brief247.test.ts
Before:
```
notif('course_status_risk', { tier: 'top10', pct: '10%', course_id: 'c-w', business_id: 'b-w', score: 8.64, line: 8.63 }, { title: "Worplesdon's Top 10% is at risk"
```
After:
```
notif('course_status_risk', { tier: 'top5', pct: '5%', course_id: 'c-w', business_id: 'b-w', score: 8.71, line: 8.7 }, { title: "Worplesdon's Top 5% is at risk"
```

### src/test/brief247.test.ts
Before:
```
getAttribute('data-status-plate')).toBe('top10');
    expect(text('[data-status-activity] > b')).toBe("Worplesdon's Top 10% is at risk");
```
After:
```
getAttribute('data-status-plate')).toBe('top5');
    expect(text('[data-status-activity] > b')).toBe("Worplesdon's Top 5% is at risk");
```

### src/test/brief247.test.ts
Before:
```
    /* The one onClick is the plate's span, which must stop the row behind it. */
    expect(code.filter((f) => /onClick=/.test(f.text)).map((f) => f.name)).toEqual(['CourseStatusMark.tsx']);

```
After:
```
(removed)
```


## R3 composer and R5 colours

### src/test/pf1ComposerGolf.test.tsx
Before:
```
 it('a round beyond seven days cannot be attached',()=>{expect(canAttachRound(true,[{...round,play_date:'2026-10-30'}],now)).toBe(false);expect(canAttachRound(true,[{...round,play_date:'2026-10-31'}],now)).toBe(true);});
```
After:
```
 it('a personal member can attach a round of any age; a member with no rounds cannot',()=>{expect(canAttachRound(true,[{...round,play_date:'2026-10-30'}],now)).toBe(true);expect(canAttachRound(true,[{...round,play_date:'2024-03-02'}],now)).toBe(true);expect(canAttachRound(true,[],now)).toBe(false);});
```

### src/test/courseLatelyTiles.test.tsx
Before:
```
0 0 0 2.6px #F5C842');
```
After:
```
0 0 0 2.6px #FFD200');
```

### src/test/courseLatelyTiles.test.tsx
Before:
```
inset 0 0 0 2.8px #5E8FD9');
```
After:
```
inset 0 0 0 2.8px #2F63A8');
```
