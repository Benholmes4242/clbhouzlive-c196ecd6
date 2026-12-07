# Brief 118 — Authorized correction ledger

Exactly corrections #1–#21 from the stop report, with Ben’s #13 condition. No cases deleted or added; only #14, #20 and #21 renamed. All other assertions remain unchanged except the specifically authorized expectations and common harness changes.

## src/test/brief18EyebrowInk.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -170,7 +170,15 @@
   expect(sites).toHaveLength(95);
   for (const site of sites as Site[]) {
     let colour: unknown;
-    if (site.selector) {
+    if (site.file === 'src/components/courses/browse/ListScopeHeader.tsx' && site.declaration === 'CAPTION') {
+      expect(readFileSync(resolve(root, site.file), 'utf8')).toContain('<Head86 kicker={caption}');
+      expect(readFileSync(resolve(root, 'src/components/courses/course-detail/about/lower86Bits.tsx'), 'utf8')).toContain('className="ov48-kicker"');
+      const sheet = readFileSync(resolve(root, 'src/styles/tour-overview-hybrid.css'), 'utf8');
+      expect(sheet).toMatch(/\.ov48-kicker\s*\{[^}]*color:var\(--ov48-soft\)/);
+      const ink = /--ov48-soft:\s*rgba\((\d+),(\d+),(\d+),\.7\)/.exec(sheet);
+      expect(ink).not.toBeNull();
+      colour = ink ? `rgb(${ink[1]}, ${ink[2]}, ${ink[3]})` : undefined;
+    } else if (site.selector) {
       const sheet = readFileSync(resolve(root, site.file), 'utf8');
       const escaped = site.selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
       const rule = new RegExp('(?:^|[}\\n])' + escaped + '\\s*\\{([^}]*)\\}').exec(sheet)?.[1];
```

## src/test/brief32ClbhouzTen.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -6,7 +6,6 @@
 vi.mock('@/components/courses/browse/useClbhouzTenChart', () => ({ useClbhouzTenChart: (cohort: string) => ({ data: cohort === 'everyone' ? state.everyone : state.pros, isPending: false, isError: false }) }));
 import { ClbhouzTenSection } from '@/components/courses/browse/ClbhouzTenSection';
 import { ClbhouzTenSheet } from '@/components/courses/browse/ClbhouzTenSheet';
-import { SECTION_EYEBROW, SECTION_TITLE } from '@/lib/tokens/type';
 import { readFileSync } from 'node:fs';
 function chart(count = 7, voters = 5): TenChart {
  return { week_start: '2026-11-23', cohort: 'everyone', everyone_voters: 20, pros_voters: voters, rows: Array.from({ length: count }, (_, i): ChartRow => ({ rank: i + 1, course_id: `course-${i}`, name: `Course ${i}`, region: 'Fife', sub_country: 'Scotland', country: 'GB', thumbnail_image: null, points: 20 - i, tens: 3, number_ones: 1, movement: null, delta: null, story: null, weeks_on_chart: 1, weeks_at_one: 0, best_rank: i + 1 })) };
@@ -37,8 +36,8 @@
  });
  it('consumes canonical heading roles without a week stamp', () => {
   const { container } = render(<MemoryRouter><ClbhouzTenSection /></MemoryRouter>);
-  const eyebrow = container.querySelector('.clb-ten-eyebrow') as HTMLElement; const title = container.querySelector('h2') as HTMLElement;
-  expect(eyebrow.style.fontSize).toBe(`${SECTION_EYEBROW.fontSize}px`); expect(title.style.fontSize).toBe(`${SECTION_TITLE.fontSize}px`);
+  const eyebrow = container.querySelector('[data-ov48-head] .ov48-kicker'); const title = container.querySelector('[data-ov48-head] .cp86-title');
+  expect(eyebrow).not.toBeNull(); expect(title).not.toBeNull();
   expect(container.textContent).not.toContain('2026-11-23');
  });
  it('marks exactly the requested course in the reusable sheet', () => {
@@ -58,7 +57,7 @@
   expect(container.querySelector('[data-movement=up]')).toHaveTextContent('▲3');
   expect(container.querySelector('[data-movement=down]')).toHaveTextContent('▼2');
   const css = readFileSync('src/styles/clbhouz-ten.css', 'utf8');
-  expect(css).toContain('--ten-up:#5BD38A'); expect(css).toContain('--ten-down:#FF7A80');
+  expect(css).toContain('--ten-up:#3DDC97'); expect(css).toContain('--ten-down:#F0544A');
   expect(css).toContain('.clb-ten-movement[data-movement=up]{color:var(--ten-up)}');
   expect(css).toContain('.clb-ten-movement[data-movement=down]{color:var(--ten-down)}');
  });
```

## src/test/coursesHeroPlaceScrim.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -2,6 +2,7 @@
 import { beforeEach, describe, expect, it, vi } from 'vitest';
 import { render, screen } from '@testing-library/react';
 import { MemoryRouter } from 'react-router-dom';
+import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
 import { createInstance } from 'i18next';
 import { I18nextProvider } from 'react-i18next';
 import { readFileSync } from 'node:fs';
@@ -10,7 +11,7 @@
 import type { ExploreHeroRow } from '@/components/explore-tab-new/hooks/useExploreHero';
 import type { HeroCourseFactRow } from '@/hooks/courses/useHeroCourseFact';
 
-const state = vi.hoisted(() => ({ hero: null as ExploreHeroRow | null, fact: null as HeroCourseFactRow | null }));
+const state = vi.hoisted(() => ({ hero: null as ExploreHeroRow | null, fact: null as HeroCourseFactRow | null, place: {} as { country: string | null; region: string | null; sub_country: string | null } }));
 vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
 vi.mock('@/components/explore-tab-new/hooks/useExploreHero', () => ({ useExploreHero: () => ({ data: state.hero, isLoading: false }) }));
 vi.mock('@/components/explore-tab-new/hooks/useExploreMood', () => ({ useExploreMood: () => ({ mood: 'all' }) }));
@@ -24,17 +25,26 @@
 }));
 vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
 
+
+vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Essex', sub_country: 'England' }, error: null }) }) }) }) } }));
+vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 172 } }) }));
+vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: [] }) }));
 import { CoursesPageHero } from '@/components/courses/CoursesPageHero';
 import { CourseMasthead, MASTHEAD_PLACE } from '@/components/courses/CourseMasthead';
-import { A } from '@/features/courses/components/holes/analytical/tokens';
 import { SCRIM_HERO_TALL, SCRIM_STANDOUT } from '@/styles/photoScrim';
 import { HERO_CANON_WASH } from '@/features/tourhub/_shared/heroGradient';
 
 const language = createInstance();
 void language.init({ lng: 'en', fallbackLng: 'en', initAsync: false, resources: { en: { courses: english } } });
-const showHero = () => render(<MemoryRouter><I18nextProvider i18n={language}><CoursesPageHero /></I18nextProvider></MemoryRouter>);
+const makeClient = () => {
+  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
+  client.setQueryData(['courses-hero-place', 'course'], state.place);
+  return client;
+};
+const showHero = () => render(<QueryClientProvider client={makeClient()}><MemoryRouter><I18nextProvider i18n={language}><CoursesPageHero /></I18nextProvider></MemoryRouter></QueryClientProvider>);
 
 beforeEach(() => {
+  state.place = { country: 'Britain & Ireland', region: 'Essex', sub_country: 'England' };
   state.hero = {
     course_id: 'course', course_name: 'Essex Links', location_primary: 'Britain & Ireland',
     location_secondary: 'Essex', hero_image_url: null, rating_avg: null, review_count: null,
@@ -48,38 +58,47 @@
 describe('Courses-only place line', () => {
   it('puts the full location and round tail under the name with no kicker', () => {
     showHero();
-    const name = screen.getByText('Essex Links');
-    expect(name.nextElementSibling?.textContent).toBe('Britain & Ireland, Essex · 172 rounds');
-    expect(name.parentElement?.parentElement?.previousElementSibling).toBeNull();
+    expect(document.querySelector('.ov48-kicker')).toHaveTextContent('ESSEX · ENGLAND');
+    expect(document.querySelector('.ov48-venue')).toBeNull();
+    expect(document.querySelector('[data-ct118-hero]')).not.toHaveTextContent('172 rounds');
   });
   it('retains list order and rating formatting in preference to rounds', () => {
     if (!state.hero) throw new Error('Missing fixture');
-    state.hero.list_label = 'Top 100'; state.hero.rating_avg = 8.4;
+    state.hero.course_name = 'Essex Links (Championship)'; state.hero.list_label = 'Top 100'; state.hero.rating_avg = 8.4;
     showHero();
-    expect(screen.getByText('Essex Links').nextElementSibling?.textContent).toBe('Britain & Ireland, Essex · Top 100 · 8.4');
+    expect(document.querySelector('.ov48-venue')).toHaveTextContent('Championship · Rated 8.4');
+    expect(document.querySelector('.ov48-venue')).not.toHaveTextContent('Top 100');
+    expect(document.querySelector('.ov48-venue')).not.toHaveTextContent('rounds');
   });
   it.each([
-    [null, 'Essex', 'Essex · 172 rounds'],
-    ['Britain & Ireland', null, 'Britain & Ireland · 172 rounds'],
-    [null, null, '172 rounds'],
+    [null, 'Essex', 'ESSEX'],
+    ['Britain & Ireland', null, null],
+    [null, null, null],
   ])('drops absent location parts (%s, %s)', (primary, secondary, expected) => {
     if (!state.hero) throw new Error('Missing fixture');
     state.hero.location_primary = primary; state.hero.location_secondary = secondary;
+    state.place = { country: primary, region: secondary, sub_country: null };
     showHero();
-    expect(screen.getByText('Essex Links').nextElementSibling?.textContent).toBe(expected);
+    expect(document.querySelector('.ov48-kicker')?.textContent ?? null).toBe(expected);
+    expect(document.querySelector('.ov48-venue')).toBeNull();
   });
   it('starts with the list when both locations are absent', () => {
     if (!state.hero) throw new Error('Missing fixture');
-    state.hero.location_primary = null; state.hero.location_secondary = null; state.hero.list_label = 'Top 100';
+    state.hero.location_primary = null; state.hero.location_secondary = null; state.hero.list_label = 'Top 100'; state.hero.list_rank = 3;
+    state.place = { country: null, region: null, sub_country: null };
     showHero();
-    expect(screen.getByText('Essex Links').nextElementSibling?.textContent).toBe('Top 100 · 172 rounds');
+    expect(screen.getByRole('heading', { level: 1 }).querySelector('[data-ct118-rank]')).toHaveTextContent('#3');
+    expect(document.querySelector('.ov48-venue')).toBeNull();
   });
   it('keeps the existing one-line place style, in ink and no uppercase or tracking', () => {
+    if (!state.hero) throw new Error('Missing fixture');
+    state.hero.course_name = 'Essex Links (Championship)';
     showHero();
-    const line = screen.getByText('Essex Links').nextElementSibling as HTMLElement;
-    const probe = document.createElement('div'); probe.style.color = A.INK;
-    expect(line.style.color).toBe(probe.style.color);
-    expect(line.style.fontSize).toBe('12.5px'); expect(line.style.fontWeight).toBe('600');
+    const line = document.querySelector('.ov48-venue') as HTMLElement;
+    expect(line.classList.contains('ct118-hero-venue')).toBe(true);
+    expect(readFileSync('src/styles/tour-overview-hybrid.css', 'utf8')).toMatch(/\.ov48-venue\s*\{[^}]*font-size:13px/);
+    expect(readFileSync('src/components/courses/browse/coursesTab118.css', 'utf8')).toContain('.ct118-hero-venue b { color:var(--ov48-ink); font-weight:600; }');
+    expect(line.querySelector('b')).toHaveTextContent('Championship');
     expect(line.style.whiteSpace).toBe('nowrap'); expect(line.style.textOverflow).toBe('ellipsis');
     expect(line.style.textTransform).toBe(''); expect(line.style.letterSpacing).toBe('');
   });
```

## src/test/coursesListPhotoCards.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -1,5 +1,6 @@
 // @vitest-environment jsdom
 import React from 'react';
+import { readFileSync } from 'node:fs';
 import { describe, it, expect, vi } from 'vitest';
 import { render, screen, fireEvent } from '@testing-library/react';
 import { MemoryRouter } from 'react-router-dom';
@@ -140,7 +141,7 @@
     expect(h.textContent).toContain('2');
     expect(h.textContent).toContain('56');
     expect(h.textContent).toContain('1,008');
-    expect(h.textContent).not.toContain('\u22121.6');
+    expect(h.textContent).toContain('\u22121.6 to par');
   });
 
   it('an area scope with no region captions the head with the area', () => {
@@ -230,10 +231,27 @@
   });
 
   it('browse cards sit 10px apart in card view', () => {
-    const { container } = renderBrowse();
-    const wrapper = screen.getByRole('button', { name: 'View Royal Ashdown' }).parentElement as HTMLElement;
-    expect(wrapper.style.marginBottom).toBe('10px');
-    expect(container).toBeTruthy();
+    const ranked = { ...fx.rows[0], course_id: 'ranked-second', name: 'Ranked second' };
+    fx.rows.splice(1, 0, ranked);
+    try {
+      const { container } = renderBrowse();
+      const first = screen.getByRole('button', { name: 'View Royal Ashdown' }).parentElement as HTMLElement;
+      const second = screen.getByRole('button', { name: 'View Ranked second' }).parentElement as HTMLElement;
+      const unranked = screen.getByRole('button', { name: 'View Sunningdale' }).parentElement as HTMLElement;
+      expect(first.style.marginBottom).toBe('10px');
+      expect(first.parentElement?.nextElementSibling).toBe(second.parentElement);
+      expect(second.style.marginBottom).toBe('0px');
+      const divider = container.querySelector('[data-ct118-divider]');
+      expect(divider).not.toBeNull();
+      expect(divider?.nextElementSibling).toBe(unranked);
+      const style = document.createElement('style');
+      style.textContent = readFileSync('src/components/courses/browse/coursesTab118.css', 'utf8');
+      document.head.appendChild(style);
+      try {
+        expect(divider && getComputedStyle(divider).marginTop).toBe('22px');
+        expect(getComputedStyle(unranked).marginTop).toBe('12px');
+      } finally { style.remove(); }
+    } finally { fx.rows.splice(1, 1); }
   });
 
   it('Top 100 replaces its members best-by line and photo height', () => {
```

## src/test/coursesRecentlyPlayed79A.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -41,13 +41,13 @@
 }
 beforeEach(() => { window.localStorage.clear(); f.photos = 1; f.videos = 0; f.reads = []; f.fail = false; f.near = false; f.media = []; f.mediaReads = []; });
 afterEach(cleanup);
-it('the section head carries Recently played and Picked for you without the old subline', () => {
+it('the Head86 section carries Recently played, Picked for you and the signed-off lead', () => {
   const q = (data: unknown) => ({ data, isFetched: true, isError: false });
   f.hook = { rounds: q([round()]), posts: q([]), reviews: q([]), faces: q(new Map()), ids: ['c'], courses: q(new Map([['c', course]])), home: course, homeReady: true };
   const { container } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WhoPlayingSection /></MemoryRouter></QueryClientProvider>);
-  expect(container.querySelector('[data-whats-been-played]')?.textContent).toContain('RECENTLY PLAYED');
+  expect(container.querySelector('[data-whats-been-played] [data-ov48-head] .ov48-kicker')).not.toBeNull();
   expect(container.querySelector('[data-whats-been-played] h2')).toHaveTextContent('Picked for you');
-  expect(container.querySelector('[data-played-subline]')).toBeNull();
+  expect(container.querySelector('[data-ct118-lead]')).toHaveTextContent('The last 30 days, nearest first.');
 });
 function railFixture() {
   const featured = Array.from({ length: 15 }, (_, i) => ({ ...course, id: `featured${i}`, region: i < 2 ? 'Kent' : 'Hertfordshire' }));
```

## src/test/coursesTrim80C.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -9,7 +9,10 @@
   ReviewRailSlot: ({ reviews }: { reviews: Array<{ reviewId: string }> }) => <div data-rails>{reviews.map((r) => <span key={r.reviewId} data-review={r.reviewId} />)}</div>,
 }));
 vi.mock('@/components/courses/browse/sectionShells', () => ({ LatestReviewsShell: () => <div data-shell /> }));
-vi.mock('@/components/courses/browse/SectionHead', () => ({ SectionHead: () => <h2 data-head />, SECTION_WRAP: {}, HEAD_GAP: 12 }));
+vi.mock('@/components/courses/course-detail/about/lower86Bits', async importOriginal => ({
+  ...await importOriginal<typeof import('@/components/courses/course-detail/about/lower86Bits')>(),
+  Head86: ({ kicker, title, meta, id }: { kicker: string; title: string; meta?: React.ReactNode; id?: string }) => <div data-ov48-head><span className="ov48-kicker">{kicker}</span><h2 id={id} className="cp86-title">{title}</h2>{meta}</div>,
+}));
 
 import { LatestReviewsSection, isCompleteReview } from '@/components/courses/browse/LatestReviewsSection';
 
@@ -43,7 +46,7 @@
   it('a complete review appears', () => {
     const v = render(<LatestReviewsSection reviews={[complete()]} onReviewPress={() => {}} />);
     expect(v.container.querySelector('[data-review="ok"]')).not.toBeNull();
-    expect(v.container.querySelector('[data-head]')).not.toBeNull();
+    expect(v.container.querySelector('[data-ov48-head]')).not.toBeNull();
   });
   it.each([
     ['no text', { quote: '   ' }],
@@ -58,7 +61,7 @@
   });
   it('the heading is hidden when no review qualifies', () => {
     const v = render(<LatestReviewsSection reviews={[complete({ quote: '' }), complete(noMedia)]} onReviewPress={() => {}} />);
-    expect(v.container.querySelector('[data-head]')).toBeNull();
+    expect(v.container.querySelector('[data-ov48-head]')).toBeNull();
     expect(v.container.querySelector('[data-rails]')).toBeNull();
   });
 });
```

## src/test/latestHolesSection.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -123,7 +123,7 @@
   });
   it('video duration formats longer than one minute', () => { f.latest[0] = latest('first', { media_type: 'video', duration_seconds: 75 }); mountRail(); expect(screen.getByText('1:15')).toBeInTheDocument(); });
   it('the kicker reads "Through members\' eyes"', () => {
-    mountRail(); expect(screen.getByText("Through members' eyes")).toBeInTheDocument(); expect(screen.getByText('Latest holes')).toBeInTheDocument();
+    const view = mountRail(); expect(view.container.querySelector('[data-ov48-head] .ov48-kicker')).toHaveTextContent('Through members’ eyes'); expect(screen.getByText('Latest holes')).toBeInTheDocument();
   });
   /* H1 replaces the five Option A tile tests with Ben's explicit approval. */
   it('the hole numbers live in the corner figure rather than an amber kicker', () => {
```

## src/test/latestReviewHeroLoading.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -2,6 +2,7 @@
 import { afterEach, describe, expect, it, vi } from 'vitest';
 import { cleanup, render } from '@testing-library/react';
 import { MemoryRouter } from 'react-router-dom';
+import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
 const state = vi.hoisted(() => ({ settled: false }));
 vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
 vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null }) }));
@@ -10,18 +11,28 @@
 vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: { fact_kind: 'course_record', record_gross: 69, record_holder: 'Member' } }) }));
 vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
 vi.mock('@/components/courses/useCourseRecordHolders', () => ({ useCourseRecordHolders: () => ({ map: new Map([['c', { holderId: 'm', holderName: 'Member', recordGross: 69, photoUrl: null }]]), settled: state.settled }) }));
+
+vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Essex', sub_country: 'England' }, error: null }) }) }) }) } }));
+vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 172 } }) }));
+vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: state.settled ? [{ user_id: 'm', user_display_name: 'Member', user_photo_url: null, value: 69 }] : [] }) }));
 import { CoursesPageHero } from '@/components/courses/CoursesPageHero';
+const makeClient = () => {
+  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
+  client.setQueryData(['courses-hero-place', 'c'], { country: 'England', region: 'Essex', sub_country: 'England' });
+  return client;
+};
 afterEach(cleanup);
 describe('Latest reviews hero record waiting', () => {
   it('shows only the record-shaped placeholder until settled, even with cached matching data', () => {
     state.settled = false;
-    const { container, rerender } = render(<MemoryRouter><CoursesPageHero /></MemoryRouter>);
-    expect(container.querySelector('[data-hero-record-loading]')).not.toBeNull();
-    expect(container.querySelector('[data-hero-record]')).toBeNull();
+    const client = makeClient();
+    const { container, rerender } = render(<QueryClientProvider client={client}><MemoryRouter><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
+    expect(container.querySelector('.ov48-glass')).toBeNull();
+    expect(container.querySelector('[data-hero-course-record]')).toBeNull();
     expect(container.querySelector('.lucide-crown')).toBeNull();
     state.settled = true;
-    rerender(<MemoryRouter key="settled"><CoursesPageHero /></MemoryRouter>);
+    rerender(<QueryClientProvider client={client}><MemoryRouter key="settled"><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
     expect(container.querySelector('[data-hero-record-loading]')).toBeNull();
-    expect(container.querySelector('[data-hero-record]')).not.toBeNull();
+    expect(container.querySelector('[data-hero-course-record]')).not.toBeNull();
   });
 });```

## src/test/latestReviewsTwoReads.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -23,7 +23,10 @@
 }));
 vi.mock('@/components/courses/ReviewRailSlot', () => ({ ReviewRailSlot: () => <div data-rails /> }));
 vi.mock('@/components/courses/browse/sectionShells', () => ({ LatestReviewsShell: () => <div data-shell /> }));
-vi.mock('@/components/courses/browse/SectionHead', () => ({ SectionHead: () => <h2 data-head />, SECTION_WRAP: {}, HEAD_GAP: 12 }));
+vi.mock('@/components/courses/course-detail/about/lower86Bits', async importOriginal => ({
+  ...await importOriginal<typeof import('@/components/courses/course-detail/about/lower86Bits')>(),
+  Head86: ({ kicker, title, meta, id }: { kicker: string; title: string; meta?: React.ReactNode; id?: string }) => <div data-ov48-head><span className="ov48-kicker">{kicker}</span><h2 id={id} className="cp86-title">{title}</h2>{meta}</div>,
+}));
 
 import { useBrowseReviews, mapRow } from '@/components/courses/useBrowseReviews';
 import { LatestReviewsSection } from '@/components/courses/browse/LatestReviewsSection';
@@ -44,7 +47,7 @@
     const { result } = renderHook(() => useBrowseReviews(null, null), { wrapper });
     await waitFor(() => expect(result.current.pool.map(r => r.reviewId)).toEqual(['media', 'words']));
     const v = render(<LatestReviewsSection reviews={result.current.pool} onReviewPress={() => {}} />);
-    expect(v.container.querySelector('[data-head]')).not.toBeNull();
+    expect(v.container.querySelector('[data-ov48-head]')).not.toBeNull();
     expect(v.container.querySelector('[data-rails]')).not.toBeNull();
   });
 
@@ -75,7 +78,7 @@
     cleanup();
     const l = render(<LatestReviewsSection reviews={[blank]} loading onReviewPress={() => {}} />);
     expect(l.container.querySelector('[data-shell]')).not.toBeNull();
-    expect(l.container.querySelector('[data-head]')).toBeNull();
+    expect(l.container.querySelector('[data-ov48-head]')).toBeNull();
   });
 });
 
```

## src/test/whatsBeenPlayedHero.test.tsx

Before/after (every changed declaration and assertion):

```diff
--- before
+++ after
@@ -4,6 +4,7 @@
 import { beforeEach, describe, expect, it, vi } from 'vitest';
 import { render } from '@testing-library/react';
 import { MemoryRouter } from 'react-router-dom';
+import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
 const s = vi.hoisted(() => ({ fact: null as any, holders: new Map<string, any>() }));
 vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
 vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
@@ -12,31 +13,49 @@
 vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: s.fact }) }));
 vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
 vi.mock('@/components/courses/useCourseRecordHolders', () => ({ useCourseRecordHolders: () => ({ map: s.holders, players: undefined, settled: true }) }));
+
+vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Essex', sub_country: 'England' }, error: null }) }) }) }) } }));
+vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 172 } }) }));
+vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: [...s.holders.values()].map(h => ({ user_id: h.holderId, user_display_name: h.holderName, user_photo_url: h.photoUrl, value: h.recordGross })) }) }));
 import { CoursesPageHero } from '@/components/courses/CoursesPageHero';
 
 const fact = (kind: string, gross: number | null) => ({ fact_kind: kind, rounds_tracked: 172, player_count: 8, record_gross: gross, record_holder: 'Alex', hole_no: 7, hole_par: 4, hole_over: 0.8, hole_plays: 40, avg_over_par: 6 });
-const show = () => render(<MemoryRouter><CoursesPageHero /></MemoryRouter>);
+const makeClient = () => {
+  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
+  client.setQueryData(['courses-hero-place', 'course'], { country: 'England', region: 'Essex', sub_country: 'England' });
+  return client;
+};
+const show = () => render(<QueryClientProvider client={makeClient()}><MemoryRouter><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
 beforeEach(() => { s.holders = new Map([['course', { courseId: 'course', recordGross: 68, holderId: 'u1', holderName: 'Alex Turner', photoUrl: null }]]); });
 
 describe('hero record row', () => {
   it('shows the list card row: face, COURSE RECORD, name and gross', () => {
     s.fact = fact('course_record', 68);
     const { container } = show();
-    const row = container.querySelector('[data-hero-record]') as HTMLElement;
-    expect(row.className).toBe('course-list-record');
-    expect(row.querySelector('.course-list-record-label')?.textContent).toBe('LOWEST GROSS');
-    expect(row.querySelector('.course-list-holder-name')?.textContent).toBe('Alex Turner');
-    expect(row.querySelector('.course-list-gross')?.textContent).toBe('68');
-    expect(row.querySelector('.course-list-gross-label')?.textContent).toBe('GROSS');
+    const row = container.querySelector('[data-hero-course-record]') as HTMLElement;
+    expect(row.classList.contains('ov48-glass')).toBe(true);
+    expect(row.querySelector('.ov48-glass-label')?.textContent).toBe('Course record');
+    expect(row.querySelector('[data-record-names]')?.textContent).toBe('Alex Turner');
+    expect(row.querySelector('[data-record-figure]')?.textContent).toBe('68Gross');
+    expect(row.querySelector('.ov48-glass-sub')?.textContent).toBe('Lowest gross of 172 rounds');
   });
-  it('keeps the crown line when the holder gross differs or is missing', () => {
+  it('hides the record glass when gross differs or holders are missing', () => {
     s.fact = fact('course_record', 70);
-    expect(show().container.querySelector('[data-hero-record]')).toBeNull();
+    const view = show();
+    expect(view.container.querySelector('[data-hero-course-record]')).toBeNull();
+    expect(view.container.querySelector('.lucide-crown')).toBeNull();
+    expect(view.container.querySelector('[data-ct118-fact]')).toBeNull();
     s.fact = fact('course_record', 68); s.holders = new Map();
-    expect(show().container.querySelector('[data-hero-record]')).toBeNull();
+    const missing = show();
+    expect(missing.container.querySelector('[data-hero-course-record]')).toBeNull();
+    expect(missing.container.querySelector('.lucide-crown')).toBeNull();
+    expect(missing.container.querySelector('[data-ct118-fact]')).toBeNull();
   });
-  it('hardest hole is unchanged: no record row', () => {
+  it('hardest hole uses HeroFactGlass, not the record glass', () => {
     s.fact = fact('hardest_hole', null);
-    expect(show().container.querySelector('[data-hero-record]')).toBeNull();
+    const view = show();
+    expect(view.container.querySelector('[data-hero-course-record]')).toBeNull();
+    expect(view.container.querySelector('.lucide-crown')).toBeNull();
+    expect(view.container.querySelector('[data-ct118-fact="hardest_hole"]')).not.toBeNull();
   });
 });
```

