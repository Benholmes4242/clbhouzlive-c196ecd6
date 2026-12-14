# Brief 198 — STOP: existing tests that fail, and the exact corrections proposed

Nothing in an existing test has been changed. The redesign is saved (`c1da1e789a`) with every existing test as it was.

## What fails now

Your courses tests and their guards (18 files, 233 cases): 190 pass, **43 fail in 13 existing files**. `brief198.test.tsx` passes 76/76.

| File | Test | Line | The tool's words |
|---|---|---|---|
| `brief196.test.tsx` | How it plays renders the East Course labels | 133 | `AssertionError: expected [ 'Eagle24<0.1%', …(4) ] to deeply equal [ 'Eagle', 'Birdie', 'Par', …(2) ]` |
| `brief196.test.tsx` | How it plays includes albatross and hole in one in the same split when drawn | 139 | `AssertionError: expected [ 'Eagle24<0.1%', …(6) ] to deeply equal [ '<0.1%', '<0.1%', '<0.1%', …(4) ]` |
| `brief196.test.tsx` | the per-hole expanded split renders largest-remainder labels | 146 | `AssertionError: expected [ '33%Bogey', …(3) ] to deeply equal [ '34%', '33%', '33%', '0%' ]` |
| `brief196.test.tsx` | Who plays here renders the East Course labels for every band | 154 | `AssertionError: expected [ '2', '2', '2', '2', '2', '2', '2' ] to deeply equal [ '9%', '17%', '31%', '28%', …(3) ]` |
| `brief197.test.tsx` | with a figure the tile reads "average 18-hole score" | 41 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `brief197.test.tsx` | without a figure the tile reads "average 18-hole score, once a full round is in" | 41 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `brief197.test.tsx` | the other two tiles are unchanged | 59 | `AssertionError: expected 'of holes in par or better' to be 'of holes made in par or better' // Object.is equality` |
| `businessHeadingCanon.test.tsx` | a club analytics sibling (Records) eyebrow and title sit at canon with the 5px gap | 71 | `AssertionError: expected 'import { countInWords } from \'@/feat…' to match /const S7_KICKER: React\.CSSProperties…/` |
| `cb91CoursesTop.test.tsx` | unchanged chips switch the selected lead and all existing lower sections in order | 59 | `Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m` |
| `cb91CoursesTop.test.tsx` | one course has a singular header, no chips and a business-name lead | 68 | `Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m` |
| `cb92HowItPlays.test.tsx` | Sundridge East reads its tiles, rows, note and kicker | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlays.test.tsx` | an ace of 3 in 38,412 has a <0.1% row and a visible bar segment | 41 | `AssertionError: expected '38,412 holes' to be '38,412 HOLES' // Object.is equality` |
| `cb92HowItPlays.test.tsx` | stroke index 1 reads as your card says | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlays.test.tsx` | null stroke index reads plain hardest hole | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlays.test.tsx` | no full rounds gives a dash and the once-a-full-round label | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlays.test.tsx` | no rank-1 hole gives the same dash | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlays.test.tsx` | null avg_gross gives a dash | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlays.test.tsx` | zero note, three form | 26 | `TypeError: Cannot read properties of null (reading 'textContent')` |
| `cb92HowItPlays.test.tsx` | no note when all are above zero | 26 | `TypeError: Cannot read properties of null (reading 'textContent')` |
| `cb92HowItPlays.test.tsx` | outcomes_total 0 draws tiles only with a dash for tile 2 | 23 | `TestingLibraryElementError: Unable to find an element by: [data-testid="how-it-plays-tile"]` |
| `cb92HowItPlaysPage.test.tsx` | old strip and What gets made here are gone; How it plays follows the sentence | 35 | `TypeError: Cannot read properties of null (reading 'nextElementSibling')` |
| `cb93HoleByHole.test.tsx` | opens one inset with known yards, four counts and denominator-based shares | 63 | `AssertionError: expected '' to be 'HOLE 18 · 402 YD · 738 ROUNDS' // Object.is equality` |
| `cb93HoleByHole.test.tsx` | opening another hole closes the previous one and omits absent yards | 76 | `AssertionError: expected '' to be 'HOLE 7 · 738 ROUNDS' // Object.is equality` |
| `cb93HoleByHole.test.tsx` | zero full rounds removes controls and rows, using the single-course business label and singular round | 109 | `AssertionError: expected 'The hole table needs rounds with all …' to contain 'Fenwick Park has 1 round so far, none…'` |
| `cb93HoleByHole.test.tsx` | no hole rows removes controls even when complete_rounds is positive and uses the within-club label | 115 | `AssertionError: expected 'The hole table needs rounds with all …' to contain 'the East Course has 12 rounds so far,…'` |
| `cb93HoleByHole.test.tsx` | zero outcome counts still open a four-row inset with zero shares | 121 | `AssertionError: expected [ Array(4) ] to deeply equal [ '0%', '0%', '0%', '0%' ]` |
| `cb94CardAgainstCourse.test.tsx` | eligible real helper agreement renders no flagged rows | 63 | `AssertionError: expected 'Every hole plays close to its stroke …' to be 'Every hole plays close to where your …' // Object.is equality` |
| `cb95TeeSheet.test.tsx` | week and year mark only the shared busiest and quiet choices | 63 | `AssertionError: expected [ 'ordinary', 'ordinary', …(5) ] to deeply equal [ 'quiet', 'quiet', 'ordinary', …(4) ]` |
| `cb95TeeSheet.test.tsx` | year coverage moves into The sample and retains the hollow partial bar | 82 | `AssertionError: expected  to have a length of 1 but got +0` |
| `cb96WhoPlays.test.tsx` | renders title, line, few rows and "and up" | 50 | `TestingLibraryElementError: Unable to find an element by: [data-testid="who-plays-title"]` |
| `cb96WhoPlays.test.tsx` | unreadable label shows rows only | 59 | `TestingLibraryElementError: Unable to find an element by: [data-testid="who-plays-row"]` |
| `cb96WhoPlays.test.tsx` | zero rounds shows the empty card | 69 | `AssertionError: expected 'Who plays hereRounds by the handicap …' to contain 'no rounds with a handicap index'` |
| `cb971TitleTracking.test.ts` | tee sheet title letter spacing equals the other section titles | 6 | `Error: ENOENT: no such file or directory, open '/dev-server/src/features/business/clubAnalytics/teeSheet.css'` |
| `cb97TeesRecords.test.tsx` | Sundridge East | 18 | `AssertionError: expected '22% of play · average index 2.5' to be '22% of play · mean index 2.5' // Object.is equality` |
| `cb97TeesRecords.test.tsx` | null mean index drops the index part; negative shows plus | 30 | `AssertionError: expected '50% of play · average index +1.2' to be '50% of play · mean index +1.2' // Object.is equality` |
| `cb97TeesRecords.test.tsx` | no tees | 34 | `AssertionError: expected 'Your teesNo tee has 10 full rounds ye…' to contain 'No yardage has 10 rounds on it yet.'` |
| `cb97TeesRecords.test.tsx` | Sundridge East rows and link | 50 | `AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]` |
| `cb97TeesRecords.test.tsx` | no values renders the empty records card | 66 | `AssertionError: expected 'RecordsNo records set here yetThe low…' to contain 'No record has been set on this course…'` |
| `cb98Sample.test.tsx` | Sundridge East | 17 | `TestingLibraryElementError: Unable to find an element by: [data-testid="sample-figure"]` |
| `cb98Sample.test.tsx` | one year: no bars and the full-stop line | 29 | `TestingLibraryElementError: Unable to find an element by: [data-testid="sample-fine"]` |
| `cb98Sample.test.tsx` | zero complete rounds | 33 | `AssertionError: expected '2026 so far, drawn hollow. 2025 is th…' to contain 'None of the 901 rounds carries all 18…'` |
| `cb98Sample.test.tsx` | one round singular forms | 37 | `TestingLibraryElementError: Unable to find an element by: [data-testid="sample-fine"]` |
| `cb98Sample.test.tsx` | null first_round gives a dash and no date part | 48 | `TestingLibraryElementError: Unable to find an element by: [data-testid="sample-figure"]` |

## The corrections (65 items)

Each is an exact replacement that must match once. Applied together in a scratch pass and then put back, they give **225/225 across 17 files** (233 cases less the 8 removed), type check clean. `apply-test-edits.py` applies exactly these; `proposed-test-edits.diff` shows them as a diff.


### `src/test/brief196.test.tsx`

**1.** §5/§7: a split row is now one element holding its label, count and share (the Insights row), and a hole's four cells hold the share in <b>. The share is read from the row itself. Fixes the four rendered-split cases.

Before:
```ts
const shareCells = (rowTestId: string) => screen.getAllByTestId(rowTestId).map(row => row.nextElementSibling?.nextElementSibling?.textContent);
```
After:
```ts
const shareCells = (rowTestId: string) => screen.getAllByTestId(rowTestId).map(row => (row.querySelector('em') ?? row.querySelector('b'))?.textContent);
```

**2.** Comment beside item 1, so it stays true.

Before:
```ts
/** The share is the last cell of each three-cell row in a split grid. */
```
After:
```ts
/** The share is the row's own <em> (How it plays) or <b> (the hole's four cells). */
```

**3.** §5: "Double +" is renamed "Double or worse" everywhere; the label is now the row's <span>.

Before:
```ts
expect(screen.getAllByTestId('how-it-plays-row').map(el => el.textContent)).toEqual(['Eagle', 'Birdie', 'Par', 'Bogey', 'Double +']);
```
After:
```ts
expect(screen.getAllByTestId('how-it-plays-row').map(el => el.querySelector('span')?.textContent)).toEqual(['Eagle', 'Birdie', 'Par', 'Bogey', 'Double or worse']);
```

**4.** §9: the last cell of a Who plays here row is now the Golfers figure; the share has its own marked element.

Before:
```ts
expect(screen.getAllByTestId('who-plays-row').map(row => row.lastElementChild?.textContent)).toEqual(['9%', '17%', '31%', '28%', '12%', '3%', '0.2%']);
```
After:
```ts
expect(screen.getAllByTestId('who-plays-row').map(row => row.querySelector('[data-share]')?.textContent)).toEqual(['9%', '17%', '31%', '28%', '12%', '3%', '0.2%']);
```


### `src/test/brief197.test.tsx`

**5.** §5: the three tiles leave How it plays; §3.4: the hero carries the average. The cases read the hero instead.

Before:
```ts
import { HowItPlaysSection, howItPlaysModel } from '@/features/business/clubAnalytics/sections';
```
After:
```ts
import { CourseHero, courseKpis } from '@/features/business/clubAnalytics/courseHero';
```

**6.** As item 5: the first figure is the hero's first KPI cell.

Before:
```ts
const firstTile = () => screen.getAllByTestId('how-it-plays-tile')[0];
```
After:
```ts
const firstTile = () => screen.getByTestId('course-kpis').firstElementChild as HTMLElement;
const hero = (over: Partial<ClubCourseAnalytics> = {}) => <CourseHero data={payload(over)} courseCount={1} businessName="Sundridge Park Golf Club" />;
```

**7.** As item 5.

Before:
```ts
    render(<HowItPlaysSection data={payload()} />);
    expect(firstTile().firstElementChild?.textContent).toBe('85.3');
```
After:
```ts
    render(hero());
    expect(firstTile().firstElementChild?.textContent).toBe('85.3');
```

**8.** As item 5; the hero's figures come from courseKpis. (With this, the model's leftover `tiles` is deleted: item 63.)

Before:
```ts
    expect(howItPlaysModel(payload()).tiles[0]).toEqual({ figure: '85.3', label: 'average 18-hole score' });
```
After:
```ts
    expect(courseKpis(payload())[0]).toEqual({ id: 'average', figure: '85.3', label: 'average 18-hole score' });
```

**9.** As item 5.

Before:
```ts
    render(<HowItPlaysSection data={payload({ avg_gross: null })} />);
```
After:
```ts
    render(hero({ avg_gross: null }));
```

**10.** §3.4 reads "of holes in par or better" (was "of holes made in par or better"); §5 removes the hardest-hole tile. The case is renamed because its old name would be false.

Before:
```ts
  it('the other two tiles are unchanged', () => {
    const tiles = howItPlaysModel(payload()).tiles;
    expect(tiles[1].label).toBe('of holes made in par or better');
    expect(tiles[2].label).toMatch(/^hardest hole/);
  });
```
After:
```ts
  it('the figures beside it in the hero are par or better, rounds and golfers', () => {
    const kpis = courseKpis(payload());
    expect(kpis[1].label).toBe('of holes in par or better');
    expect(kpis.map(kpi => kpi.id)).toEqual(['average', 'par', 'rounds', 'golfers']);
  });
```

**11.** Adds the new hero module to the files searched for "typical". Not failing; keeps the check complete.

Before:
```ts
'src/features/business/clubAnalytics/sections.tsx', 'src/features/business/clubAnalytics/courseLead.ts',
```
After:
```ts
'src/features/business/clubAnalytics/sections.tsx', 'src/features/business/clubAnalytics/courseHero.tsx', 'src/features/business/clubAnalytics/courseLead.ts',
```

**12.** Name only: there is no tile any more (§5).

Before:
```ts
  it('with a figure the tile reads "average 18-hole score"', () => {
```
After:
```ts
  it('with a figure the hero reads "average 18-hole score"', () => {
```

**13.** Name only, as item 12.

Before:
```ts
  it('without a figure the tile reads "average 18-hole score, once a full round is in"', () => {
```
After:
```ts
  it('without a figure the hero reads "average 18-hole score, once a full round is in"', () => {
```


### `src/test/businessHeadingCanon.test.tsx`

**14.** §0: Records now draws the Insights title (20px/700/1.25, zero tracking), so the S7_KICKER / S7_TITLE constants this case reads no longer exist. REMOVAL of the case 'a club analytics sibling (Records) eyebrow and title sit at canon with the 5px gap'. Covered by brief198 'every card is the Insights card' and 'the sections draw with the Insights card, title, lines and fine print'.

Before:
```ts
  it('a club analytics sibling (Records) eyebrow and title sit at canon with the 5px gap', () => {
    expect(sections).toMatch(/const S7_KICKER: React\.CSSProperties = \{ \.\.\.SECTION_EYEBROW,/);
    expect(sections).toMatch(/const S7_TITLE: React\.CSSProperties = \{ marginTop: SECTION_TITLE_GAP, \.\.\.SECTION_TITLE,/);
  });
```
After:
```ts
(removed)
```

**15.** The variable only item 14's case used.

Before:
```ts
  const sections = read('src/features/business/clubAnalytics/sections.tsx');
```
After:
```ts
(removed)
```


### `src/test/cb91CoursesTop.test.tsx`

**16.** Name only: §2 changes the chips, so "unchanged chips" would be false.

Before:
```ts
  it('unchanged chips switch the selected lead and all existing lower sections in order', () => {
```
After:
```ts
  it('chips switch the selected hero and all lower sections in order', () => {
```

**17.** §3: the hero replaces the lead, so the headline and line are read from the hero. Same expected words.

Before:
```ts
    expect(view.container.querySelector('.club-course-lead-headline')).toHaveTextContent('Golfers on clbhouz go round the West Course in 79.4.');
    expect(view.container.querySelector('.club-course-lead-line')).toHaveTextContent('From 863 rounds');
```
After:
```ts
    expect(view.container.querySelector('[data-testid="course-hero"] h2')).toHaveTextContent('Golfers on clbhouz go round the West Course in 79.4.');
    expect(view.getByTestId('course-hero-line')).toHaveTextContent('From 863 rounds');
```

**18.** As item 17.

Before:
```ts
    expect(view.container.querySelector('.club-course-lead-headline')).toHaveTextContent('Golfers on clbhouz go round Hartwell Heath in 81.7.');
```
After:
```ts
    expect(view.container.querySelector('[data-testid="course-hero"] h2')).toHaveTextContent('Golfers on clbhouz go round Hartwell Heath in 81.7.');
```

**19.** Not failing, but `.club-course-lead` no longer exists on a course with rounds, so the check would pass whatever happened. Points it at the hero.

Before:
```ts
    expect(view.container.querySelector('.club-course-lead')).toBeNull();
    expect(view.container.querySelector('.manage-header-subtitle')).toBeNull();
```
After:
```ts
    expect(view.queryByTestId('course-hero')).toBeNull();
    expect(view.container.querySelector('.manage-header-subtitle')).toBeNull();
```

**20.** As item 19.

Before:
```ts
    expect(view.container.querySelector('.club-course-lead')).toBeNull();
    expect(view.container.querySelector('[data-section]')).toBeNull();
```
After:
```ts
    expect(view.queryByTestId('course-hero')).toBeNull();
    expect(view.container.querySelector('[data-section]')).toBeNull();
```


### `src/test/cb92HowItPlays.test.tsx`

**21.** §5: tiles are gone, and a row is one element (label <span>, count <b>, share <em>).

Before:
```ts
const tiles = () => screen.getAllByTestId('how-it-plays-tile').map(t => t.textContent);
const rows = () => screen.queryAllByTestId('how-it-plays-row').map(r => {
  const label = r.textContent; const count = r.nextElementSibling!; const share = count.nextElementSibling!;
  return [label, count.textContent, share.textContent];
});
```
After:
```ts
const rows = () => screen.queryAllByTestId('how-it-plays-row').map(r => [r.querySelector('span')!.textContent, r.querySelector('b')!.textContent, r.querySelector('em')!.textContent]);
```

**22.** Name only (§5: no tiles).

Before:
```ts
  it('Sundridge East reads its tiles, rows, note and kicker', () => {
```
After:
```ts
  it('Sundridge East reads its title, rows, note and kicker', () => {
```

**23.** §5: no tiles; the card leads with its finding; "Double +" becomes "Double or worse".

Before:
```ts
    expect(tiles()).toEqual(['81.7average 18-hole score', '50%of holes made in par or better', '18hardest hole; your card makes it 5']);
    expect(rows()).toEqual([['Eagle', '18', '0.1%'], ['Birdie', '962', '7%'], ['Par', '6,210', '43%'], ['Bogey', '5,122', '36%'], ['Double +', '1,993', '14%']]);
```
After:
```ts
    expect(within(screen.getByTestId('how-it-plays')).getByRole('heading').textContent).toBe('Par is the most common score here');
    expect(screen.queryAllByTestId('how-it-plays-tile')).toHaveLength(0);
    expect(rows()).toEqual([['Eagle', '18', '0.1%'], ['Birdie', '962', '7%'], ['Par', '6,210', '43%'], ['Bogey', '5,122', '36%'], ['Double or worse', '1,993', '14%']]);
```

**24.** §0: the kicker's right part is written as in the mock ("14,305 holes") and upper-cased by the shared kicker style, not typed in capitals.

Before:
```ts
    expect(screen.getByTestId('how-it-plays-total').textContent).toBe('14,305 HOLES');
```
After:
```ts
    expect(screen.getByTestId('how-it-plays-total').textContent).toBe('14,305 holes');
```

**25.** As item 24.

Before:
```ts
    expect(screen.getByTestId('how-it-plays-total').textContent).toBe('38,412 HOLES');
```
After:
```ts
    expect(screen.getByTestId('how-it-plays-total').textContent).toBe('38,412 holes');
```

**26.** §5: the hardest-hole tile and the average tile are removed from How it plays. REMOVAL of five cases: 'stroke index 1 reads as your card says', 'null stroke index reads plain hardest hole', 'no full rounds gives a dash and the once-a-full-round label', 'no rank-1 hole gives the same dash', 'null avg_gross gives a dash'. The hardest hole is now the hero's emphasis and What stands out's Card row (brief198 §3, §4 cases); the null average is brief198 'a null average reads…' and brief197's second case.

Before:
```ts
  it('stroke index 1 reads as your card says', () => {
    render(<HowItPlaysSection data={payload({ holes: [{ hole_no: 4, stroke_index: 1, measured_rank: 1 }] as never })} />);
    expect(tiles()[2]).toBe('4hardest hole, as your card says');
  });
  it('null stroke index reads plain hardest hole', () => {
    render(<HowItPlaysSection data={payload({ holes: [{ hole_no: 4, stroke_index: null, measured_rank: 1 }] as never })} />);
    expect(tiles()[2]).toBe('4hardest hole');
  });
  it('no full rounds gives a dash and the once-a-full-round label', () => {
    render(<HowItPlaysSection data={payload({ complete_rounds: 0 })} />);
    expect(tiles()[2]).toBe('–hardest hole, once a full round is in');
  });
  it('no rank-1 hole gives the same dash', () => {
    render(<HowItPlaysSection data={payload({ holes: [] })} />);
    expect(tiles()[2]).toBe('–hardest hole, once a full round is in');
  });
  it('null avg_gross gives a dash', () => {
    render(<HowItPlaysSection data={payload({ avg_gross: null })} />);
    expect(tiles()[0]).toBe('–average 18-hole score, once a full round is in');
  });
```
After:
```ts
(removed)
```

**27.** §5 rename.

Before:
```ts
    expect(rows().map(r => r[0])).toEqual(['Birdie', 'Par', 'Bogey', 'Double +']);
```
After:
```ts
    expect(rows().map(r => r[0])).toEqual(['Birdie', 'Par', 'Bogey', 'Double or worse']);
```

**28.** §5 rename.

Before:
```ts
    expect(rows().map(r => r[0])).toEqual(['Hole in one', 'Albatross', 'Eagle', 'Birdie', 'Par', 'Bogey', 'Double +']);
```
After:
```ts
    expect(rows().map(r => r[0])).toEqual(['Hole in one', 'Albatross', 'Eagle', 'Birdie', 'Par', 'Bogey', 'Double or worse']);
```

**29.** §5: with no scored holes there are no tiles to draw, only the kicker. Renamed to match.

Before:
```ts
  it('outcomes_total 0 draws tiles only with a dash for tile 2', () => {
    render(<HowItPlaysSection data={payload({}, { eagle: 0, birdie: 0, par: 0, bogey: 0, double_plus: 0 })} />);
    expect(tiles()[1]).toBe('–of holes made in par or better');
```
After:
```ts
  it('outcomes_total 0 draws the kicker only', () => {
    render(<HowItPlaysSection data={payload({}, { eagle: 0, birdie: 0, par: 0, bogey: 0, double_plus: 0 })} />);
    expect(screen.getByTestId('how-it-plays').children).toHaveLength(1);
    expect(screen.getByTestId('how-it-plays-total').textContent).toBe('0 holes');
```


### `src/test/cb92HowItPlaysPage.test.tsx`

**30.** §3: the hero replaces the lead; How it plays still follows it directly when nothing stands out.

Before:
```ts
    const lead = view.container.querySelector('.club-course-lead')!;
```
After:
```ts
    const lead = view.getByTestId('course-hero');
```


### `src/test/cb93HoleByHole.test.tsx`

**31.** Name only: §7's expansion has no yards or counts line.

Before:
```ts
  it('opens one inset with known yards, four counts and denominator-based shares', () => {
```
After:
```ts
  it('opens one inset with its split bar, four shares and their labels', () => {
```

**32.** §7: the expansion opens with the four-segment bar; the "HOLE 18 · 402 YD · 738 ROUNDS" line is not in the mock.

Before:
```ts
    expect(inset.firstElementChild?.textContent).toBe('HOLE 18 · 402 YD · 738 ROUNDS');
```
After:
```ts
    expect(inset.firstElementChild).toBe(screen.getByTestId('hole-split-bar'));
```

**33.** §7: each of the four cells is the share over its label ("Birdie or better", …); counts are no longer listed. Same four shares as before.

Before:
```ts
    expect(rows.map(row => [row.nextElementSibling?.textContent, row.nextElementSibling?.nextElementSibling?.textContent])).toEqual([
      ['31', '4%'], ['248', '34%'], ['301', '41%'], ['158', '21%'],
    ]);
```
After:
```ts
    expect(rows.map(row => [row.querySelector('b')?.textContent, row.querySelector('span')?.textContent])).toEqual([
      ['4%', 'Birdie or better'], ['34%', 'Par'], ['41%', 'Bogey'], ['21%', 'Double or worse'],
    ]);
```

**34.** Name only (no yards line to omit).

Before:
```ts
  it('opening another hole closes the previous one and omits absent yards', () => {
```
After:
```ts
  it('opening another hole closes the previous one', () => {
```

**35.** §7: as item 32; the note is asserted instead.

Before:
```ts
    expect(screen.getByTestId('hole-inset').firstElementChild?.textContent).toBe('HOLE 7 · 738 ROUNDS');
```
After:
```ts
    expect(screen.getByTestId('hole-note').textContent).toMatch(/^Plays (\d+(st|nd|rd|th) )?hardest of the 18; the card makes it \d+\. From 738 full rounds\.$/);
```

**36.** Name only.

Before:
```ts
  it('zero full rounds removes controls and rows, using the single-course business label and singular round', () => {
```
After:
```ts
  it('zero full rounds removes controls and rows and says the table needs full rounds', () => {
```

**37.** §7: "No full rounds yet" and its one second line replace the sentence that named the course.

Before:
```ts
    expect(card().querySelector('p')?.textContent).toContain('Fenwick Park has 1 round so far, none with every hole.');
```
After:
```ts
    expect(within(card()).getByRole('heading').textContent).toBe('No full rounds yet');
    expect(card().querySelector('p')?.textContent).toBe('The hole table needs rounds with all 18 holes scored. It fills in as they arrive.');
```

**38.** Name only.

Before:
```ts
  it('no hole rows removes controls even when complete_rounds is positive and uses the within-club label', () => {
```
After:
```ts
  it('no hole rows removes controls even when complete_rounds is positive', () => {
```

**39.** §7: as item 37.

Before:
```ts
    expect(card().querySelector('p')?.textContent).toContain('the East Course has 12 rounds so far, none with every hole.');
```
After:
```ts
    expect(card().querySelector('p')?.textContent).toBe('The hole table needs rounds with all 18 holes scored. It fills in as they arrive.');
```

**40.** §7: the share is the cell's <b>.

Before:
```ts
    expect(screen.getAllByTestId('hole-split-row').map(row => row.nextElementSibling?.nextElementSibling?.textContent)).toEqual(['0%', '0%', '0%', '0%']);
```
After:
```ts
    expect(screen.getAllByTestId('hole-split-row').map(row => row.querySelector('b')?.textContent)).toEqual(['0%', '0%', '0%', '0%']);
```


### `src/test/cb94CardAgainstCourse.test.tsx`

**41.** §8: the none-flagged title.

Before:
```ts
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Every hole plays close to where your card puts it');
```
After:
```ts
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Every hole plays close to its stroke index');
```


### `src/test/cb95TeeSheet.test.tsx`

**42.** Name only: see item 43.

Before:
```ts
  it('week and year mark only the shared busiest and quiet choices', () => {
```
After:
```ts
  it('week and year mark only the shared busiest choice', () => {
```

**43.** §6.3: the mock marks only the busiest day; there is no separate quiet-day tint.

Before:
```ts
.toEqual(['quiet', 'quiet', 'ordinary', 'ordinary', 'ordinary', 'busiest', 'ordinary']);
```
After:
```ts
.toEqual(['ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'busiest', 'ordinary']);
```

**44.** §6.5: likewise only the busiest month is marked.

Before:
```ts
.toEqual(['ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'busiest', 'ordinary', 'ordinary', 'ordinary', 'quiet']);
```
After:
```ts
.toEqual(['ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'ordinary', 'busiest', 'ordinary', 'ordinary', 'ordinary', 'ordinary']);
```

**45.** §12: the hollow year is drawn by the chart's style (1.5px dashed), marked data-part, no longer an inline style.

Before:
```ts
    expect(coverage.querySelectorAll('[style*="dashed"]')).toHaveLength(1);
```
After:
```ts
    expect(coverage.querySelectorAll('[data-part]')).toHaveLength(1);
```


### `src/test/cb96WhoPlays.test.tsx`

**46.** §9: under 30 rounds the card now waits. The fixture had no `rounds` at all, which reads as 0; a real payload always has it.

Before:
```ts
const data = (bands: ReturnType<typeof mk>) => ({ handicap_bands: bands, handicap_rounds: bands.reduce((s, b) => s + b.rounds, 0), members: 21 }) as any;
```
After:
```ts
const data = (bands: ReturnType<typeof mk>) => ({ handicap_bands: bands, handicap_rounds: bands.reduce((s, b) => s + b.rounds, 0), members: 21, rounds: 901 }) as any;
```

**47.** Name only: see item 48.

Before:
```ts
  it('renders title, line, few rows and "and up"', () => {
```
After:
```ts
  it('renders title, line, few rows and the band label as sent', () => {
```

**48.** §9 / mock state 5: the band label is shown as sent ("28 and above") in the wider 98px column.

Before:
```ts
    expect(rows[6].textContent).toContain('28 and up');
```
After:
```ts
    expect(rows[6].textContent).toContain('28 and above');
```

**49.** §9 adds a Golfers column, so "no golfer counts" would be a false name and its first check contradicts the brief. Keeps the old-paragraph check.

Before:
```ts
  it('no golfer counts or old paragraph', () => {
    const v = render(<WhoPlaysSection data={data(mk([150, 267, 338, 96, 23, 14, 3]))} />);
    expect(v.container.textContent).not.toMatch(/golfers? *$|\d+ golfers?\b/i);
    expect(v.container.textContent).not.toMatch(/These golfer counts/);
```
After:
```ts
  it('no old paragraph', () => {
    const v = render(<WhoPlaysSection data={data(mk([150, 267, 338, 96, 23, 14, 3]))} />);
    expect(v.container.textContent).not.toMatch(/These golfer counts/);
```


### `src/test/cb97TeesRecords.test.tsx`

**50.** §10: "average index"; the rounds-against-busiest bar is replaced by the low / mid / high split bar.

Before:
```ts
    expect(subs[0]).toBe('22% of play · mean index 2.5');
    const bars = screen.getAllByTestId('tee-bar').map(e => parseFloat((e as HTMLElement).style.width));
    expect(bars[1]).toBe(100); expect(bars[0]).toBeCloseTo((164 / 468) * 100, 3);
```
After:
```ts
    expect(subs[0]).toBe('22% of play · average index 2.5');
    expect(screen.queryAllByTestId('tee-bar')).toHaveLength(0);
```

**51.** §10: "average index".

Before:
```ts
expect(subs[1]).toBe('50% of play · mean index +1.2');
```
After:
```ts
expect(subs[1]).toBe('50% of play · average index +1.2');
```

**52.** §10: the no-tee title.

Before:
```ts
    expect(v.container.textContent).toContain('No yardage has 10 rounds on it yet.');
```
After:
```ts
    expect(v.container.textContent).toContain('No tee has 10 full rounds yet');
```

**53.** §11: "held by {n} golfers".

Before:
```ts
'Set 27 Jun 2026 · 91 rounds since · 4 golfers have held it',
```
After:
```ts
'Set 27 Jun 2026 · 91 rounds since · held by 4 golfers',
```

**54.** §11: the no-record title.

Before:
```ts
    expect(v.container.textContent).toContain('No record has been set on this course by a connected member yet.');
```
After:
```ts
    expect(v.container.textContent).toContain('No records set here yet');
```


### `src/test/cb98Sample.test.tsx`

**55.** §12: Golfers / Rounds / Since tiles are removed (the hero carries them); three tiles of full, competition and social rounds; the second line ends at the month (this fixture has no latest round).

Before:
```ts
    expect(screen.getAllByTestId('sample-figure').map(e => e.textContent)).toEqual(['21', '901', '2018']);
    expect(screen.getByTestId('sample-line').textContent).toBe('Every golfer who connects their handicap adds their rounds here, back to March 2018, so each year holds more:');
```
After:
```ts
    expect(screen.queryAllByTestId('sample-figure')).toHaveLength(0);
    expect(screen.getAllByTestId('sample-tile').map(e => e.firstElementChild?.textContent)).toEqual(['738', '535', '366']);
    expect(screen.getByTestId('sample-line').textContent).toBe('Every golfer who connects their handicap adds their rounds here, back to March 2018.');
```

**56.** §12: the fine print is only the hollow-year line.

Before:
```ts
    expect(screen.getByTestId('sample-fine').textContent).toBe('2026 so far, drawn hollow. 738 of the 901 rounds carry all 18 holes, and the hole figures come from those. 535 were competition rounds and 366 social.');
```
After:
```ts
    expect(screen.getByTestId('sample-fine').textContent).toBe('2026 so far, drawn hollow. 2025 is the last complete year.');
```

**57.** §12: no year in progress drawn, so no fine print at all.

Before:
```ts
    expect(screen.getByTestId('sample-fine').textContent).not.toContain('drawn hollow');
```
After:
```ts
    expect(screen.queryByTestId('sample-fine')).toBeNull();
```

**58.** §12: the full-rounds figure is a tile, not a sentence.

Before:
```ts
    expect(screen.getByTestId('sample-fine').textContent).toContain('None of the 901 rounds carries all 18 holes yet.');
```
After:
```ts
    expect(screen.getAllByTestId('sample-tile')[0].textContent).toBe('0full 18-hole rounds, behind every hole figure');
```

**59.** §12: the singular sentences no longer exist. REMOVAL of the case 'one round singular forms'. Nothing replaces it: the tile shows the number.

Before:
```ts
  it('one round singular forms', () => {
    render(<SampleSection data={east({ rounds: 1, complete_rounds: 1, years: [], competition: null })} />);
    expect(screen.getByTestId('sample-fine').textContent).toMatch(/^The one round carries all 18 holes/);
    cleanup();
    render(<SampleSection data={east({ rounds: 1, complete_rounds: 0, years: [], competition: null })} />);
    expect(screen.getByTestId('sample-fine').textContent).toBe('The one round does not carry all 18 holes yet.');
  });
```
After:
```ts
(removed)
```

**60.** §12: competition and social are tiles, absent when competition is null. Not failing today, but it would pass for the wrong reason.

Before:
```ts
  it('no competition sentence without competition', () => {
    render(<SampleSection data={east({ competition: null })} />);
    expect(screen.getByTestId('sample-fine').textContent).not.toMatch(/competition rounds/);
```
After:
```ts
  it('no competition or social tile without competition', () => {
    render(<SampleSection data={east({ competition: null })} />);
    expect(screen.getAllByTestId('sample-tile').map(e => e.getAttribute('data-tile'))).toEqual(['full']);
```

**61.** §12: no Since tile; the line has no "so each year holds more".

Before:
```ts
  it('null first_round gives a dash and no date part', () => {
    render(<SampleSection data={east({ first_round: null })} />);
    expect(screen.getAllByTestId('sample-figure')[2].textContent).toBe('–');
    expect(screen.getByTestId('sample-line').textContent).toBe('Every golfer who connects their handicap adds their rounds here, so each year holds more:');
```
After:
```ts
  it('null first_round gives no date part', () => {
    render(<SampleSection data={east({ first_round: null })} />);
    expect(screen.getByTestId('sample-line').textContent).toBe('Every golfer who connects their handicap adds their rounds here.');
```


### `src/test/cb971TitleTracking.test.ts`

**62.** REMOVAL of the whole file (one case: 'tee sheet title letter spacing equals the other section titles'). It reads `teeSheet.css`, which no longer exists: §6 and §0 draw When they play with the shared Insights title, so there is no separate tee-sheet title to compare. Its other two checks look for `...SECTION_TITLE` in the sections file, which §0 replaces with the Insights title. Covered by brief198 'every card is the Insights card' and 'no Your courses rule uses … negative letter spacing'.


### `src/features/business/clubAnalytics/sections.tsx` (code, rides with items 5–13)

**63.** Delete `tiles` from `howItPlaysModel` and its import of `courseKpis`. I kept it only so `brief197.test.tsx` still compiled untouched; once that test reads the hero (items 5–13) nothing uses it.


### `src/test/fixtures/brief18EyebrowSites.json` and `src/test/brief18EyebrowInk.test.tsx` (found by the whole-suite sweep)

Failing now: `brief18EyebrowInk.test.tsx` line 196, 'every Part 1 eyebrow declaration computes to rgb(248, 250, 252)': `AssertionError: src/features/business/clubAnalytics/sections.tsx [sections-1] is found exactly once: expected +0 to be 1`.

**64.** §0: every Your courses card now draws the shared Insights kicker row (`.insights-visits-kicker`, already two entries in this list and still checked for the ink colour), so the six kicker sites this list names inside `sections.tsx` no longer exist. Remove these six entries:

```json
{ "file": "src/features/business/clubAnalytics/sections.tsx", "eyebrow": "sections-1" }
{ "file": "src/features/business/clubAnalytics/sections.tsx", "eyebrow": "sections-2" }
{ "file": "src/features/business/clubAnalytics/sections.tsx", "declaration": "HoleBySection.kicker" }
{ "file": "src/features/business/clubAnalytics/sections.tsx", "eyebrow": "sections-3" }
{ "file": "src/features/business/clubAnalytics/sections.tsx", "declaration": "S7_KICKER" }
{ "file": "src/features/business/clubAnalytics/sections.tsx", "declaration": "WhoPlaysSection.kicker" }
```

**65.** The list's own count, to match item 64.

Before:
```ts
expect(sites).toHaveLength(90);
```
After:
```ts
expect(sites).toHaveLength(84);
```

Proven in a scratch pass and put back: the case passes 1/1 with both.

## Whole-suite sweep (before any existing-test change)

Four quarters, 14,450 cases in 1,154 files: 14,406 pass, **44 fail in 14 existing files** — the 43 above plus the one in items 64–65. No other existing test fails.

## Cases removed (8), by name

- `cb92HowItPlays.test.tsx`: 'stroke index 1 reads as your card says'; 'null stroke index reads plain hardest hole'; 'no full rounds gives a dash and the once-a-full-round label'; 'no rank-1 hole gives the same dash'; 'null avg_gross gives a dash' (item 26)
- `businessHeadingCanon.test.tsx`: 'a club analytics sibling (Records) eyebrow and title sit at canon with the 5px gap' (item 14)
- `cb98Sample.test.tsx`: 'one round singular forms' (item 59)
- `cb971TitleTracking.test.ts`: 'tee sheet title letter spacing equals the other section titles' (item 62, whole file)

## Cases renamed (13)

brief197 ×3 (items 10, 12, 13), cb91 ×1 (16), cb92 ×2 (22, 29), cb93 ×4 (31, 34, 36, 38), cb95 ×1 (42), cb96 ×2 (47, 49), cb98Sample ×2 (60, 61). Listed in full in the report once applied.

## Pure-helper tests

`courseLead.test.ts` (22 cases), and the `weekRoom`, `whoPlaysLead`, `splitShareLabels` and `buildSiLadder` cases all pass unchanged. `courseLead` itself is untouched: the hero's new line is a new function beside it.
