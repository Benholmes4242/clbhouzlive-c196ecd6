# Brief 265 — USA collection

## Files changed

- collectionRules.ts: USA_SLUG and list config, exact mainland/Hawaii projection; shared collection predicate now includes USA.
- Top100CollectionPage.tsx: usa flag passed to map/skeleton; Worldwide header retained; USA image/viewBox 350 x 190.5, radii 3/2.1, USA wrapper class. Other map branches unchanged, chrome claim unchanged.
- top100Collection.css: only `.tp100-wmap-usa .tp100-dot-on{stroke-width:.9}` and `.tp100-wmap-usa .tp100-dot-off{stroke-width:.7}` added.
- brief265.test.tsx: exactly seven new cases T1–T7, mock RPCs, three real Honours entrypoints, one-shot intent, three previous maps, skeletons, projection and state order.
- brief262.test.tsx: approved T1/T2 USA/fallback edits only.
- brief264.test.tsx: approved T1 USA/unknown-list edit only; T7 edit held.
- brief259Entry.test.tsx: exactly three approved USA earned/list/deep-link destination changes.
- roadmap.md: current progress and held checks.

HonoursSection.tsx needs no edit: all entrypoints already ask isCollectionTop100Honour. Logos still come only from response logo_url. No server, SQL, migration, feed_config, get_suggested_feed_v3, round_pool_cap, guard-list or press-style change.

## T7 wait — ruled by Ben 28 Dec 2026

Brief says replace the USA block with `press(q('[data-honour-tile="top100:usa"]')!); await ready();`.

Existing `ready` is `() => screen.findByRole('heading', { name: /^Europe Top 100$/ })`.

The requested USA page must render USA Top 100, not Europe Top 100. Held only this existing test edit, asking permission to wait for the USA heading within the approved block. No failing run or assertion weakening.

Ben's ruling (28 Dec 2026): "Yes. The USA block may wait for the "USA Top 100" heading instead of the Europe one. The page title comes from the list slug, so with p_list_slug 'usa' it shows "USA Top 100" even though the mocked payload is Europe's. Change only that wait in the approved USA block; every other test edit stays exactly as the brief wrote it."

Applied exactly that: the approved block's `await ready()` became `await screen.findByRole('heading', { name: /^USA Top 100$/ })`. Every other word of the approved replacement stands unchanged.

Before (Brief 264 T7, as committed at `3d9f9f1881`):

```tsx
  it('T7 opens Europe earned and one-shot intent entrypoints while USA stays a sheet', async () => {
    ...
    render(provider(<HonoursSection {...props} />)); press(q('[data-honour-tile="top100:usa"]')!);
    expect(q('[data-honour-sheet]')).toHaveAttribute('data-scope', 'usa'); expect(q('[data-top100-collection]')).toBeNull();
  });
```

After (Brief 265 approved replacement, with the ruled USA wait):

```tsx
  it('T7 opens Europe earned and one-shot intent entrypoints and USA opens its page too', async () => {
    ...
    render(provider(<HonoursSection {...props} />)); press(q('[data-honour-tile="top100:usa"]')!);
    await screen.findByRole('heading', { name: /^USA Top 100$/ });
    expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'usa' }); expect(q('[data-honour-sheet]')).toBeNull();
  });
```

The Europe earned block and the one-shot intent block are untouched.

## Exact completed existing-test edits

The following diff quotes every before/after change. Test counts are unchanged by these edits; no existing test deleted or rewritten beyond the enumerated destination assertions and titles.

```diff
diff --git a/src/test/brief259Entry.test.tsx b/src/test/brief259Entry.test.tsx
index 7c291c4b85..59554c627e 100644
--- a/src/test/brief259Entry.test.tsx
+++ b/src/test/brief259Entry.test.tsx
@@ -60,11 +60,11 @@ describe('Brief 259 honour entry routing', () => {
     expect(q('[data-collection-page]')).not.toBeNull();
     expect(q('[data-honour-sheet]')).toBeNull();
   });
-  it.each(['usa'])('keeps the %s honour in HonourSheet', (scope) => {
+  it.each(['usa'])('opens the %s earned tile as the full-screen page', (scope) => {
     mount();
     press(q(`[data-honour-tile="top100:${scope}"]`)!);
-    expect(q('[data-collection-page]')).toBeNull();
-    expect(q('[data-honour-sheet]')?.getAttribute('data-scope')).toBe(scope);
+    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('usa');
+    expect(q('[data-honour-sheet]')).toBeNull();
   });
   it('keeps other honour kinds in HonourSheet', () => {
     mount();
@@ -72,7 +72,7 @@ describe('Brief 259 honour entry routing', () => {
     expect(q('[data-collection-page]')).toBeNull();
     expect(q('[data-honour-sheet]')?.getAttribute('data-kind')).toBe('courses_played');
   });
-  it('routes the GB&I, global and europe list rows to the page and the usa row to the sheet', () => {
+  it('routes the GB&I, global, europe and usa list rows to the page', () => {
     mount();
     fireEvent.click(document.querySelector('[data-testid="list-gb-i"]')!);
     expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('gb-i');
@@ -89,8 +89,8 @@ describe('Brief 259 honour entry routing', () => {
     cleanup();
     mount();
     fireEvent.click(document.querySelector('[data-testid="list-usa"]')!);
-    expect(q('[data-collection-page]')).toBeNull();
-    expect(q('[data-honour-sheet]')?.getAttribute('data-scope')).toBe('usa');
+    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('usa');
+    expect(q('[data-honour-sheet]')).toBeNull();
   });
   it('opens ?honour=top100:gb-i as the page and consumes the intent', async () => {
     const { consumed } = mount({ kind: 'top100', scope: 'gb-i' });
@@ -98,10 +98,10 @@ describe('Brief 259 honour entry routing', () => {
     expect(consumed).toHaveBeenCalledTimes(1);
     expect(q('[data-honour-sheet]')).toBeNull();
   });
-  it('opens a non-GB&I deep link in the existing sheet', async () => {
+  it('opens ?honour=top100:usa as the page and consumes the intent', async () => {
     const { consumed } = mount({ kind: 'top100', scope: 'usa' });
-    await waitFor(() => expect(q('[data-honour-sheet]')).not.toBeNull());
+    await waitFor(() => expect(q('[data-collection-page]')).not.toBeNull());
     expect(consumed).toHaveBeenCalledTimes(1);
-    expect(q('[data-collection-page]')).toBeNull();
+    expect(q('[data-honour-sheet]')).toBeNull();
   });
 });
diff --git a/src/test/brief262.test.tsx b/src/test/brief262.test.tsx
index 1b550f7df0..1ca535c799 100644
--- a/src/test/brief262.test.tsx
+++ b/src/test/brief262.test.tsx
@@ -36,12 +36,12 @@ afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });
 
 describe('Brief 262', () => {
   it('T1 resolves list display names and the GB&I fallback', () => {
-    expect(listDisplayName('gb-i')).toBe('GB&I Top 100'); expect(listDisplayName('global')).toBe('Worldwide Top 100'); expect(listDisplayName('europe')).toBe('Europe Top 100'); expect(listDisplayName('usa')).toBe('GB&I Top 100');
+    expect(listDisplayName('gb-i')).toBe('GB&I Top 100'); expect(listDisplayName('global')).toBe('Worldwide Top 100'); expect(listDisplayName('europe')).toBe('Europe Top 100'); expect(listDisplayName('usa')).toBe('USA Top 100'); expect(listDisplayName('unknown-list')).toBe('GB&I Top 100');
   });
   it('T2 routes exactly the two collection honour scopes', () => {
     expect(isCollectionTop100Honour('top100', 'gb-i')).toBe(true); expect(isCollectionTop100Honour('top100', 'global')).toBe(true);
     expect(isCollectionTop100Honour('top100', 'europe')).toBe(true);
-    for (const scope of ['usa']) expect(isCollectionTop100Honour('top100', scope)).toBe(false);
+    for (const scope of ['unknown-list']) expect(isCollectionTop100Honour('top100', scope)).toBe(false);
     expect(isCollectionTop100Honour('courses_played', '')).toBe(false);
   });
   it('T3 projects worldwide coordinates and rejects missing coordinates', () => {
diff --git a/src/test/brief264.test.tsx b/src/test/brief264.test.tsx
index 0126bff132..b892749e50 100644
--- a/src/test/brief264.test.tsx
+++ b/src/test/brief264.test.tsx
@@ -48,7 +48,7 @@ describe('Brief 264', () => {
   it('T1 resolves Europe and routes only the three collection scopes', () => {
     expect(listDisplayName('europe')).toBe('Europe Top 100');
     for (const scope of ['gb-i', 'global', 'europe']) expect(isCollectionTop100Honour('top100', scope)).toBe(true);
-    expect(isCollectionTop100Honour('top100', 'usa')).toBe(false);
+    expect(isCollectionTop100Honour('top100', 'usa')).toBe(true); expect(isCollectionTop100Honour('top100', 'unknown-list')).toBe(false);
   });
   it('T2 projects Europe coordinates and rejects either null coordinate', () => {
     const bled = projectEuropePoint(46.3683, 14.1146)!;
```

## Checks

New tests: `bunx vitest run src/test/brief265.test.tsx --maxWorkers=2` — 7/7 pass.

Focused command: `bunx vitest run src/test/brief259.test.tsx src/test/brief259Entry.test.tsx src/test/brief262.test.tsx src/test/brief263.test.tsx src/test/brief264.test.tsx src/test/brief265.test.tsx --maxWorkers=2` — **65 passed / 65 total across six files**, zero failures, zero database requests and zero realtime connections. This is the complete focused pass: the previously held Brief 264 T7 now runs and passes with the ruled USA wait.

Platform typecheck/build OK 14:17:02 UTC, after latest source/test changes. No tsc command run; platform's typecheck is authoritative. Touched-file ESLint: zero errors / 21 existing collection-page warnings; `src/test/brief264.test.tsx` lints with zero errors and zero warnings. CSS lint unsupported; CSS diff is exactly two declarations.

Last full pass 16,950 / 1,256 (Brief 264). Intermediate header-only cron change added eight tests / one file, focused only. This brief adds seven tests / one file, no existing-case delta. Expected full inventory 16,965 tests / 1,258 files = 16,950 + 8 + 7, files 1,256 + 1 + 1.

## Browser evidence

USA outline returned HTTP 200. Real collection component at localhost:8080; mocked RPC responses and 100 reference logos from the signed-off mock, no live signed-in read or writes. Outline and logos decoded before captures. Desktop 1280x1800 and phone 390x844/320x844 checked: USA map width 350/280 and height 190.5/152.39 at phone widths, exact specified viewBox; all 32 state cells; touch swipe advanced rail to scrollLeft 378 without closing page. USA first-open title screenshot captured. Screenshots under /tmp/browser/brief265/screenshots; selected captures visually reviewed.

Browser reports development websocket local-network errors; no page exception. No native status-bar/Safari or physical-device claim. Frozen Back/fade/header properties remain existing canon, not changed to different mock values.

## Full suite — four sequential committed parts

| Part | Command | Tests | Files | Failures | Committed |
|---|---|---|---|---|---|
| 1 | `--shard=1/4` | 4,093 | 315 | 0 | `8592c7761c` |
| 2 | `--shard=2/4` | 4,176 | 315 | 0 | `8cd486bf03` |
| 3 | `--shard=3/4` | 4,370 | 315 | 0 | `78ea3b784d` |
| 4 | `--shard=4/4` | 4,326 | 313 | 0 | this commit |

**Total: 16,965 tests / 1,258 files / zero failures**, verified from all four JSON reports. Reconciles exactly: last full pass 16,950 / 1,256 + eight header-only cron tests / one file + seven Brief 265 tests / one file. Each part was committed before the next started. DB guard refused 1,861 database requests and one realtime connection across 139 files; no database request reached its destination.
