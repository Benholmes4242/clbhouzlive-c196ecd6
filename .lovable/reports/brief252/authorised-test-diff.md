# Authorised test changes

```diff
diff --git a/src/test/brief241.test.tsx b/src/test/brief241.test.tsx
index b01da6d8e6..01e8459b89 100644
--- a/src/test/brief241.test.tsx
+++ b/src/test/brief241.test.tsx
@@ -182,8 +182,8 @@ describe('Brief 241 item 1: the plate beside a name', () => {
   it('the plate component and its stylesheet are untouched, and the mark never changes size when pressed', () => {
     const css = read('src/features/pro-verification/status-mark.css');
     expect(css).not.toMatch(/:active|scale\(|transform/);
-    expect(css).toMatch(/\.st-mark\[data-size="small"\] \.st-plate \{ --lg-h:12px; height:12px; padding:0 5px; \}/);
-    expect(read('src/features/pro-verification/pro-label.css')).toMatch(/\.pro-label\[data-size="small"\] \{ --lg-h:12px; height:12px; padding:0 5px; \}/);
+    expect(css).toMatch(/\.st-mark\[data-size="small"\] \.st-plate \{ --lg-h:12px; height:12px; padding:0 4px; border-radius:4\.1px; \}/);
+    expect(read('src/features/pro-verification/pro-label.css')).toMatch(/\.pro-label\[data-size="small"\] \{ --lg-h:12px; height:12px; padding:0 4px; border-radius:4\.1px; \}/);
     expect(read('src/features/pro-verification/StatusMark.tsx')).toContain('<StatusPlate tier={tier} size="small" />');
   });
 });
diff --git a/src/test/brief247.test.ts b/src/test/brief247.test.ts
index c416705dc1..cb49edb729 100644
--- a/src/test/brief247.test.ts
+++ b/src/test/brief247.test.ts
@@ -36,7 +36,6 @@ vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user
 vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
 
 import { CourseHeroStatus, ClubHeroStatus } from '@/features/course-status/CourseHeroStatus';
-import { CourseNameStatus } from '@/features/course-status/CourseStatusMark';
 import { CourseStatusCard } from '@/features/course-status/CourseStatusCard';
 import { CourseStatusTeam } from '@/features/course-status/CourseStatusTeam';
 import { invalidateCourseStatuses } from '@/features/course-status/courseStatusesCache';
@@ -148,69 +147,15 @@ describe('Brief 247 §1 the course page hero line', () => {
 });
 
 describe('Brief 247 §2 the plate beside course names', () => {
-  const row = (id: string, name: string, onRow: () => void) => e('button', { key: id, type: 'button', 'data-row': id, onClick: onRow },
-    e(CourseNameStatus, { courseId: id, name, children: e('span', { 'data-name': id }, name) }));
-
-  it('one batched read for the rows on screen; only courses holding a status get the plate, after the name', async () => {
-    h.answers.get_course_statuses = [{ course_id: 'a', tier: 'top1', pct: '1%' }, { course_id: 'c', tier: 'top10', pct: '10%' }];
-    const onRow = vi.fn();
-    mount(e('div', null, row('a', 'Yas Links Abu Dhabi', onRow), row('b', 'Pennard Golf Club', onRow), row('c', 'Morfontaine (Grand Parcours)', onRow)));
-    await waitFor(() => expect(qa('[data-course-status-mark]')).toHaveLength(2));
-    expect(calls('get_course_statuses')).toHaveLength(1);
-    expect([...(calls('get_course_statuses')[0][1] as { p_course_ids: string[] }).p_course_ids].sort()).toEqual(['a', 'b', 'c']);
-    const a = q('[data-row="a"]')!;
-    expect(a.querySelector('[data-course-name-status]')!.getAttribute('data-course-name-status')).toBe('top1');
-    const kids = Array.from(a.querySelector('[data-course-name-status]')!.children);
-    expect(kids[0].getAttribute('data-name')).toBe('a');
-    expect(kids[1].getAttribute('data-course-status-mark')).toBe('top1');
-    /* The small plate only: no words. */
-    expect(kids[1].textContent).toBe('1%');
-    expect(kids[1].querySelector('[data-status-plate]')!.getAttribute('data-size')).toBe('small');
-    expect(q('[data-row="c"] [data-status-plate]')!.getAttribute('data-kind')).toBe('bronze');
-    /* No status: the name exactly as given, no wrapper. */
-    expect(q('[data-row="b"]')!.innerHTML).toBe('<span data-name="b">Pennard Golf Club</span>');
-  });
-  it('tapping the plate opens the card and never the row; tapping the row still opens the row', async () => {
-    h.answers.get_course_statuses = [{ course_id: 'a', tier: 'top1', pct: '1%' }];
-    h.answers.get_course_status = YAS;
-    const onRow = vi.fn();
-    mount(row('a', 'Yas Links Abu Dhabi', onRow));
-    await waitFor(() => expect(q('[data-course-status-mark]')).not.toBeNull());
-    const mark = q('[data-course-status-mark]')!;
-    expect(mark.getAttribute('role')).toBe('button');
-    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend']) fireEvent(mark, new Event(type, { bubbles: true, cancelable: true }));
-    fireEvent.click(mark);
-    expect(onRow).not.toHaveBeenCalled();
-    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
-    expect(text('[data-course-status-body]')).toContain('Yas Links Abu Dhabi is 1st of the 285 courses');
-    /* A tap inside the open card does not reach the row either. */
-    fireEvent.click(q('[data-course-status-card]')!);
-    expect(onRow).not.toHaveBeenCalled();
-    fireEvent.click(q('[data-name="a"]')!);
-    expect(onRow).toHaveBeenCalledTimes(1);
-  });
-  it('a failed read draws no plate and leaves the row as it was', async () => {
-    h.answers.get_course_statuses = new Error('down');
-    mount(row('a', 'Yas Links Abu Dhabi', vi.fn()));
-    await waitFor(() => expect(calls('get_course_statuses')).toHaveLength(1));
-    await settle();
-    expect(q('[data-course-status-mark]')).toBeNull();
-    expect(q('[data-row="a"]')!.innerHTML).toBe('<span data-name="a">Yas Links Abu Dhabi</span>');
-  });
-  it('at most 500 ids go in one call, and the name gives way before the plate', () => {
-    expect(COURSE_STATUSES_CHUNK).toBe(500);
-    const css = readFileSync('src/features/course-status/courseStatus.css', 'utf8');
-    expect(css).toMatch(/\.cs-name \{[^}]*display:flex;[^}]*min-width:0/);
-    expect(css).toMatch(/\.cs-name > :first-child \{ min-width:0; \}/);
-    expect(css).toMatch(/\.cs-mark \{[^}]*flex:none/);
-  });
-  it.each([
-    'src/features/search-v2/components/CourseRow.tsx', 'src/components/courses/CourseSearchSheet.tsx', 'src/components/courses/CourseDirectorySheet.tsx',
-    'src/components/courses/CourseListRow.tsx', 'src/components/courses/BrowseCourseCard.tsx', 'src/components/courses/browse/ClbhouzTenSection.tsx',
-    'src/components/courses/browse/ClbhouzTenSheet.tsx', 'src/components/courses/browse/RegionRails.tsx',
-    'src/components/courses/top100/Top100CompareChart.tsx', 'src/components/courses/top100/YourHundredSection.tsx',
-  ])('%s wraps its course name', (path) => {
-    expect(readFileSync(path, 'utf8')).toContain('<CourseNameStatus ');
+  it('Brief 252: no course list carries the plate; the course page and the club profile keep their lines', () => {
+    for (const path of [
+      'src/features/search-v2/components/CourseRow.tsx', 'src/components/courses/CourseSearchSheet.tsx', 'src/components/courses/CourseDirectorySheet.tsx',
+      'src/components/courses/CourseListRow.tsx', 'src/components/courses/BrowseCourseCard.tsx', 'src/components/courses/browse/ClbhouzTenSection.tsx',
+      'src/components/courses/browse/ClbhouzTenSheet.tsx', 'src/components/courses/browse/RegionRails.tsx',
+      'src/components/courses/top100/Top100CompareChart.tsx', 'src/components/courses/top100/YourHundredSection.tsx',
+    ]) expect(readFileSync(path, 'utf8'), path).not.toContain('CourseNameStatus');
+    expect(readFileSync('src/components/golf-club/GolfClubView.tsx', 'utf8')).toContain('<CourseHeroStatus');
+    expect(readFileSync('src/pages/BusinessProfilePage.tsx', 'utf8')).toContain('<ClubHeroStatus');
   });
 });
 
diff --git a/src/test/brief250.test.tsx b/src/test/brief250.test.tsx
index e96d91c4cd..b105b16a93 100644
--- a/src/test/brief250.test.tsx
+++ b/src/test/brief250.test.tsx
@@ -165,7 +165,7 @@ describe('Brief 250: the glass stylesheets', () => {
     for (const [file, selector] of [[GLASS[0], '.pro-label {'], [GLASS[1], '.st-plate {'], [GLASS[2], '.tc-plate {'], [GLASS[3], '.glass-tag {']] as const) {
       const line = read(file).split('\n').find((l) => l.startsWith(selector))!;
       expect(line, file).toContain(material);
-      expect(line, file).toContain('border-radius:999px; border:0;');
+      expect(line, file).toMatch(/border-radius:(5\.4|6\.1)px; border:0;/);
       expect(line, file).toContain('--lg-t:255,255,255; --lg-tx:255,255,255; --lg-a:.03;');
     }
     expect(read(GLASS[2])).toContain('.tc-sq { width:40px; height:40px; border-radius:13px; padding:0; text-align:center; display:inline-grid; place-items:center; --lg-h:20px; }');
diff --git a/src/test/honoursPhase3.test.tsx b/src/test/honoursPhase3.test.tsx
index b00c07d21c..1127988822 100644
--- a/src/test/honoursPhase3.test.tsx
+++ b/src/test/honoursPhase3.test.tsx
@@ -113,15 +113,15 @@ describe('Brief 227 §2 the status plate', () => {
     expect(plate.textContent).toBe(pct);
   });
   it('has the three sizes of the mock: 16, 20 and the 34px earned plate', () => {
-    expect(plateCss).toMatch(/\.st-plate \{[^}]*height:16px; padding:0 7px; border-radius:999px;/);
+    expect(plateCss).toMatch(/\.st-plate \{[^}]*height:16px; padding:0 5px; border-radius:5\.4px;/);
     expect(plateCss).toMatch(/\.st-foil \{ font-size:8px; font-weight:700; letter-spacing:\.06em;/);
-    expect(plateCss).toMatch(/\.st-plate\[data-size="large"\] \{ --lg-h:20px; height:20px; padding:0 8\.5px; \}/);
+    expect(plateCss).toMatch(/\.st-plate\[data-size="large"\] \{ --lg-h:20px; height:20px; padding:0 7px; border-radius:6\.5px; \}/);
     expect(plateCss).toMatch(/\.st-plate\[data-size="large"\] \.st-foil \{ font-size:10px; \}/);
-    expect(plateCss).toMatch(/\.st-plate\[data-size="big"\] \{ --lg-h:34px; height:34px; padding:0 14px; \}/);
+    expect(plateCss).toMatch(/\.st-plate\[data-size="big"\] \{ --lg-h:34px; height:34px; padding:0 12px; border-radius:10px; \}/);
     expect(plateCss).toMatch(/\.st-plate\[data-size="big"\] \.st-foil \{ font-size:16px; \}/);
     expect(plateCss).toContain('--lg-t:255,204,96; --lg-tx:255,236,190;');
     expect(plateCss).toContain('--lg-t:205,214,226; --lg-tx:240,244,250;');
-    expect(plateCss).toContain('--lg-t:226,140,82; --lg-tx:255,214,184;');
+    expect(plateCss).not.toContain('data-kind="bronze"');
   });
   it('is its own component: the PRO/AM plate files are not touched or imported', () => {
     expect(read('src/features/honours/StatusPlate.tsx')).not.toMatch(/pro-label|ProLabel|member-badge/);
diff --git a/src/test/proBadgeMembers.test.ts b/src/test/proBadgeMembers.test.ts
index f2c833c3b2..3107b7d1cc 100644
--- a/src/test/proBadgeMembers.test.ts
+++ b/src/test/proBadgeMembers.test.ts
@@ -58,7 +58,7 @@ describe('Members badge source contract', () => {
 
   it('keeps the normal badge at 16px with an inside-box white rim', () => {
     const css = rule(label, '.pro-label');
-    for (const declaration of ['--lg-h:16px', 'height:16px', 'padding:0 7px', 'border-radius:999px', 'border:0', 'box-sizing:border-box', 'backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)']) expect(css).toContain(declaration);
+    for (const declaration of ['--lg-h:16px', 'height:16px', 'padding:0 5px', 'border-radius:5.4px', 'border:0', 'box-sizing:border-box', 'backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)']) expect(css).toContain(declaration);
   });
 
   it('uses clipped amber foil letters with the signed-off normal type', () => {
@@ -69,13 +69,13 @@ describe('Members badge source contract', () => {
 
   it('keeps the small badge at 12px with 6.5px letters', () => {
     const css = rule(label, '.pro-label[data-size="small"]');
-    for (const declaration of ['--lg-h:12px', 'height:12px', 'padding:0 5px']) expect(css).toContain(declaration);
+    for (const declaration of ['--lg-h:12px', 'height:12px', 'padding:0 4px', 'border-radius:4.1px']) expect(css).toContain(declaration);
     expect(rule(label, '.pro-label[data-size="small"] .pro-label-text')).toContain('font-size:6.5px');
   });
 
   it('keeps the island badge at 18px with 8.5px letters and no shadow', () => {
     const css = rule(controls, '.pro-island-cell .pro-label[data-size]');
-    for (const declaration of ['--lg-h:18px', 'height:18px', 'padding:0 7.5px']) expect(css).toContain(declaration);
+    for (const declaration of ['--lg-h:18px', 'height:18px', 'padding:0 6px', 'border-radius:6.1px']) expect(css).toContain(declaration);
     expect(rule(controls, '.pro-island-cell .pro-label[data-size] .pro-label-text')).toContain('font-size:8.5px');
     expect(css).not.toContain('box-shadow');
   });

```
