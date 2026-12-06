# Brief 109 — stopped implementation report

## Status

The requested app changes are implemented as a draft. Verification **stopped on the first unexpected existing-test failure**, without a rerun or test edit. Brief 109 is **not complete, not published**, and no functions were deployed. No SQL or migration was written, changed or run; no generated types, feed_config, notification settings or stored records were changed by this work.

## SQL contract used

Ben reported **BRIEF 109 SQL OK**. Built against the supplied contract, without re-deriving database definitions:

- Personal/business `coach_results_public` defaults true; named golfers expose `link_id`; golfer results expose `results_public`.
- `set_coach_results_public(p_public, p_business_id?)` returns `{ results_public }`; teaching pros omit the business argument and business teams pass their business id.
- `remove_coach_golfer(p_link_id)` returns `{ status: 'ended', link_id }`. Server owns permissions, idempotence, ending today, retaining historic contributions, no notification, and subsequent renaming eligibility.
- Hidden visitor result reads return `{ hidden: true }`; own/team readers retain their full figures.

The last full-run baseline is **12,003 tests / 1,057 files**, Brief 108 report commit `79097efdaf`. Intervening commit `261c2ae098` changed generated schema types only (+60 lines); it changed no test inventory. This work left those generated types untouched.

## Implemented, in brief order

1. Owner/team visibility switch after Only you see names and before Add a golfer. Native button with role switch and aria-checked; immediate flip, correct pro/business arguments, failure rollback/error toast, target-prefix result/golfer invalidation. Value comes from `get_coach_golfers.results_public`; malformed values do not render a switch. Visibility requires active/named confirmed golfers or a false setting. Own hidden lead changes while owner results, golfer lists and requests remain.
2. Hidden visitor guard at the shared measured/title/lead helpers, hero tile rules, business strip and business result rendering. Hidden payloads cannot display aggregate figures/chart, including if malformed payloads also carry counts. Existing pending/invited viewer cards and confirmed viewer own-progress card remain independent.
3. Your golfers and See all rows are native buttons opening the same CoachGolferSheet, not navigating immediately. The sheet has View profile and Remove actions, replaces its contents for confirmation, calls the remove RPC only with a valid link id, closes/toasts after valid success, and invalidates both coach prefixes (including the hero read) plus the removed golfer's member/own coach caches. Failure retains confirmation. See all closes before opening the action sheet, avoiding nested opens.
4. Signed-off controls/sheet geometry, copy and colours are scoped to new classes and semantic global tokens. Frozen Brief 108 cards, heads, graphs and other control styles remain. New press feedback is opacity only; no guard KNOWN additions. The new sheet uses the existing named panel surface, 24px top radius and standard grabber. Mock's avatar size/radius is retained with the canonical traced hairline.

New mutations live in `requestHooks.ts`, through existing `coachRpc`; `hooks.ts` and its mocks are unchanged. New RPC successes are normalized: malformed data is not treated as a successful action. No local recomputation of historical totals or notification creation.

## Unexpected failure — STOP

Command:

```text
bunx vitest run src/test/cb116NameCoach.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief109/focused/cb116NameCoach.json
```

File/line: **src/test/cb116NameCoach.test.tsx:78:619**

Test: **CB116 coach naming > team confirmed list opens golfer without progress or anonymous remainder**

Exact runner error:

```text
Error: expect(element).toHaveTextContent()

Expected element to have text content:
  /profile/g1
Received:
  /
 ❯ src/test/cb116NameCoach.test.tsx:78:619
```

Existing assertion: `expect(el('[data-location]')).toHaveTextContent('/profile/g1')` immediately after clicking `[data-coach-golfer=g1]`.

Cause: Brief 109 explicitly changes the first row tap to open CoachGolferSheet; View profile inside that sheet now owns the existing navigation. The unchanged test still expects immediate navigation. The preview staying at `/` in this test is the new specified first-tap behavior.

**Proposed change, not applied:** authorise only this case: add `link_id` to its named-golfer fixture, assert that the first tap opens the golfer action sheet and leaves the route unchanged, click View profile, then retain the existing `/profile/g1` route assertion and all no-progress/no-anonymous-remainder assertions. Keep the title and all 44 cases. No app fallback to immediate navigation is proposed because it would contradict the signed-off brief/mock. No other existing test edit is proposed or performed.

Stopped immediately after the failed file finished. No further focused files, full-suite shards, reruns or additional app changes were made after the stop.

## Tests executed — each file on its own

Every command used `bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=<evidence>`.

| File | Executed | Passed | Failed | Evidence |
|---|---:|---:|---:|---|
| `src/test/coach109.test.tsx` | 52 | 52 | 0 | `coach109.json` / `coach109.log` |
| `src/test/coach108.test.tsx` | 67 | 67 | 0 | `focused/coach108.json` / `.log` |
| `src/test/cb116NameCoach.test.tsx` (unchanged) | 44 | 43 | 1 | `focused/cb116NameCoach.json` / `.log` |
| **3 files** | **163** | **162** | **1** | |

Complete failing runner output is also retained in `stop.txt`. Latest preview build read after the stopped run: **build OK, 2026-12-06T08:12:13Z**.

No existing test file was edited, deleted or renamed. New `coach109.test.tsx` contributes **52 tests / +1 file**. Expected eventual full scope: **12,055 tests / 1,058 files**, exactly **+52/+1** against **12,003/1,057**, all baseline files expected unchanged. This is **not a passed full-suite total**. Actual after-shards do not exist because verification stopped. `before-manifest.json`, `expected-after-manifest.json` and `expected-per-file-reconciliation.csv` identify every file and the sole expected delta by name.

## Preview screenshots and verification limits

Requested 320px and 390px captures are saved at `screenshots/preview-320.png` and `screenshots/preview-390.png` and were visually inspected. Both fresh browser contexts opened `/profile/trickyd3` and redirected to `/auth`, with zero coach controls. The captures show the sign-in screen only, not proof of coach-control appearance or flow.

Signed-in access attempt was unavailable:

```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it
```

Therefore signed-in switch/removal operation, full 320/390 control layout/focus/press parity and live-server readback are **unverified**. No credentials were requested, no guest/test account was minted, and no real golfer was removed or setting changed for browser verification.

## Files added/changed

Added:
- `src/features/coach/CoachGolferSheet.tsx`
- `src/test/coach109.test.tsx`

Changed:
- `src/features/coach/CoachingSection.tsx`
- `src/features/coach/contracts.ts`
- `src/features/coach/requestHooks.ts`
- `src/features/coach/coaching108Rules.ts`
- `src/features/coach/coach.css`
- `src/features/coach/BusinessCoachCards.tsx`
- `src/components/profile/hero/ProfileHero.tsx`
- `src/lib/profile/profile98Rules.ts`
- `src/index.css` (new scoped semantic colour tokens only)
- `roadmap.md`

Archived source brief/mock and evidence/report: `.lovable/reports/brief109/`.

## Remaining work

- Await Ben's ruling on the single unchanged cb116 case above; resume only after authorisation.
- Remaining named focused files and every other coach importer, then four sequential full-suite JSON shards with evidence committed per shard and actual every-file reconciliation.
- Signed-in controls/device/live readback checks remain unavailable here.
- No publish or deployment.

## Authorised cb116 ruling — 6 December 08:19 UTC

The only authorised existing test edit is the case `team confirmed list opens golfer without progress or anonymous remainder` in `src/test/cb116NameCoach.test.tsx:78`. The case retains both `toBeNull` checks, its name, and the exact `/profile/g1` route assertion. Only its own fixture gains `link_id:'l1'`; navigation is checked one tap later using the sheet’s View profile action. File count remains 44 tests. App row markers `data-coach-golfer-view` and `data-coach-golfer-remove` were added before editing the test. No other existing test edit is authorised or made.

Before:
```tsx
 it('team confirmed list opens golfer without progress or anonymous remainder', async () => { state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[{user_id:'g1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); expect(document.querySelector('[data-coach-more]')).toBeNull(); click('[data-coach-golfer=g1]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
```
After:
```tsx
 it('team confirmed list opens golfer without progress or anonymous remainder', async () => { state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[{user_id:'g1',link_id:'l1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); expect(document.querySelector('[data-coach-more]')).toBeNull(); click('[data-coach-golfer=g1]'); await waitFor(() => el('[data-coach-golfer-sheet]')); click('[data-coach-golfer-view]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
```

Verification resumed; historical stop evidence above is retained.

## Resumed focused verification

All 29 files passed individually, 616/616 tests (JSON files `focused/*-resumed.json` and `focused/cb116NameCoach-authorised.json` are authoritative; totals will be checked in final reconciliation). The cb116 file passed 44/44. No further existing test changes. Full sequential shards follow.
