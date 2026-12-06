# Brief 115 — approved case ledger

Ben approved corrections 1–29 on 6 December 2026. No test is removed, added or moved in this continuation. Every renamed or rewritten case and the exact before/after assertions are quoted in the diffs below. Reasons are the matching numbered proposals in `report.md`. Ben narrowed correction 22 at 21:07 UTC: the avatar/name profile assertion remains unchanged; the native sibling review button contains chip/text/meta and is checked in the existing correction 22 case.

## src/test/brief18EyebrowInk.test.tsx

```diff
--- before/src/test/brief18EyebrowInk.test.tsx
+++ after/src/test/brief18EyebrowInk.test.tsx
@@ -166,8 +166,8 @@
 }
 
 it('every Part 1 eyebrow declaration computes to rgb(248, 250, 252)', () => {
-  // Brief 110: Followers and Nearby moved to Head86 and no longer own eyebrow declarations. Brief 114: the Tour tab year heading moved to Head86.
-  expect(sites).toHaveLength(98);
+  // Brief 110: Followers and Nearby moved to Head86 and no longer own eyebrow declarations. Brief 114: the Tour tab year heading moved to Head86. Brief 115: How it plays and both What golfers say headings moved to Head86.
+  expect(sites).toHaveLength(95);
   for (const site of sites as Site[]) {
     let colour: unknown;
     if (site.selector) {
```

## src/test/fixtures/brief18EyebrowSites.json

```diff
--- before/src/test/fixtures/brief18EyebrowSites.json
+++ after/src/test/fixtures/brief18EyebrowSites.json
@@ -8,18 +8,6 @@
     "eyebrow": "club-from-the-club-1"
   },
   {
-    "file": "src/components/business/ClubHowItPlays.tsx",
-    "eyebrow": "club-how-it-plays-1"
-  },
-  {
-    "file": "src/components/business/ClubWhatGolfersSay.tsx",
-    "eyebrow": "club-what-golfers-say-1"
-  },
-  {
-    "file": "src/components/business/ClubWhatGolfersSay.tsx",
-    "eyebrow": "club-what-golfers-say-2"
-  },
-  {
     "file": "src/components/business/home/BusinessDoNextCard.tsx",
     "key": "business.doNext.kicker"
   },
```

## src/test/businessHeadingCanon.test.tsx

```diff
--- before/src/test/businessHeadingCanon.test.tsx
+++ after/src/test/businessHeadingCanon.test.tsx
@@ -68,9 +68,9 @@
     expect(sections).toMatch(/const S7_KICKER: React\.CSSProperties = \{ \.\.\.SECTION_EYEBROW,/);
     expect(sections).toMatch(/const S7_TITLE: React\.CSSProperties = \{ marginTop: SECTION_TITLE_GAP, \.\.\.SECTION_TITLE,/);
   });
-  it('the What golfers say empty-state title spreads SECTION_TITLE', () => {
+  it('the What golfers say empty-state title uses Head86', () => {
     const src = read('src/components/business/ClubWhatGolfersSay.tsx');
-    expect(src).toMatch(/<h2 style=\{\{ \.\.\.SECTION_TITLE, color: T\.ink, margin: 0 \}\}>\s*No one has reviewed/);
+    expect(src).toContain('<Head86 kicker="What golfers say" title={`No one has reviewed ${courseActivityClubName(businessName)} yet`} />');
   });
   it('the followers kicker uses shared Head86 at 11px / 700 / 0.16em', async () => {
     const { SECTION_EYEBROW } = await import('@/lib/tokens/type');
```

## src/test/cb103ClubHero.test.tsx

```diff
--- before/src/test/cb103ClubHero.test.tsx
+++ after/src/test/cb103ClubHero.test.tsx
@@ -184,10 +184,10 @@
     expect(props.onShare).toHaveBeenCalledTimes(1);
     expect(container.querySelector('[data-menu] button')).toBe(circles[1]);
   });
-  it('the page menu omits Share profile for the club hero', async () => {
+  it('the club page menu retains Share and supplies team Edit', async () => {
     const src = (await import('node:fs')).readFileSync('src/pages/BusinessProfilePage.tsx', 'utf8');
-    expect(src).toContain('renderMore={(trigger) => renderMenu(trigger, false)}');
-    expect(src.match(/\{withShare && \(/g)).toHaveLength(2);
+    expect(src).toContain('renderMore={trigger => renderMenu(trigger, true, { edit: clubTeam?.onEdit, locked: listingLocked, team: !!clubTeam })}');
+    expect(src.match(/\{withShare && \(/g)).toHaveLength(3);
   });
 });
 
@@ -269,7 +269,7 @@
   it('the page picks the club hero only under isClub', async () => {
     const src = (await import('node:fs')).readFileSync('src/pages/BusinessProfilePage.tsx', 'utf8');
     expect(src).toContain('const isClub = !!business.club_id && courses.length > 0;');
-    expect(src).toMatch(/\{isClub \? \(\s*<ClubProfileHero/);
+    expect(src).toMatch(/\{isClub \? \(\s*<BusinessProfileHero/);
   });
 });
 
@@ -318,7 +318,7 @@
 
     /* Nothing below the hero offers Book: the row that would carry it is
        absent, because a club's promoted book is treated as no promoted action. */
-    const hero = container.querySelector('[data-club-hero]')!;
+    const hero = container.querySelector('[data-biz110-hero]')!;
     const below = Array.from(container.querySelectorAll('button')).filter(b => !hero.contains(b));
     expect(below.some(b => (b.textContent || '').trim() === 'Book')).toBe(false);
     expect(screen.queryByRole('button', { name: 'Book' })).toBeNull();
```

## src/test/cb104ClubYou.test.tsx

```diff
--- before/src/test/cb104ClubYou.test.tsx
+++ after/src/test/cb104ClubYou.test.tsx
@@ -139,7 +139,7 @@
   });
   it('kicker uses the trimmed club name and the second sentence sits beneath the title as body', () => {
     const { container } = mount();
-    expect(container.querySelector('.club-you-kicker')?.textContent).toBe('You and Sundridge Park');
+    expect(container.querySelector('[data-club-you] .ov48-kicker')?.textContent).toBe('You and Sundridge Park');
     expect(container.querySelector('h2 + [data-club-you-body]')).not.toBeNull();
   });
   it('reuses exact per-course stats and all-time circle query inputs', () => {
@@ -149,20 +149,20 @@
       expect(mocks.players).toHaveBeenCalledWith('viewer', course.id, { ...DEFAULT_FILTERS, scope: 'circle', window: 'all' }, { limit: CIRCLE_PLAYERS_LIMIT });
     }
   });
-  it('faces render as SquircleAvatar with each player\'s userId and src, at most four', () => {
+  it('faces render at most four player photos with their ids and sources', () => {
     mocks.players.mockReturnValue({ data: ['a', 'b', 'c', 'd', 'e'].map(id => ({ ...player(id, `Name ${id}`), profile_photo_url: `https://cdn.example/${id}.jpg` })), isLoading: false });
     const { container } = mount();
-    const faces = [...container.querySelectorAll('[data-testid="squircle-avatar"]')] as HTMLElement[];
+    const faces = [...container.querySelectorAll('[data-face]')] as HTMLElement[];
     expect(faces).toHaveLength(4);
-    expect(faces.map(f => f.dataset.userId)).toEqual(['a', 'b', 'c', 'd']);
-    expect(faces.map(f => f.dataset.src)).toEqual(['a', 'b', 'c', 'd'].map(id => `https://cdn.example/${id}.jpg`));
+    expect(faces.map(f => f.getAttribute('data-face'))).toEqual(['a', 'b', 'c', 'd']);
+    expect(faces.map(f => f.querySelector('img')?.getAttribute('src'))).toEqual(['a', 'b', 'c', 'd'].map(id => `https://cdn.example/${id}.jpg`));
     expect(container.querySelectorAll('button, a')).toHaveLength(0);
   });
-  it('faces render as SquircleAvatar with hairlineRing', () => {
-    const { container } = mount();
-    const faces = [...container.querySelectorAll('[data-testid="squircle-avatar"]')] as HTMLElement[];
-    expect(faces.length).toBeGreaterThan(0);
-    for (const face of faces) expect(face.dataset.hairlineRing).toBe('true');
+  it('faces use the signed-off club ring', () => {
+    const css = readFileSync('src/styles/business-profile-110.css', 'utf8');
+    const face = css.match(/\.club115-face \{([^}]*)\}/)?.[1];
+    expect(face).toContain('border:2px solid #16161A');
+    expect(face).toContain('border-radius:10px');
   });
 });
 
```

## src/test/cb105ClubHowItPlays.test.tsx

```diff
--- before/src/test/cb105ClubHowItPlays.test.tsx
+++ after/src/test/cb105ClubHowItPlays.test.tsx
@@ -1,8 +1,7 @@
 /** CB105 — golf club profile section 3, "How it plays". */
 import { afterEach, describe, expect, it, vi } from 'vitest';
-import { cleanup, fireEvent, render } from '@testing-library/react';
+import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
 import { ClubHowItPlays, pickEasiestHole, pickHardestHole, type BusinessClubCourse } from '@/components/business/ClubHowItPlays';
-import { A } from '@/features/courses/components/holes/analytical/tokens';
 import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
 
 vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
@@ -24,29 +23,35 @@
 afterEach(() => { cleanup(); mocks.stats = {}; mocks.holes = {}; });
 
 describe('CB105 How it plays', () => {
-  it('header totals rounds across courses with locale grouping, and is singular at one', () => {
+  it('Head86 totals rounds across courses with locale grouping, and is singular at one', async () => {
     mocks.stats = { east: st(901), west: st(863) };
-    expect(render2().querySelector('[data-club-plays-total]')?.textContent).toBe('1,764 rounds');
+    const c = render2();
+    await waitFor(() => expect(c.querySelector('.cp86-title')?.textContent).toBe('Two courses, 1,764 rounds'));
     cleanup();
-    mocks.stats = { east: st(1) };
-    expect(render2([east]).querySelector('[data-club-plays-total]')?.textContent).toBe('1 round');
+    mocks.stats = { east: st(1, { harder_than_pct: null }) };
+    const single = render2([east]);
+    await waitFor(() => expect(single.querySelector('.cp86-title')?.textContent).toBe('1 round logged here'));
   });
 
-  it('shows short course names and per-course round counts', () => {
+  it('shows short course names and per-course round counts', async () => {
     mocks.stats = { east: st(901), west: st(1) };
     const c = render2();
+    await waitFor(() => expect(block(c, 'east')).not.toBeNull());
     expect(block(c, 'east').querySelector('[data-club-plays-name]')?.textContent).toBe('East Course');
     expect(block(c, 'east').querySelector('[data-club-plays-count]')?.textContent).toBe('901 rounds ›');
+    fireEvent.click(c.querySelectorAll('[data-club115-switch] button')[1]);
     expect(block(c, 'west').querySelector('[data-club-plays-count]')?.textContent).toContain('1 round ›');
   });
 
-  it('Early data tag at 1–9 rounds, not at 10', () => {
+  it('Early data tag at 1–9 rounds, not at 10', async () => {
     mocks.stats = { east: st(9), west: st(10) };
     const c = render2();
-    expect(block(c, 'east').querySelector('[data-club-plays-early]')).not.toBeNull();
+    await waitFor(() => expect(block(c, 'east').querySelector('[data-club-plays-early]')).not.toBeNull());
+    fireEvent.click(c.querySelectorAll('[data-club115-switch] button')[1]);
     expect(block(c, 'west').querySelector('[data-club-plays-early]')).toBeNull();
     cleanup(); mocks.stats = { east: st(1) };
-    expect(block(render2([east]), 'east').querySelector('[data-club-plays-early]')).not.toBeNull();
+    const single = render2([east]);
+    await waitFor(() => expect(block(single, 'east').querySelector('[data-club-plays-early]')).not.toBeNull());
   });
 
   it('No rounds yet shows nothing else', () => {
@@ -59,40 +64,44 @@
     expect(b.querySelector('[data-club-plays-early]')).toBeNull();
   });
 
-  it('loading shows the head row name only', () => {
-    const b = block(render2([east]), 'east');
-    expect(b.querySelector('[data-club-plays-name]')).not.toBeNull();
-    expect(b.querySelector('[data-club-plays-count]')).toBeNull();
-    expect(b.querySelector('[data-club-plays-cells]')).toBeNull();
+  it('loading shows Shell87 before the first course settles', () => {
+    const c = render2([east]);
+    expect(c.querySelector('[data-shell87="club-how-it-plays"]')).not.toBeNull();
+    expect(block(c, 'east')).toBeNull();
   });
 
-  it('cells adapt to two columns when harder_than_pct is null', () => {
+  it('cells adapt to two columns when harder_than_pct is null', async () => {
     mocks.stats = { east: st(20, { harder_than_pct: null }), west: st(20) };
     const c = render2();
+    await waitFor(() => expect(block(c, 'east')).not.toBeNull());
     const e = block(c, 'east').querySelector('[data-club-plays-cells]') as HTMLElement;
     expect(e.querySelectorAll('[data-club-plays-cell]').length).toBe(2);
     expect(e.style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
+    fireEvent.click(c.querySelectorAll('[data-club115-switch] button')[1]);
     const w = block(c, 'west').querySelector('[data-club-plays-cells]') as HTMLElement;
     expect(w.querySelectorAll('[data-club-plays-cell]').length).toBe(3);
     expect(w.textContent).toContain('+11.2');
     expect(w.textContent).toContain('81%');
   });
 
-  it('strip has one bar per hole (18 and 9), proportional heights, 8% floor and one red bar', () => {
+  it('strip has one bar per hole (18 and 9), proportional heights, 8% floor and one red bar', async () => {
     mocks.stats = { east: st(20), west: st(20) };
     const eighteen = Array.from({ length: 18 }, (_, i) => hole(i + 1, i === 17 ? 1 : i === 0 ? -0.2 : 0.5));
     mocks.holes = { east: analysis(eighteen), west: analysis(Array.from({ length: 9 }, (_, i) => hole(i + 1, i === 2 ? 2 : 0.1))) };
     const c = render2();
+    await waitFor(() => expect(block(c, 'east')).not.toBeNull());
     const bars = block(c, 'east').querySelectorAll<HTMLElement>('[data-club-plays-strip] i');
     expect(bars.length).toBe(18);
     expect(bars[17].style.height).toBe('100%');
     expect(bars[1].style.height).toBe('50%');
     expect(bars[0].style.height).toBe('8%');
     expect(block(c, 'east').querySelectorAll('[data-hardest="true"]').length).toBe(1);
+    fireEvent.click(c.querySelectorAll('[data-club115-switch] button')[1]);
     const nine = block(c, 'west').querySelectorAll<HTMLElement>('[data-club-plays-strip] i');
     expect(nine.length).toBe(9);
     expect(nine[1].style.height).toBe('8%');
-    expect(block(c, 'west').textContent).toContain('Over par by hole9');
+    expect(block(c, 'west').textContent).toContain('Over par, hole by hole');
+    expect(block(c, 'west').textContent).toContain('9');
   });
 
   it('cell and red bar name the same hole, ties broken by stroke index', () => {
@@ -115,10 +124,13 @@
     expect(b.querySelector('[data-club-plays-strip]')).toBeNull();
   });
 
-  it('block tap calls the open handler with id and position', () => {
+  it('block tap calls the open handler with id and position', async () => {
     mocks.stats = { east: st(20), west: st(20) };
     const onOpen = vi.fn();
-    fireEvent.click(block(render2([east, west], onOpen), 'west'));
+    const c = render2([east, west], onOpen);
+    await waitFor(() => expect(block(c, 'east')).not.toBeNull());
+    fireEvent.click(c.querySelectorAll('[data-club115-switch] button')[1]);
+    fireEvent.click(block(c, 'west').querySelector('.club115-course-head') as HTMLElement);
     expect(onOpen).toHaveBeenCalledWith('west', 1);
   });
 
@@ -141,10 +153,10 @@
     expect(pickEasiestHole(holes)).toBe(17);
     const b = block(render2([east]), 'east');
     const bars = b.querySelectorAll<HTMLElement>('[data-club-plays-strip] i');
-    expect(bars[16].style.background).toBe(norm(A.GREEN));
-    expect(bars[3].style.background).toBe(norm(A.RED));
-    expect(bars[0].style.background).not.toBe(norm(A.GREEN));
-    expect(bars[0].style.background).not.toBe(norm(A.RED));
+    expect(bars[16].style.background).toBe(norm('#3DDC97'));
+    expect(bars[3].style.background).toBe(norm('#F0544A'));
+    expect(bars[0].style.background).not.toBe(norm('#3DDC97'));
+    expect(bars[0].style.background).not.toBe(norm('#F0544A'));
   });
 });
 
```

## src/test/cb106ClubWhatGolfersSay.test.tsx

```diff
--- before/src/test/cb106ClubWhatGolfersSay.test.tsx
+++ after/src/test/cb106ClubWhatGolfersSay.test.tsx
@@ -79,8 +79,7 @@
   });
   it('shows the average to one decimal with "out of 10"', () => {
     mount();
-    expect(screen.getByText('8.2')).toBeTruthy();
-    expect(screen.getByText('out of 10')).toBeTruthy();
+    expect(card().querySelector('.cp86-title')?.textContent).toBe('Rated 8.2 out of 10');
   });
   it('renders sub-score bars in the fixed order with white fills at score×10%', () => {
     mount();
@@ -89,7 +88,7 @@
     const design = card().querySelector('[data-category-bar="design"]') as HTMLElement;
     const fill = design.querySelector('[data-category-fill]') as HTMLElement;
     expect(fill.style.width).toBe('81%');
-    expect(fill.style.background).toBe('rgb(248, 250, 252)');
+    expect(readFileSync('src/styles/business-profile-110.css', 'utf8')).toMatch(/\.club115-subratings u \{[^}]*background:rgba\(248,250,252,\.78\)/);
     expect(within(design).getByText('8.1')).toBeTruthy();
   });
   it('drops null sub-score rows', () => {
@@ -110,7 +109,9 @@
     expect(avatar.getAttribute('data-hairline-ring')).toBe('true');
     const chip = card().querySelector('[data-club-say-chip]') as HTMLElement;
     expect(chip.textContent).toBe('8.5');
-    expect(chip.style.color).toBe('rgb(248, 250, 252)');
+    const css = readFileSync('src/styles/business-profile-110.css', 'utf8');
+    expect(css).toMatch(/\.club115-rating-chip \{[^}]*color:var\(--biz110-ink\)/);
+    expect(css).toContain('--biz110-ink:#F8FAFC');
   });
   it('clamps the review text to three lines', () => {
     mount();
@@ -135,16 +136,25 @@
   });
   it('tapping the quoted review opens the course Reviews tab with highlight=ratingId', () => {
     mount();
-    fireEvent.click(card().querySelector('[data-club-say-review]') as HTMLElement);
-    expect(screen.getByTestId('loc').textContent).toBe('/courses/east?tab=reviews&highlight=r1');
+    const reviewOpen = card().querySelector('[data-club-say-review-open]') as HTMLElement;
+    expect(reviewOpen.tagName).toBe('BUTTON');
+    expect(reviewOpen.querySelector('button')).toBeNull();
+    expect(reviewOpen.contains(card().querySelector('[data-club-say-profile]'))).toBe(false);
+    for (const selector of ['[data-club-say-chip]', '[data-club-say-text]', 'small']) {
+      const target = reviewOpen.querySelector(selector) as HTMLElement;
+      expect(target).not.toBeNull();
+      fireEvent.click(target);
+      expect(screen.getByTestId('loc').textContent).toBe('/courses/east?tab=reviews&highlight=r1');
+    }
   });
 });
 
 describe('CB106 foot', () => {
-  it('single-course Read all opens the course Reviews tab at the first review beside Rate it', () => {
+  it('single-course All reviews opens the course Reviews tab at the first review beside Rate it', () => {
     mocks.stats.mockReturnValue({ data: stats({ totalReviews: 12, courses: [{ id: 'east', name: east.name, avgRating: 7.6, reviewCount: 12, recentCount: 0 }] }), isLoading: false });
     mount({ courses: [east] });
-    const readAll = screen.getByText('Read all 12 reviews ›');
+    const readAll = card().querySelector('[data-club-say-read-all]') as HTMLElement;
+    expect(readAll.querySelector('b')?.textContent).toBe('All 12 reviews');
     fireEvent.click(readAll);
     expect(screen.getByTestId('loc').textContent).toBe('/courses/east?tab=reviews&at=reviews');
     expect(screen.getByText('Rate it')).toBeTruthy();
@@ -199,19 +209,23 @@
   it('invites signed-in non-team viewers to be first', () => {
     empty();
     mount();
-    expect(screen.getByText('No one has reviewed Sundridge Park yet.')).toBeTruthy();
+    expect(screen.getByText('No one has reviewed Sundridge Park yet')).toBeTruthy();
     expect(screen.getByText('Played it? Be the first.')).toBeTruthy();
     expect(screen.getByText('Rate it')).toBeTruthy();
   });
-  it('renders no card for team members', () => {
+  it('renders the empty head without a card or Rate for team members', () => {
     empty();
     mount({ isTeamMember: true });
-    expect(screen.queryByText('What golfers say')).toBeNull();
+    expect(card().querySelector('.ov48-kicker')).not.toBeNull();
+    expect(card().querySelector('.biz110-card')).toBeNull();
+    expect(screen.queryByText('Rate it')).toBeNull();
   });
-  it('renders no card for signed-out viewers', () => {
+  it('renders the empty head without a card or Rate for signed-out viewers', () => {
     empty();
     mount({ viewerId: undefined });
-    expect(screen.queryByText('What golfers say')).toBeNull();
+    expect(card().querySelector('.ov48-kicker')).not.toBeNull();
+    expect(card().querySelector('.biz110-card')).toBeNull();
+    expect(screen.queryByText('Rate it')).toBeNull();
   });
   it('renders no card while stats are loading', () => {
     mocks.stats.mockReturnValue({ data: undefined, isLoading: true });
```

## src/test/cb107ClubVisiting.test.tsx

```diff
--- before/src/test/cb107ClubVisiting.test.tsx
+++ after/src/test/cb107ClubVisiting.test.tsx
@@ -261,16 +261,17 @@
   });
   it('no tab bar when only Posts remains; Posts content renders directly', async () => {
     const { container } = page();
-    await waitFor(() => expect(container.querySelector('[data-club-visiting]')).toBeTruthy());
+    await waitFor(() => expect(container.querySelector('[data-posts-content]')).toBeTruthy());
     expect(screen.queryByRole('tablist')).toBeNull();
     expect(container.querySelector('[data-posts-content]')).toBeTruthy();
   });
-  it('Team stays conditional and moves into Visiting as Meet the team', async () => {
+  it('Team stays conditional in its own section and leaves Visiting', async () => {
     team = [{ is_public: true }];
     const { container } = page();
-    await waitFor(() => expect(container.querySelector('[data-club-visiting]')).toBeTruthy());
+    await waitFor(() => expect(container.querySelector('[data-club115-team]')).toBeTruthy());
     expect(screen.queryByRole('tablist')).toBeNull();
-    expect(container.querySelector('[data-club-visiting] [data-visiting-row="team"]')).toBeTruthy();
+    expect(container.querySelector('[data-club115-team]')).toBeTruthy();
+    expect(container.querySelector('[data-club-visiting] [data-visiting-row="team"]')).toBeNull();
   });
   it('a non-club adds Visiting contacts with no tabs; From {name} follows Visiting', async () => {
     const { container } = page({ club_id: null, website: 'club.example', booking_url: 'https://book.example', primary_action: 'book' });
```

## src/test/cb108ClubFeed.test.tsx

```diff
--- before/src/test/cb108ClubFeed.test.tsx
+++ after/src/test/cb108ClubFeed.test.tsx
@@ -192,7 +192,7 @@
 
 describe('CB108 club page tabs', () => {
   it('a club has no tab bar; From the club is last and follows Visiting', async () => {
-    const { container } = page();
+    const { container } = page({ website: 'club.example' });
     await waitFor(() => expect(container.querySelector('[data-club-feed]')).toBeTruthy());
     expect(screen.queryByRole('tablist')).toBeNull();
     expect(screen.queryByRole('tab')).toBeNull();
```

## src/test/club115.test.tsx

```diff
--- before/src/test/club115.test.tsx
+++ after/src/test/club115.test.tsx
@@ -115,7 +115,7 @@
   it('clubOverPar weights measured averages by rounds and ignores nulls', () => { expect(clubOverPar([{ name: 'A', rounds_tracked: 10, avg_over_par: 10 }, { name: 'B', rounds_tracked: 30, avg_over_par: 20 }, { name: 'C', rounds_tracked: 99, avg_over_par: null }])).toBe(17.5); expect(clubOverPar([{ name: 'A', rounds_tracked: 2 }])).toBeNull(); });
   it('playsLead compares hardest and easiest with bold values and percentile', () => { const parts = playsLead([{ name: east.name, rounds_tracked: 10, avg_over_par: 15.3, harder_than_pct: 77 }, { name: west.name, rounds_tracked: 10, avg_over_par: 14.7 }]); expect(text(parts)).toBe('The East plays 0.6 shots harder than the West, and harder than 77% of courses.'); expect(bold(parts)).toEqual(['East', '0.6', '77%']); });
   it('comparison omits an absent percentile', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 2, avg_over_par: 2 }, { name: west.name, rounds_tracked: 2, avg_over_par: 1 }]))).toBe('The East plays 1.0 shots harder than the West.'); });
-  it('same scoring uses the rounds-weighted signed average', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 1, avg_over_par: 1.78 }, { name: west.name, rounds_tracked: 3, avg_over_par: 1.8 }]))).toBe('The East and the West play the same, +1.8 over par on average.'); });
+  it('same scoring uses the rounds-weighted signed average', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 1, avg_over_par: 1.78 }, { name: west.name, rounds_tracked: 3, avg_over_par: 1.8 }]))).toBe('The West and the East play the same, +1.8 over par on average.'); });
   it('one course and one round use singular plus early-data copy', () => { expect(text(playsLead([{ name: east.name, rounds_tracked: 1 }]))).toBe('From 1 round logged here so far. Early data: every new round sharpens it.'); });
   it('no rounds names the short club and explains the future section', () => { expect(text(playsLead([], 'Royal Ascot Golf Club'))).toContain('how Royal Ascot Golf Club scores'); });
   it('playsTitle covers none, multiple and single-course percentile/fallback states', () => { expect(playsTitle([])).toBe('No rounds logged here yet'); expect(playsTitle([{ name: 'A', rounds_tracked: 1000 }, { name: 'B', rounds_tracked: 2 }])).toBe('Two courses, 1,002 rounds'); expect(playsTitle([{ name: 'A', rounds_tracked: 2, harder_than_pct: 77 }])).toBe('Harder than 77% of courses'); expect(playsTitle([{ name: 'A', rounds_tracked: 1 }])).toBe('1 round logged here'); });
@@ -135,7 +135,7 @@
   it('page glass and three tiles settle from existing reads', async () => { state.business = business(); state.courses = [east, west]; state.review = reviewStats(); state.rounds = 20; state.stats = { east: courseStats(10, { avg_over_par: 10 }), west: courseStats(10, { avg_over_par: 20 }) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-glass]')).not.toBeNull()); expect(node('[data-club115-glass]').textContent).toContain('From 9 reviews'); expect(node('[data-club115-tiles]').textContent).toContain('+15.0'); });
   it('early rounds caption, member fallback and two tiles without over par', async () => { state.business = business(); state.courses = [east]; state.rounds = 5; state.memberCount = null; state.stats = { east: courseStats(5, { avg_over_par: null }) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-tile="rounds"]')).not.toBeNull()); expect(node('[data-club115-tile="rounds"]').textContent).toContain('Early data'); expect(node('[data-club115-tile="members"] b').textContent).toBe('—'); expect(document.querySelectorAll('[data-club115-tile]')).toHaveLength(2); expect(node('[data-club115-tiles]').style.gridTemplateColumns).toBe('repeat(2,minmax(0,1fr))'); });
   it('zero rounds has no tiles; pending rounds reserve three bones', async () => { state.business = business(); state.courses = [east]; state.rounds = 0; state.stats = { east: courseStats(0) }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club-how-it-plays]')).not.toBeNull()); expect(document.querySelector('[data-club115-tiles]')).toBeNull(); cleanup(); state.rounds = null; state.stats = { east: 'pending' }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelectorAll('[data-club115-tile-bone]')).toHaveLength(3)); expect(document.querySelector('[data-shell87="club-how-it-plays"]')).not.toBeNull(); });
-  it('team page keeps Edit as the first menu item rather than an action cell', async () => { state.business = business(); state.courses = [east]; state.rounds = 0; state.stats = { east: courseStats(0) }; state.membership = { role: 'owner', canManage: true, canViewInsights: true }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-actions="team"]')).not.toBeNull()); expect(document.querySelector('[data-club115-actions="team"] [data-biz110-action="edit"]')).toBeNull(); fireEvent.pointerDown(node('[data-club115-actions="team"] [data-biz110-action="more"]'), { button: 0, ctrlKey: false, pointerType: 'mouse' }); const edit = await waitFor(() => { const items = [...document.querySelectorAll('[role="menuitem"]')]; if (!items.length || items[0].textContent !== 'Edit profile') throw new Error('Edit is not first'); return items[0] as HTMLElement; }); fireEvent.click(edit); expect(node('[data-loc]').textContent).toBe('/business/biz/edit'); });
+  it('team page keeps Edit as the first menu item rather than an action cell', async () => { state.business = business(); state.courses = [east]; state.rounds = 0; state.stats = { east: courseStats(0) }; state.membership = { role: 'owner', canManage: true, canViewInsights: true }; mount(<BusinessProfilePage />, '/business/biz'); await waitFor(() => expect(document.querySelector('[data-club115-actions="team"]')).not.toBeNull()); expect(document.querySelector('[data-club115-actions="team"] [data-biz110-action="edit"]')).toBeNull(); const trigger = node('[data-club115-actions="team"] [data-biz110-action="more"]'); trigger.focus(); fireEvent.keyDown(trigger, { key: 'Enter' }); const edit = await waitFor(() => { const items = [...document.querySelectorAll('[role="menuitem"]')]; if (!items.length || items[0].textContent !== 'Edit profile') throw new Error('Edit is not first'); return items[0] as HTMLElement; }); fireEvent.click(edit); expect(node('[data-loc]').textContent).toBe('/business/biz/edit'); });
 });
 
 describe('How it plays', () => {
```

## Further two test-only corrections approved at 21:12 UTC

Only the following selector, import/mock and single fixture changes were applied. Every other assertion is unchanged; no case added, deleted or renamed.

```diff
diff --git a/src/test/cb104ClubYou.test.tsx b/src/test/cb104ClubYou.test.tsx
index 84fb2d0f99..44e4aeb0fc 100644
--- a/src/test/cb104ClubYou.test.tsx
+++ b/src/test/cb104ClubYou.test.tsx
@@ -140,7 +140,7 @@ describe('CB104 card visibility and existing reads', () => {
   it('kicker uses the trimmed club name and the second sentence sits beneath the title as body', () => {
     const { container } = mount();
     expect(container.querySelector('[data-club-you] .ov48-kicker')?.textContent).toBe('You and Sundridge Park');
-    expect(container.querySelector('h2 + [data-club-you-body]')).not.toBeNull();
+    expect(container.querySelector('[data-ov48-head] + [data-club-you-body]')).not.toBeNull();
   });
   it('reuses exact per-course stats and all-time circle query inputs', () => {
     mount();
diff --git a/src/test/cb107ClubVisiting.test.tsx b/src/test/cb107ClubVisiting.test.tsx
index 1ee0b137e6..bcc8673831 100644
--- a/src/test/cb107ClubVisiting.test.tsx
+++ b/src/test/cb107ClubVisiting.test.tsx
@@ -8,10 +8,11 @@ import { MemoryRouter, Route, Routes } from 'react-router-dom';
 import BusinessProfilePage from '@/pages/BusinessProfilePage';
 import { openExternalUrl } from '@/utils/median/openExternalUrl';
 import { toast } from '@/lib/toast';
+import type { BusinessMember } from '@/hooks/useBusinessTeam';
 
 vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
 const rpc = vi.fn();
-let team: { is_public: boolean }[] = [];
+let team: BusinessMember[] = [];
 vi.mock('@/integrations/supabase/client', () => ({
   supabase: { rpc: (...a: unknown[]) => rpc(...a), from: () => chainable() },
 }));
@@ -45,7 +46,7 @@ vi.mock('@/hooks/useBusinessPosts', () => ({
   useBusinessPostsCount: () => ({ data: 0 }), useBusinessPosts: () => ({ data: [] }),
 }));
 vi.mock('@/hooks/useBusinessFollow', () => ({ useBusinessFollowersCount: () => ({ data: 0 }) }));
-vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: team }) }));
+vi.mock('@/hooks/useBusinessTeam', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), useBusinessTeam: () => ({ data: team }) }));
 vi.mock('@/hooks/useBusinessReviewStats', () => ({ useBusinessReviewStats: () => ({ data: null }) }));
 vi.mock('@/hooks/useClubRoundsTracked', () => ({ useClubRoundsTracked: () => null }));
 vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
@@ -266,7 +267,7 @@ describe('CB107 page integration', () => {
     expect(container.querySelector('[data-posts-content]')).toBeTruthy();
   });
   it('Team stays conditional in its own section and leaves Visiting', async () => {
-    team = [{ is_public: true }];
+    team = [{ id: 'm1', user_profile_id: 'u1', role: 'editor', created_at: '2026-12-06T00:00:00Z', is_public: true, job_title: null, user_profile: { id: 'u1', display_name: 'Team member', username: 'team-member', profile_photo_url: null } }];
     const { container } = page();
     await waitFor(() => expect(container.querySelector('[data-club115-team]')).toBeTruthy());
     expect(screen.queryByRole('tablist')).toBeNull();
```

- CB104: Head86 owns the heading wrapper; the same body-sibling assertion now selects that wrapper.
- CB107: preserve real module exports and provide the complete member shape consumed by the real team row; all section assertions remain unchanged.

## Five test-only updates approved at 21:19 UTC

No app changes and no case count changes. Unrelated non-club assertions are unchanged.

Reasons: CB112 now checks the signed-off club team/visitor actions; CB113 matches the actual club source call; CB115 scopes placement to the non-club branch; CB117 keeps capability authority while checking the outer non-club branch and explicit false flag; CB119 checks Posts / From {business name} and the signed-off empty copy, with contact content supplied to retain Visiting-before-Posts.

```diff
diff --git a/src/test/cb112BusinessHero.test.tsx b/src/test/cb112BusinessHero.test.tsx
index ad15fa2601..8c443667a9 100644
--- a/src/test/cb112BusinessHero.test.tsx
+++ b/src/test/cb112BusinessHero.test.tsx
@@ -400,23 +400,23 @@ describe('CB112 figure placement', () => {
 });
 
 describe('CB112 clubs unchanged', () => {
-  it('club keeps the tee-time pill, Your courses white and its own cells', async () => {
+  it('club uses Brief 115 team and visitor actions', async () => {
     rpc.mockResolvedValue({ data: null, error: null });
     state.courses = [{ id: 'k1', name: 'Sundridge', region: 'Kent', country: 'England', thumbnail_image: null }];
     state.membership = { role: 'owner', canViewInsights: true, canManage: true };
     state.business = fixture({ club_id: 'c1', category: 'Golf Club', is_verified: true });
     const { container } = renderPage();
-    // Club: the team row carries Your courses (white) before Insights (glass).
-    await waitFor(() => expect(container.querySelectorAll('[data-club-actions="team"] button')).toHaveLength(4));
-    const row = Array.from(container.querySelectorAll('[data-club-actions="team"] button')) as HTMLElement[];
-    expect(row[0].style.background).toBe('rgb(248, 250, 252)');
+    await waitFor(() => expect(container.querySelectorAll('[data-club115-actions="team"] button')).toHaveLength(4));
+    const row = Array.from(container.querySelectorAll('[data-club115-actions="team"] button')) as HTMLElement[];
+    expect(row.map(button => button.getAttribute('data-biz110-action'))).toEqual(['your-courses', 'insights', 'post', 'more']);
     expect(row[1]).toBe(container.querySelector('[data-insights-pill]'));
-    expect(row[1].style.background).toBe('rgba(255, 255, 255, 0.07)');
     expect(container.querySelector('[data-cell="followers"]')).toBeNull();
     state.membership = null;
     cleanup();
     const v = renderPage();
     await waitFor(() => expect(v.container.querySelector('[data-tee-soon]')).not.toBeNull());
+    expect(Array.from(v.container.querySelectorAll('[data-club115-actions="visitor"] button')).map(button => button.getAttribute('data-biz110-action'))).toEqual(['follow', 'business', 'message', 'more']);
+    expect(v.container.querySelector('[data-club115-actions="visitor"] [data-tee-soon]')).not.toBeNull();
     expect(v.container.querySelector('[data-second-pill]')).toBeNull();
   });
 });
diff --git a/src/test/cb113BusinessYouCard.test.tsx b/src/test/cb113BusinessYouCard.test.tsx
index bce418d82c..02b2273f91 100644
--- a/src/test/cb113BusinessYouCard.test.tsx
+++ b/src/test/cb113BusinessYouCard.test.tsx
@@ -209,7 +209,7 @@ describe('CB113 club separation', () => {
   });
   it('the page renders ClubYouCard unchanged and BusinessYouCard after it', () => {
     const src = readFileSync(resolve(process.cwd(), 'src/pages/BusinessProfilePage.tsx'), 'utf8');
-    expect(src).toContain('<ClubYouCard isClub={isClub} viewerId={user?.id} courses={courses} businessName={business.name} />');
+    expect(src).toContain('<ClubYouCard isClub viewerId={user?.id} courses={courses} businessName={business.name} isTeamMember={!!membership} />');
     expect(src.indexOf('<BusinessYouCard')).toBeGreaterThan(src.indexOf('<ClubYouCard'));
   });
 });
diff --git a/src/test/cb115BusinessFollowers.test.tsx b/src/test/cb115BusinessFollowers.test.tsx
index 1b8b89ed7a..13dc7711fc 100644
--- a/src/test/cb115BusinessFollowers.test.tsx
+++ b/src/test/cb115BusinessFollowers.test.tsx
@@ -184,15 +184,16 @@ describe('CB115 courses and foot', () => {
 
 describe('CB115 placement', () => {
   const src = readFileSync(resolve(process.cwd(), 'src/pages/BusinessProfilePage.tsx'), 'utf8');
-  it('after the nearby card and the You card, before How it plays/tabs', () => {
+  it('non-club followers follow the nearby card and the You card within their branch', () => {
+    const branch = src.slice(src.indexOf('<BusinessYouCard'), src.indexOf('{/* Bottom spacer */}'));
     const you = src.indexOf('<BusinessYouCard');
-    const near = src.indexOf('<BusinessNearbyCourses');
-    const fol = src.indexOf('<BusinessFollowersCard');
-    const hip = src.indexOf('<ClubHowItPlays');
+    const near = branch.indexOf('<BusinessNearbyCourses');
+    const fol = branch.indexOf('<BusinessFollowersCard');
+    const end = branch.indexOf('</>}');
     expect(you).toBeGreaterThan(0);
-    expect(near).toBeGreaterThan(you);
+    expect(near).toBeGreaterThan(branch.indexOf('<BusinessYouCard'));
     expect(fol).toBeGreaterThan(near);
-    expect(hip).toBeGreaterThan(fol);
+    expect(end).toBeGreaterThan(fol);
   });
 });
 
diff --git a/src/test/cb117BusinessMentions.test.tsx b/src/test/cb117BusinessMentions.test.tsx
index ee0368854e..f003158940 100644
--- a/src/test/cb117BusinessMentions.test.tsx
+++ b/src/test/cb117BusinessMentions.test.tsx
@@ -38,5 +38,5 @@ describe('CB117 business mentions', () => {
   it('hidden row retains label and shows restore action', async () => { f.payload.posts = [{ ...post, hidden: true }]; mount({ canManage: true }); await waitFor(() => node('[data-mention-hidden]')); expect(node('[data-mention-post]')).toHaveAttribute('data-hidden', 'true'); fireEvent.click(node('[data-mention-menu]')); await waitFor(() => node('[data-mention-toggle]')); expect(node('[data-mention-toggle]')).toBeEnabled(); const en = JSON.parse(readFileSync('src/locales/en/common.json', 'utf8')); expect(en.business.mentions.show).toBe('Show on our page'); });
   it('write error toasts and leaves rail and sheet unchanged with no refetch', async () => { f.writeError = true; mount({ canManage: true }); await waitFor(() => node('[data-mention-menu]')); const reads = f.rpc.mock.calls.filter(c => c[0] === 'get_business_mentions').length; fireEvent.click(node('[data-mention-menu]')); await waitFor(() => node('[data-mention-toggle]')); fireEvent.click(node('[data-mention-toggle]')); await waitFor(() => expect(f.toast).toHaveBeenCalledTimes(1)); expect(node('[data-mention-post]')).toHaveAttribute('data-hidden', 'false'); expect(node('[data-mention-sheet]')).toBeInTheDocument(); expect(f.rpc.mock.calls.filter(c => c[0] === 'get_business_mentions')).toHaveLength(reads); });
   it('never renders or reads on a club', async () => { mount({ isClub: true }); await ready(); expect(document.querySelector('[data-business-mentions]')).toBeNull(); expect(f.rpc).not.toHaveBeenCalled(); });
-  it('page places nonclub rail after followers and before Visiting using membership capability', () => { const page = readFileSync('src/pages/BusinessProfilePage.tsx', 'utf8'); const followers = page.indexOf('<BusinessFollowersCard'); const mentions = page.indexOf('<BusinessMentionsRail'); expect(mentions).toBeGreaterThan(followers); expect(mentions).toBeLessThan(page.indexOf('<ClubVisiting', mentions)); expect(page).toContain('{!isClub && <BusinessMentionsRail'); expect(page).toContain('canManage={!!membership?.canManage && !membershipQuery.isError}'); });
+  it('page places nonclub rail after followers and before Visiting using membership capability', () => { const page = readFileSync('src/pages/BusinessProfilePage.tsx', 'utf8'); const branch = page.slice(page.indexOf('<BusinessYouCard'), page.indexOf('{/* Bottom spacer */}')); const followers = branch.indexOf('<BusinessFollowersCard'); const mentions = branch.indexOf('<BusinessMentionsRail'); expect(followers).toBeGreaterThan(0); expect(mentions).toBeGreaterThan(followers); expect(mentions).toBeLessThan(branch.indexOf('<ClubVisiting', mentions)); expect(branch).toContain('<BusinessMentionsRail isClub={false}'); expect(page).toContain('canManage={!!membership?.canManage && !membershipQuery.isError}'); });
 });
\ No newline at end of file
diff --git a/src/test/cb119BusinessPosts.test.tsx b/src/test/cb119BusinessPosts.test.tsx
index ad0d543686..f6258288d8 100644
--- a/src/test/cb119BusinessPosts.test.tsx
+++ b/src/test/cb119BusinessPosts.test.tsx
@@ -167,13 +167,15 @@ describe('CB119 non-club page', () => {
   });
 });
 
-describe('CB119 club page unchanged', () => {
-  it('From the club, its empty sentence and last position after Visiting', async () => {
-    const { container } = page();
+describe('CB119 Brief 115 club page', () => {
+  it('Posts and From the business name, its empty sentence and last position after Visiting', async () => {
+    const { container } = page({ website: 'club.example' });
     await waitFor(() => expect(container.querySelector('[data-club-feed]')).not.toBeNull());
     const feed = container.querySelector('[data-club-feed]')!;
-    expect(feed.getAttribute('aria-label')).toBe('From the club');
-    expect(document.querySelector('[data-club-feed-empty]')?.textContent).toMatch(/^Test.* hasn't posted yet\. Follow to see the first one in your Clubhouse feed\.$/);
+    expect(feed.getAttribute('aria-label')).toBe('From Test Golf Club');
+    expect(feed.querySelector('[data-club-feed-title] .ov48-kicker')?.textContent).toBe('Posts');
+    expect(feed.querySelector('[data-club-feed-title] .cp86-title')?.textContent).toBe('From Test Golf Club');
+    expect(document.querySelector('[data-club-feed-empty]')?.textContent).toBe('Nothing posted yet. Follow, and their first post lands in your Clubhouse feed.');
     expect(feed.compareDocumentPosition(container.querySelector('[data-club-visiting]')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
   });
 });
```
