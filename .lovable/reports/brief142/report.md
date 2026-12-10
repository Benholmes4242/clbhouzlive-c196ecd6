# Brief 142 — Plain feed review score row

## What changed per file
- `src/components/shared/ReviewScoreRow.tsx`: deleted `tile`, its CHIP_GLASS import and TILE_LABEL; added `feed`, with identical 17px/700 white figures centred over 8.5px/700 uppercase labels, conditional 1px divider, present-value-only cells and a plain left-aligned nowrap container. Updated the local ownership header. Card, caption and band branches unchanged.
- `src/components/feed/ReviewPostCard.tsx`: only scoreContents switches tile → feed and the §7–8 comment describes the plain feed score row. Margin-top stays 10px. Course name, region, wrapper padding, media, footer and navigation unchanged. This shared card covers Clubhouse, golfer and business media-first review feeds.
- `src/components/feed/feed-media-chrome.css`: removed every data-score-tile rule; added 16px gaps at 390px+, 10px through 389.98px and 6px through 339.98px. Hole-card rules remain byte-for-byte unchanged; no colours added.
- `src/test/feedScoreRow142.test.tsx`: eight new cases, (a)–(h), matching the brief's order, material, typography, centring, conditional-divider, null-drop, media-first-card and responsive-CSS requirements.
- Existing test files: only the authorised edits quoted below. No optional test-name changes outside the authorised rewritten block were made.
- `roadmap.md`: recorded and completed implementation, affected tests, sequential shard evidence and report tasks.

Implementation commit: `024cc16f2a` (includes affected JSON).

## Every authorised existing-test edit (old → new)
The five selector lines change only `[data-variant="tile"]` → `[data-variant="feed"]`; surrounding assertions remain unchanged. The two tests in feedMediaChrome's `describe('score tile')` block are replaced by the authorised plain-row and responsive-gap equivalents (2 → 2). The describe is renamed to `feed score row`; no other test in that file changes, including the CHIP_GLASS token assertion. Every removed assertion and replacement is quoted in these diffs:

### src/test/reviewGridScores.test.tsx
```diff
diff --git a/src/test/reviewGridScores.test.tsx b/src/test/reviewGridScores.test.tsx
index 988e7d70e8..3b2707cc49 100644
--- a/src/test/reviewGridScores.test.tsx
+++ b/src/test/reviewGridScores.test.tsx
@@ -36,7 +36,7 @@ describe('photo-grid review scores', () => {
       expect(block?.nextElementSibling?.querySelector('[data-footer]')).not.toBeNull();
       expect(block?.querySelector('[data-review-course]')?.textContent).toBe('Camiral');
       expect(block?.querySelector('[data-review-region-line]')?.textContent).toBe('Catalonia, Spain');
-      expect(block?.querySelector('[data-review-score-row][data-variant="tile"]')).not.toBeNull();
+      expect(block?.querySelector('[data-review-score-row][data-variant="feed"]')).not.toBeNull();
       expect(container.querySelector('[data-review-score-strip]')).toBeNull();
       expect(container.querySelector('[data-review-glass-fade]')).toBeNull();
       expect(media?.style.getPropertyValue('--review-glass-h')).toBe('');
```

### src/test/profile103.test.tsx
```diff
diff --git a/src/test/profile103.test.tsx b/src/test/profile103.test.tsx
index e6bd520649..4bea52c8ed 100644
--- a/src/test/profile103.test.tsx
+++ b/src/test/profile103.test.tsx
@@ -88,7 +88,7 @@ describe('Brief 103 — profile review card', () => {
     expect(c.querySelector('[data-pp99-band]')).toBeNull();
     expect(c.querySelector('[data-pp99-fade]')).toBeNull();
     const grid = c.querySelector('[data-review-grid-scores]')!;
-    expect(grid.querySelector('[data-review-score-row][data-variant="tile"]')).not.toBeNull();
+    expect(grid.querySelector('[data-review-score-row][data-variant="feed"]')).not.toBeNull();
     const media = c.querySelector('[data-media]')!;
     expect(media.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
   });
@@ -101,7 +101,7 @@ describe('Brief 103 — profile review card', () => {
     const grid = c.querySelector('[data-feed-photo-grid]')!;
     expect(grid).not.toBeNull();
     const block = c.querySelector('[data-review-grid-scores]')!;
-    expect(block.querySelector('[data-variant="tile"]')).not.toBeNull();
+    expect(block.querySelector('[data-variant="feed"]')).not.toBeNull();
     expect(grid.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
     expect(c.querySelector('[data-pp99-band]')).toBeNull();
   });
```

### src/test/profile99.test.tsx
```diff
diff --git a/src/test/profile99.test.tsx b/src/test/profile99.test.tsx
index 5908f51d4c..d5a54bff95 100644
--- a/src/test/profile99.test.tsx
+++ b/src/test/profile99.test.tsx
@@ -271,7 +271,7 @@ describe('FeedCard / ReviewPostCard — profileCard', () => {
     expect(c.querySelector('[data-pp99-fade]')).toBeNull();
     expect(c.querySelector('[data-variant="bandOverall"]')).toBeNull();
     expect(c.querySelector('[data-variant="band"]')).toBeNull();
-    expect(c.querySelector('[data-review-grid-scores] [data-variant="tile"]')).not.toBeNull();
+    expect(c.querySelector('[data-review-grid-scores] [data-variant="feed"]')).not.toBeNull();
     expect(c.querySelector('[data-played-with-anchor]')).not.toBeNull();
     expect(c.querySelector('[data-pp99-band-with]')).toBeNull();
   });
```

### src/test/feedReviewGlass.test.tsx
```diff
diff --git a/src/test/feedReviewGlass.test.tsx b/src/test/feedReviewGlass.test.tsx
index f04711f22c..956f8a8ae2 100644
--- a/src/test/feedReviewGlass.test.tsx
+++ b/src/test/feedReviewGlass.test.tsx
@@ -40,7 +40,7 @@ describe('feed review glass', () => {
     const strip = container.querySelector('[data-review-grid-scores]');
     expect(strip?.querySelector('[data-course-name-link]')).not.toBeNull();
     expect(strip?.querySelector('[data-review-region-line]')?.textContent).toBe('Catalonia, Spain');
-    expect(strip?.querySelector('[data-review-score-row][data-variant="tile"]')).not.toBeNull();
+    expect(strip?.querySelector('[data-review-score-row][data-variant="feed"]')).not.toBeNull();
     const caption = container.querySelector('[data-caption-slot]');
     expect(caption?.querySelector('[data-review-course], [data-review-score-row], [data-review-glass-region]')).toBeNull();
     expect(caption?.querySelector('[data-review-body]')?.textContent).toBe('Member Review body');
```

### src/test/feedMediaChrome.test.tsx
```diff
diff --git a/src/test/feedMediaChrome.test.tsx b/src/test/feedMediaChrome.test.tsx
index e29e000f4f..c4e513903d 100644
--- a/src/test/feedMediaChrome.test.tsx
+++ b/src/test/feedMediaChrome.test.tsx
@@ -226,20 +226,21 @@ describe('region line', () => {
   });
 });
 
-describe('score tile', () => {
-  it('glass tile, overall lead left-aligned, divider, four cells spaced between', () => {
-    const { container } = render(<ReviewScoreRow variant="tile" overall={8.7} breakdown={{ design: 8.7, condition: 8.8, clubhouse: 8.7, facilities: 7 }} />);
-    const tile = container.querySelector<HTMLElement>('[data-score-tile]')!;
-    expect([tile.style.borderRadius, tile.style.justifyContent, tile.style.background]).toEqual(['18px', 'space-between', 'rgba(14, 14, 16, 0.55)']);
-    const kids = [...tile.children] as HTMLElement[];
-    expect(kids.map((k) => k.getAttribute('data-score-cell') ?? (k.hasAttribute('data-score-tile-divider') ? 'divider' : '?'))).toEqual(['overall', 'divider', 'design', 'condition', 'clubhouse', 'facilities']);
-    expect(kids[0].style.textAlign).toBe('left');
+describe('feed score row', () => {
+  it('plain row with ordered cells, divider and 700 figures and labels', () => {
+    const { container } = render(<ReviewScoreRow variant="feed" overall={8.7} breakdown={{ design: 8.7, condition: 8.8, clubhouse: 8.7, facilities: 7 }} />);
+    const row = container.querySelector<HTMLElement>('[data-review-score-row][data-variant="feed"]');
+    if (!row) throw new Error('missing feed row');
+    expect([row.style.background, row.style.borderRadius]).toEqual(['', '']);
+    const kids = [...row.children] as HTMLElement[];
+    expect(kids.map((k) => k.getAttribute('data-score-cell') ?? (k.hasAttribute('data-score-divider') ? 'divider' : '?'))).toEqual(['overall', 'divider', 'design', 'condition', 'clubhouse', 'facilities']);
     expect(kids[1].style.width).toBe('1px');
-    for (const f of tile.querySelectorAll<HTMLElement>('[data-score-figure], [data-score-label]')) expect(f.style.fontWeight).toBe('700');
+    for (const f of row.querySelectorAll<HTMLElement>('[data-score-figure], [data-score-label]')) expect(f.style.fontWeight).toBe('700');
   });
-  it('sizes: 34/19 figures, 8px labels, 12px 16px padding; 30/17, 7px and 12px below 340px', () => {
+  it('responsive column gaps are 16px, 10px and 6px', () => {
     const css = readFileSync('src/components/feed/feed-media-chrome.css', 'utf8');
-    for (const rule of ['[data-score-tile]{padding:12px 16px}', '[data-score-tile-lead] [data-score-figure]{font-size:34px}', '[data-score-tile-cell] [data-score-figure]{font-size:19px}', '[data-score-tile] [data-score-label]{font-size:8px;letter-spacing:.1em}', '[data-score-tile]{padding:12px}', '[data-score-tile-lead] [data-score-figure]{font-size:30px}', '[data-score-tile-cell] [data-score-figure]{font-size:17px}', '[data-score-tile] [data-score-label]{font-size:7px;letter-spacing:.06em}']) expect(css).toContain(rule);
+    for (const gap of [16, 10, 6]) expect(css).toContain(`[data-review-score-row][data-variant="feed"]{column-gap:${gap}px}`);
+    expect(css).toContain('@media (max-width:389.98px)');
     expect(css).toContain('@media (max-width:339.98px)');
   });
 });
```

## Verification commands and results
Affected command:
```text
bunx vitest related src/components/shared/ReviewScoreRow.tsx src/components/feed/ReviewPostCard.tsx src/components/feed/feed-media-chrome.css --run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief142/affected.json
```
**1,730/1,730 passed across 147 files; zero failures.** Includes all eight new tests.

Full-suite commands (N = 1, then 2, then 3, then 4):
```text
bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief142/sN.json
```
All four ran sequentially in the foreground. Each JSON was force-added, committed in its own commit, and confirmed in git with ls-tree before the next shard started. All four commit paths were checked again with git cat-file before writing this report.

| Shard | Tests | Passed | Failed | Files | JSON commit |
|---|---:|---:|---:|---:|---|
| 1/4 | 3,161 | 3,161 | 0 | 274 | `a90224f9fa` |
| 2/4 | 3,231 | 3,231 | 0 | 274 | `7ad6c9e2bc` |
| 3/4 | 3,310 | 3,310 | 0 | 274 | `ea975d1bba` |
| 4/4 | 3,512 | 3,512 | 0 | 272 | `1203f05d02` |

## Full-suite reconciliation
Baseline Brief 141: **13,206 tests / 1,093 files**.
Final Brief 142: **13,214 tests / 1,094 files, zero failures**.
File-by-file comparison of the four committed Brief 141 JSONs against the four Brief 142 JSONs confirms exactly one delta: `src/test/feedScoreRow142.test.tsx` **0 → 8**, new file. All 1,093 existing files retain their case counts; none are missing or duplicated. Existing rewritten feedMediaChrome cases remain **2 → 2**; no existing tests deleted.

Preview build-errors.log latest observed entry: `build 2026-12-10T08:42:46Z — build OK`.
Signed-in real-feed visual verification is **not available**: `lovable auth-session --json --self` refused with `this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. Therefore no claim is made for an on-screen member feed check or exact phone rendering; Ben's device check remains needed. Component/card integration and all three gap rules passed their tests.

No SQL, migrations, feed_config, get_suggested_feed_v3, KNOWN guard additions, button or press-feedback changes, deployment or publishing.
