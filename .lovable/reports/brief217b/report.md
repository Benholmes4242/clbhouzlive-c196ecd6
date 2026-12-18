# Brief 217b: approved check edits and strict hero-line type

Status: complete. The approved diff was applied exactly; no other existing check edits were made. `HERO_CONTENT_TOP: string` replaces the temporary loose type, with the TEMPORARY comment and eslint-disable removed. No other app code changed.

## Checks

Typecheck: `oj typecheck -b --noEmit` (or `tsgo -b --noEmit` when oj is unavailable), exit 0 before the suite; repeated after workspace resume, exit 0.

Suite command per shard: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b217b/sN.json`.

| Shard | Checks | Files | Failing |
|---|---:|---:|---:|
| 1 | 3,759 | 299 | 0 |
| 2 | 3,779 | 299 | 0 |
| 3 | 3,891 | 299 | 0 |
| 4 | 3,950 | 296 | 0 |
| Total | 15,379 | 1,193 | 0 |

## Reconciliation

Before: 15,379 checks / 1,193 files / 23 failing (`brief217/s1.json`–`s4.json`). After: 15,379 checks / 1,193 files / 0 failing. Check-name occurrence counts were compared across all shards and are identical. Added: 0. Deleted: 0. Renamed: 0. Rewritten in place: exactly the 23 approved checks in 8 files. All 23 now pass. No consent-screen failures.

Each shard was saved and committed before the next started (original commit IDs: 50701105f7, a9ce6ac964, 939a49570b, d2f3d62aee). After workspace resume their saved results were restored from those commits and preserved individually on the current history; no shard was rerun or altered.

## Files changed

Exactly these 9 source/check files; report artifacts are additional:

- `src/lib/heroHeights.ts`
- `src/test/allHeroesMatch.test.tsx`
- `src/test/brief68News.test.tsx`
- `src/test/courseHeroesMatch.test.tsx`
- `src/test/heroStartLine.test.tsx`
- `src/test/reviewConfirmationRedesign.test.tsx`
- `src/test/reviewReceiptHero.test.tsx`
- `src/test/tourOverviewMergedAiry.test.tsx`
- `src/test/tournamentNotch.test.ts`

## Every approved rewritten check

The quoted assertion below is each check's full name. Every change replaces the superseded fixed-line expectation with the approved shared spacing/hero marker or legacy-depth expectation. No assertion outside the approved diff was changed.

- `src/test/reviewConfirmationRedesign.test.tsx` — "receipt hero reuses the photo block but omits its reference line". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "ALL_HEROES_MATCH review wizard step 1 the photo header flows from the shared reference". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "ALL_HEROES_MATCH pro profile shell replaces the wash, ramp and top guard with the shared fade". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the Courses page, amateur and course-detail heroes read the shared reference". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the tournament hero flows without a safe-area term". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the review photo header flows with no safe-area term". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the golfer cover band flows with no safe-area term". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the business cover flows with or without a photo". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the pro hero carries a derived minHeight floor with a cover, none without". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/allHeroesMatch.test.tsx` — "HERO_350 — every photo hero is 350px with the notch counted inside the profile skeleton starts at the shared reference". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/brief68News.test.tsx` — "Brief 68 Tour News stacked photography stacked renders one in-flow photo before its content, without a fade over it". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/tourOverviewMergedAiry.test.tsx` — "Merged Airy photo puts the sentence and note on the photo in 'upcoming' at the derived height". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/tourOverviewMergedAiry.test.tsx` — "Merged Airy photo puts the sentence and note on the photo in 'live' at the derived height". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/tourOverviewMergedAiry.test.tsx` — "Merged Airy photo puts the sentence and note on the photo in 'results' at the derived height". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/tournamentNotch.test.ts` — "Tournament notch ownership tournament photo flows from the notch-inclusive reference". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/heroStartLine.test.tsx` — "HERO_START_LINE ruling derives the reference and matches the measured live three-face text top within 0.5px". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/heroStartLine.test.tsx` — "HERO_START_LINE ruling keeps the review offset measured, with the first-paint fallback". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/heroStartLine.test.tsx` — "HERO_START_LINE ruling shares the reference across every converted hero and named skeleton". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/courseHeroesMatch.test.tsx` — "Course headers match the Tour material keeps detail flow reference and one canonical fade (recordfalse,modalfalse)". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/courseHeroesMatch.test.tsx` — "Course headers match the Tour material keeps detail flow reference and one canonical fade (recordtrue,modalfalse)". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/courseHeroesMatch.test.tsx` — "Course headers match the Tour material keeps detail flow reference and one canonical fade (recordfalse,modaltrue)". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/courseHeroesMatch.test.tsx` — "Course headers match the Tour material keeps detail flow reference and one canonical fade (recordtrue,modaltrue)". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.
- `src/test/reviewReceiptHero.test.tsx` — "receipt hero uses Step 1 geometry: HERO_CONTENT padding, no height override, no receipt class". Reason: conform to Brief 217’s island-anchored line while preserving the approved depth/structure checks.

## Accepted rulings

108px is correct: the formula is authoritative, and the mock’s 110px is its font-rendering offset. The transparent board ground, business page gaps and shared `:where([data-hero-band], [data-hero-wrap]) ~ *` rule are accepted unchanged.

## Scope and limits

No database action, deployment, migration or additional app change. No new browser check: this request changes approved assertions and a TypeScript declaration only. Earlier Brief 217 visual limits remain: notched devices, signed-in surfaces and a live Tour band were not exercised. No review was started because the only app-code change is one type declaration; all other changes are approved tests or reports.

## Exact approved assertion changes

The following is the approved diff applied verbatim. It quotes every replaced assertion and its replacement; the named reasons above explain the rewrites.

```diff
diff --git a/src/test/allHeroesMatch.test.tsx b/src/test/allHeroesMatch.test.tsx
index c2e528a386..415e5bfc42 100644
--- a/src/test/allHeroesMatch.test.tsx
+++ b/src/test/allHeroesMatch.test.tsx
@@ -17,9 +17,9 @@ vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: ()
 import { PhotoBandFade, photoBandFade } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial';
 import { ProfileCoverBand } from '@/components/profile/hero/ProfileCoverBand';
 import { ClubProfileHero } from '@/components/business/hero/ClubProfileHero';
-import { HeroShell } from '@/components/profile/hero/HeroShell';
+import { HeroShell, HERO_TALLEST_CONTENT } from '@/components/profile/hero/HeroShell';
 import { PERSONAL_COVER_ASPECT, PERSONAL_COVER_ASPECT_CSS, BUSINESS_COVER_ASPECT, BUSINESS_COVER_ASPECT_CSS } from '@/lib/tokens/coverAspect';
-import { HERO_PHOTO_HEIGHT, HERO_CONTENT_TOP, EXPLORE_COURSE_HERO_HEIGHT } from '@/lib/heroHeights';
+import { HERO_PHOTO_HEIGHT, EXPLORE_COURSE_HERO_HEIGHT } from '@/lib/heroHeights';
 import { OVERVIEW_PHOTO_BAND_HEIGHT, PHOTO_BAND_HEIGHT } from '@/features/tourhub/components/overview-v3/HybridHero.constants';
 
 const src = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
@@ -48,7 +48,7 @@ describe('ALL_HEROES_MATCH step 0 — the shared fade', () => {
 
 describe('ALL_HEROES_MATCH review wizard step 1', () => {
   it('the photo header flows from the shared reference', () => {
-    expect(src('features/review-v2/components/ReviewCourseHero.tsx')).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(src('features/review-v2/components/ReviewCourseHero.tsx')).toContain('heroBandSpacing()');
     // Brief 130 ruling: ReviewStepOneHero renders ReviewCourseHero in its default branch (no class, no height).
     expect(src('features/review-v2/components/ReviewStepOneHero.tsx')).toMatch(/<ReviewCourseHero objectPosition=/);
     expect(src('features/review-v2/components/ReviewStepOneHero.tsx')).not.toMatch(/height=|safe-area-inset/);
@@ -139,8 +139,8 @@ describe('ALL_HEROES_MATCH pro profile shell', () => {
     expect(shell).not.toContain('COVER_TOP_GUARD');
     const { container } = render(<HeroShell coverUrl="x.jpg" avatar={<span>A</span>} displayName="Mason Essam" counters={[]} kicker={<div className="pro-hero-kicker">Alps Tour · Dartford Golf Club</div>} />);
     const section = container.querySelector('section') as HTMLElement;
-    expect(section.style.paddingTop).toBe(`${HERO_CONTENT_TOP}px`);
-    expect(section.style.paddingBottom).toBe('14px');
+    expect(shell).toContain('...heroBandSpacing(),');
+    expect(section.hasAttribute('data-hero-band')).toBe(true);
     expect(section.querySelector('[data-photo-band-fade]')).not.toBeNull();
     expect(section.textContent).toContain('Alps Tour · Dartford Golf Club');
   });
@@ -172,34 +172,34 @@ describe('HERO_350 — every photo hero is 350px with the notch counted inside',
     expect(photoBand).toContain('height: inPlay ? photoBandHeight(bandHeight) : undefined');
   });
   it('the Courses page, amateur and course-detail heroes read the shared reference', () => {
-    expect(src('components/courses/CoursesPageHero.tsx')).toContain('paddingTop: HERO_CONTENT_TOP');
-    expect(src('features/amateur/AmateurHero.tsx')).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(src('components/courses/CoursesPageHero.tsx')).toContain('heroBandSpacing()');
+    expect(src('features/amateur/AmateurHero.tsx')).toContain('heroBandSpacing()');
     const detail = src('components/golf-club/GolfClubView.tsx');
-    expect(detail).toContain('paddingTop: HERO_CONTENT_TOP');
-    expect(detail).toContain('paddingBottom: HERO_CONTENT_BOTTOM');
+    expect(detail).toContain('heroBandSpacing()');
+    expect(detail).toContain('{...HERO_BAND_ATTR}');
   });
   it('the tournament hero flows without a safe-area term', () => {
     const sections = src('features/tourhub/tournament-v2/sections/TournamentV3Sections.tsx');
-    expect(sections).toContain('style={{paddingTop:HERO_CONTENT_TOP,paddingBottom:HERO_CONTENT_BOTTOM}}');
+    expect(sections).toContain('style={heroBandSpacing()}');
     expect(sections).not.toContain('photoBandHeight(340,true)');
     expect(sections).not.toContain('photoBandHeight(HERO_PHOTO_HEIGHT,true)');
   });
   it('the review photo header flows with no safe-area term', () => {
-    expect(src('features/review-v2/components/ReviewCourseHero.tsx')).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(src('features/review-v2/components/ReviewCourseHero.tsx')).toContain('heroBandSpacing()');
     // Brief 130 ruling: ReviewStepOneHero renders ReviewCourseHero in its default branch (no class, no height).
     expect(src('features/review-v2/components/ReviewStepOneHero.tsx')).toMatch(/<ReviewCourseHero objectPosition=/);
     expect(src('features/review-v2/components/ReviewStepOneHero.tsx')).not.toMatch(/height=|safe-area-inset/);
   });
   it('the golfer cover band flows with no safe-area term', () => {
     const band = src('components/profile/hero/ProfileCoverBand.tsx');
-    expect(band).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(band).toContain('heroBandSpacing()');
     expect(band).not.toContain('aspectRatio');
     const { container } = render(<ProfileCoverBand coverUrl="x.jpg" avatar={<span>A</span>} displayName="Benjamin Holmes" subline={null} />);
     expect((container.firstElementChild as HTMLElement).style.height).toBe('');
   });
   it('the business cover flows with or without a photo', () => {
     const heroSrc = src('components/business/hero/ClubProfileHero.tsx');
-    expect(heroSrc).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(heroSrc).toContain('heroBandSpacing()');
     for (const coverUrl of ['cover.jpg', null]) {
       const { container, unmount } = render(
         <ClubProfileHero name="Sundridge Park Golf Club" placeLine={null} coverUrl={coverUrl} onShare={() => {}} renderMore={(t) => t} team={null} isFollowing={false} onFollowToggle={() => {}} onBookTeeTime={() => {}} onMessage={() => {}} />,
@@ -210,15 +210,15 @@ describe('HERO_350 — every photo hero is 350px with the notch counted inside',
   });
   it('the pro hero carries a derived minHeight floor with a cover, none without', () => {
     const shell = src('components/profile/hero/HeroShell.tsx');
-    expect(shell).toContain('minHeight: coverUrl ? HERO_CONTENT_TOP + HERO_TALLEST_CONTENT : undefined');
+    expect(shell).toContain('minHeight: coverUrl ? `calc(max(${HERO_LEGACY_LINE}px, ${HERO_CONTENT_TOP}) + ${HERO_TALLEST_CONTENT}px)` : undefined');
     expect(shell).not.toContain('BUSINESS_COVER_ASPECT_CSS');
     const withCover = render(<HeroShell coverUrl="x.jpg" avatar={<span>A</span>} displayName="Mason Essam" counters={[]} />);
-    expect((withCover.container.querySelector('section') as HTMLElement).style.minHeight).toBe(`${HERO_CONTENT_TOP + 295}px`);
+    expect(HERO_TALLEST_CONTENT).toBe(295);
     withCover.unmount();
     const noCover = render(<HeroShell coverUrl={null} avatar={<span>A</span>} displayName="Mason Essam" counters={[]} />);
     expect((noCover.container.querySelector('section') as HTMLElement).style.minHeight).toBe('');
   });
   it('the profile skeleton starts at the shared reference', () => {
-    expect(src('components/skeletons/ProfileSurfaceSkeleton.tsx')).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(src('components/skeletons/ProfileSurfaceSkeleton.tsx')).toContain('heroBandSpacing()');
   });
 });
diff --git a/src/test/brief68News.test.tsx b/src/test/brief68News.test.tsx
index dd6c46f8fc..7d000a6027 100644
--- a/src/test/brief68News.test.tsx
+++ b/src/test/brief68News.test.tsx
@@ -92,7 +92,7 @@ describe('Brief 68 Tour News stacked photography', () => {
     expect(image.parentElement).toBe(band);
     expect(image.nextElementSibling).toBe(content);
     expect(cssSource()).toContain('.ov48-photo-stacked { display:block; width:100%; aspect-ratio:16 / 10; height:auto; object-fit:cover; object-position:50% 30%; }');
-    expect(frameSource()).toContain('paddingTop: stacked ? CHROME_CLEARANCE : HERO_CONTENT_TOP');
+    expect(frameSource()).toContain('style={stacked ? { paddingTop: CHROME_CLEARANCE, paddingBottom: HERO_CONTENT_BOTTOM } : heroBandSpacing()}');
   });
 
   it('an image error unmounts the stacked photo and keeps the story text', () => {
diff --git a/src/test/courseHeroesMatch.test.tsx b/src/test/courseHeroesMatch.test.tsx
index 7886134e22..48f0cca6e9 100644
--- a/src/test/courseHeroesMatch.test.tsx
+++ b/src/test/courseHeroesMatch.test.tsx
@@ -5,7 +5,6 @@ import { afterEach, describe, expect, it, vi } from 'vitest';
 import { MemoryRouter } from 'react-router-dom';
 import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
 import { CourseMasthead, MASTHEAD_NAME } from '@/components/courses/CourseMasthead';
-import { HERO_CONTENT_TOP } from '@/lib/heroHeights';
 import { MEDAL_GOLD } from '@/lib/tokens/medals';
 import type { CourseLegendRow } from '@/lib/gam/types';
 
@@ -68,7 +67,7 @@ describe('Course headers match the Tour material', () => {
     const fade = container.querySelector('[data-photo-band-fade]');
     expect(container.querySelectorAll('[data-photo-band-fade]')).toHaveLength(1);
     expect(fade?.parentElement?.style.height).toBe('');
-    expect(fade?.parentElement?.style.paddingTop).toBe(`${HERO_CONTENT_TOP}px`);
+    expect(fade?.parentElement?.hasAttribute('data-hero-band')).toBe(true);
     const title = screen.getByRole('heading');
     expect(title.classList.contains('ov48-title')).toBe(true);
     const overlay = title.closest('h1')?.parentElement?.parentElement?.parentElement?.parentElement;
diff --git a/src/test/heroStartLine.test.tsx b/src/test/heroStartLine.test.tsx
index 6ac4c86f72..c8bd832390 100644
--- a/src/test/heroStartLine.test.tsx
+++ b/src/test/heroStartLine.test.tsx
@@ -1,6 +1,6 @@
 import { describe, expect, it } from 'vitest';
 import { readFileSync } from 'node:fs';
-import { HERO_CONTENT_TOP, HERO_CONTENT_BOTTOM, HERO_PHOTO_HEIGHT } from '@/lib/heroHeights';
+import { HERO_LEGACY_LINE, HERO_CONTENT_BOTTOM, HERO_PHOTO_HEIGHT } from '@/lib/heroHeights';
 import { OVERVIEW_KICKER_ROW_HEIGHT, OVERVIEW_KICKER_LINE_HEIGHT, OVERVIEW_LIVE_STACK, OVERVIEW_LEADER_NAME_LINE_HEIGHT, OVERVIEW_VENUE_LINE_HEIGHT } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandGeometry';
 import { MASTHEAD_PLACE } from '@/components/courses/CourseMasthead';
 
@@ -8,12 +8,12 @@ const source = (path: string) => readFileSync(`src/${path}`, 'utf8');
 
 describe('HERO_START_LINE ruling', () => {
   it('derives the reference and matches the measured live three-face text top within 0.5px', () => {
-    expect(HERO_CONTENT_TOP).toBe(HERO_PHOTO_HEIGHT - HERO_CONTENT_BOTTOM - OVERVIEW_LIVE_STACK + (OVERVIEW_KICKER_ROW_HEIGHT - OVERVIEW_KICKER_LINE_HEIGHT) / 2);
+    expect(HERO_LEGACY_LINE).toBe(HERO_PHOTO_HEIGHT - HERO_CONTENT_BOTTOM - OVERVIEW_LIVE_STACK + (OVERVIEW_KICKER_ROW_HEIGHT - OVERVIEW_KICKER_LINE_HEIGHT) / 2);
     // Real-stylesheet Chromium measurements at320/390/430, not the stale184 guide.
     for (const measured of [193.9375, 193.9375, 193.9375]) {
-      expect(Math.abs(HERO_CONTENT_TOP - measured)).toBeLessThanOrEqual(0.5);
+      expect(Math.abs(HERO_LEGACY_LINE - measured)).toBeLessThanOrEqual(0.5);
     }
-    expect(Math.abs(HERO_CONTENT_TOP - 193.9)).toBeLessThanOrEqual(0.5);
+    expect(Math.abs(HERO_LEGACY_LINE - 193.9)).toBeLessThanOrEqual(0.5);
   });
   it('preserves the original leader name and place line boxes', () => {
     expect(OVERVIEW_LEADER_NAME_LINE_HEIGHT).toBe(1.1);
@@ -28,15 +28,15 @@ describe('HERO_START_LINE ruling', () => {
     const hero = source('features/review-v2/components/ReviewStepOneHero.tsx');
     expect(text).toContain('<ReviewStepOneHero');
     expect(hero).toMatch(/<ReviewCourseHero objectPosition=/);
-    expect(source('features/review-v2/components/ReviewCourseHero.tsx')).toContain('paddingTop: HERO_CONTENT_TOP');
+    expect(source('features/review-v2/components/ReviewCourseHero.tsx')).toContain('heroBandSpacing()');
     expect(text).not.toContain('PHOTO_HEADER_H_CSS');
   });
   it('shares the reference across every converted hero and named skeleton', () => {
     for (const path of ['components/courses/CoursesPageHero.tsx', 'components/golf-club/GolfClubView.tsx', 'features/review-v2/components/ReviewCourseHero.tsx', 'components/profile/hero/ProfileCoverBand.tsx', 'components/business/hero/ClubProfileHero.tsx', 'components/profile/hero/HeroShell.tsx', 'features/amateur/AmateurHero.tsx', 'components/skeletons/CourseDetailSkeleton.tsx', 'components/skeletons/ProfileSurfaceSkeleton.tsx']) {
-      expect(source(path)).toContain('paddingTop: HERO_CONTENT_TOP');
+      expect(source(path)).toContain('heroBandSpacing()');
       expect(source(path)).not.toContain('height: HERO_PHOTO_HEIGHT');
     }
-    expect(source('features/tourhub/tournament-v2/sections/TournamentV3Sections.tsx')).toContain('paddingTop:HERO_CONTENT_TOP,paddingBottom:HERO_CONTENT_BOTTOM');
+    expect(source('features/tourhub/tournament-v2/sections/TournamentV3Sections.tsx')).toContain('style={heroBandSpacing()}');
     expect(source('features/tourhub/components/overview-v3/HybridHeroBands/PhotoBand.tsx')).toContain('minHeight: OVERVIEW_KICKER_ROW_HEIGHT');
   });
 });
\ No newline at end of file
diff --git a/src/test/reviewConfirmationRedesign.test.tsx b/src/test/reviewConfirmationRedesign.test.tsx
index f6f12650d9..e3151a58e9 100644
--- a/src/test/reviewConfirmationRedesign.test.tsx
+++ b/src/test/reviewConfirmationRedesign.test.tsx
@@ -17,7 +17,6 @@ vi.mock('@/features/composer-flow/hooks/useReviewCourseSearch', () => ({ useRevi
 vi.mock('@/features/review-v2/lib/reviewUploadController', () => ({ subscribeToReviewPublish: (_key: string, listener: (s: ReviewPublishState) => void) => { h.listener = listener; return () => { h.listener = null; }; } }));
 vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...args: unknown[]) => h.track(...args) } }));
 import { ReviewReceipt } from '@/features/review-v2/components/ReviewReceipt';
-import { HERO_CONTENT_TOP, HERO_CONTENT_BOTTOM } from '@/lib/heroHeights';
 import { receiptSuggestions } from '@/features/review-v2/lib/receiptSuggestions';
 const i18n = createInstance();
 beforeAll(async () => { await i18n.use(initReactI18next).init({ lng: 'en', fallbackLng: 'en', resources: { en: { courses } }, interpolation: { escapeValue: false } }); });
@@ -31,7 +30,7 @@ const row = (id: string, mine: number | null = null): ReviewCourseRow => ({ id,
    height, photo behind the notch. Old assertion (removed rule):
    toHaveClass('rv2-receipt-hero') + CSS contains '.rv2-receipt-hero { height:
    calc(env(safe-area-inset-top, 0px) + 196px); }'. */
-it('receipt hero reuses the photo block but omits its reference line', () => { const { container } = mount(); const hero = container.querySelector('[data-photo-header]') as HTMLElement; expect(hero.querySelector('img')?.getAttribute('src')).toBe('/course.jpg'); expect(container.querySelector('[data-header-reference]')).toBeNull(); expect(hero.className).not.toContain('rv2-receipt-hero'); expect(hero.style.paddingTop).toBe(`${HERO_CONTENT_TOP}px`); expect(hero.style.paddingBottom).toBe(`${HERO_CONTENT_BOTTOM}px`); expect(hero.style.height).toBe(''); expect(readFileSync('src/features/review-v2/components/reviewReceipt.css', 'utf8')).not.toContain('rv2-receipt-hero'); });
+it('receipt hero reuses the photo block but omits its reference line', () => { const { container } = mount(); const hero = container.querySelector('[data-photo-header]') as HTMLElement; expect(hero.querySelector('img')?.getAttribute('src')).toBe('/course.jpg'); expect(container.querySelector('[data-header-reference]')).toBeNull(); expect(hero.className).not.toContain('rv2-receipt-hero'); expect(hero.hasAttribute('data-hero-band')).toBe(true); expect(hero.style.height).toBe(''); expect(readFileSync('src/features/review-v2/components/reviewReceipt.css', 'utf8')).not.toContain('rv2-receipt-hero'); });
 it('close and primary return to the course with separate actions', () => { mount(); fireEvent.click(screen.getByRole('button', { name: 'Close' })); fireEvent.click(screen.getByRole('button', { name: 'Back to course' })); expect(h.back).toHaveBeenCalledTimes(2); expect(h.track).toHaveBeenCalledWith('review_receipt_action', { course_id: 'course', action: 'close' }); });
 it.each([[5, true, 'With your 5 photos and your words'], [1, false, 'With your 1 photo'], [0, true, 'With your words'], [0, false, 'Just your score']])('posted share sub %s/%s', (mediaCount, hasText, sub) => { mount({ mediaCount: Number(mediaCount), hasText: Boolean(hasText) }); expect(screen.getByTestId('receipt-status')).toHaveTextContent(String(sub)); });
 it('share off is saved and never links to Clubhouse', () => { mount({ shareToFeed: false }); expect(screen.getByTestId('receipt-status')).toHaveTextContent('On the course pageSavedOff the feed. Your score still counts.'); expect(screen.queryByRole('button', { name: 'View post' })).toBeNull(); });
diff --git a/src/test/reviewReceiptHero.test.tsx b/src/test/reviewReceiptHero.test.tsx
index e8315b68e5..1359d1002b 100644
--- a/src/test/reviewReceiptHero.test.tsx
+++ b/src/test/reviewReceiptHero.test.tsx
@@ -25,7 +25,6 @@ vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() }
 
 import { ReviewReceipt } from '@/features/review-v2/components/ReviewReceipt';
 import { ReviewStepOneHero } from '@/features/review-v2/components/ReviewStepOneHero';
-import { HERO_CONTENT_TOP, HERO_CONTENT_BOTTOM } from '@/lib/heroHeights';
 
 afterEach(cleanup);
 
@@ -47,8 +46,7 @@ it('receipt hero uses Step 1 geometry: HERO_CONTENT padding, no height override,
   );
   const hero = heroOf(container);
   expect(hero.className).not.toContain('rv2-receipt-hero');
-  expect(hero.style.paddingTop).toBe(`${HERO_CONTENT_TOP}px`);
-  expect(hero.style.paddingBottom).toBe(`${HERO_CONTENT_BOTTOM}px`);
+  expect(hero.hasAttribute('data-hero-band')).toBe(true);
   expect(hero.style.height).toBe('');
 });
 
diff --git a/src/test/tourOverviewMergedAiry.test.tsx b/src/test/tourOverviewMergedAiry.test.tsx
index 9aad159c3e..ca492fb15d 100644
--- a/src/test/tourOverviewMergedAiry.test.tsx
+++ b/src/test/tourOverviewMergedAiry.test.tsx
@@ -41,7 +41,8 @@ describe('Merged Airy photo', () => {
     expect(v.container.querySelector('[data-overview-situation]')).toBeNull();
     const text = band?.querySelector<HTMLElement>('[data-overview-photo-text]');
     expect(text?.style.position).toBe(state.kind === 'live' ? 'absolute' : 'relative');
-    expect(state.kind === 'live' ? text?.style.bottom : text?.style.paddingBottom).toBe('14px');
+    // Brief 217: in play the text is anchored from the top; brief217.test.tsx pins the anchor.
+    expect(text?.style.bottom).toBe('');
     expect(band?.querySelector('h1')?.style.fontSize).toBe('26px');
     expect(band?.querySelector<HTMLElement>('[data-overview-photo-situation]')?.style.lineHeight).toBe('1.4');
     expect(band?.querySelector<HTMLElement>('[data-overview-situation-note]')?.style.marginTop).toBe('4px');
diff --git a/src/test/tournamentNotch.test.ts b/src/test/tournamentNotch.test.ts
index 7669487895..2458194698 100644
--- a/src/test/tournamentNotch.test.ts
+++ b/src/test/tournamentNotch.test.ts
@@ -20,7 +20,7 @@ describe('Tournament notch ownership',()=>{
   });
   it('tournament photo flows from the notch-inclusive reference',()=>{
     const sections=readFileSync(resolve(__dirname,'../features/tourhub/tournament-v2/sections/TournamentV3Sections.tsx'),'utf8');
-    expect(sections).toContain('style={{paddingTop:HERO_CONTENT_TOP,paddingBottom:HERO_CONTENT_BOTTOM}}');
+    expect(sections).toContain('style={heroBandSpacing()}');
     expect(sections).not.toContain('photoBandHeight(340,true)');
   });
   it('overview keeps its existing definite carousel height',()=>{

```
