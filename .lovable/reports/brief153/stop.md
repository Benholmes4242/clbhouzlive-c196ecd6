# Brief 153 — STOP

## Status
Presentation and visit-order changes implemented, but not accepted as complete. The first focused run has 19 tests: 17 passed, 2 failed. Stopped at the first unexpected failures; no rerun, no assertion relaxation, no related run or shards.

Command: `bunx vitest run src/test/glanceAccountRail153.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief153-new.json` (shell output redirected to /tmp/brief153-new.log). Result retained as focused.json.

## Errors (the tool's words)

### Brief 153 connected glance last-round rule counter=true first=true

```text
AssertionError: expected 'Your last round on 3 Dec counts towar…' to be 'Your first round on 3 Dec counts towa…' // Object.is equality
    at /dev-server/src/test/glanceAccountRail153.test.tsx:95:31
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:861:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

### Brief 153 connected glance last-round rule counter=false first=true

```text
AssertionError: expected true to be false // Object.is equality
    at /dev-server/src/test/glanceAccountRail153.test.tsx:97:64
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:861:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

## Cause and proposed ruling (not applied)
The new tests supply one real history observation for the first-round cases. `src/lib/whs/indexWindow.ts:56` appends a synthetic trailing point at now. Therefore IndexGlance's preserved `chartPoints.length >= 2` gate shows a chart for one real observation. The new last-round sentence uses that same gate, so it says "last" rather than "first". Both failures arise from this gate, not the ordering or account changes.

Recommend authorising an IndexGlance-only eligibility gate based on at least two valid real observations (not synthetic window edges), used consistently for chart visibility, window move visibility and the first-round sentence. Leave IndexWindowChart and indexWindow untouched. Keep the failing assertions unchanged. No fix applied after the failure.

## Changes per file
- src/features/chrome-v2/IndexGlance.tsx: 11px eyebrow, 40px index with -0.03em tracking, 13px window move, "in" wording, chart margin 16, three equal-column hairline figures band, 19px values and 10px labels, Year low label, last-round date/counter sentence and dot, 44px/15px Open your handicap. Existing adjusted-gross figures and route unchanged.
- src/features/chrome-v2/ConnectGlance.tsx: new title/body, full-width 60px existing dashed chart, equal ghost slots/labels, 52px CTA with 18px top margin, local sentence-case decline overrides. No new reads. Existing hide write/invalidation and route unchanged.
- src/features/chrome-v2/index-glance.css: requested disconnected typography, ghost band, axis and slots; local soft/counting tokens and last-round line/dot styles; shared shell geometry and glass unchanged.
- src/features/chrome-v2/AccountGlance.tsx: Sign out label only.
- src/features/chrome-v2/account-glance.css: admin 11px/0.16em; sign-out 14px/600, no tracking, muted ink, 4px bottom padding. Every account action unchanged.
- src/components/profile/hero/HeroConnectExample.tsx: new actions wrapper containing Hide then Connect; handlers unchanged.
- src/components/profile/overview/profile98.css: 16px/18px tile inset, 17px title/ellipsis, 13.5px copy with 5px margin, right-aligned actions row and requested button geometry. Linked tile rules preserved separately.
- src/features/find-people/railOrder.ts: mulberry32, weighted Efraimidis–Spirakis ordering, last-lead 0.25 weight, nullable module visit seed, per-key try/catch localStorage. Prior leads snapshotted at visit start so slot 1 writes cannot reorder slot 2. Ownership rule recorded in module header per AGENTS.md's local-rule requirement.
- src/features/find-people/WhoToFollowRail.tsx: seeded people/non-club-business order, existing interleave, your_club moved to seeded position 0–3; both slots slice the same deterministic list. Kind rows use the same ordering under their rail key; first-three leads recorded. HIDDEN, railCards, railSlotCards, follow/dismissal paths and refetchType none unchanged.
- src/pages/Clubhouse.tsx: lazy useState initialiser starts the visit before rail children mount; no feed query or configuration change.
- src/test/glanceAccountRail153.test.tsx: 19 new cases, complete Supabase mock and real i18next/MemoryRouter/QueryClient providers; no live database calls through these mocked reads. 17 passed including connected typography/band, counter true/false, absent/null, prior-year date, disconnected title/body/slots/CTA/decline, account confirmation, profile actions, deterministic/seed/penalty/storage/slot-order cases; two first-round cases failed as above.
- roadmap.md: Brief 153 task and verification holds recorded.

## Authorised existing test edits — old → new
No existing test deleted or renamed, and no test counts changed in existing files.

### src/test/islandsNav.test.tsx
- "shows the 90-day headline, the shared chart, five dots and stats without a rule": `expect(dialog.textContent).toContain('▲ 0.2 · 90 days')` → `expect(dialog.textContent).toContain('▲ 0.2 in 90 days')`; §1 changes the separator.
- Same case: `expect(stats?.style.borderTop).toBe('')` → `expect(stats?.style.borderTop).toBe('1px solid var(--glance-rule)')`; §1 now requires the figures-band hairline. Case name retained, not silently renamed.
- "short history names the real span, never 90 days": `expect(dialog.textContent).toContain('▼ 0.5 · 20 days')` → `expect(dialog.textContent).toContain('▼ 0.5 in 20 days')`; span authority unchanged, separator changed.
- "reads the 90-day net from a start of %s": table values `'▼ 1.0 · 90 days'`, `'▲ 1.0 · 90 days'`, `'Level · 90 days'` → `'▼ 1.0 in 90 days'`, `'▲ 1.0 in 90 days'`, `'Level in 90 days'`; §1 wording only, score/tone assertions unchanged.
- "the 90-day headline treats a 0.1 move as a move and zero as level": `expect(glanceNinetyDayText(-0.1).text).toBe('▼ 0.1 · 90 days')`, `expect(glanceNinetyDayText(0.1).text).toBe('▲ 0.1 · 90 days')`, `expect(glanceNinetyDayText(0)).toEqual({ text: 'Level · 90 days', color: 'rgba(248,250,252,0.62)' })` → same assertions with `in` instead of `·`; §1 wording only.

### src/test/accountGlance.test.tsx
- "sign out requires two taps": `screen.getByRole('button', { name: 'SIGN OUT' })` → `screen.getByRole('button', { name: 'Sign out' })`; §3 label case, confirmation checks unchanged.
- "sign out reverts at four seconds": both occurrences of `screen.getByRole('button', { name: 'SIGN OUT' })` → `screen.getByRole('button', { name: 'Sign out' })`; §3 label case, 3999/4000ms and confirmation checks unchanged.

### src/test/accountGlanceWiring.test.tsx
- "second sign-out tap calls the existing logout and closes": `screen.getByRole('button', { name: 'SIGN OUT' })` → `screen.getByRole('button', { name: 'Sign out' })`; §3 label case, logout/close assertions unchanged.

No locale edit: English whsConnect.intro.decline already says "I don't hold an official handicap". The connect screen retains its existing CSS uppercase.

## Counts and verification
Baseline: 13,320 tests / 1,107 files (Brief 152). Projected after: 13,339 / 1,108, solely +19 tests / +1 file from glanceAccountRail153.test.tsx. This is an inventory projection, NOT a passing full-suite result. Existing three edited test files keep their case counts; no other test file changed.

| Run | Tests | Passed | Failed | Files |
|---|---:|---:|---:|---:|
| Focused | 19 | 17 | 2 | 1 |
| Related | Not run — stop | | | |
| s1–s4 | Not run — stop | | | |

Preview build log latest checked: build OK at 2026-12-11T05:58:10Z. No manual build/typecheck run.

Signed-in screenshots frames 1, 4, 5, 8 unavailable: `lovable auth-session --json --self` refused with: "this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it". No guest account created; no request for credentials. These signed-in surfaces and real-user end-to-end flows are unverified.

Frozen mock differences intentionally not adopted: mock uses Geist and 20px glance padding; existing system font and 16px GlanceShell padding retained. The mock's illustrative chart is not substituted for IndexWindowChart. Glass, anchors, routes and frozen account/follow-card presentation retained.

No SQL, migrations, feed_config, get_suggested_feed_v3, KNOWN guard list, publishing or server deployment changes.
