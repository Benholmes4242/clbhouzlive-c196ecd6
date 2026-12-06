# Brief 109 — coach controls final report

## Status

Brief 109 app implementation and automated verification are complete. **Nothing was published and no functions were deployed.** No SQL or migration was written, changed or run. Generated Supabase types, `feed_config`, notification settings and stored records were not changed by this work.

Signed-in live-server operation and full 320px/390px device acceptance remain unverified because this environment could not mint a session for the user-managed Supabase backend. The saved preview captures show the signed-out screen only; they are not visual acceptance of the coach controls.

## SQL contract used

Ben reported **BRIEF 109 SQL OK**. The app was built against the supplied contract without re-deriving database definitions:

- Personal/business `coach_results_public` defaults true; named golfers expose `link_id`; golfer results expose `results_public`.
- `set_coach_results_public(p_public, p_business_id?)` returns `{ results_public }`; teaching pros omit the business argument and business teams pass their business id.
- `remove_coach_golfer(p_link_id)` returns `{ status: 'ended', link_id }`. The server owns permissions, idempotence, ending today, retaining historic contributions, sending no notification and subsequent renaming eligibility.
- Hidden visitor result reads return `{ hidden: true }`; own/team readers retain their full figures.

## Implemented, in brief order

1. **Results visibility switch.** Placed after “Only you see names…” and before Add a golfer on teaching-pro and business-team owner surfaces. It uses a native `button` with `role="switch"` and `aria-checked`, flips immediately, sends the correct pro/business payload, rolls back with the established error toast on failure, and invalidates the target's result/golfer prefixes on success. Its value comes from `get_coach_golfers.results_public`; malformed values produce no switch. It appears with at least one confirmed/named golfer or when the setting is false. Hiding changes the owner lead while preserving owner results, golfers and requests.
2. **Hidden visitor protection.** Shared title/lead/measurement rules, hero tiles, business strip and business result rendering all honour `hidden: true`. Hidden payloads expose no aggregate figures or chart, even if malformed data also includes counts. Standard Posts / Played / Rated tiles remain. Waiting and invitation cards still render, and a confirmed golfer keeps their own-progress card without the aggregate results card. Business visitors render no coaching-results section.
3. **Shared golfer action sheet.** Your golfers and See all rows are native buttons opening `CoachGolferSheet`; the first tap no longer navigates. View profile owns navigation. Remove replaces the sheet contents with the signed-off confirmation, calls `remove_coach_golfer` only with a valid link id, closes and toasts after a valid success, and invalidates both coach prefixes plus the removed golfer's member/own coach caches. Failure leaves the confirmation open and shows the error toast. See all closes before the action sheet opens, so sheets do not nest.
4. **Signed-off presentation.** New scoped classes implement the mock's switch, sheet, confirmation, typography, spacing, colours, 44px avatar and canonical traced hairline. The sheet uses the existing panel surface, 24px top radius and standard grabber. New controls use opacity-only press feedback; no size transform and no `buttonBaseClassGuard` KNOWN additions. Frozen Brief 108 cards, graphs and sibling controls were not restyled.
5. **RPC safety.** New writes live in `requestHooks.ts` through canonical `coachRpc`; established `hooks.ts` mocks remain compatible. Malformed success payloads are not treated as successful visibility/removal actions. Historical totals are never recomputed locally and no notification is created.

## Files added and changed

Added:
- `src/features/coach/CoachGolferSheet.tsx`
- `src/test/coach109.test.tsx` — 52 tests

Changed:
- `src/features/coach/CoachingSection.tsx`
- `src/features/coach/contracts.ts`
- `src/features/coach/requestHooks.ts`
- `src/features/coach/coaching108Rules.ts`
- `src/features/coach/coach.css`
- `src/features/coach/BusinessCoachCards.tsx`
- `src/components/profile/hero/ProfileHero.tsx`
- `src/lib/profile/profile98Rules.ts`
- `src/index.css` — scoped semantic colour tokens only
- `src/test/cb116NameCoach.test.tsx` — one authorised case only, still 44 tests
- `roadmap.md`

Archived brief, signed-off mock, screenshots and evidence: `.lovable/reports/brief109/`.

## Existing-test stop and the one authorised edit

The initial unchanged run stopped at:

- File/line: `src/test/cb116NameCoach.test.tsx:78:619`
- Test: `CB116 coach naming > team confirmed list opens golfer without progress or anonymous remainder`
- Exact error:

```text
Error: expect(element).toHaveTextContent()
Expected element to have text content:
  /profile/g1
Received:
  /
 ❯ src/test/cb116NameCoach.test.tsx:78:619
```

Cause: Brief 109 intentionally moves navigation from the first golfer-row tap to View profile in the new sheet. Ben authorised changing only this case and adding the two app row markers first. The test name, both `toBeNull` checks, exact `/profile/g1` assertion and all 44 cases remain.

Before:

```tsx
 it('team confirmed list opens golfer without progress or anonymous remainder', async () => { state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[{user_id:'g1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); expect(document.querySelector('[data-coach-more]')).toBeNull(); click('[data-coach-golfer=g1]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
```

After:

```tsx
 it('team confirmed list opens golfer without progress or anonymous remainder', async () => { state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[{user_id:'g1',link_id:'l1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); expect(document.querySelector('[data-coach-more]')).toBeNull(); click('[data-coach-golfer=g1]'); await waitFor(() => el('[data-coach-golfer-sheet]')); click('[data-coach-golfer-view]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
```

The only app markers added for this ruling were `data-coach-golfer-view` and `data-coach-golfer-remove`. The authorised change was committed in `2c7fd4508d`; `cb116NameCoach` then passed **44/44**. No other existing test was edited, deleted or renamed.

## Focused verification — every file run on its own

Commands used `bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=<evidence>`. The 29 authoritative resumed JSON reports total **515/515 passing, zero failures**. The draft report's provisional 616 total was an arithmetic error; `focused-summary.json` and `focused-summary.csv` are calculated directly from the JSON files.

| File | Passed |
|---|---:|
| `brief59EditProfile.test.tsx` | 16/16 |
| `brief60CoachPros.test.tsx` | 8/8 |
| `brief62CoachRowMedia.test.tsx` | 7/7 |
| `buttonBaseClassGuard.test.ts` | 2/2 |
| `cb112BusinessHero.test.tsx` | 38/38 |
| `cb116NameCoach.test.tsx` | 44/44 |
| `coach108.test.tsx` | 67/67 |
| `coach109.test.tsx` | 52/52 |
| `cr2CreatorProfile.test.tsx` | 13/13 |
| `ep1EditProfile.test.tsx` | 14/14 |
| `ep2EditProfileYou.test.tsx` | 21/21 |
| `ep3EditProfileGolf.test.tsx` | 26/26 |
| `ep52SheetsCropperCoach.test.tsx` | 8/8 |
| `ep5Completion.test.tsx` | 39/39 |
| `fixProfileCompare1.test.tsx` | 6/6 |
| `fixProfileCompare1Close.test.tsx` | 1/1 |
| `heroConnectExample.test.tsx` | 16/16 |
| `heroConnectPanel.test.tsx` | 5/5 |
| `hh3EntryGate.test.tsx` | 3/3 |
| `proLabelCoverage.test.ts` | 73/73 |
| `proOwnerClubs.test.tsx` | 4/4 |
| `proProfileOwnerMenu.test.tsx` | 4/4 |
| `proResultsSwitchPage.test.tsx` | 2/2 |
| `proStatusSurfaceCoverage.test.tsx` | 13/13 |
| `proVerification2Hero.test.tsx` | 2/2 |
| `profile104.test.tsx` | 4/4 |
| `profile98.test.tsx` | 20/20 |
| `profileBioFull.test.tsx` | 6/6 |
| `wagrProfileLinePage.test.tsx` | 1/1 |
| **Total: 29 files** | **515/515** |

## Full suite — four sequential JSON shards

Command form:

```text
bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief109/full-suite/shard-N.json
```

| Shard | Test files | Tests | Failures | Evidence commit |
|---|---:|---:|---:|---|
| 1 | 265 | 2,934/2,934 | 0 | `2b3a3731e3` (JSON; log retained with `a0332bf063`) |
| 2 | 265 | 2,981/2,981 | 0 | `a9f7021804` |
| 3 | 265 | 2,987/2,987 | 0 | `a0332bf063` |
| 4 | 263 | 3,153/3,153 | 0 | `c14c74c301` |
| **Combined** | **1,058** | **12,055/12,055** | **0** | |

Latest preview build read after shard four: **build OK, 2026-12-06T09:19:30Z**. No runtime-error log was present.

## File-by-file reconciliation

Baseline: **12,003 tests / 1,057 files**, from committed Brief 108 report `79097efdaf`. Intervening commit `261c2ae098` changed generated schema types only and no test inventory; Brief 109 left those generated types untouched.

After: **12,055 tests / 1,058 files**. Delta: **+52 tests / +1 file**.

The actual combined manifest was built from every `testResults` entry in all four JSON shards and compared by relative file path with `before-manifest.json`:

- Added: `src/test/coach109.test.tsx`, **0 → 52 tests**.
- Missing baseline files: **none**.
- Changed test counts in baseline files: **none**.
- All other **1,057 files unchanged**, including authorised `cb116NameCoach.test.tsx` at **44 → 44**.

Artifacts:
- `after-manifest.json` — every actual file and test count.
- `per-file-reconciliation.csv` — all 1,058 paths, before/after/delta/status.
- `reconciliation-summary.json` — shard totals, combined totals and every difference.

## Preview captures and remaining acceptance

- `screenshots/preview-320.png`
- `screenshots/preview-390.png`

Both fresh contexts opened `/profile/trickyd3` and redirected to `/auth`; the images show the sign-in screen. Signed-in session minting failed with:

```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it
```

Therefore switch/removal live readback, real golfer removal, full signed-in 320/390 layout/focus parity and two-role browser acceptance remain with Ben. No real setting or golfer was changed during verification.

## Commit trail

- `d0996c808b` — Brief 109 implementation draft and protected-test stop report.
- `2c7fd4508d` — authorised cb116 case change, sheet row markers and focused evidence.
- `2b3a3731e3` — shard 1 JSON evidence.
- `a9f7021804` — shard 2 evidence.
- `a0332bf063` — shard 3 evidence and retained shard 1 log.
- `c14c74c301` — shard 4 evidence.
- Final reconciliation/report commit: reported in chat after commit.

No publish or deployment followed these commits.
