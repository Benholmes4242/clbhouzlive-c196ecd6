# Brief 98 — approved edits, focused stop

## Status

Stopped after the first focused run: **213 executed, 211 passed, 2 failed**, in **20 files**. No rerun, no four-shard run, no new existing-test edits following the failures. This is not a finished Brief 98 report.

Full-suite baseline remains **11,741 tests / 1,045 files** at `9473e2d0a7ded9545146250882f4cd1f3d8f3672`; no after-suite total has been measured. The new `profile98.test.tsx` is **17/17 passed**: the original 15 plus two specifically requested pluralisation tests. The projected inventory delta against baseline is +17 tests / +1 file, solely `src/test/profile98.test.tsx`; existing test counts are unchanged. Its 15 → 17 change this turn is `pluralises one other member` and `pluralises two other members`.

## Applied ruling

- LinkedHandicapNotice restores its original Rounds notice by default; ProfileHero opts into glass. Both frozen Rounds tests passed unchanged.
- The standalone pro descriptor is restored. Both professional descriptor cases passed unchanged.
- ProfileTabSwitcher now belongs to ProfilePageV2; six page-test files carry whole-module Overview mocks for the twelve listed cases. All those cases passed.
- Overview chart retains `profile_index_chart_tap` and the Handicap action.
- Visible **Hide** remains beside Connect, calling the existing decline hook, with no optimistic removal. Its accessible name remains **Hide this**, so the protected decline test is byte-for-byte unchanged and passed. Height 36px, size 13px, weight 600, no background, 60% ink, opacity-only press.
- Home club member grammar now lives in profile98Rules: **1 other member on clbhouz**, **2 other members on clbhouz**; both concrete-value tests passed.
- No SQL, migrations, feed_config, cap, engine/audio, business hero or tour-pro module changes.

## Exact stop errors

1. `src/test/allHeroesMatch.test.tsx:76:20`

```text
Error: expect(element).toHaveClass("ov48-kicker")

Expected the element to have class:
  ov48-kicker
Received:
```

The approved replacement targeted the inner text span, while the actual `ov48-kicker` class belongs to its parent. Proposed correction, requiring approval after this failure:

```ts
// old (currently failed)
expect(kicker).toHaveClass('ov48-kicker');
// new
expect(kickerRow).toHaveClass('ov48-kicker');
```

2. `src/test/linkedHandicapProfile.test.tsx:28:418`

```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "England Golf ›"
```

The earlier review incorrectly claimed the app-only legacy default would fix this unchanged Hero test. It fixes the Rounds caller, but ProfileHero intentionally opts into the new glass card without the old management action. No change to this test was approved or made.

Proposed old → new for this one Hero case (all its other assertions remain):

```ts
// old
fireEvent.click(screen.getByRole('button', { name: 'England Golf ›' }));
expect(screen.getByTestId('path')).toHaveTextContent('/manage/handicap');
// new
expect(r.container.querySelector('.pf98-linked-title')).toHaveTextContent('England Golf linked');
expect(screen.queryByRole('button', { name: 'England Golf ›' })).toBeNull();
expect(screen.getByTestId('path')).toHaveTextContent('/');
```

Alternatively Ben can rule that the glass card retains the management action; no such app change has been made.

## Focused command

```sh
bunx vitest run src/test/allHeroesMatch.test.tsx src/test/brief34ProfileTenRail.test.tsx src/test/brief37ProfileSectionTitles.test.tsx src/test/cb116NameCoach.test.tsx src/test/cr2CreatorProfile.test.tsx src/test/fixProfileCompare1.test.tsx src/test/fixProfileCompare1Close.test.tsx src/test/heroConnectExample.test.tsx src/test/heroConnectPanel.test.tsx src/test/linkedHandicapProfile.test.tsx src/test/oneIndexChart.test.tsx src/test/proOwnerClubs.test.tsx src/test/proProfileOwnerMenu.test.tsx src/test/proVerification2Hero.test.tsx src/test/profile98.test.tsx src/test/profileBioFull.test.tsx src/test/profileCoverFallback.test.tsx src/test/wagrProfileLine.test.tsx src/test/wagrProfileLinePage.test.tsx src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-approved-focused.json > /tmp/profile98-approved-focused.log 2>&1
```

## Per-file results (executed / passed / failed)

| File | Executed | Passed | Failed |
|---|---:|---:|---:|
| `src/test/allHeroesMatch.test.tsx` | 20 | 19 | 1 |
| `src/test/brief34ProfileTenRail.test.tsx` | 12 | 12 | 0 |
| `src/test/brief37ProfileSectionTitles.test.tsx` | 5 | 5 | 0 |
| `src/test/cb116NameCoach.test.tsx` | 44 | 44 | 0 |
| `src/test/cr2CreatorProfile.test.tsx` | 13 | 13 | 0 |
| `src/test/fixProfileCompare1.test.tsx` | 6 | 6 | 0 |
| `src/test/fixProfileCompare1Close.test.tsx` | 1 | 1 | 0 |
| `src/test/heroConnectExample.test.tsx` | 16 | 16 | 0 |
| `src/test/heroConnectPanel.test.tsx` | 5 | 5 | 0 |
| `src/test/linkedHandicapProfile.test.tsx` | 6 | 5 | 1 |
| `src/test/oneIndexChart.test.tsx` | 10 | 10 | 0 |
| `src/test/proOwnerClubs.test.tsx` | 4 | 4 | 0 |
| `src/test/proProfileOwnerMenu.test.tsx` | 4 | 4 | 0 |
| `src/test/proVerification2Hero.test.tsx` | 2 | 2 | 0 |
| `src/test/profile98.test.tsx` | 17 | 17 | 0 |
| `src/test/profileBioFull.test.tsx` | 6 | 6 | 0 |
| `src/test/profileCoverFallback.test.tsx` | 24 | 24 | 0 |
| `src/test/wagrProfileLine.test.tsx` | 12 | 12 | 0 |
| `src/test/wagrProfileLinePage.test.tsx` | 1 | 1 | 0 |
| `src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx` | 5 | 5 | 0 |

## Verification limits

Latest preview build entry: `build 2026-12-04T07:12:09Z — build OK`. No manual build/typecheck or browser/device checks were run after the focused stop. Signed-in 320px/390px states remain unverified; Ben's device check is still open. Full-suite reconciliation and final report remain blocked on the two focused failures.

## Every authorised test edit, quoted old → new

The original approval inventory is `.lovable/reviews/brief98-test-approval.md`; items 14 and 27 are superseded by this ruling. No existing case was deleted. Counts are unchanged for every existing file. The exact diff below names every rewritten/renamed case, includes its old and new assertions, and includes the whole-module mocks. Reason: the approved Brief 98 design and tab-ownership changes supersede those specific old presentation expectations; mock changes isolate the new Overview reads in existing whole-page fixtures. The Hide case is not changed. Business assertions are not changed.

```diff
diff --git a/src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx b/src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx
index 1b5c00733d..d3ea0b32aa 100644
--- a/src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx
+++ b/src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx
@@ -66,8 +66,8 @@ describe('club round-history visibility', () => {
     expect(screen.getAllByText('clubs.noRoundsHere')).toHaveLength(1);
     expect(screen.queryByText('clubs.roundsHere')).toBeNull();
     expect(screen.queryByText(/^clubs.roundsCount:/)).toBeNull();
-    expect(screen.getByText('Home club')).toBeTruthy();
-    expect(screen.getByText('clubs.peopleB')).toBeTruthy();
+    expect(document.querySelector('.ov48-kicker')).toHaveTextContent('Home club');
+    expect(screen.getByText('1 other member on clbhouz')).toBeTruthy();
   });
 
   it('uses raw readable history even when no round qualifies as eighteen holes', () => {
@@ -81,14 +81,15 @@ describe('club round-history visibility', () => {
     state.rounds = [round('home-course')];
     showClubs();
     expect(screen.queryByText('clubs.noRoundsHere')).toBeNull();
-    expect(screen.getByText('clubs.roundsHere')).toBeTruthy();
+    expect(screen.getByText('ROUNDS HERE')).toBeTruthy();
     expect(screen.queryByText(/^clubs.roundsCount:/)).toBeNull();
   });
 
-  it('prints a secondary count only for qualifying rounds at that club', () => {
+  it('shows secondary membership without a round-count chip', () => {
     state.rounds = [round('secondary-course'), round('secondary-course', 9)];
     showClubs();
-    expect(screen.getByText('clubs.roundsCount:1')).toBeTruthy();
+    expect(screen.getByText(/Also a member at/)).toHaveTextContent('Also a member at Secondary club');
+    expect(screen.queryByText(/^clubs.roundsCount:/)).toBeNull();
     expect(screen.getAllByText('clubs.noRoundsHere')).toHaveLength(1);
   });
 });
\ No newline at end of file
diff --git a/src/test/allHeroesMatch.test.tsx b/src/test/allHeroesMatch.test.tsx
index b352d060ac..2ae6419cf6 100644
--- a/src/test/allHeroesMatch.test.tsx
+++ b/src/test/allHeroesMatch.test.tsx
@@ -69,15 +69,15 @@ describe('ALL_HEROES_MATCH golfer profile band', () => {
     expect((container.firstElementChild as HTMLElement).style.height).toBe('');
     expect(container.querySelector('[data-photo-band-fade]')).not.toBeNull();
   });
-  it('puts the club in the kicker row with the controls, name at 26px with no shadow', () => {
+  it('puts the club in the kicker without Edit, name at 28px with no shadow', () => {
     render(<ProfileCoverBand coverUrl={null} avatar={<span>A</span>} displayName="Benjamin Holmes" subline="Sundridge Park Golf Club" action={<button type="button">Edit</button>} />);
     const kicker = screen.getByText('Sundridge Park Golf Club');
     const kickerRow = kicker.parentElement as HTMLElement;
-    expect(kickerRow.style.display).toBe('flex');
-    expect(kickerRow.style.justifyContent).toBe('space-between');
-    expect(kickerRow.textContent).toContain('Edit');
+    expect(kicker).toHaveClass('ov48-kicker');
+    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
     const name = screen.getByRole('heading', { level: 1 });
-    expect(name.style.fontSize).toBe('26px');
+    expect(name).toHaveClass('pf98-name');
+    expect(readFileSync('src/components/profile/overview/profile98.css', 'utf8')).toContain('font-size:28px');
     expect(name.style.textShadow).toBe('');
     // The old club line under the name is gone: the kicker IS the club.
     expect(name.parentElement!.textContent).not.toContain('Sundridge Park');
diff --git a/src/test/brief34ProfileTenRail.test.tsx b/src/test/brief34ProfileTenRail.test.tsx
index 5bb2ef5473..c2589edd53 100644
--- a/src/test/brief34ProfileTenRail.test.tsx
+++ b/src/test/brief34ProfileTenRail.test.tsx
@@ -109,27 +109,25 @@ describe('Brief 45 owner score replaces the glass pill', () => {
 });
 
 describe('Brief 34 canonical profile headings', () => {
-  const style = (el: Element | null) => (el as HTMLElement).style;
-  it('Top 10 uses SECTION_EYEBROW and SECTION_TITLE, own and visitor titles', () => {
+  it('Top 10 uses Head86, own and visitor titles with Manage', () => {
     h.block = makeBlock(true);
     const own = mount(<ProfileTopTenRail userId="owner" isOwnProfile onManage={() => {}} />);
-    expect(style(own.container.querySelector('.ten-profile-kicker')).fontSize).toBe(`${SECTION_EYEBROW.fontSize}px`);
-    expect(style(own.container.querySelector('.ten-manage')).letterSpacing).toBe(SECTION_EYEBROW.letterSpacing);
-    const title = own.container.querySelector('h2')!;
-    expect(title).toHaveTextContent('Your top ten courses'); expect(style(title).fontSize).toBe(`${SECTION_TITLE.fontSize}px`);
+    expect(own.container.querySelector('.ov48-kicker')).not.toBeNull();
+    expect(own.container.querySelector('.cp86-title')).toHaveTextContent('Your top ten courses');
+    expect(own.container.querySelector('.cp86-meta button')).not.toBeNull();
     own.unmount(); h.block = makeBlock(false);
     const other = mount(<ProfileTopTenRail userId="owner" isOwnProfile={false} />);
-    expect(other.container.querySelector('h2')).toHaveTextContent("Thomas's top ten courses");
-    expect(other.container.querySelector('.ten-manage')).toBeNull();
+    expect(other.container.querySelector('.cp86-title')).toHaveTextContent("Thomas's top ten courses");
+    expect(other.container.querySelector('.cp86-meta')).toBeNull();
   });
-  it('Home club uses SECTION_EYEBROW and SECTION_TITLE, own and visitor titles', () => {
+  it('Home club uses Head86 and own and visitor sentence titles', () => {
     const own = mount(<ClubsCard homeClub={null} secondaryClubs={[]} isOwner onEditClick={() => {}} />);
-    const title = own.container.querySelector('[data-clubs-title]')!;
-    expect(style(title).fontSize).toBe(`${SECTION_TITLE.fontSize}px`);
-    expect(style(title.previousElementSibling!.firstElementChild).fontSize).toBe(`${SECTION_EYEBROW.fontSize}px`);
+    expect(own.container.querySelector('.ov48-kicker')).not.toBeNull();
+    expect(own.container.querySelector('.cp86-title')).toHaveTextContent('Where do you play?');
     own.unmount();
     const other = mount(<ClubsCard homeClub={{ id: 'h', name: 'Sundridge Park' }} secondaryClubs={[]} isOwner={false} ownerFirstName="Thomas" />);
-    expect(style(other.container.querySelector('[data-clubs-title]')).letterSpacing).toBe(SECTION_TITLE.letterSpacing);
+    expect(other.container.querySelector('.cp86-title')).toHaveTextContent('Where Thomas plays most');
+    expect(other.container.querySelector('.ov48-kicker')).not.toBeNull();
   });
 });
 
diff --git a/src/test/brief37ProfileSectionTitles.test.tsx b/src/test/brief37ProfileSectionTitles.test.tsx
index f9d0c6ab3a..e1d201908b 100644
--- a/src/test/brief37ProfileSectionTitles.test.tsx
+++ b/src/test/brief37ProfileSectionTitles.test.tsx
@@ -31,7 +31,6 @@ describe('Brief 37 profile section titles', () => {
   });
   it('every section draws its title under its eyebrow', () => {
     const uses: Array<[string, string[]]> = [
-      ['src/components/profile/clubs/ClubsCard.tsx', ['profileTitles.otherClubs']],
       ['src/components/profile/courses/JourneySummaryCard.tsx', ['profileTitles.courseLegacy', 'SECTION_EYEBROW']],
       ['src/features/pro-verification/ProfileTourTab.tsx', ['profileTitles.tourYear']],
       ['src/features/amateur-ranking/ProfileRankingTab.tsx', ['profileTitles.latestResults', 'profileTitles.careerSoFar']],
diff --git a/src/test/cb116NameCoach.test.tsx b/src/test/cb116NameCoach.test.tsx
index d9730ce857..6eb85434de 100644
--- a/src/test/cb116NameCoach.test.tsx
+++ b/src/test/cb116NameCoach.test.tsx
@@ -49,7 +49,7 @@ describe('CB116 coach naming', () => {
    const hero = readFileSync('src/components/profile/hero/ProfileHero.tsx', 'utf8');
    expect(hero).not.toMatch(/from\s+['"][^'"]*features\/coach/);
    expect(hero).toMatch(/coachLine\?: React\.ReactNode/);
-   expect(hero).toContain('afterSubline={coachLine}');
+   expect(hero).toContain('pf98-coach-shell">{coachLine}');
    expect(hero).not.toMatch(/coachLine\s*=\s*[^,}]/);
  });
  it('ProfilePageV2 passes the member and viewer coach line through the hero prop', () => {
diff --git a/src/test/cr2CreatorProfile.test.tsx b/src/test/cr2CreatorProfile.test.tsx
index ba7f035ce7..d5a9d51244 100644
--- a/src/test/cr2CreatorProfile.test.tsx
+++ b/src/test/cr2CreatorProfile.test.tsx
@@ -47,6 +47,7 @@ vi.mock('@/components/shared/AvatarLightbox', () => ({ AvatarLightbox: () => nul
 vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
 vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
 vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => { h.posts(); return <div data-testid="profile-posts-content" />; } }));
+vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => <div data-testid="profile-overview-content" /> }));
 import ProfilePageV2 from '@/pages/ProfilePageV2';
 function wrapper({ children }: { children: React.ReactNode }) { return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>; }
 const video = (id: string) => ({ post_id: id, actor_id: 'owner', actor_type: 'personal', created_at: '2026-10-30T12:00:00Z', caption: 'Golf', display_name: 'Ellie', handle: 'ellie', avatar_url: '', is_verified: false, poster_url: '', stream_id: 'abc', duration_seconds: 542, media_url: 'stream:abc', hls_url: '', course_id: 'course', course_name: 'Walton Heath Golf Club', height: 1000, width: 600, like_count: 0, region: '' } as CreatorVideo);
@@ -113,10 +114,10 @@ function mountPage(path = '/profile/ellie') {
  const result = render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/before', path]} initialIndex={1}><PageLocation /><Routes><Route path="/profile/:username" element={<ProfilePageV2 />} /><Route path="/before" element={<div data-testid="before-page" />} /></Routes></MemoryRouter></QueryClientProvider>);
  return { ...result, client };
 }
-it('anonymous whole-page default shows Posts without a creator skeleton or creator read', async () => {
+it('anonymous whole-page default shows Overview without a creator skeleton or creator read', async () => {
  h.anonymous = true;
  const { container, client } = mountPage();
- await screen.findByTestId('profile-posts-content');
+ await screen.findByTestId('profile-overview-content');
  expect(container.querySelector('.profile-video-grid[aria-busy="true"]')).toBeNull();
  expect(h.rpc.mock.calls.filter(([name]) => name === 'get_profile_creator')).toHaveLength(0);
  expect(client.getQueryState(['profile-creator', 'owner'])?.fetchStatus).toBe('idle');
@@ -137,19 +138,19 @@ it('signed-in whole-page creator default waits in the skeleton then shows Videos
  expect(h.posts).not.toHaveBeenCalled();
  expect(container.querySelector('.profile-video-grid[aria-busy="true"]')).toBeNull();
 });
-it('signed-in whole-page non-creator defaults to Posts and replaces a Videos deep link with Posts', async () => {
+it('signed-in whole-page non-creator defaults to Overview and replaces a Videos deep link with Overview', async () => {
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = vi.fn();
  try {
  h.rpc.mockImplementation(() => Promise.resolve({ data: [{ ...summary, is_creator: false }], error: null }));
  const first = mountPage();
- await screen.findByTestId('profile-posts-content');
+ await screen.findByTestId('profile-overview-content');
  expect(screen.queryByRole('button', { name: 'Videos' })).toBeNull();
  expect(h.rpc).toHaveBeenCalledWith('get_profile_creator', { p_user_id: 'owner' });
  first.unmount(); first.client.clear();
  mountPage('/profile/ellie?tab=videos');
- await screen.findByTestId('profile-posts-content');
- await waitFor(() => expect(screen.getByTestId('page-location')).toHaveTextContent('/profile/ellie?tab=activity'));
+ await screen.findByTestId('profile-overview-content');
+ await waitFor(() => expect(screen.getByTestId('page-location')).toHaveTextContent('/profile/ellie?tab=overview'));
  expect(screen.getByTestId('page-navigation')).toHaveTextContent('REPLACE');
  fireEvent.click(screen.getByRole('button', { name: 'Test back' }));
  await screen.findByTestId('before-page');
diff --git a/src/test/fixProfileCompare1.test.tsx b/src/test/fixProfileCompare1.test.tsx
index 48f2d6d42f..272eb0b814 100644
--- a/src/test/fixProfileCompare1.test.tsx
+++ b/src/test/fixProfileCompare1.test.tsx
@@ -47,6 +47,7 @@ vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }))
 vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => <div data-testid="profile-posts-content" /> }));
 vi.mock('@/components/profile/handicap/whs/sections/compare/CompareMount', () => ({ default: () => { h.compareMounts++; return <div data-testid="compare-mount" />; } }));
 vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: (p: NonNullable<typeof h.sheet> & { open: boolean }) => { h.sheet = p; return p.open ? <div data-testid="round-sheet" data-score={p.scoreId ?? ''} data-owner={p.profileUserId ?? ''} /> : null; } }));
+vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => <div data-testid="profile-overview-content" /> }));
 import ProfilePageV2 from '@/pages/ProfilePageV2';
 import { Top100DebugProvider } from '@/context/Top100DebugContext';
 import { compareBus } from '@/components/profile/handicap/whs/sections/compare/events';
@@ -100,7 +101,7 @@ it('switching from one profile to another resets the tab to the default', async
   await waitFor(() => expect(h.hero).not.toBeNull());
   expect(screen.queryByTestId('profile-posts-content')).toBeNull();
   act(() => goTo('/profile/sam'));
-  await screen.findByTestId('profile-posts-content');
+  await screen.findByTestId('profile-overview-content');
   expect(loc()).toBe('/profile/sam');
 });
 
diff --git a/src/test/fixProfileCompare1Close.test.tsx b/src/test/fixProfileCompare1Close.test.tsx
index b5423e1c44..abb4082f1d 100644
--- a/src/test/fixProfileCompare1Close.test.tsx
+++ b/src/test/fixProfileCompare1Close.test.tsx
@@ -48,6 +48,7 @@ vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }))
 vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => <div data-testid="profile-posts-content" /> }));
 vi.mock('@/components/profile/handicap/whs/sections/compare/CompareMount', () => ({ default: () => { h.compareMounts++; return <div data-testid="compare-mount" />; } }));
 vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: (p: NonNullable<typeof h.sheet> & { open: boolean }) => { h.sheet = p; return <div data-testid="round-sheet" data-open={p.open ? 'true' : 'false'} data-score={p.scoreId ?? ''} data-owner={p.profileUserId ?? ''} />; } }));
+vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => <div data-testid="profile-overview-content" /> }));
 import ProfilePageV2, { ROUND_SHEET_CLOSE_MS } from '@/pages/ProfilePageV2';
 import { Top100DebugProvider } from '@/context/Top100DebugContext';
 import { compareBus } from '@/components/profile/handicap/whs/sections/compare/events';
diff --git a/src/test/heroConnectExample.test.tsx b/src/test/heroConnectExample.test.tsx
index 2bb2d404de..983b203246 100644
--- a/src/test/heroConnectExample.test.tsx
+++ b/src/test/heroConnectExample.test.tsx
@@ -1,4 +1,5 @@
 import React from 'react';
+import { readFileSync } from 'node:fs';
 import { beforeEach, describe, expect, it, vi } from 'vitest';
 import { fireEvent, render, screen, within } from '@testing-library/react';
 import { MemoryRouter } from 'react-router-dom';
@@ -57,15 +58,13 @@ beforeEach(() => {
 });
 
 describe('CE1 fixed connected example', () => {
-  it('crops the example wrapper with both masks and the approved opacity', () => {
-    render(hero());
-    const display = panel()?.querySelector<HTMLElement>('[data-example-display]');
-    expect(display?.style.opacity).toBe('0.5');
-    expect(display?.style.maxHeight).toBe('205px');
-    expect(display?.style.overflow).toBe('hidden');
-    expect(display?.style.maskImage).toContain('58%');
-    // jsdom drops vendor-prefixed mask properties, so this one is asserted at the source rather than on the element.
-    expect(EXAMPLE_DISPLAY_STYLE.WebkitMaskImage).toContain('58%');
+  it('renders the simple glass connect panel without an example display or chart', () => {
+    render(<MemoryRouter><HeroConnectExample t={t} /></MemoryRouter>);
+    const card = screen.getByTestId('hero-connect-panel');
+    expect(card.querySelector('.pf98-connect-title')).not.toBeNull();
+    expect(card.querySelector('.pf98-connect-copy')).not.toBeNull();
+    expect(within(card).getByRole('button', { name: 'Connect' })).toBeTruthy();
+    expect(card.querySelector('[data-example-display], [data-example-chart]')).toBeNull();
   });
   it('renders no example axis strings or counting sentence', () => {
     render(<MemoryRouter><HeroConnectExample t={t} /></MemoryRouter>);
@@ -88,32 +87,25 @@ describe('CE1 fixed connected example', () => {
     expect(view.container.textContent).toContain('Today');
     expect(view.container.textContent).toContain('Two of these five count towards your index: the green ones.');
   });
-  it('clicking every example form tile fires no analytics or navigation', () => {
-    render(hero());
-    const tiles = screen.getByTestId('hero-connect-panel').querySelectorAll('[data-example-form-tile]');
-    expect(tiles).toHaveLength(5);
-    tiles.forEach((tile) => {
-      expect(tile).toBeInstanceOf(HTMLButtonElement);
-      fireEvent.click(tile);
-    });
+  it('Connect calls onConnect with no example tiles or analytics', () => {
+    const onConnect = vi.fn();
+    render(<MemoryRouter><HeroConnectExample t={t} onConnect={onConnect} /></MemoryRouter>);
+    const card = screen.getByTestId('hero-connect-panel');
+    expect(card.querySelectorAll('[data-example-form-tile]')).toHaveLength(0);
+    fireEvent.click(within(card).getByRole('button', { name: 'Connect' }));
+    expect(onConnect).toHaveBeenCalledTimes(1);
     expect(analyticsEvents.track).not.toHaveBeenCalled();
     expect(f.navigate).not.toHaveBeenCalled();
   });
-  it('clicking the example chart fires no analytics or navigation', () => {
+  it('has no example chart or chart navigation', () => {
     render(hero());
-    const chart = screen.getByTestId('hero-connect-panel').querySelector('[data-example-chart]');
-    expect(chart).toBeInstanceOf(HTMLButtonElement);
-    if (!chart) throw new Error('Example chart button missing');
-    fireEvent.click(chart);
+    expect(screen.getByTestId('hero-connect-panel').querySelector('[data-example-chart]')).toBeNull();
     expect(analyticsEvents.track).not.toHaveBeenCalled();
     expect(f.navigate).not.toHaveBeenCalled();
   });
-  it('clicking the example index figure fires no analytics or navigation', () => {
+  it('has no example index figure or index navigation', () => {
     render(hero());
-    const figure = screen.getByTestId('hero-connect-panel').querySelector('[data-example-index]');
-    expect(figure).toBeInstanceOf(HTMLButtonElement);
-    if (!figure) throw new Error('Example index button missing');
-    fireEvent.click(figure);
+    expect(screen.getByTestId('hero-connect-panel').querySelector('[data-example-index]')).toBeNull();
     expect(analyticsEvents.track).not.toHaveBeenCalled();
     expect(f.navigate).not.toHaveBeenCalled();
   });
@@ -121,24 +113,13 @@ describe('CE1 fixed connected example', () => {
     render(hero());
     expect(panel()).not.toBeNull();
   });
-  it('connected chart and index omit example handles and retain their analytics calls', () => {
+  it('moves the chart analytics and Handicap action to Overview, without example handles in Hero', () => {
     f.state.linked = true;
     f.state.connected = true;
-    f.history = [
-      { observed_at: '2026-01-01', handicap_index: 42.7 },
-      { observed_at: '2026-10-01', handicap_index: 41.9 },
-    ];
     const view = render(hero());
-    expect(view.container.querySelector('[data-example-chart]')).toBeNull();
-    expect(view.container.querySelector('[data-example-index]')).toBeNull();
-    const chart = view.container.querySelector('svg[viewBox="0 0 361 64"]')?.closest('button');
-    expect(chart).toBeInstanceOf(HTMLButtonElement);
-    if (!chart) throw new Error('Connected chart button missing');
-    fireEvent.click(chart);
-    expect(analyticsEvents.track).toHaveBeenCalledWith('profile_index_chart_tap', { window_days: expect.any(Number) });
-    fireEvent.click(screen.getByRole('button', { name: '41.9' }));
-    expect(analyticsEvents.track).toHaveBeenCalledWith('profile_hero_stat_tap', { stat: 'index' });
-    expect(analyticsEvents.track).toHaveBeenCalledTimes(2);
+    expect(view.container.querySelector('[data-example-chart], [data-example-index], [data-pf98-form-chart]')).toBeNull();
+    const overview = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
+    expect(overview).toContain("analyticsEvents.track('profile_index_chart_tap', { window_days: 90 }); onOpenHandicap();");
   });
   it('is absent when the hide setting is set', () => {
     render(hero({ hideConnectPrompt: true }));
@@ -159,23 +140,25 @@ describe('CE1 fixed connected example', () => {
     render(hero());
     expect(panel()).toBeNull();
   });
-  it('prints fixed index 12.4, never the supplied member index or trend', () => {
+  it('does not invent an example index or print member figures in the disconnected card', () => {
     const view = render(hero());
     const example = screen.getByTestId('hero-connect-panel');
-    expect(within(example).getByText('12.4')).toBeTruthy();
+    expect(within(example).queryByText('12.4')).toBeNull();
     expect(within(example).queryByText('41.9')).toBeNull();
     expect(within(example).queryByText('28.7')).toBeNull();
     view.rerender(hero({ indexValue: 7.1 }));
-    expect(within(example).getByText('12.4')).toBeTruthy();
+    expect(within(example).queryByText('12.4')).toBeNull();
     expect(within(example).queryByText('7.1')).toBeNull();
   });
-  it('keeps the pill present alongside every displayed example', () => {
+  it('keeps the real glass panel without an example pill', () => {
     const view = render(hero());
-    expect(panel()?.querySelectorAll('[data-example-pill]')).toHaveLength(1);
+    expect(panel()).not.toBeNull();
+    expect(panel()?.querySelectorAll('[data-example-pill]')).toHaveLength(0);
     view.rerender(hero({ hideConnectPrompt: true }));
     expect(view.container.querySelector('[data-example-pill]')).toBeNull();
     view.rerender(hero());
-    expect(panel()?.querySelectorAll('[data-example-pill]')).toHaveLength(1);
+    expect(panel()).not.toBeNull();
+    expect(panel()?.querySelectorAll('[data-example-pill]')).toHaveLength(0);
   });
   it('supplies both movements and five approved round figures', () => {
     expect(CONNECT_EXAMPLE.index).toBe(12.4);
@@ -184,8 +167,7 @@ describe('CE1 fixed connected example', () => {
     expect(CONNECT_EXAMPLE.rounds.map(({ value }) => value)).toEqual([3.5, 5.4, -0.2, 0.8, 1.2]);
     render(hero());
     const tiles = panel()?.querySelectorAll('[data-example-form-tile]');
-    expect(tiles).toHaveLength(5);
-    expect(Array.from(tiles ?? []).map((tile) => tile.querySelector('.profile-form-gross')?.textContent)).toEqual(['90', '88', '84', '91', '86']);
+    expect(tiles).toHaveLength(0);
   });
   it('Hide calls the decline hook once and waits for the loaded flag, even after its promise resolves', async () => {
     const view = render(hero());
diff --git a/src/test/heroConnectPanel.test.tsx b/src/test/heroConnectPanel.test.tsx
index 1b6671e805..8f06bd6c91 100644
--- a/src/test/heroConnectPanel.test.tsx
+++ b/src/test/heroConnectPanel.test.tsx
@@ -74,9 +74,11 @@ describe('CP1 connect panel', () => {
   it('renders for a member with no connection on their own profile', () => {
     renderHero();
     expect(panel()).not.toBeNull();
-    expect(panel()!.querySelectorAll('[data-example-form-tile]')).toHaveLength(5);
-    expect(Array.from(panel()!.querySelectorAll('[data-ghost-label]')).filter((label) => label.textContent)).toHaveLength(2);
-    expect(panel()!.querySelectorAll('[data-example-actions] button')).toHaveLength(2);
+    const card = panel();
+    expect(card?.querySelector('.pf98-connect-title')).not.toBeNull();
+    expect(card?.querySelector('.pf98-connect-copy')).not.toBeNull();
+    expect(screen.getByRole('button', { name: 'Connect' })).toBeTruthy();
+    expect(card?.querySelectorAll('[data-example-form-tile], [data-ghost-label], [data-example-actions]')).toHaveLength(0);
   });
 
   it('does not render when hideConnectPrompt is true', () => {
diff --git a/src/test/oneIndexChart.test.tsx b/src/test/oneIndexChart.test.tsx
index 5ede85ed50..8b02510efb 100644
--- a/src/test/oneIndexChart.test.tsx
+++ b/src/test/oneIndexChart.test.tsx
@@ -55,7 +55,7 @@ describe('profile 90 DAYS figure', () => {
     const src = readFileSync('src/components/profile/hero/ProfileHero.tsx', 'utf8');
     expect(src).not.toMatch(/SHORT_FLOOR/);
     expect(src).toMatch(/const shortDelta = win90\.pts\.length >= 2 \? Math\.round\(win90\.net \* 10\) \/ 10 : null/);
-    expect(src).toMatch(/const shortDirection = win90\.direction/);
+    expect(src).toMatch(/shortDirection: win90\.direction/);
     const w = indexWindow([{ observed_at: ago(120), handicap_index: 10 }, { observed_at: ago(10), handicap_index: 9.9 }], 90, NOW);
     vi.spyOn(Date, 'now').mockReturnValue(NOW);
     const { container } = render(<IndexWindowChart points={toPoints(w)} windowDays={90} />);
@@ -85,8 +85,10 @@ describe('FIX_INDEX_WINDOW_PARTIAL_HISTORY span labels', () => {
     expect(container.querySelector('[data-index-axis]')?.textContent).toBe('20 days agoToday');
     vi.restoreAllMocks();
     const src = readFileSync('src/components/profile/hero/ProfileHero.tsx', 'utf8');
-    expect(src).toMatch(/window: span90 \}/);
-    expect(src).toMatch(/axisWindow=\{span90\}/);
+    expect(src).toMatch(/shortSpan: span90/);
+    const overview = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
+    expect(overview).toContain('shortSpan: span90');
+    expect(overview).toContain('spanLabel={span90}');
   });
   it('full history: covered, labels unchanged', () => {
     const w = indexWindow([{ observed_at: ago(200), handicap_index: 12 }, { observed_at: ago(3), handicap_index: 11.5 }], 90, NOW);
diff --git a/src/test/proOwnerClubs.test.tsx b/src/test/proOwnerClubs.test.tsx
index 1a89179b2a..d7ea03631e 100644
--- a/src/test/proOwnerClubs.test.tsx
+++ b/src/test/proOwnerClubs.test.tsx
@@ -58,6 +58,7 @@ vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => <div d
 vi.mock('@/components/profile/handicap/whs/sections/compare/CompareMount', () => ({ default: () => null }));
 vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
 
+vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => <div data-testid="profile-overview-content"><div data-testid="clubs-card" /></div> }));
 import ProfilePageV2 from '@/pages/ProfilePageV2';
 import { Top100DebugProvider } from '@/context/Top100DebugContext';
 
@@ -97,9 +98,9 @@ describe('Tour-pro clubs removal', () => {
     expect(screen.queryByTestId('clubs-card')).toBeNull();
     expect(document.querySelector('[style*="0.5px solid"]')).toBeNull();
   });
-  it.each(['normal','teaching_pro'] as const)('%s keeps the existing clubs card and divider', async kind => {
+  it.each(['normal','teaching_pro'] as const)('%s keeps the Overview club block without the legacy divider', async kind => {
     h.kind=kind;mountPage();
     expect(await screen.findByTestId('clubs-card')).toBeInTheDocument();
-    expect(document.querySelector('[style*="0.5px solid"]')).not.toBeNull();
+    expect(document.querySelector('[style*="0.5px solid"]')).toBeNull();
   });
 });
diff --git a/src/test/proProfileOwnerMenu.test.tsx b/src/test/proProfileOwnerMenu.test.tsx
index 74f05dfd88..23064bd416 100644
--- a/src/test/proProfileOwnerMenu.test.tsx
+++ b/src/test/proProfileOwnerMenu.test.tsx
@@ -55,6 +55,7 @@ vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => <div d
 vi.mock('@/components/profile/handicap/whs/sections/compare/CompareMount', () => ({ default: () => null }));
 vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
 
+vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => <div data-testid="profile-overview-content" /> }));
 import ProfilePageV2 from '@/pages/ProfilePageV2';
 import { Top100DebugProvider } from '@/context/Top100DebugContext';
 
diff --git a/src/test/profileBioFull.test.tsx b/src/test/profileBioFull.test.tsx
index 1692e12301..27ea21ef1c 100644
--- a/src/test/profileBioFull.test.tsx
+++ b/src/test/profileBioFull.test.tsx
@@ -82,11 +82,11 @@ describe('profile hero bio shows whole', () => {
     expect(BIO_300).toHaveLength(BIO_MAX);
   });
 
-  it('a bio at the editor limit collapses to eight lines, not two', () => {
-    expect(BIO_COLLAPSED_LINES).toBe(8);
+  it('a bio at the editor limit collapses to three lines', () => {
+    expect(BIO_COLLAPSED_LINES).toBe(3);
     const bioRef = renderHero();
     const style = bioRef.current?.style;
-    expect(vendorClamp(bioRef.current)).toBe('8');
+    expect(vendorClamp(bioRef.current)).toBe('3');
     expect(style?.display).toBe('-webkit-box');
     expect(vendorBoxOrient(bioRef.current)).toBe('vertical');
     expect(style?.overflow).toBe('hidden');
diff --git a/src/test/profileCoverFallback.test.tsx b/src/test/profileCoverFallback.test.tsx
index 5dca0db03c..fd95e235d7 100644
--- a/src/test/profileCoverFallback.test.tsx
+++ b/src/test/profileCoverFallback.test.tsx
@@ -270,23 +270,12 @@ describe('BRIEF_PROFILE_COVER_FALLBACK — the band', () => {
     expect(container.querySelector('[data-photo-band-fade]')).not.toBeNull();
   });
 
-  it('the Add a cover pill sits 8px above the identity block and calls back', () => {
+  it('omits the Add a cover control even with the legacy callback props', () => {
     const onAddCover = vi.fn();
     const { container } = band({ onAddCover, addCoverLabel: '+ Add a cover' });
-    const pill = screen.getByRole('button', { name: '+ Add a cover' }) as HTMLElement;
-    expect(pill.style.position).toBe('absolute');
-    expect(pill.style.right).toBe('0px');
-    expect(pill.style.bottom).toBe('calc(100% + 8px)');
-    expect(pill.style.height).toBe('28px');
-    expect(pill.style.borderRadius).toBe('999px');
-    expect(pill.style.fontSize).toBe('9.5px');
-    expect(pill.style.fontWeight).toBe('700');
-    expect(pill.style.letterSpacing).toBe('0.14em');
-    expect(pill.style.textTransform).toBe('uppercase');
-    expect(pill.style.color).toBe('rgb(255, 255, 255)');
-    expect((pill.parentElement as HTMLElement).style.position).toBe('relative');
-    fireEvent.click(pill);
-    expect(onAddCover).toHaveBeenCalledTimes(1);
+    expect(screen.queryByRole('button', { name: '+ Add a cover' })).toBeNull();
+    expect(container.querySelector('[data-add-cover]')).toBeNull();
+    expect(onAddCover).not.toHaveBeenCalled();
     expect(container.querySelector('[data-fallback-cover]')).not.toBeNull();
   });
 
@@ -296,13 +285,13 @@ describe('BRIEF_PROFILE_COVER_FALLBACK — the band', () => {
     expect(container.querySelector('[data-add-cover]')).toBeNull();
   });
 
-  it('the hero shows the pill only on an own profile with no cover of its own', () => {
+  it('the hero omits the pill on own and visitor profiles with or without a cover', () => {
     const own = renderHero({ coverUrl: 'own.jpg' });
     expect(own.container.querySelector('[data-add-cover]')).toBeNull();
     own.unmount();
 
     const none = renderHero({ coverUrl: null });
-    expect(none.container.querySelector('[data-add-cover]')).not.toBeNull();
+    expect(none.container.querySelector('[data-add-cover]')).toBeNull();
     none.unmount();
 
     const visitor = renderHero({ coverUrl: null, isSelf: false, viewerUserId: 'u2' });
@@ -310,9 +299,9 @@ describe('BRIEF_PROFILE_COVER_FALLBACK — the band', () => {
     visitor.unmount();
   });
 
-  it('the pill routes to the existing cover picker through src=cover', () => {
+  it('the hero removes the cover route while the editor cover destination stays', () => {
     const hero = src('components/profile/hero/ProfileHero.tsx');
-    expect(hero).toContain("navigate('/edit-profile?src=cover')");
+    expect(hero).not.toContain("navigate('/edit-profile?src=cover')");
     expect(arrivalAction('cover')).toBe('cover');
     expect(arrivalAction('nudge_club')).toBe('homeClub');
     expect(arrivalAction('nudge_username')).toBe('username');
diff --git a/src/test/wagrProfileLine.test.tsx b/src/test/wagrProfileLine.test.tsx
index 52ec671ace..9ccaa2a91a 100644
--- a/src/test/wagrProfileLine.test.tsx
+++ b/src/test/wagrProfileLine.test.tsx
@@ -42,11 +42,11 @@ describe('WAGR profile ranking line', () => {
   it('omits the line when rank is null', () => { h.summary = { rank: null }; mount(); expect(screen.queryByRole('button', { name: /World amateur ranking/ })).toBeNull(); });
   it('never shows amateur ranking for a verified pro', () => { mount({ professional: true }); expect(line()).toBeNull(); });
   it('shows weekly decline', () => { h.history = [{ id: 1, week: 202640, rank: 315, finish: null }, { id: 2, week: 202641, rank: 318, finish: null }]; mount(); expect(line()?.textContent).toContain('▼ 3 this week'); });
-  it('shows unchanged weekly ranking', () => { h.history = [{ id: 1, week: 202640, rank: 318, finish: null }, { id: 2, week: 202641, rank: 318, finish: null }]; mount(); expect(line()?.textContent).toContain('no change this week'); });
+  it('shows unchanged weekly ranking', () => { h.history = [{ id: 1, week: 202640, rank: 318, finish: null }, { id: 2, week: 202641, rank: 318, finish: null }]; mount(); expect(line()?.textContent).toContain('No change this week'); });
   it('omits movement with just one distinct week', () => { h.history = [{ id: 1, week: 202641, rank: 318, finish: null }, { id: 2, week: 202641, rank: 318, finish: null }]; mount(); expect(line()?.textContent).not.toContain('this week'); });
   it('omits movement on failed history even with stale rows', () => { h.failed = true; mount(); expect(line()?.textContent).not.toContain('this week'); });
   it('opens the Ranking tab on tap', () => { mount(); const button = line(); if (!button) throw new Error('Ranking line missing'); fireEvent.click(button); expect(screen.getByTestId('search').textContent).toBe('?tab=ranking'); });
   it('retains ranking independently when handicap is hidden', () => { h.connected = false; mount(); expect(line()).not.toBeNull(); expect(screen.queryByText('+2.1')).toBeNull(); });
   it('retains ranking independently when no index exists', () => { mount({ index: null }); expect(line()).not.toBeNull(); expect(screen.queryByText('+2.1')).toBeNull(); });
-  it('does not add ranking to the example mode', () => { render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><HeroConnectExample t={t} /></QueryClientProvider></MemoryRouter>); expect(line()).toBeNull(); expect(document.querySelectorAll('[data-example-form-tile]')).toHaveLength(5); });
+  it('does not add ranking to the example mode', () => { render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><HeroConnectExample t={t} /></QueryClientProvider></MemoryRouter>); expect(line()).toBeNull(); expect(document.querySelectorAll('[data-example-form-tile]')).toHaveLength(0); });
 });
diff --git a/src/test/wagrProfileLinePage.test.tsx b/src/test/wagrProfileLinePage.test.tsx
index ea07a5dbd2..80ef3ac119 100644
--- a/src/test/wagrProfileLinePage.test.tsx
+++ b/src/test/wagrProfileLinePage.test.tsx
@@ -56,6 +56,7 @@ vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailShee
 
 vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: { rank: 318 }, isSuccess: true }), useAmateurHistory: () => ({ data: [], isSuccess: true }), useAmateurEvents: () => ({ data: [], isSuccess: true }), useAmateurCareer: () => ({ data: [], isSuccess: true }) }));
 vi.mock('@/features/amateur-ranking/ProfileRankingTab', () => ({ ProfileRankingTab: () => <div data-testid="ranking-tab" /> }));
+vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => <div data-testid="profile-overview-content" /> }));
 import ProfilePageV2 from '@/pages/ProfilePageV2';
 import { Top100DebugProvider } from '@/context/Top100DebugContext';
 

```
