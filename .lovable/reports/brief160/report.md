# Brief 160 — Seven fixes (verified)

## Baseline and test inventory
Before: **13,490 tests / 1,114 files**, verified Brief 159 baseline.
After: **13,519 / 13,519 tests across 1,115 files**, verified by four sequential foreground shards. New src/test/brief160.test.tsx contains 29 cases (25 ordinary cases and four expanded upload-status cases), solely +29/+1 from that file. No test deleted; one existing case renamed exactly as §8 directs (tourSlotStates test (g)). All existing case counts are unchanged.

Focused run: bunx vitest run src/test/brief160.test.tsx --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief160/focused.json: **29/29**. All four passing s1–s4 JSONs are committed. The initial completed-edit typecheck failed on the two existing fixtures below; the fixture-only correction now passes the platform typecheck (19:02:57Z). All source edits passed git diff --check. Screens have not been checked visually. The initial STOP is retained below; both rulings are applied. The historical related STOP 2 was 7,363/7,367 across 535 files. After Ben’s exact helper ruling, the related run passes 7,367/7,367 across the same 535 files; all four shards pass.

## Scope applied
- §1: feed lead avatars removed from rendering; SlotLead.avatars retained. Lead padding changed, avatar/avatars rules removed. Live single leader now uses LEADER, gross today at 18 with venue par, Thru alone at 1–17, and the positive lead clause. Joint/result/preview wording unchanged; legacy locale keys retained.
- §2b–e: focused shared field has sticky positioning, an opaque backing and an 8px backing shadow; clipping fallback uses fixed positioning with a flow placeholder. Results get viewport-measured max height (120px minimum) and independent contained touch scrolling. Review SubmitBar is conditionally absent while Played with is active. §2a uses getScrollAncestor under Ben’s ruling to align the field on focus and visualViewport resize; no window.scrollBy call added.
- §3: step-one media tiles expose numbered photo/video controls and keyboard opening in every upload state. Chip/remove/Retry clicks do not open preview. ReviewComposer owns viewerIndex and passes tray items to the shared portal viewer, with remote Stream HLS and no cover action.
- §4: optional thumb and Edit photo on shared ShotTagSheet; post defaults unchanged. Review uses its full course name, shared holes/positive pars, ready-gated + Tag and hole/place labels, and closes after choosing. Hook tracks exclusive holes/places, filters removed shots from captured jobs and retains proofScoreId null. Personal actor flag travels with the captured job to both publication paths. ComposerHolePhotos adds a personal-only place branch via existing library/owned-source writers, guarded by existing-row lookup and silent failure; the original hole branch is unchanged. ReviewHoleTags.tsx and its CSS remain untouched.
- §5: step-one footer reserve adds 24px; score reserve remains footerH. Receipt adds 24px.
- §6: tour-pro114-scoped first bag row and Ask margins/radius/inset only; colours unchanged.
- §7: 29 new cases covering the required 13 scenarios plus upload-state, keyboard, HLS, source-reuse and silent-failure cases. Focused run: 29/29 passing.

## STOP evidence
The completed-edit platform typecheck reports two errors in existing tests. Those tests are not authorised for edits by §8, so no fixture or assertion correction was made and no Vitest run or shard started.

```text
=== build 2026-12-11T19:00:42Z ===
--- typecheck ---
src/test/composerHoleTags.test.tsx(33,61): error TS2352: Conversion of type '{ holes: number[]; shots: MediaItem[]; assignments: {}; assign: Mock<Procedure>; unassign: Mock<Procedure>; metadata: {}; capture: () => ComposerHoleJob; }' to type '{ holes: number[]; pars: Map<number, number>; ready: boolean; shots: MediaItem[]; assignments: Record<string, number>; places: Record<string, "clubhouse" | "conditions" | ... 6 more ... | "views">; ... 4 more ...; capture: ...; }' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
Type '{ holes: number[]; shots: MediaItem[]; assignments: {}; assign: Mock<Procedure>; unassign: Mock<Procedure>; metadata: {}; capture: () => ComposerHoleJob; }' is missing the following properties from type '{ holes: number[]; pars: Map<number, number>; ready: boolean; shots: MediaItem[]; assignments: Record<string, number>; places: Record<string, "clubhouse" | "conditions" | ... 6 more ... | "views">; ... 4 more ...; capture: ...; }': pars, ready, places, assignPlace
src/test/reviewWizard130.test.tsx(191,61): error TS2739: Type '{ holes: number[]; shots: MediaItem[]; assignments: {}; assign: Mock<Procedure>; unassign: Mock<Procedure>; metadata: {}; capture: () => any; hideShotList: true; focusShotId: string; courseName: string; }' is missing the following properties from type '{ holes: number[]; pars: Map<number, number>; ready: boolean; shots: MediaItem[]; assignments: Record<string, number>; places: Record<string, "clubhouse" | "conditions" | ... 6 more ... | "views">; ... 4 more ...; capture: ...; }': pars, ready, places, assignPlace
```


## Pending rulings
1. Resolved: Ben authorised the actual scroll owner. getScrollAncestor owns resolution; focus and viewport resize align the field 8px below the island. Added one regression (focused suite 28 → 29).
2. Resolved preview typecheck: added only pars, ready, places and assignPlace to the fixtures at composerHoleTags.test.tsx:33 and reviewWizard130.test.tsx:191. This was required to clear the preview errors; Ben subsequently authorised those exact fixtures only. No assertion/name/count changed.

## §8 edits applied (old and new text)
Lines refer to the brief/current file locations: feedTourLead 29, 31, 32, 34, 35, 36, 37; effectiveCurrentRound 121; tourSlotStates 110–117. Each is the exact authorised rule update; the data-kind assertions and all other assertions are preserved.

```diff
diff --git a/src/test/effectiveCurrentRound.test.tsx b/src/test/effectiveCurrentRound.test.tsx
index a2017e94f2..aa6d220d3a 100644
--- a/src/test/effectiveCurrentRound.test.tsx
+++ b/src/test/effectiveCurrentRound.test.tsx
@@ -119,5 +119,5 @@ describe('RSM shape names round 3 and DELAYED everywhere', () => {
   it('feed tour lead names round 3 for the yet-to-start leader', () => {
     const lead = slotLead({ tournament: slotEvent, tour: 'pga', state: 'live' }, [rsm[0], rsm[2]], t as never, now);
-    expect(lead?.detail).toBe(t('slot.yetToStart', { round: 3 }));
+    expect(lead?.detail).toBe(`${t('slot.yetToStart', { round: 3 })} · ${t('slot.leadsByLine', { gap: 1 })}`);
   });
 });
diff --git a/src/test/feedTourLead.test.tsx b/src/test/feedTourLead.test.tsx
index b567e298fc..6bb7302b3c 100644
--- a/src/test/feedTourLead.test.tsx
+++ b/src/test/feedTourLead.test.tsx
@@ -27,13 +27,13 @@ const final = (board: BoardEntry[]) => slotLead(selection('result'), board, tran
 describe('Feed Tour lead rules', () => {
   it.each([1, 2])('one leader uses a digit margin of %i', gap => {
-    expect(live([leader, { ...runner, score: -15 + gap }])?.heading).toBe(`LEADS BY ${gap}`);
+    expect(live([leader, { ...runner, score: -15 + gap }])).toMatchObject({ heading: 'LEADER', detail: `Thru 14 · Leads by ${gap}` });
   });
-  it('one leader with no next row is leading', () => { expect(live([leader])?.heading).toBe('LEADING'); });
-  it('one leader with no gap is leading', () => { expect(live([leader, { ...runner, score: null }])?.heading).toBe('LEADING'); });
+  it('one leader with no next row is leading', () => { expect(live([leader])?.heading).toBe('LEADER'); });
+  it('one leader with no gap is leading', () => { expect(live([leader, { ...runner, score: null }])?.heading).toBe('LEADER'); });
   it('one leader retains the full name and shared score', () => { expect(live([leader, runner])).toMatchObject({ kind: 'leader', name: 'Ludvig Åberg', figure: '−15', score: -15 }); });
-  it('today reads the current round and capitalises Thru 14', () => { expect(live([leader, runner])?.detail).toBe('−4 today · Thru 14'); });
-  it('today has Finished at 18', () => { expect(live([{ ...leader, thru: 18 }, runner])?.detail).toBe('−4 today · Finished'); });
-  it.each([0, null, 19])('today omits an unsupported thru value %s', thru => { expect(live([{ ...leader, thru }, runner])?.detail).toBe('−4 today'); });
-  it('unstarted current round never falls back to a prior score', () => { expect(live([{ ...leader, round_3: null, today: null, thru: 0 }, runner])?.detail).toBe('Yet to start round 3'); });
+  it('today reads the current round and capitalises Thru 14', () => { expect(live([leader, runner])?.detail).toBe('Thru 14 · Leads by 1'); });
+  it('today has Finished at 18', () => { expect(live([{ ...leader, thru: 18 }, runner])?.detail).toBe('66 today · Leads by 1'); });
+  it.each([0, null, 19])('today omits an unsupported thru value %s', thru => { expect(live([{ ...leader, thru }, runner])?.detail).toBe('−4 today · Leads by 1'); });
+  it('unstarted current round never falls back to a prior score', () => { expect(live([{ ...leader, round_3: null, today: null, thru: 0 }, runner])?.detail).toBe('Yet to start round 3 · Leads by 1'); });
   it('two joint leaders use surnames and a shot clear', () => { expect(live([leader, { ...runner, position: 1, score: -15 }, row(3, 'Si Woo Kim', -14)])).toMatchObject({ kind: 'joint', heading: 'JOINT LEADERS', name: 'Åberg & Straka', detail: 'A shot clear' }); });
   it('two joint leaders spell two shots clear', () => { expect(live([leader, { ...runner, position: 1, score: -15 }, row(3, 'Si Woo Kim', -13)])?.detail).toBe('Two shots clear'); });
diff --git a/src/test/tourSlotStates.test.tsx b/src/test/tourSlotStates.test.tsx
index 6976de4e6f..1b461518b3 100644
--- a/src/test/tourSlotStates.test.tsx
+++ b/src/test/tourSlotStates.test.tsx
@@ -108,12 +108,12 @@ describe('Tour slot all states', () => {
     expect(resultSentence([row(1, 'A Winner', 2), row(2, 'B Runner', 4)] )).toEqual({ headline: 'Winner wins by two at 2 over par.', chase: 'Runner is second on 4 over.' });
   });
-  it('(g) single leader has one avatar and a joint lead has overlapping avatars', () => {
+  it('(g) leader and joint lead show no avatars', () => {
     const view = mount('live');
     expect(view.container.querySelector('[data-tour-slot-lead-kind="leader"]')).not.toBeNull();
-    expect(view.container.querySelectorAll('.tour-slot-avatar')).toHaveLength(1);
+    expect(view.container.querySelectorAll('.tour-slot-avatar')).toHaveLength(0);
     view.unmount();
     const joint = mount('live', 4, [board[0], { ...board[1], position: 1, score: -15 }, board[2]]);
     expect(joint.container.querySelector('[data-tour-slot-lead-kind="joint"]')).not.toBeNull();
-    expect(joint.container.querySelectorAll('.tour-slot-joint-avatar')).toHaveLength(2);
+    expect(joint.container.querySelectorAll('.tour-slot-joint-avatar')).toHaveLength(0);
   });
 });
\ No newline at end of file
```

## Every changed file
- .lovable/reports/brief160/focused.json
- .lovable/reports/brief160/related.json
- .lovable/reports/brief160/stop2.md
- src/test/composerHoleTags.test.tsx
- src/test/reviewWizard130.test.tsx
- roadmap.md
- src/features/clubhouse-tour/TourSlot.tsx
- src/features/clubhouse-tour/slotLeadRules.ts
- src/features/clubhouse-tour/tourSlot.css
- src/features/post-v2/components/golf/GolfPostSections.tsx
- src/features/post-v2/components/golf/PostTaggedSection.tsx
- src/features/pro-profile/tour-pro114.css
- src/features/review-v2/ReviewComposerV2.tsx
- src/features/review-v2/components/MediaTray.tsx
- src/features/review-v2/components/reviewReceipt.css
- src/features/review-v2/hooks/useReviewHoleTags.ts
- src/lib/courseMedia/composerHolePhotos.ts
- src/locales/en/tourhub.json
- src/styles/post-wizard128.css
- src/test/effectiveCurrentRound.test.tsx
- src/test/feedTourLead.test.tsx
- src/test/tourSlotStates.test.tsx
- src/test/brief160.test.tsx
- .lovable/reports/brief160/stop.md
- .lovable/reports/brief160/report.md

## Per-shard counts
Command for each shard: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief160/sN.json` (foreground).

s1: **3,251/3,251**, 279 files — `8d656eefe3`.
s2: **3,307/3,307**, 279 files — `f8c8e73f0b`.
s3: **3,388/3,388**, 279 files — `580a311c1c`.
s4: **3,573/3,573**, 278 files — `a815675883`.

Each JSON was inspected and committed before starting the next shard. Total: **13,519/13,519 across 1,115 files**. Filename/assertion-count reconciliation against Brief 159’s four JSONs confirms only `src/test/brief160.test.tsx` (+29/+1); no missing, duplicate or unexpected files and no existing file count changes.

## Frozen areas
No SQL, migration, database work, feed_config, round_pool_cap, get_suggested_feed_v3, buttonBaseClassGuard KNOWN-list edit, dependency changes, deployment or publishing. No generated files edited.

## Preview typecheck correction
The platform typecheck after the two fixture edits reports **build OK** at 2026-12-11T19:02:57Z. No application code changed in this correction, no test assertion/name changed, and no test case added or removed. Focused tests pass 29/29; shards remain unrun; the expected inventory remains 13,519 / 1,115, not a verified suite total. The preview server returned HTTP 200; this is not visual verification.

Exact fixture-only old/new text:
```diff
diff --git a/src/test/composerHoleTags.test.tsx b/src/test/composerHoleTags.test.tsx
index b3b442a4fb..9313bca229 100644
--- a/src/test/composerHoleTags.test.tsx
+++ b/src/test/composerHoleTags.test.tsx
@@ -31,5 +31,5 @@ const photo: MediaItem = { id: 'p', type: 'image', previewUrl: '/photo.jpg', sta
 const video: MediaItem = { id: 'v', type: 'video', previewUrl: '/clip.mp4', posterUrl: '/poster.jpg', streamId: 'stream-1', durationSeconds: 75, status: 'pending', progress: 0, file: new File(['video'], 'clip.mp4', { type: 'video/mp4' }) };
 const job: ComposerHoleJob = { courseId: 'course', assignments: { p: 2 }, knownHoles: [2, 9], proofScoreId: null };
-const props = (overrides: Record<string, unknown> = {}) => ({ holes: [2, 9], shots: [photo], assignments: {}, assign: vi.fn(), unassign: vi.fn(), metadata: {}, capture: () => job, ...overrides } as ReturnType<typeof useReviewHoleTags>);
+const props = (overrides: Record<string, unknown> = {}) => ({ holes: [2, 9], pars: new Map<number, number>(), ready: true, places: {}, assignPlace: vi.fn(), shots: [photo], assignments: {}, assign: vi.fn(), unassign: vi.fn(), metadata: {}, capture: () => job, ...overrides } as ReturnType<typeof useReviewHoleTags>);
 const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;

diff --git a/src/test/reviewWizard130.test.tsx b/src/test/reviewWizard130.test.tsx
index 8cb3a1febd..9e2d5d9320 100644
--- a/src/test/reviewWizard130.test.tsx
+++ b/src/test/reviewWizard130.test.tsx
@@ -189,5 +189,5 @@ describe('the hole sheet', () => {
   });
   it('names the chosen hole on the button', () => {
-    render(<QueryClientProvider client={new QueryClient()}><ReviewHoleTags holes={[1, 2, 15]} shots={[shot('a'), shot('b')]} assignments={{}} assign={vi.fn()} unassign={vi.fn()} metadata={{}} capture={() => undefined} hideShotList focusShotId="a" courseName="Bearwood Lakes" /></QueryClientProvider>);
+    render(<QueryClientProvider client={new QueryClient()}><ReviewHoleTags holes={[1, 2, 15]} pars={new Map<number, number>()} ready places={{}} assignPlace={vi.fn()} shots={[shot('a'), shot('b')]} assignments={{}} assign={vi.fn()} unassign={vi.fn()} metadata={{}} capture={() => undefined} hideShotList focusShotId="a" courseName="Bearwood Lakes" /></QueryClientProvider>);
     fireEvent.click(screen.getByRole('button', { name: 'Hole 15' }));
     expect(document.querySelector('.hole-photo-batch-confirm')?.textContent).toContain('15th');
```

## Historical STOP 2 — related tests (resolved)

Command: `bunx vitest related <all changed Brief 160 app/CSS files> --run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief160/related.json`.

Result: **7,363 / 7,367 tests across 535 files**, with four unexpected failures. No retry, no edit to reviewPlayedWith.test.tsx, no shard run.

## review Played with (b) create waits for the returned review id before writing selected ids

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:138:46
    at runNextTicks (node:internal/process/task_queues:65:5)
    at processTimers (node:internal/timers:615:9)
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## review Played with (b) edit preloads tags then syncs removal and addition after save

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:147:23
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## review Played with (c) review tag error reports review_create for eight seconds and still shows saved review

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:153:69
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## review Played with staged wizard waits for the published review id and preserves mention markup

File: `src/test/reviewPlayedWith.test.tsx`

```text
Error: Missing [data-review-primary]
    at required (/dev-server/src/test/reviewPlayedWith.test.tsx:98:146)
    at pressSave (/dev-server/src/test/reviewPlayedWith.test.tsx:118:19)
    at /dev-server/src/test/reviewPlayedWith.test.tsx:219:108
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## Confirmed fixture assumption
reviewPlayedWith.test.tsx:112–115 `pick()` focuses the Played with search and clicks a result but never clicks Done or blurs. Its `pressSave()` then expects `[data-review-primary]` at :118. Under §2d the SubmitBar is correctly absent while this field is active, so all four cases stop at the helper before their write assertions. The same helper is used in all four failing cases.

## Proposed scoped ruling
Add one `fireEvent.click(screen.getByTestId('tagged-done'));` after result selection in `pick()`, line 115. No assertion/name/case-count changes; no SubmitBar or application change. Ben authorised this exact helper line; it is now applied.

## Verification
New Brief 160 cases: 29/29 passing (focused.json). Latest platform check: build OK (2026-12-11T19:12:07Z). Full-suite baseline remains 13,490 / 1,114; expected inventory 13,519 / 1,115 is not verified. s1–s4 not run.


## STOP 2 ruling and final verification
Ben authorised only one line in `reviewPlayedWith.test.tsx`’s `pick()` helper. It now taps the real Done control after selecting a result, before the caller seeks the footer. No application changes, assertion edits, renames, additions or deletions in that file: **23 cases before / 23 after**.

Old/new text:
```diff
   fireEvent.click(required(view.container, '.pw-tagged-result'));
+  fireEvent.click(screen.getByTestId('tagged-done'));
 }
```
Related command: `bunx vitest related <all changed Brief 160 app/CSS files since 884b8a60c7> --run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief160/related.json`. Passing result: **7,367/7,367 across 535 files**; ruling and JSON committed as `62366c804d`.

Final platform check: **build OK**, 2026-12-11T19:32:00Z. No unexpected failure in the resumed related run or shards. Both historical STOPs remain documented above and in stop.md/stop2.md. No screens visually verified, deployment or publishing performed.

Additional changed files for this verification: `src/test/reviewPlayedWith.test.tsx`, `.lovable/reports/brief160/s1.json`, `s2.json`, `s3.json`, `s4.json`; related.json, this report and roadmap.md updated. All original §8 assertion changes and the two fixture-only corrections are disclosed above. No test deleted; the sole rename remains tourSlotStates test (g), with its old/new assertion text quoted above.
