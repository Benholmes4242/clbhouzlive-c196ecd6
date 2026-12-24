# Brief 253 — every changed source file

```diff
diff --git a/src/constants/businessCategories.ts b/src/constants/businessCategories.ts
index c0e5757509..738ec7426f 100644
--- a/src/constants/businessCategories.ts
+++ b/src/constants/businessCategories.ts
@@ -4,7 +4,7 @@ import {
   ShoppingBag, 
   Briefcase, 
   Building2,
-  Sparkles,
+  Clapperboard,
   Bed,
   Plane,
   UtensilsCrossed,
@@ -39,7 +39,7 @@ export const BUSINESS_CATEGORIES_WITH_ICONS = [
   { value: 'Driving Range', label: 'Driving Range', icon: Target },
   { value: 'Coach / Instructor', label: 'Coach / Instructor', icon: GraduationCap },
   { value: 'University / College', label: 'University / College', icon: GraduationCap, subtitle: 'Institution, team, or athletics program' },
-  { value: 'Creator', label: 'Creator', icon: Sparkles, subtitle: 'Content creator, influencer, or media brand' },
+  { value: 'Creator', label: 'Content brand', icon: Clapperboard, subtitle: 'A team or brand that makes golf content' },
   { value: 'Retailer / Pro Shop', label: 'Retailer / Pro Shop', icon: ShoppingBag },
   { value: 'Club Fitter', label: 'Club Fitter', icon: Briefcase },
   { value: 'Resort', label: 'Resort', icon: Building2 },
diff --git a/src/features/business-create/createRules.ts b/src/features/business-create/createRules.ts
index 999632ba53..c3770a94e1 100644
--- a/src/features/business-create/createRules.ts
+++ b/src/features/business-create/createRules.ts
@@ -4,7 +4,7 @@
  * canonical BUSINESS_CATEGORIES value, never the display label.
  */
 import type { LucideIcon } from 'lucide-react';
-import { Flag, GraduationCap, Target, Wrench, Building2, Bed, Plane, Coffee, Beer, ShoppingBag, Briefcase, MoreHorizontal } from 'lucide-react';
+import { Flag, GraduationCap, Target, Wrench, Clapperboard, Building2, Bed, Plane, Coffee, Beer, ShoppingBag, Briefcase, MoreHorizontal } from 'lucide-react';
 import type { BusinessCategoryValue } from '@/constants/businessCategories';
 import type { SelectedClub } from '@/components/business/ClubSearchDropdown';
 import type { SelectedCollege } from '@/components/business/CollegeSearchDropdown';
@@ -22,6 +22,7 @@ export const CREATE_CATEGORY_GROUPS: { key: 'golf' | 'around'; label: string; ti
     { label: 'Driving Range', value: 'Driving Range', icon: Target },
     { label: 'Club Fitter', value: 'Club Fitter', icon: Wrench },
     { label: 'University / College', value: 'University / College', icon: GraduationCap },
+    { label: 'Content brand', value: 'Creator', icon: Clapperboard },
   ] },
   { key: 'around', label: 'Around golf', tiles: [
     { label: 'Resort', value: 'Resort', icon: Building2 },
diff --git a/src/lib/business/businessHero.ts b/src/lib/business/businessHero.ts
index 02368bee0d..1d78691923 100644
--- a/src/lib/business/businessHero.ts
+++ b/src/lib/business/businessHero.ts
@@ -17,7 +17,7 @@ const WORDS: Record<string, [string, string]> = {
   'Restaurant / Cafe': ['business.hero.word.restaurant', 'Restaurant'],
   'Bar / Pub': ['business.hero.word.bar', 'Bar'],
   'Brand / Manufacturer': ['business.hero.word.brand', 'Brand'],
-  Creator: ['business.hero.word.creator', 'Creator'],
+  Creator: ['business.hero.word.creator', 'Content brand'],
   'University / College': ['business.hero.word.university', 'University golf'],
 };
 
diff --git a/src/test/bc1BusinessCreate.test.tsx b/src/test/bc1BusinessCreate.test.tsx
index 122cd57fb4..a64c68979d 100644
--- a/src/test/bc1BusinessCreate.test.tsx
+++ b/src/test/bc1BusinessCreate.test.tsx
@@ -63,10 +63,15 @@ describe('BC1 route and chrome', () => {
 });
 
 describe('BC1 step 1 selection', () => {
-  it('the create picker offers no Creator tile', () => {
+  it('the create picker offers Content brand (stored as Creator) as the seventh Golf tile', () => {
     renderAt(['/business/create-v2']);
-    expect(document.querySelector('[data-value="Creator"]')).toBeNull();
-    expect(CREATE_CATEGORY_TILES.some(t => t.value === 'Creator')).toBe(false);
+    const brand = tile('Creator');
+    expect(brand).toBeTruthy();
+    expect(brand.textContent).toContain('Content brand');
+    expect(CREATE_CATEGORY_TILES.filter(t => t.value === 'Creator')).toHaveLength(1);
+    fireEvent.click(brand);
+    expect(brand.getAttribute('aria-pressed')).toBe('true');
+    expect(cont().disabled).toBe(false);
   });
   it('arrives with nothing chosen; selecting enables Continue and moves', () => {
     renderAt(['/business/create-v2']);
@@ -82,8 +87,8 @@ describe('BC1 step 1 selection', () => {
   });
   it('maps every stored value to BUSINESS_CATEGORIES exactly once', () => {
     const values = CREATE_CATEGORY_TILES.map(t => t.value);
-    expect(values.length).toBe(BUSINESS_CATEGORIES.filter(v => v !== 'Creator').length);
-    expect([...values].sort()).toEqual(BUSINESS_CATEGORIES.filter(v => v !== 'Creator').sort());
+    expect(values.length).toBe(BUSINESS_CATEGORIES.length);
+    expect([...values].sort()).toEqual([...BUSINESS_CATEGORIES].sort());
     for (const v of values) expect(BUSINESS_CATEGORIES).toContain(v);
   });
   it('the draft stores the value, not the display label', () => {
diff --git a/src/test/bc2BusinessCreate.test.tsx b/src/test/bc2BusinessCreate.test.tsx
index 7e9e225ffa..7ac6153ea8 100644
--- a/src/test/bc2BusinessCreate.test.tsx
+++ b/src/test/bc2BusinessCreate.test.tsx
@@ -350,6 +350,18 @@ describe('BC2 everyone-else branch', () => {
     expect(cont.disabled).toBe(false);
   });
 
+  it('Content brand takes the everyone-else branch and reaches step 3 with a name and no address', async () => {
+    renderAt(['/business/create-v2']);
+    toStep2('Creator');
+    expect(screen.queryByTestId('bizc-club-search')).toBeNull();
+    const cont = screen.getByTestId('bizc-continue-2') as HTMLButtonElement;
+    fireEvent.change(screen.getByTestId('bizc-name').querySelector('input')!, { target: { value: 'Four Golfers Media' } });
+    await screen.findByTestId('bizc-name-ok');
+    expect(cont.disabled).toBe(false);
+    fireEvent.click(cont);
+    await screen.findByTestId('bizc-step-3');
+  });
+
   it('the country defaults from the profile and the address waits without one', async () => {
     s.tables['user_profiles'] = [{ id: 'me', country: 'United Kingdom' }];
     renderAt(['/business/create-v2']);
diff --git a/src/test/brief253Shots.browser.py b/src/test/brief253Shots.browser.py
new file mode 100644
index 0000000000..1308e39f97
--- /dev/null
+++ b/src/test/brief253Shots.browser.py
@@ -0,0 +1,68 @@
+"""Brief 253: the app's own "What do you do?" step at 375px, showing Content
+brand as the seventh Golf tile. Keep beside the Vitest tests; run a copy in its
+own /tmp/browser folder."""
+import asyncio, base64, json, re, time
+from pathlib import Path
+from urllib.request import urlopen
+from playwright.async_api import async_playwright, expect
+
+OUT = Path(__file__).parent
+expect.set_options(timeout=20000)
+BASE = 'http://localhost:8080'
+REF = 'ybxkehyomcakqjvuhnna'
+
+def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
+EXP = int(time.time()) + 36000
+USER = {'id': '00000000-0000-4000-8000-000000000253', 'aud': 'authenticated', 'role': 'authenticated', 'email': 'shots@example.test', 'app_metadata': {}, 'user_metadata': {}, 'created_at': '2026-01-01T00:00:00Z'}
+TOKEN = '.'.join([b64({'alg': 'HS256', 'typ': 'JWT'}), b64({'sub': USER['id'], 'exp': EXP, 'role': 'authenticated', 'aud': 'authenticated'}), 'stand-in'])
+SESSION = {'access_token': TOKEN, 'refresh_token': 'stand-in', 'token_type': 'bearer', 'expires_in': 36000, 'expires_at': EXP, 'user': USER}
+
+async def answer(route):
+    body = json.dumps(USER) if '/auth/v1/user' in route.request.url else '[]'
+    await route.fulfill(status=200, content_type='application/json', body=body, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})
+
+async def main():
+    index = urlopen(BASE).read().decode()
+    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
+    assert any('/src/main.tsx' in s for s in scripts)
+    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief253Shots.tsx') for s in scripts]
+    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#000"><div id="root"></div></body></html>'
+    async with async_playwright() as pw:
+        browser = await pw.chromium.launch(headless=True)
+        context = await browser.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
+        await context.add_init_script(f"localStorage.setItem('sb-{REF}-auth-token', {json.dumps(json.dumps(SESSION))});")
+        page = await context.new_page()
+        errors = []
+        page.on('pageerror', lambda e: errors.append(str(e)))
+        await page.route('**/*.supabase.co/**', answer)
+        await page.route('**/__brief253*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
+        try:
+            await page.goto(f'{BASE}/__brief253', wait_until='domcontentloaded')
+            tiles = page.locator('.bizc-tile')
+            await expect(tiles).to_have_count(15)
+            brand = page.locator('[data-value="Creator"]')
+            await expect(brand).to_have_text('Content brand')
+            got = await page.evaluate('''() => { const all = [...document.querySelectorAll('.bizc-tile')]; const i = all.findIndex(n => n.dataset.value === 'Creator');
+              const box = n => { const r = n.getBoundingClientRect(); const c = getComputedStyle(n); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), weight: c.fontWeight, size: c.fontSize, radius: c.borderRadius, bg: c.backgroundColor }; };
+              return { index: i, before: all[i - 1].dataset.value, after: all[i + 1].dataset.value, brand: box(all[i]), uni: box(all[i - 1]), first: box(all[0]), icon: !!all[i].querySelector('svg') }; }''')
+            assert got['index'] == 6 and got['before'] == 'University / College', got
+            b, u, f = got['brand'], got['uni'], got['first']
+            assert b['x'] == f['x'] and b['y'] > u['y'], got            # alone on the left of the fourth Golf row
+            assert (b['w'], b['h'], b['weight'], b['size'], b['radius'], b['bg']) == (f['w'], f['h'], f['weight'], f['size'], f['radius'], f['bg']), got
+            assert got['icon'], got
+            print('PASS seventh Golf tile, left of row four, same box as its neighbours', got)
+            await page.screenshot(path=str(OUT / 'brief253-what-do-you-do.png'))
+            await brand.click()
+            await expect(brand).to_have_attribute('aria-pressed', 'true')
+            await expect(page.get_by_test_id('bizc-continue')).to_be_enabled()
+            await page.screenshot(path=str(OUT / 'brief253-content-brand-selected.png'))
+            print('PASS selecting Content brand enables Continue')
+            assert not errors, errors
+        except Exception:
+            print(await page.locator('body').aria_snapshot())
+            print('ERRORS', errors)
+            raise
+        finally:
+            await browser.close()
+
+asyncio.run(main())
diff --git a/src/test/cb112BusinessHero.test.tsx b/src/test/cb112BusinessHero.test.tsx
index 8c443667a9..61c8064619 100644
--- a/src/test/cb112BusinessHero.test.tsx
+++ b/src/test/cb112BusinessHero.test.tsx
@@ -142,7 +142,7 @@ describe('CB112 category word and place line', () => {
     ['Golf Academy', 'Golf academy'], ['Coach / Instructor', 'Golf coach'], ['Driving Range', 'Driving range'],
     ['Club Fitter', 'Club fitter'], ['Retailer / Pro Shop', 'Golf shop'], ['Resort', 'Golf resort'],
     ['Hotel / Accommodation', 'Hotel'], ['Restaurant / Cafe', 'Restaurant'], ['Bar / Pub', 'Bar'],
-    ['Brand / Manufacturer', 'Brand'], ['Creator', 'Creator'], ['University / College', 'University golf'],
+    ['Brand / Manufacturer', 'Brand'], ['Creator', 'Content brand'], ['University / College', 'University golf'],
   ];
   it.each(cases)('%s → %s', (cat, word) => expect(businessCategoryWord(cat, t)).toBe(word));
   it('Other, null and unknown give no word, so the line is place only', () => {
diff --git a/src/test/contentBrandCategory.test.ts b/src/test/contentBrandCategory.test.ts
new file mode 100644
index 0000000000..bb1774b2ef
--- /dev/null
+++ b/src/test/contentBrandCategory.test.ts
@@ -0,0 +1,62 @@
+import { beforeEach, describe, expect, it, vi } from 'vitest';
+import { QueryClient } from '@tanstack/react-query';
+import { Clapperboard } from 'lucide-react';
+
+const s = vi.hoisted(() => ({ insert: vi.fn(), member: vi.fn(), invoke: vi.fn(), order: [] as string[] }));
+vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => ({
+  insert: (data: unknown) => { s.order.push('insert'); s.insert(data); return { select: () => ({ single: async () => ({ data: { id: 'brand', slug: 'four-golfers-media' }, error: null }) }) }; },
+  update: () => ({ eq: async () => ({ error: null }) }),
+  upsert: async (...args: unknown[]) => { s.order.push(table); return { error: s.member(...args) ?? null }; },
+}), functions: { invoke: async (...args: unknown[]) => { s.order.push('claim'); return { error: s.invoke(...args) ?? null }; } } } }));
+vi.mock('@/utils/r2OnlyUpload', () => ({ uploadToR2Only: vi.fn() }));
+vi.mock('@/lib/logger', () => ({ AppLog: { error: vi.fn() } }));
+
+import { BUSINESS_CATEGORIES, BUSINESS_CATEGORIES_WITH_ICONS, getBusinessCategoryIcon } from '@/constants/businessCategories';
+import { CREATE_CATEGORY_GROUPS, categoryDisplayLabel, initialDraft } from '@/features/business-create/createRules';
+import { businessCategoryWord, businessPlaceLine, businessSecondPill, NEARBY_CATEGORIES } from '@/lib/business/businessHero';
+import { getFacilitiesForCategory } from '@/components/business/editor/editorTypes';
+import { BOOKABLE_CATEGORIES, VENUE_CATEGORIES } from '@/components/business/home/doNext';
+import { COACH_CATEGORIES } from '@/features/coach/contracts';
+import { createBusiness } from '@/features/business-create/createBusiness';
+
+const t = (_key: string, fallback: string) => fallback;
+beforeEach(() => { vi.clearAllMocks(); s.order = []; });
+
+describe('Content brand category (stored value Creator)', () => {
+  it('keeps the stored value Creator, labelled Content brand with the Clapperboard icon', () => {
+    expect(BUSINESS_CATEGORIES).toContain('Creator');
+    expect(BUSINESS_CATEGORIES_WITH_ICONS.find(c => c.value === 'Creator')).toEqual({ value: 'Creator', label: 'Content brand', icon: Clapperboard, subtitle: 'A team or brand that makes golf content' });
+    expect(getBusinessCategoryIcon('Creator')).toBe(Clapperboard);
+  });
+  it('is the seventh Golf tile, after University / College; Around golf is unchanged', () => {
+    const golf = CREATE_CATEGORY_GROUPS.find(g => g.key === 'golf')!.tiles;
+    expect(golf).toHaveLength(7);
+    expect(golf[5].value).toBe('University / College');
+    expect(golf[6]).toEqual({ label: 'Content brand', value: 'Creator', icon: Clapperboard });
+    expect(CREATE_CATEGORY_GROUPS.find(g => g.key === 'around')!.tiles).toHaveLength(8);
+    expect(categoryDisplayLabel('Creator')).toBe('Content brand');
+  });
+  it('reads Content brand on the profile hero and has no booking pill', () => {
+    expect(businessCategoryWord('Creator', t)).toBe('Content brand');
+    expect(businessPlaceLine(businessCategoryWord('Creator', t), 'London')).toBe('Content brand · London');
+    expect(businessSecondPill({ category: 'Creator' }, t)).toBeNull();
+  });
+  it('is not a venue, not bookable, not nearby, not a coach, and has no facilities', () => {
+    expect(VENUE_CATEGORIES).not.toContain('Creator');
+    expect(BOOKABLE_CATEGORIES).not.toContain('Creator');
+    expect(NEARBY_CATEGORIES.has('Creator')).toBe(false);
+    expect(COACH_CATEGORIES).not.toContain('Creator');
+    expect(getFacilitiesForCategory('Creator')).toEqual([]);
+  });
+  it('creates end to end: one insert with category Creator, the owner added, no club claim, no failure', async () => {
+    const d = { ...initialDraft(new URLSearchParams()), category: 'Creator' as const, businessName: '  Four Golfers Media  ' };
+    const result = await createBusiness(d, { userId: 'me', queryClient: new QueryClient() });
+    expect(s.insert).toHaveBeenCalledOnce();
+    expect(s.insert.mock.calls[0][0]).toMatchObject({ name: 'Four Golfers Media', category: 'Creator', is_verified: false });
+    expect(s.insert.mock.calls[0][0]).not.toHaveProperty('club_name');
+    expect(s.member).toHaveBeenCalledWith({ business_id: 'brand', user_profile_id: 'me', role: 'owner' }, { onConflict: 'business_id,user_profile_id', ignoreDuplicates: true });
+    expect(s.invoke).not.toHaveBeenCalled();
+    expect(result).toMatchObject({ id: 'brand', slug: 'four-golfers-media', partials: [], claim: 'none' });
+    expect(result.ownerless).toBeUndefined();
+  });
+});
diff --git a/src/test/fixtures/brief253Shots.tsx b/src/test/fixtures/brief253Shots.tsx
new file mode 100644
index 0000000000..b6f49e9573
--- /dev/null
+++ b/src/test/fixtures/brief253Shots.tsx
@@ -0,0 +1,24 @@
+/** Browser-only screenshot fixture for Brief 253; not imported by the app or
+ * registered as a route. The runner (src/test/brief253Shots.browser.py) serves
+ * its entry document locally at 375px with a stand-in session and stubbed
+ * reads. The screen is the app's own "What do you do?" step. */
+import React from 'react';
+import { createRoot } from 'react-dom/client';
+import { MemoryRouter, Route, Routes } from 'react-router-dom';
+import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
+import { BottomNavigationProvider } from '@/contexts/BottomNavigationContext';
+import BusinessCreate from '@/pages/BusinessCreate';
+import '@/index.css';
+
+createRoot(document.getElementById('root')!).render(
+  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
+    <MemoryRouter initialEntries={['/business/create']}>
+      <BottomNavigationProvider>
+      <Routes>
+        <Route path="/business/create" element={<BusinessCreate />} />
+        <Route path="*" element={<p data-left-flow>left the flow</p>} />
+      </Routes>
+      </BottomNavigationProvider>
+    </MemoryRouter>
+  </QueryClientProvider>,
+);

```
