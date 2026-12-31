# Brief 282 — authorised existing-test edits

Baseline 1,274 files / 17,120 tests. Expected 1,275 / 17,120.

brief277: T13 rewritten, T14 deleted, T15 renamed/rewritten; 16 → 15 tests. brief280: T4, T5 and T6 deleted; 6 → 3 tests; T2/T3 only lose the removed phase prop. New brief282: four tests. Net +1 file / 0 tests. All changes exactly supplied and authorised by Brief 282, which removes the pin and entry motion. No other existing tests changed.

The diff below quotes every removed and replacement assertion and test name.

```diff
diff --git a/src/test/brief277.test.tsx b/src/test/brief277.test.tsx
index 411fae5b1c..cdb14ce45f 100644
--- a/src/test/brief277.test.tsx
+++ b/src/test/brief277.test.tsx
@@ -43,7 +43,7 @@ vi.mock('@/features/explore-magazine/FeaturedRoundCard', () => ({ FeaturedRoundC
 import { FeedCard } from '@/components/feed/FeedCard';
 import { FeedReviewTop100Provider } from '@/hooks/feed/useTop100CourseIds';
 import { FeedPostStampsProvider, stampCandidateIds } from '@/hooks/feed/useFeedPostStamps';
-import { STAMP_LIST_LABEL, readPostStamps, resetStampPressedForTests, stampCaption, stampOrdinal, stampPassportHref, stampSub, stampTitle } from '@/components/feed/feedPostStampRules';
+import { STAMP_LIST_LABEL, readPostStamps, stampCaption, stampOrdinal, stampPassportHref, stampSub, stampTitle } from '@/components/feed/feedPostStampRules';
 
 const LOGO = 'https://x.test/course-logos/c1.webp';
 const stampRow = (post_id: string, over: Record<string, unknown> = {}) => ({ post_id, course_id: 'c1', list_slug: 'gb-i', logo_url: LOGO, ordinal: 23, date: '2026-12-04', rare: false, ...over });
@@ -70,12 +70,8 @@ function feed(posts: FeedPost[], viewer: string | null = 'viewer', client = new
 const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
 const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
 
-class IO { static all: IO[] = []; cb: IntersectionObserverCallback; els: Element[] = []; constructor(cb: IntersectionObserverCallback) { this.cb = cb; IO.all.push(this); } observe(el: Element) { this.els.push(el); } disconnect() { this.els = []; } unobserve() {} takeRecords() { return []; }
-  static fire() { for (const io of IO.all) if (io.els.length) io.cb(io.els.map(target => ({ target, isIntersecting: true, intersectionRatio: 1 })) as unknown as IntersectionObserverEntry[], io as unknown as IntersectionObserver); } }
-
-const realIO = (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
-beforeEach(() => { s.stamps = []; s.rpc = []; s.top100 = ['c1']; s.rpcError = false; loc = ''; resetStampPressedForTests(); IO.all = []; (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = IO; });
-afterEach(() => { cleanup(); (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = realIO; });
+beforeEach(() => { s.stamps = []; s.rpc = []; s.top100 = ['c1']; s.rpcError = false; loc = ''; });
+afterEach(() => { cleanup(); });
 
 describe('Brief 277 rules', () => {
   it('T1 ordinals, list names and the line', () => {
@@ -220,37 +216,22 @@ describe('Brief 277 on the card', () => {
   });
 });
 
-describe('Brief 277 press once', () => {
-  it('T13 waits out of view, presses when it comes into view, and stays still on a remount that session', async () => {
-    s.stamps = [stampRow('p1')];
-    const a = feed([review('p1')]);
-    await waitFor(() => expect(a.container.querySelector('[data-feed-stamp-tile]')).not.toBeNull());
-    const btn = () => a.container.querySelector('[data-feed-stamp-tile] button')!;
-    expect(btn().classList.contains('fs277-wait')).toBe(true);
-    expect(a.container.querySelector('[data-feed-stamp-line] button')!.classList.contains('fs277-wait')).toBe(true);
-    act(() => IO.fire());
-    expect(btn().classList.contains('fs277-go')).toBe(true);
-    expect(a.container.querySelector('[data-feed-stamp-tile] [data-feed-stamp-pin]')).not.toBeNull();
-    expect(a.container.querySelector('[data-feed-stamp-line] button')!.classList.contains('fs277-go')).toBe(true);
-    cleanup();
-    const b = feed([review('p1')]);
-    await waitFor(() => expect(b.container.querySelector('[data-feed-stamp-tile]')).not.toBeNull());
-    expect(b.container.querySelector('[data-feed-stamp-tile] button')!.classList.contains('fs277-still')).toBe(true);
-  });
-  it('T14 without IntersectionObserver the stamp is simply there, still', async () => {
-    (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = undefined;
+describe('Brief 277 still', () => {
+  it('T13 the stamp and its line are simply there, with no entry motion (Brief 282)', async () => {
     s.stamps = [stampRow('p1')];
     const { container } = feed([review('p1')]);
     await waitFor(() => expect(container.querySelector('[data-feed-stamp-tile]')).not.toBeNull());
-    expect(container.querySelector('[data-feed-stamp-tile] button')!.classList.contains('fs277-still')).toBe(true);
+    expect(container.querySelector('[data-feed-stamp-tile] button')!.className).toBe('fs277-tile-btn');
+    expect(container.querySelector('[data-feed-stamp-line] button')!.className).toBe('fs277-line-btn');
+    expect(container.querySelector('[data-stamp-phase], [data-feed-stamp-pin]')).toBeNull();
   });
 });
 
 describe('Brief 277 source', () => {
   const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
-  it('T15 reduced motion shows the stamp still; an open hole card hides the tile; nothing changes size when pressed', () => {
+  it('T15 the stamp never moves (Brief 282); an open hole card hides the tile; nothing changes size when pressed', () => {
     const css = read('components/feed/feedPostStamp.css');
-    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none/);
+    expect(css).not.toMatch(/animation|@keyframes/);
     expect(css).toContain('[data-review-media]:has([data-feed-hole-open]) .fs277-tile-wrap { visibility: hidden; }');
     expect(css).not.toMatch(/:active/);
     expect(css).not.toMatch(/font-weight: (300|800|900)/);
diff --git a/src/test/brief280.test.tsx b/src/test/brief280.test.tsx
index 71ff7f3e3e..c87039c832 100644
--- a/src/test/brief280.test.tsx
+++ b/src/test/brief280.test.tsx
@@ -1,5 +1,5 @@
-/** Brief 280: the feed stamp hangs from a small red map pin, with a softer shadow, and the line says the
- *  member's count, never the course's rank (pinned_stamp_mock.html, signed off). */
+/** Brief 280: the line says the member's count, never the course's rank, and rarity stays in the passport.
+ *  (Brief 282 took the pin and the swing out again; their tests went with them.) */
 import React from 'react';
 import { readFileSync } from 'node:fs';
 import { resolve } from 'node:path';
@@ -25,46 +25,15 @@ describe('Brief 280 the line says the member\'s count', () => {
   it('T2 rarity is the passport\'s alone: a rare course reads the same on the feed, with no band on the tile', () => {
     expect(stampSub(stamp({ rare: true }))).toBe('Their 22nd GB&I Top 100 course');
     expect(stampSub(stamp({ rare: true }), true)).toBe('Your 22nd GB&I Top 100 course');
-    const { container } = render(<MemoryRouter><FeedStampTile stamp={stamp({ rare: true })} own={false} authorId="u9" phase="still" /></MemoryRouter>);
+    const { container } = render(<MemoryRouter><FeedStampTile stamp={stamp({ rare: true })} own={false} authorId="u9" /></MemoryRouter>);
     expect(container.textContent).toBe('DEC 2026');
     expect(container.querySelector('[data-feed-stamp-rare], .fs277-rare')).toBeNull();
     expect(css).not.toContain('fs277-rare');
   });
   it('T3 the line on the card and its spoken label use it', () => {
-    const { container } = render(<MemoryRouter><FeedStampLine stamp={stamp()} own={false} authorId="u9" displayName="Danny Holmes" phase="still" /></MemoryRouter>);
+    const { container } = render(<MemoryRouter><FeedStampLine stamp={stamp()} own={false} authorId="u9" displayName="Danny Holmes" /></MemoryRouter>);
     expect(container.querySelector('[data-feed-stamp-line]')!.textContent).toBe('Danny earned a stampTheir 22nd GB&I Top 100 coursePassport ›');
     expect(container.querySelector('[data-feed-stamp-line] button')!.getAttribute('aria-label')).toContain('Their 22nd GB&I Top 100 course');
     expect(STAMP_COPY.line('Your', '2nd', 'USA')).toBe('Your 2nd USA Top 100 course');
   });
 });
-
-describe('Brief 280 the pin', () => {
-  it('T4 the tile carries one red map pin, hidden from screen readers; the line has none', () => {
-    const { container } = render(<MemoryRouter>
-      <FeedStampTile stamp={stamp()} own={false} authorId="u9" phase="still" />
-      <FeedStampTile stamp={stamp({ post_id: 'p2' })} own={false} authorId="u9" phase="still" />
-      <FeedStampLine stamp={stamp()} own={false} authorId="u9" displayName="Danny" phase="still" />
-    </MemoryRouter>);
-    const pins = container.querySelectorAll('[data-feed-stamp-tile] .fs277-tile [data-feed-stamp-pin]');
-    expect(pins.length).toBe(2);
-    expect(pins[0].getAttribute('aria-hidden')).toBe('true');
-    expect(pins[0].innerHTML).toContain('#E0322A');
-    expect(container.querySelector('[data-feed-stamp-line] [data-feed-stamp-pin]')).toBeNull();
-    const ids = Array.from(container.querySelectorAll('[data-feed-stamp-pin] radialGradient')).map(g => g.id);
-    expect(new Set(ids).size).toBe(2);
-    expect(container.querySelector('.fs277-ink')).toBeNull();
-  });
-  it('T5 the tile hangs from the pin: tipped 4deg about its centre, with the softer shadow', () => {
-    expect(css).toContain('.fs277-tile-btn { width: 100%; height: 100%; transform: rotate(4deg); transform-origin: 11px 11px; }');
-    expect(css).toContain('.fs280-pin { position: absolute; left: 3.2px; top: 3.2px; width: 18px; height: 18px; z-index: 1; pointer-events: none; overflow: visible; }');
-    expect(css).toContain('box-shadow: 2px 6px 14px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.18), inset 0 0 0 1px rgba(29, 37, 51, 0.08);');
-    expect(css).not.toContain('0 6px 18px rgba(0, 0, 0, 0.35)');
-  });
-  it('T6 it swings onto the pin once and settles at 4deg; the press and its ink ring are gone; reduced motion is still', () => {
-    expect(css).toContain('.fs277-tile-btn.fs277-go { animation: fs280-swing 1.1s cubic-bezier(0.3, 0.7, 0.3, 1) both; }');
-    expect(css).toMatch(/@keyframes fs280-swing \{[\s\S]*100% \{ opacity: 1; transform: rotate\(4deg\); \}/);
-    expect(css).not.toMatch(/fs277-press|fs277-ink/);
-    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*\.fs277-tile-btn\.fs277-go, \.fs277-line-btn\.fs277-go \{ animation: none; \}/);
-    expect(css).not.toMatch(/scale\(/);
-  });
-});
```
