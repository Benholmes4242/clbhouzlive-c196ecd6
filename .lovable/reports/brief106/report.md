# Brief 106 — final report

The supplied brief and mock are archived beside this report. Ben ruled all three conflicts on 5 December 2026 at 09:31 UTC. Conversion and automated verification are complete: **11,908/11,908 tests passed across 1,051 files**, reconciled against the accepted **11,866 / 1,053** baseline. Signed-in device checks remain with Ben.

## Conflicts in changed elements

1. **Range captions** — `brief.md:19–20`: “if that run lasts to today, ‘Since d Mon’”, with HIGH using the same rule. In `mock106_profile_handicap.html:75`, the fewer-than-twenty phone has current/LOW **14.2** but its LOW caption is **“1 Nov”**, not “Since 1 Nov”; the plus phone has current/LOW **+0.7** but its caption is **“30 Oct”**, not “Since 30 Oct”.
2. **Locked next-round copy** — `brief.md:43`: “When lockFacts is non-null, prefix ‘It can't go up, whatever you shoot. ’”. The plus phone in `mock106_profile_handicap.html:75` displays **“Locked”** on ladder row 1 but its How copy starts **“A 69 or better at Royal Cinque Ports brings it down to +0.9.”**, omitting that prefix.
3. **Reauthentication dimming** — `brief.md:83`: “Everything below the card renders at opacity .45 and stays usable.” The mock defines **`.fade{opacity:.4}`** at `mock106_profile_handicap.html:74` and uses it for that content at line 75.

## Accepted rulings

1. Follow the brief: every run lasting to today uses “Since d Mon”, including “Since 1 Nov” and “Since 30 Oct”.
2. Follow the mock: add “It can't go up, whatever you shoot.” only when lockFacts is non-null and the title is case (a) or (b); omit it in case (c), whose title already explains protection.
3. Follow the mock: everything below the reconnect card uses opacity **.4**, remaining usable.

## Historical stop — first focused test failure

Command: `bunx vitest run src/test/profile106.test.tsx --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief106/focused/profile106.json`.

Result: **52 tests executed; 51 passed, 1 failed**, in one file. Work stopped immediately at that failure; the later approved selector correction and resumed runs are documented below.

File: `src/test/profile106.test.tsx:62:551`.

Test: `Brief 106 next five rounds > case c omits the redundant prefix despite Locked and preserves plus figures`.

Exact runner error:

```text
AssertionError: expected '27 Aug' to be '+0.7' // Object.is equality
    at /dev-server/src/test/profile106.test.tsx:62:551
```

The new assertion queries `[data-ph106-ladder] b`, which selects the leaving-date bold element before the index figure. The prior assertions in this case verify the case-c title, absence of the redundant prefix and lock eligibility. Ben approved a dedicated figure attribute on 5 December. Added `data-ladder-figure` to the right-hand `<b>` in every ladder row. Before changing the test, rendered the actual WhatsNextSection in Chromium with exactly the plus-case fixture: all five right-hand figure elements showed **+0.7**, including row 1; the date remains **27 Aug** in the separate middle column. Screenshot: `screenshots/plus-ladder.png`.

Authorised selector-only correction: `container.querySelector('[data-ph106-ladder] b')?.textContent` → `container.querySelector('[data-ph106-ladder] [data-ladder-figure]')?.textContent`. The assertion remains exactly `.toBe('+0.7')`; no other assertion changed. This corrects the new test's selector, not the displayed value or maths. Focused runs resume below; original failed evidence remains retained.

Raw JSON and exit status are retained in `focused/profile106.json` and `focused/profile106.exit`.

## Implementation

- Index type, 32px chips, Started/Low/High tiles and conditional 365-day caps added; shared IndexWindowChart and scrub/window logic preserved.
- Added pure `handicapTab106Rules.ts` and scoped `profileHandicap106.css`; added `WhatsNextSection.tsx` using the existing WHS projection helpers and counting flags.
- Removed AgeingOutSection and LockedCard's component only; exported lockFacts/LockFacts remain unchanged.
- Counting-round list, pairing attributes/readout, index-mean proof and next-in-line row implemented; existing LastTwentyBars untouched, with a local gutter/cut-label presentation.
- Strokes use one shared share function, neutral par rows and green birdie outcomes, retaining sample gates.
- Records retain only Lowest index and Best differential, with the canonical round-sheet tap path.
- Footer uses connection provider and last sync, not membership number.
- Not-connected, skeleton, Retry and reconnect states converted; reconnect content opacity .4 follows the accepted ruling.
- Existing score/history query keys are reused; no new query, SQL, migration, feed_config or pool-cap change. Profile tab gating, wrapper and shared chart untouched.
- Preview build log's latest completed entry before the focused run: **build OK**, 2026-12-05T09:38:19Z.
- All resumed focused files and all four full-suite shards passed; 320/390 signed-out preview screenshots are retained. Signed-in Handicap states are not verified on a real account in this environment (see Preview limitations).

## Test inventory against accepted baseline

Accepted full-suite baseline: **11,866 tests / 1,053 files**. Final executed and passing total: **11,908/11,908 tests / 1,051 files**; no failed, pending or skipped tests in the final shards.

| File | Before | Final executed | Reason |
|---|---:|---:|---|
| `src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.gutter.test.tsx` | 1 | 0 | Authorised deletion: removed component/amber ownership |
| `src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.title.test.tsx` | 4 | 0 | Authorised deletion: removed component/amber ownership |
| `src/test/eyebrowAgeingOwnership.test.tsx` | 2 | 0 | Authorised deletion: removed component/amber ownership |
| `src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx` | 5 | 2 | Authorised removed-record fixture conversion to Best differential |
| `src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx` | 10 | 10 | Authorised range-content assertions only; count unchanged |
| `src/test/profile106.test.tsx` | 0 | 52 | New Brief 106 cases; approved selector correction, final 52/52 passed |

Verified runtime reconciliation: **11,908 / 1,051**, +52 new cases, −7 deleted cases, −3 removed-record parameter cases = **+42 tests**; +1 added/−3 deleted files = **−2 files**. `IndexSection.window.test.tsx` stays **10 → 10**. All **1,048 other retained files** have unchanged case counts. Every union file (1,054 rows) is named in `combined-suite/reconciliation.csv`; every case-name difference is named in `combined-suite/case-name-reconciliation.json`. There are no unexplained file, count or case-name differences.

## Authorised existing-test changes

- `IndexSection.window.test.tsx`: only range-content assertions changed from chip/high-and-low row to Started/Low/High tiles. All other assertions and its case count are unchanged.
- `PersonalBestsSection.tap.test.tsx`: four removed-record tap parameter cases replaced by the single Best differential / course-id case; the no-id case now taps Best differential. Same canonical-sheet and no-id safety assertions retained. Case count 5 → 2 (−3), authorised by section 8.
- Deleted gutter test (1 case), title test (4 parameter cases) and eyebrow ownership test (2 cases), as explicitly authorised by section 8. Gutter/no-amber intent is carried into profile106.
- No other existing tests changed.

Every deleted or changed test line, including the original assertions and case names, is preserved verbatim below (diff `-` = old, `+` = new):

```diff
diff --git a/src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.gutter.test.tsx b/src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.gutter.test.tsx
deleted file mode 100644
index de31c0a3ab..0000000000
--- a/src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.gutter.test.tsx
+++ /dev/null
@@ -1,65 +0,0 @@
-/**
- * BRIEF_HCP_AGEING_OUT_GUTTER — the ageing-out section renders its own <section>
- * rather than the HcpSection shell, so it must carry the same 0 20px gutter
- * itself. Without it the eyebrow, heading, amber box and footnote run edge to
- * edge while every neighbouring section sits inside the page gutter.
- *
- * The assertion is structural: the root section's horizontal padding must equal
- * HcpSection's, and the 34px lead-in must survive the fix.
- */
-import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
-import { cleanup, render } from '@testing-library/react';
-import { createInstance } from 'i18next';
-import { I18nextProvider } from 'react-i18next';
-import common from '../../../../../../../src/locales/en/common.json';
-import AgeingOutSection from '../AgeingOutSection';
-import { HcpSection } from '../HcpSection';
-
-vi.mock('@/lib/whs/hooks', () => ({ useAllScores: () => ({ data: [] }) }));
-vi.mock('@/lib/whs/counting', () => ({ counterWindow: () => [] }));
-vi.mock('@/lib/whs/pickCourse', () => ({ pickCourse: () => null }));
-vi.mock('@/lib/whs/ageingOut', () => ({
-  deriveAgeingOut: () => ({
-    isBest: false,
-    inRounds: 1,
-    current: 11.6,
-    settleAt: 13.5,
-    replacement: 17,
-    expiring: { play_date: '2026-10-01', handicap_differential: 2 },
-  }),
-}));
-
-const i18n = createInstance();
-beforeAll(async () => {
-  await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, interpolation: { escapeValue: false } });
-});
-afterEach(cleanup);
-
-const rootSection = (container: HTMLElement) => container.querySelector('section') as HTMLElement;
-
-describe('Ageing-out gutter — BRIEF_HCP_AGEING_OUT_GUTTER', () => {
-  it('pads its root section 0 20px exactly like HcpSection', () => {
-    const ageing = render(
-      <I18nextProvider i18n={i18n}>
-        <AgeingOutSection connectionId="local" currentHandicap={11.6} />
-      </I18nextProvider>,
-    );
-    const shell = render(
-      <HcpSection heading="Shell">
-        <div>content</div>
-      </HcpSection>,
-    );
-
-    const a = getComputedStyle(rootSection(ageing.container));
-    const h = getComputedStyle(rootSection(shell.container));
-
-    expect(a.paddingLeft).toBe('20px');
-    expect(a.paddingRight).toBe('20px');
-    // Same gutter as the shell every other section uses.
-    expect(a.paddingLeft).toBe(h.paddingLeft);
-    expect(a.paddingRight).toBe(h.paddingRight);
-    // The 34px lead-in is untouched by the fix.
-    expect(a.marginTop).toBe('34px');
-    expect(h.marginTop).toBe('34px');
-  });
-});
diff --git a/src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.title.test.tsx b/src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.title.test.tsx
deleted file mode 100644
index ad1af328a1..0000000000
--- a/src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.title.test.tsx
+++ /dev/null
@@ -1,40 +0,0 @@
-import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
-import { cleanup, render, screen } from '@testing-library/react';
-import { createInstance } from 'i18next';
-import { I18nextProvider } from 'react-i18next';
-import common from '../../../../../../../src/locales/en/common.json';
-import AgeingOutSection from '../AgeingOutSection';
-
-const state = vi.hoisted(() => ({ isBest: true, inRounds: 1 }));
-vi.mock('@/lib/whs/hooks', () => ({ useAllScores: () => ({ data: [] }) }));
-vi.mock('@/lib/whs/counting', () => ({ counterWindow: () => [] }));
-vi.mock('@/lib/whs/pickCourse', () => ({ pickCourse: () => null }));
-vi.mock('@/lib/whs/ageingOut', () => ({
-  deriveAgeingOut: () => ({
-    ...state,
-    current: 11.6,
-    settleAt: 13.5,
-    replacement: 17,
-    expiring: { play_date: '2026-10-01', handicap_differential: 2 },
-  }),
-}));
-
-const i18n = createInstance();
-beforeAll(async () => {
-  await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, interpolation: { escapeValue: false } });
-});
-afterEach(cleanup);
-
-describe('Ageing-out title — BRIEF_HANDICAP_TAB_REBUILD_2D', () => {
-  it.each([
-    [true, 1, 'Next round, your best drops out'],
-    [false, 1, 'Next round, a counting round drops out'],
-    [true, 3, 'In 3 rounds, your best drops out'],
-    [false, 3, 'In 3 rounds, a counting round drops out'],
-  ] as const)('isBest=%s, horizon=%i uses the English plural form', (isBest, inRounds, title) => {
-    Object.assign(state, { isBest, inRounds });
-    render(<I18nextProvider i18n={i18n}><AgeingOutSection connectionId="local" currentHandicap={11.6} /></I18nextProvider>);
-    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(title);
-    expect(screen.getByRole('heading', { level: 3 })).not.toHaveTextContent('In 1 rounds');
-  });
-});
\ No newline at end of file
diff --git a/src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx b/src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx
index 237ec3312f..3c2dff2369 100644
--- a/src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx
+++ b/src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx
@@ -68,12 +68,14 @@ describe('Index block — window anchored to today, headline mutated in place',
     const { container } = render(<IndexSection connection={conn} />);
     fireEvent.click(screen.getByText(chip));
     const row = container.querySelector('[data-hcp-range]');
-    expect(row?.textContent).toContain(`${chip} high`);
+    expect(row?.textContent).toContain('Started');
+    expect(row?.textContent).toContain('High');
     expect(row?.textContent).toContain('Low');
     // The lead edge carries the index in force at the window start.
     const high = { '30D': '14.0', '90D': '16.0', '12M': '18.0' }[chip];
-    expect(row?.firstElementChild?.textContent).toBe(`${high}${chip} high`);
-    expect(row?.lastElementChild?.textContent).toBe('12.0Low');
+    expect(row?.firstElementChild?.textContent).toContain(`${high}Started`);
+    expect(row?.children[1]?.textContent).toContain('12.0Low');
+    expect(row?.lastElementChild?.textContent).toContain(`${high}High`);
   });
 
   it('history starting 5 months ago with 12M: axis names the real span, range keeps the chip', () => {
@@ -81,7 +83,7 @@ describe('Index block — window anchored to today, headline mutated in place',
     const { container } = render(<IndexSection connection={conn} />);
     fireEvent.click(screen.getByText('12M'));
     expect(screen.getByText('5 months ago')).toBeTruthy();
-    expect(container.querySelector('[data-hcp-range]')?.textContent).toContain('12M high');
+    expect(container.querySelector('[data-hcp-range]')?.textContent).toContain('14.0Started');
   });
 
   it('no history: no chart, quiet line, chips still live', () => {
diff --git a/src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx b/src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx
index 40abbc4e96..f803f597fb 100644
--- a/src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx
+++ b/src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx
@@ -43,10 +43,7 @@ const mount = () => render(
 
 describe('Records to break taps — BRIEF_HANDICAP_TAB_REBUILD_8A', () => {
   it.each([
-    ['Lowest score', 'gross-id'],
-    ['Best stableford', 'stableford-id'],
-    ['Best round against the course', 'course-id'],
-    ['Best against your handicap', 'handicap-id'],
+    ['Best differential', 'course-id'],
   ])('%s opens its own existing round id', (name, scoreId) => {
     mount();
     expect(state.sheet).not.toHaveBeenCalled();
@@ -62,7 +59,7 @@ describe('Records to break taps — BRIEF_HANDICAP_TAB_REBUILD_8A', () => {
     state.scores = [score('', 70, 4, 38, 5)];
     mount();
     expect(screen.queryAllByRole('button')).toHaveLength(0);
-    fireEvent.click(screen.getByText('Lowest score'));
+    fireEvent.click(screen.getByText('Best differential'));
     expect(state.sheet).not.toHaveBeenCalled();
   });
 });
\ No newline at end of file
diff --git a/src/test/eyebrowAgeingOwnership.test.tsx b/src/test/eyebrowAgeingOwnership.test.tsx
deleted file mode 100644
index 5bba92cf29..0000000000
--- a/src/test/eyebrowAgeingOwnership.test.tsx
+++ /dev/null
@@ -1,34 +0,0 @@
-import React from 'react';
-import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
-import { cleanup, render } from '@testing-library/react';
-import { createInstance } from 'i18next';
-import { I18nextProvider } from 'react-i18next';
-import common from '@/locales/en/common.json';
-import AgeingOutSection from '@/components/profile/handicap/whs/sections/AgeingOutSection';
-
-vi.mock('@/lib/whs/hooks', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/hooks')>(), useAllScores: () => ({ data: [] }) }));
-vi.mock('@/lib/whs/counting', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/counting')>(), counterWindow: () => [] }));
-vi.mock('@/lib/whs/pickCourse', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/pickCourse')>(), pickCourse: () => null }));
-vi.mock('@/lib/whs/ageingOut', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/ageingOut')>(), deriveAgeingOut: () => ({ isBest: false, inRounds: 1, current: 11.6, settleAt: 13.5, replacement: 17, expiring: { play_date: '2026-10-01', handicap_differential: 2 } }) }));
-
-const i18n = createInstance();
-beforeAll(async () => {
-  await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, interpolation: { escapeValue: false } });
-});
-afterEach(cleanup);
-
-describe('AgeingOut eyebrow follows parent-supplied ownership', () => {
-  it('own-profile ageing-out eyebrow computes to amber', () => {
-    const { container } = render(<I18nextProvider i18n={i18n}><AgeingOutSection connectionId="local" currentHandicap={11.6} isOwnProfile /></I18nextProvider>);
-    const kicker = container.querySelector('section > div:first-child');
-    if (!(kicker instanceof HTMLElement)) throw new Error('Missing ageing-out eyebrow');
-    expect(getComputedStyle(kicker).color).toBe('rgb(247, 147, 30)');
-  });
-
-  it('visitor-profile ageing-out eyebrow computes to ink', () => {
-    const { container } = render(<I18nextProvider i18n={i18n}><AgeingOutSection connectionId="local" currentHandicap={11.6} isOwnProfile={false} /></I18nextProvider>);
-    const kicker = container.querySelector('section > div:first-child');
-    if (!(kicker instanceof HTMLElement)) throw new Error('Missing ageing-out eyebrow');
-    expect(getComputedStyle(kicker).color).toBe('rgb(248, 250, 252)');
-  });
-});
\ No newline at end of file

```

## Changed, added and deleted paths

- `.lovable/reports/brief106/authorised-test-changes.diff`
- `.lovable/reports/brief106/focused/profile106.exit`
- `.lovable/reports/brief106/focused/profile106.json`
- `.lovable/reports/brief106/report.md`
- `roadmap.md`
- `src/components/profile/handicap/whs/HandicapDashboard.tsx`
- `src/components/profile/handicap/whs/WhsHandicapTab.tsx`
- `src/components/profile/handicap/whs/handicapTab106Rules.ts`
- `src/components/profile/handicap/whs/profileHandicap106.css`
- `src/components/profile/handicap/whs/sections/AgeingOutSection.tsx`
- `src/components/profile/handicap/whs/sections/HandicapFooter.tsx`
- `src/components/profile/handicap/whs/sections/HolesSection.tsx`
- `src/components/profile/handicap/whs/sections/IndexSection.tsx`
- `src/components/profile/handicap/whs/sections/LockedCard.tsx`
- `src/components/profile/handicap/whs/sections/NotConnectedSection.tsx`
- `src/components/profile/handicap/whs/sections/PersonalBestsSection.tsx`
- `src/components/profile/handicap/whs/sections/RoundsThatCountSection.tsx`
- `src/components/profile/handicap/whs/sections/WhatsNextSection.tsx`
- `src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.gutter.test.tsx`
- `src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.title.test.tsx`
- `src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx`
- `src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx`
- `src/test/eyebrowAgeingOwnership.test.tsx`
- `src/test/profile106.test.tsx`

## Resumed focused verification — approved selector

All **160/160 tests across 12 files** passed in separate Vitest processes, stopping on any non-zero exit. Command per file: `bunx vitest run <file> --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief106/focused/<basename>.json` (profile106 uses `profile106-approved.json` to preserve the original failure).

- `src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx`: 10/10.
- `src/components/profile/handicap/whs/sections/__tests__/LockedCard.test.ts`: 3/3.
- `src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx`: 2/2.
- `src/components/profile/handicap/whs/sections/__tests__/RoundsThatCountSection.pairing.test.tsx`: 7/7.
- `src/test/accountGlance.test.tsx`: 18/18.
- `src/test/accountGlanceWiring.test.tsx`: 7/7.
- `src/lib/whs/ageingOut.test.ts`: 12/12.
- `src/lib/whs/coursePlay.test.ts`: 14/14.
- `src/lib/whs/handicapMath.test.ts`: 2/2.
- `src/test/proStatusSurfaceCoverage.test.tsx`: 13/13.
- `src/test/profile106.test.tsx`: 52/52.
- `src/lib/whs/strokesGo.test.ts`: 10/10.

There is no standalone counting test file in the current tree; the existing counting/pairing consumers were run individually, and all remaining lib/whs tests are included in the full run. No test was invented or altered to replace an absent historical file. The final full-suite result below is separate from this filtered 160-test run.

## Final four-shard suite

Exact command for each N = 1, 2, 3, 4:

```sh
bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief106/combined-suite/shard-N.json
```

Shards ran sequentially, one per call; no source or test edits intervened. JSON, zero exit statuses and per-file reconciliation are committed beside this report. The original shard-4 foreground attempt hit the tool's 600-second limit and was killed without a JSON report or reported test failure; no process remained. The same shard was retried with a 3,600-second background allowance, preserving `shard-4-time-limit.txt`. No eight-way split was needed. The killed attempt is not counted as a passing run.

| Shard | Passed / executed | Files | Evidence commit |
|---|---:|---:|---|
| 1/4 | 2,892 / 2,892 | 263 | `2fa4451779` |
| 2/4 | 2,889 / 2,889 | 263 | `26fae61ad8` |
| 3/4 | 2,977 / 2,977 | 263 | `2871f90333` |
| 4/4 | 3,150 / 3,150 | 262 | `c915e2fd96` |
| **Combined** | **11,908 / 11,908** | **1,051** | All four JSON reports |

Baseline source: `brief105/combined-suite/final4-1.json` through `final4-4.json`, checked at **11,866 / 1,053**. Files are counted from `testResults` (unique file paths), not Vitest's describe-suite counter; tests are counted from each file's `assertionResults`. Both totals match the top-level executed/pass figures. Full reconciliation names every unchanged file too, rather than relying on the aggregate delta.

## Removed and replaced cases — names, assertions and reasons

The full authorised old → new line diff above remains intact. The runtime names corresponding to its parameterised cases are:

- `AgeingOutSection.gutter.test.tsx`: removed **pads its root section 0 20px exactly like HcpSection** (1 case). Assertions quoted: `expect(a.paddingLeft).toBe('20px')`, `expect(a.paddingRight).toBe('20px')`, `expect(a.paddingLeft).toBe(h.paddingLeft)`, `expect(a.paddingRight).toBe(h.paddingRight)`, `expect(a.marginTop).toBe('34px')`, `expect(h.marginTop).toBe('34px')`. Reason: component removed by section 8; section-gutter intent is carried into profile106.
- `AgeingOutSection.title.test.tsx`: removed **isBest=true, horizon=1 uses the English plural form**, **isBest=false, horizon=1 uses the English plural form**, **isBest=true, horizon=3 uses the English plural form**, **isBest=false, horizon=3 uses the English plural form** (4 cases). Assertions quoted: `expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(title)` and `expect(screen.getByRole('heading', { level: 3 })).not.toHaveTextContent('In 1 rounds')`. Reason: the old title/component is retired; new ladder grammar has profile106 coverage.
- `eyebrowAgeingOwnership.test.tsx`: removed **own-profile ageing-out eyebrow computes to amber** and **visitor-profile ageing-out eyebrow computes to ink** (2 cases). Assertions quoted: `expect(getComputedStyle(kicker).color).toBe('rgb(247, 147, 30)')` and `expect(getComputedStyle(kicker).color).toBe('rgb(248, 250, 252)')`. Reason: the component and its amber ownership are explicitly retired; profile106 covers no-amber output.
- `PersonalBestsSection.tap.test.tsx`: **Lowest score opens its own existing round id**, **Best stableford opens its own existing round id**, **Best round against the course opens its own existing round id**, **Best against your handicap opens its own existing round id** → **Best differential opens its own existing round id** (four tap cases → one, −3 tests). Assertion retained exactly: `expect(state.sheet).toHaveBeenLastCalledWith(expect.objectContaining({ scoreId, connectionId: 'connection', profileUserId: 'profile-owner', open: true }))`; close still asserts `expect(screen.queryByRole('dialog')).toBeNull()`. Reason: the old scoring-record rows leave this tab; the surviving handicap record uses the same canonical sheet path.
- The retained **a malformed score without an id cannot open an empty sheet** changes only its clicked record text, `Lowest score` → `Best differential`; `expect(screen.queryAllByRole('button')).toHaveLength(0)` and `expect(state.sheet).not.toHaveBeenCalled()` remain. PersonalBests total **5 → 2**.
- `IndexSection.window.test.tsx`: only the quoted range-content assertions in the diff above change, all names retained and total **10 → 10 (zero count change)**.
- `profile106.test.tsx`: added **52 cases**; every name is recorded in `combined-suite/case-name-reconciliation.json`. The sole post-stop change is the dedicated-attribute selector already quoted above; `.toBe('+0.7')` and all other assertions are unchanged.

No other test file was deleted, renamed or rewritten. LockedCard's 3 cases and RoundsThatCountSection pairing's 7 cases passed unchanged, as did all lib/whs files in the full run.

## Preview limitations and screenshots

- `screenshots/plus-ladder.png`: actual WhatsNextSection rendered in Chromium with the exact plus fixture before the selector correction; all five dedicated right-hand figures show **+0.7**, separate from the bold leaving date. This is isolated fixture evidence, not signed-in member data.
- `screenshots/preview-320.png` and `screenshots/preview-390.png`: current live preview at the requested widths (844px high), both ending at `/auth` with the **stay in play** screen, no page errors and document width equal to viewport width. No guest account was minted and no app module or network response was substituted for these captures.
- Signed-in access was attempted with `lovable auth-session --json --self`, which refused: `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. Therefore real-account Handicap states, chart interaction, scroll, long-name containment and connected/reconnect layouts at 320/390 remain **Ben's signed-in device check**. These auth screenshots do not establish Handicap-page visual parity or a signed-in end-to-end check.
- No app code changed during this final verification/report turn; the live signed-out preview rendered without page errors. No manual build/typecheck, SQL, migration, new query, feed_config or round_pool_cap change was performed.

## Final path inventory

Statuses below are against the closed Brief 105 hero-follow-up tree (`1fbb57e9c0`): A = added, M = modified, D = deleted. Generated evidence paths are included separately from app/test changes.

```text
A	.lovable/reports/brief106/authorised-test-changes.diff
A	.lovable/reports/brief106/brief.md
A	.lovable/reports/brief106/combined-suite/shard-1.exit
A	.lovable/reports/brief106/combined-suite/shard-1.json
A	.lovable/reports/brief106/combined-suite/shard-2.exit
A	.lovable/reports/brief106/combined-suite/shard-2.json
A	.lovable/reports/brief106/combined-suite/shard-3.exit
A	.lovable/reports/brief106/combined-suite/shard-3.json
A	.lovable/reports/brief106/combined-suite/shard-4-time-limit.txt
A	.lovable/reports/brief106/combined-suite/shard-4.exit
A	.lovable/reports/brief106/combined-suite/shard-4.json
A	.lovable/reports/brief106/focused/IndexSection.window.test.tsx.exit
A	.lovable/reports/brief106/focused/IndexSection.window.test.tsx.json
A	.lovable/reports/brief106/focused/LockedCard.test.ts.exit
A	.lovable/reports/brief106/focused/LockedCard.test.ts.json
A	.lovable/reports/brief106/focused/PersonalBestsSection.tap.test.tsx.exit
A	.lovable/reports/brief106/focused/PersonalBestsSection.tap.test.tsx.json
A	.lovable/reports/brief106/focused/RoundsThatCountSection.pairing.test.tsx.exit
A	.lovable/reports/brief106/focused/RoundsThatCountSection.pairing.test.tsx.json
A	.lovable/reports/brief106/focused/accountGlance.test.tsx.exit
A	.lovable/reports/brief106/focused/accountGlance.test.tsx.json
A	.lovable/reports/brief106/focused/accountGlanceWiring.test.tsx.exit
A	.lovable/reports/brief106/focused/accountGlanceWiring.test.tsx.json
A	.lovable/reports/brief106/focused/ageingOut.test.ts.exit
A	.lovable/reports/brief106/focused/ageingOut.test.ts.json
A	.lovable/reports/brief106/focused/coursePlay.test.ts.exit
A	.lovable/reports/brief106/focused/coursePlay.test.ts.json
A	.lovable/reports/brief106/focused/handicapMath.test.ts.exit
A	.lovable/reports/brief106/focused/handicapMath.test.ts.json
A	.lovable/reports/brief106/focused/proStatusSurfaceCoverage.test.tsx.exit
A	.lovable/reports/brief106/focused/proStatusSurfaceCoverage.test.tsx.json
A	.lovable/reports/brief106/focused/profile106-approved.exit
A	.lovable/reports/brief106/focused/profile106-approved.json
A	.lovable/reports/brief106/focused/profile106.exit
A	.lovable/reports/brief106/focused/profile106.json
A	.lovable/reports/brief106/focused/strokesGo.test.ts.exit
A	.lovable/reports/brief106/focused/strokesGo.test.ts.json
A	.lovable/reports/brief106/mock106_profile_handicap.html
A	.lovable/reports/brief106/report.md
A	.lovable/reports/brief106/screenshots/plus-ladder.png
A	.lovable/reports/brief106/screenshots/preview-320.png
A	.lovable/reports/brief106/screenshots/preview-390.png
M	roadmap.md
M	src/components/profile/handicap/whs/HandicapDashboard.tsx
M	src/components/profile/handicap/whs/WhsHandicapTab.tsx
A	src/components/profile/handicap/whs/handicapTab106Rules.ts
A	src/components/profile/handicap/whs/profileHandicap106.css
D	src/components/profile/handicap/whs/sections/AgeingOutSection.tsx
M	src/components/profile/handicap/whs/sections/HandicapFooter.tsx
M	src/components/profile/handicap/whs/sections/HolesSection.tsx
M	src/components/profile/handicap/whs/sections/IndexSection.tsx
M	src/components/profile/handicap/whs/sections/LockedCard.tsx
M	src/components/profile/handicap/whs/sections/NotConnectedSection.tsx
M	src/components/profile/handicap/whs/sections/PersonalBestsSection.tsx
M	src/components/profile/handicap/whs/sections/RoundsThatCountSection.tsx
A	src/components/profile/handicap/whs/sections/WhatsNextSection.tsx
D	src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.gutter.test.tsx
D	src/components/profile/handicap/whs/sections/__tests__/AgeingOutSection.title.test.tsx
M	src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx
M	src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx
D	src/test/eyebrowAgeingOwnership.test.tsx
A	src/test/profile106.test.tsx
A	.lovable/reports/brief106/combined-suite/case-name-reconciliation.json
A	.lovable/reports/brief106/combined-suite/reconciliation.csv
A	.lovable/reports/brief106/combined-suite/summary.json
```
