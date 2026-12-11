# Brief 160 — Seven fixes (stopped; not verified)

## Baseline and test inventory
Before: **13,490 tests / 1,114 files**, verified Brief 159 baseline.
After: **not verified**. New src/test/brief160.test.tsx contains 28 cases (24 ordinary cases and four expanded upload-status cases). Expected inventory is **13,518 / 1,115**, solely +28/+1 from that file. No test deleted; one existing case renamed exactly as §8 directs (tourSlotStates test (g)). All existing case counts are unchanged.

No Vitest command was run, and no s1–s4 JSON exists for this brief. Platform completed-edit typecheck failed on the two existing fixtures below. All source edits passed git diff --check. Screens have not been checked visually. This is a stopped partial implementation, not a successful build report.

## Scope applied
- §1: feed lead avatars removed from rendering; SlotLead.avatars retained. Lead padding changed, avatar/avatars rules removed. Live single leader now uses LEADER, gross today at 18 with venue par, Thru alone at 1–17, and the positive lead clause. Joint/result/preview wording unchanged; legacy locale keys retained.
- §2b–e: focused shared field has sticky positioning, an opaque backing and an 8px backing shadow; clipping fallback uses fixed positioning with a flow placeholder. Results get viewport-measured max height (120px minimum) and independent contained touch scrolling. Review SubmitBar is conditionally absent while Played with is active. §2a focus/resize alignment is held for the scrolling ruling; no window.scrollBy call added.
- §3: step-one media tiles expose numbered photo/video controls and keyboard opening in every upload state. Chip/remove/Retry clicks do not open preview. ReviewComposer owns viewerIndex and passes tray items to the shared portal viewer, with remote Stream HLS and no cover action.
- §4: optional thumb and Edit photo on shared ShotTagSheet; post defaults unchanged. Review uses its full course name, shared holes/positive pars, ready-gated + Tag and hole/place labels, and closes after choosing. Hook tracks exclusive holes/places, filters removed shots from captured jobs and retains proofScoreId null. Personal actor flag travels with the captured job to both publication paths. ComposerHolePhotos adds a personal-only place branch via existing library/owned-source writers, guarded by existing-row lookup and silent failure; the original hole branch is unchanged. ReviewHoleTags.tsx and its CSS remain untouched.
- §5: step-one footer reserve adds 24px; score reserve remains footerH. Receipt adds 24px.
- §6: tour-pro114-scoped first bag row and Ask margins/radius/inset only; colours unchanged.
- §7: 28 new cases covering the required 13 scenarios plus upload-state, keyboard, HLS, source-reuse and silent-failure cases. None run yet.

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
1. Use the real scroll owner via existing helpers rather than window.scrollBy for §2a. Until ruled, field alignment is not implemented.
2. Add only pars, ready, places and assignPlace to the existing test fixtures at composerHoleTags.test.tsx:33 and reviewWizard130.test.tsx:191, with no assertion/name/count changes. No unauthorised test was changed.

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
s1: not run. s2: not run. s3: not run. s4: not run. No full-suite passing total is claimed.

## Frozen areas
No SQL, migration, database work, feed_config, round_pool_cap, get_suggested_feed_v3, buttonBaseClassGuard KNOWN-list edit, dependency changes, deployment or publishing. No generated files edited.
