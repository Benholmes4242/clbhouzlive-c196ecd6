# Brief 227 — verification report

Latest follow-up: Ben's 16:17 UTC first-paint ruling is complete and verified. Profile/status reads start together, hero readiness waits for settlement or 800ms from profile readiness, and the first-paint status choice never changes that visit. No reserved height or status placeholder. Final full suite: **15,876 / 1,206 / 0 failing**, +15 checks in statusHeroReady.test.tsx against the 15,861 / 1,205 baseline below. The first-paint report contains its full command, authorised existing assertion edit, all 15 added case names, eight measured browser scenarios, review fixes and limits: `status-first-paint/report.md`. Nothing further was deployed or published.

## Suite

Command: `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/q227-final/shardN.json`, N = 1, 2, 3, 4, sequentially. Every JSON was committed alone before the next quarter started. The after-setup directory preserves the earlier 15,858-check passing run before review corrections.

Before (Brief 226): **15,785 checks / 1,204 files / 0 failing**. Final after review corrections: **15,861 checks / 1,205 files / 0 failing**. Quarters: 3,785 + 3,849 + 4,144 + 4,083. All 15,861 assertion results passed; no unhandled-error section was found in the four logs. Build entry 20 Dec 16:14:50 UTC: `build OK`.

Count delta +76 = 76 new honoursPhase3 cases + 3 routing parity cases + 1 generated status-folder weight check − 4 authorised weekly digest cases. File delta +1 = honoursPhase3.test.tsx. No existing case renamed. profile106 stays 52 cases; all test bodies are byte-for-byte unchanged after its authorised setup correction. All 1,204 previous files remain in the final suite; only the four named files below change counts.

## Changed test inventory

### src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts (83 → 86)

- Added: `notifRoute parity with activityLinks 'status_earned' resolves identically in both routers`

- Added: `notifRoute parity with activityLinks 'status_risk' resolves identically in both routers`

- Added: `notifRoute parity with activityLinks 'friend_status_top1' resolves identically in both routers`

### src/test/honoursPhase3.test.tsx (0 → 76)

- Added: `Brief 227 §2 the status plate top1 is the gold plate reading 1%`

- Added: `Brief 227 §2 the status plate top5 is the silver plate reading 5%`

- Added: `Brief 227 §2 the status plate top10 is the bronze plate reading 10%`

- Added: `Brief 227 §2 the status plate has the three sizes of the mock: 16, 20 and the 34px earned plate`

- Added: `Brief 227 §2 the status plate is its own component: the PRO/AM plate files are not touched or imported`

- Added: `Brief 227 §1 the reads are keyed as the brief states`

- Added: `Brief 227 §1 the reads a failed read renders nothing and never throws`

- Added: `Brief 227 §3 the hero line holdsTier: shown only for a visible, ranked member with a tier`

- Added: `Brief 227 §3 the hero line draws the small plate, the sentence and the 14px chevron, and opens on press`

- Added: `Brief 227 §3 the hero line names the men pool`

- Added: `Brief 227 §3 the hero line names the women pool`

- Added: `Brief 227 §3 the hero line names the members pool`

- Added: `Brief 227 §3 the hero line the profile page gates it: golfers only, nothing while loading or with no tier, the same for owner and visitor`

- Added: `Brief 227 §4 the status sheet someone else: the large plate, "Top 5%", their sentence, and a ghost Close`

- Added: `Brief 227 §4 the status sheet men read as "him"`

- Added: `Brief 227 §4 the status sheet women read as "her"`

- Added: `Brief 227 §4 the status sheet members read as "them"`

- Added: `Brief 227 §4 the status sheet your own: "You're Top 5%", your index as your own figure, and a solid See your next line`

- Added: `Brief 227 §4 the status sheet the ladder has three rows with their lines, and only top1 is lit when held`

- Added: `Brief 227 §4 the status sheet the ladder has three rows with their lines, and only top5 is lit when held`

- Added: `Brief 227 §4 the status sheet the ladder has three rows with their lines, and only top10 is lit when held`

- Added: `Brief 227 §4 the status sheet the page sends See your next line to the Handicap tab link`

- Added: `Brief 227 §5 Your next line precedence: (a) pool not live, then (b) at risk, then (c) top 1%, then (d) chasing, then (e) not in`

- Added: `Brief 227 §5 Your next line (f) not ranked, not visible, a visitor payload or no payload: no card`

- Added: `Brief 227 §5 Your next line (g) loading: the shell with the mock's five blocks, under the kicker`

- Added: `Brief 227 §5 Your next line (a) women under the minimum: no plate, the count, the bar and the ordinal of the minimum`

- Added: `Brief 227 §5 Your next line (b) at risk: the held tier's edge, the margin "inside the line", no scale`

- Added: `Brief 227 §5 Your next line (b) top1 at risk takes its own tone`

- Added: `Brief 227 §5 Your next line (b) top5 at risk takes its own tone`

- Added: `Brief 227 §5 Your next line (c) top 1% at rank 1: gold plate, "clear of 2nd", next best and the month it was taken`

- Added: `Brief 227 §5 Your next line (c) top 1% not at rank 1: "inside the line" and the at-risk wording, without the edge`

- Added: `Brief 227 §5 Your next line (d) chasing: the held plate, the gap "to go", both ticks labelled, and the you dot placed by index`

- Added: `Brief 227 §5 Your next line (d) the scale is proportional between the two lines and clamped to 8%–92%`

- Added: `Brief 227 §5 Your next line (e) not in yet: the dimmed 10% plate, both ticks with only the right one labelled, and the you dot fixed at 30%`

- Added: `Brief 227 §5 Your next line (e) the dot stays at 30% whatever the gap, while (d) still moves with the index`

- Added: `Brief 227 §5 Your next line a distance is one decimal and never signed`

- Added: `Brief 227 §5 Your next line records status_next_line_viewed with state a`

- Added: `Brief 227 §5 Your next line records status_next_line_viewed with state b`

- Added: `Brief 227 §5 Your next line records status_next_line_viewed with state c`

- Added: `Brief 227 §5 Your next line records status_next_line_viewed with state d`

- Added: `Brief 227 §5 Your next line records status_next_line_viewed with state e`

- Added: `Brief 227 §5 Your next line sits on the owner's Handicap tab only, directly under the index section`

- Added: `Brief 227 §5 Your next line the deep link switches to the Handicap tab, scrolls to the card and strips itself, on your own profile only`

- Added: `Brief 227 §6 the earned moment orders status events best tier first`

- Added: `Brief 227 §6 the earned moment shows the sheet of mock part 11 and marks it seen as it is shown`

- Added: `Brief 227 §6 the earned moment status comes before honours, best first, one at a time`

- Added: `Brief 227 §6 the earned moment an honour never overtakes a status read that is still on its way`

- Added: `Brief 227 §6 the earned moment a failed status read does not hold the honours back`

- Added: `Brief 227 §6 the earned moment waits while something else is open, and marks nothing seen until it shows`

- Added: `Brief 227 §6 the earned moment Share sends the profile link with the status sentence`

- Added: `Brief 227 §6 the earned moment rows that are not status events are ignored`

- Added: `Brief 227 §7 the Activity rows and their routes status_earned: the large plate in the 40px slot, title and message as sent, and the tap to Your next line`

- Added: `Brief 227 §7 the Activity rows and their routes status_risk: the held tier's plate and the same destination`

- Added: `Brief 227 §7 the Activity rows and their routes friend_status_top1: the friend's avatar, no plate, and the tap to that friend's profile`

- Added: `Brief 227 §7 the Activity rows and their routes resolve to the plate or the actor, never a crown tile`

- Added: `Brief 227 §7 the Activity rows and their routes status_earned is not a crown type, never folds and is not retired`

- Added: `Brief 227 §7 the Activity rows and their routes status_risk is not a crown type, never folds and is not retired`

- Added: `Brief 227 §7 the Activity rows and their routes friend_status_top1 is not a crown type, never folds and is not retired`

- Added: `Brief 227 §7 the Activity rows and their routes status_earned routes the same in the app and on a push tap`

- Added: `Brief 227 §7 the Activity rows and their routes status_risk routes the same in the app and on a push tap`

- Added: `Brief 227 §7 the Activity rows and their routes friend_status_top1 routes the same in the app and on a push tap` (2 parameter rows)

- Added: `Brief 227 §7 the Activity rows and their routes a friend row with nobody to open is inert in the app and lands on Activity from a push`

- Added: `Brief 227 §7 the Activity rows and their routes the three types sit in the gamification settings group and nowhere else`

- Added: `Brief 227 guards amber is one class, used only on the viewing member's own figures`

- Added: `Brief 227 guards nothing a visitor is shown carries amber`

- Added: `Brief 227 guards every tappable is a Pressable, and nothing scales when pressed`

- Added: `Brief 227 guards font weights are 400, 500, 600 or 700 only`

- Added: `Brief 227 guards nothing can overflow at 320px: every row shrinks and every text cell wraps inside its box`

- Added: `Brief 227 guards the events are the seven the brief names`

- Added: `Brief 227 guards no tier line is written down in the app`

- Added: `Brief 227 §9 the Stage B leftovers the weekly digest is gone from the dispatcher and the push copy`

- Added: `Brief 227 §9 the Stage B leftovers the two files are deleted and the two job descriptions reworded`

### src/test/pushTitleLength.test.ts (14 → 10)

- Removed: `push title length digest crown under threat: title fits and body names in full`. Assertion: `expect(copy.title.length).toBeLessThanOrEqual(P.PUSH_TITLE_MAX); for (const n of names) expect(copy.body).toContain(n);`. Reason: Brief 227 explicitly retires the weekly digest templates and authorises these case removals.

- Removed: `push title length digest crown lost: title fits and body names in full`. Assertion: `expect(copy.title.length).toBeLessThanOrEqual(P.PUSH_TITLE_MAX); for (const n of names) expect(copy.body).toContain(n);`. Reason: Brief 227 explicitly retires the weekly digest templates and authorises these case removals.

- Removed: `push title length digest rival: title fits and body names in full`. Assertion: `expect(copy.title.length).toBeLessThanOrEqual(P.PUSH_TITLE_MAX); for (const n of names) expect(copy.body).toContain(n);`. Reason: Brief 227 explicitly retires the weekly digest templates and authorises these case removals.

- Removed: `push title length digest active week: title fits and body names in full`. Assertion: `expect(copy.title.length).toBeLessThanOrEqual(P.PUSH_TITLE_MAX); for (const n of names) expect(copy.body).toContain(n);`. Reason: Brief 227 explicitly retires the weekly digest templates and authorises these case removals.

### src/test/weightCanonSweep.test.ts (178 → 179)

- Added: `Weight canon in completed app-wide scopes src/features/status uses only 400, 500, 600 and 700 in all five forms`

## Setup-only correction

Other authorised existing assertion edit: honoursPhase1.test.tsx, `the gamification category holds exactly the six types, under its new name`, retains its name and its full `.toEqual` object, adding only `status_earned`, `status_risk`, `friend_status_top1` to the existing seven-element `types` list. Reason: Brief 227 §7/§10 explicitly adds them to this category. No other category assertion or case count changed; the old "six types" case name was deliberately not silently renamed.

Ben authorised a fresh real QueryClientProvider per mount in profile106.test.tsx plus an isolated null get_member_status response. No app code was changed for the test failure. The focused command `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run src/test/profile106.test.tsx --maxWorkers=2` passed 52/52. The full restarted quarter 3 also passed all 52. Historical failed evidence remains in s3.json and stop.md.

## Hero height and signed-off rulings

Historical browser evidence before Ben's first-paint ruling at 390px: hero section 290.390625px without status → 310.296875px with status (+19.90625px); identity 56px → 75.90625px. At 320px: section 290.390625px → 324.46875px (+34.078125px); identity 56px → 90.078125px, line wraps to 32.5px. That earlier version did not meet no-jump. The first-paint follow-up above replaces late insertion with bounded readiness and a frozen status snapshot, not a height reservation. The final real-band fixture measured 410.53125px with/390.625px without at 390px and 406.0625px with/388.234375px without at 320px; every scenario stayed at its own first-paint height, change 0px. Different fixture glass/content makes those heights non-comparable to the old fixture. Line placement, both not-in-yet ticks and the fixed 30% dot remain as ruled; chasing retains proportional 8%–92% positioning.

## Part-by-part visual self-check

Checks used example responses in a temporary harness, not a live signed-in profile. Existing recorded outputs under /tmp/browser/b227 were read during final reporting; the harness was removed before commits. No horizontal overflow or browser errors were recorded at 390px or 320px.

- Parts 1–2: hero with/without line and long members wording rendered; geometry mismatch is the growth reported above. Existing hero canon was retained.

- Parts 3–4: visitor and own sheets rendered and settled fully within both viewports; no off-screen elements in the sheet check.

- Parts 5–9: next-line states a–e rendered at both widths; both ticks and fixed state-e dot follow Ben’s ruling. State-f absence and state precedence are covered by tests.

- Part 10: loading card measured 133px at both widths; no overflow.

- Part 11: earned sheet rendered and settled within both viewports; tests cover ordering, marking seen on show and open-sheet waiting.

- Part 12: status Activity plate row and fallback examples rendered; parity tests cover all three notification types. Measured plate heights were 16/20/34px.

## Deployment and limitations

process-push-queue and gam-notifications-dispatcher deployed successfully after all four quarters passed. Submitted source hashes: process-push-queue `7a09fc0ed0271ef0bd52b96635622e3fc75c100b6c9eb3a5136f929fcfa23692`; gam-notifications-dispatcher `90c3afbe26939ec7edf8e17789e475e62d949ed0720963b1eb7edcc3fb20b23e`. No live push delivery was exercised.

No SQL, migration or publication. Live signed-in status reads, mark-seen persistence and native sharing remain unverified.

## Independent review corrections

The independent review found two medium issues: cached resume could deliver an honour while status was still refetching, and the profile tab settling hook could override the status-card destination. HonourEarnedGate now waits for both initial pending and active fetching to finish before selecting an honour; a failed status read still releases honours, and existing displayed sheets are not interrupted. ProfilePageV2 retains status-card scroll ownership for that mount, including after consuming the status parameter; ordinary tab arrivals retain their existing hook and user-input cancellation.

Three new regressions (no existing case edited): `a cached resume waits for the status refresh before honours (status fails: false)`, the same case with `true`, and `status arrival retains exclusive scrolling after its parameter is consumed, while ordinary tab arrivals still scroll`. Focused honoursPhase3 (76), honoursPhase2 (94) and profile106 (52): 222/222 passed. Final fresh four-quarter run after both fixes: 15,861 / 1,205, all passed. Latest build entry 16:14:50 UTC says `build OK`. The review's two retained findings are corrected; it listed no unreviewed files. No second review was required.

## Files added, changed or deleted (against Brief 226)

- A: `.lovable/reports/brief227/after-setup/s1.json`

- A: `.lovable/reports/brief227/after-setup/s2.json`

- A: `.lovable/reports/brief227/after-setup/s3.json`

- A: `.lovable/reports/brief227/after-setup/s4.json`

- A: `.lovable/reports/brief227/s1.json`

- A: `.lovable/reports/brief227/s2.json`

- A: `.lovable/reports/brief227/s3.json`

- A: `.lovable/reports/brief227/stop.md`

- M: `roadmap.md`

- M: `src/components/profile/handicap/whs/HandicapDashboard.tsx`

- M: `src/components/profile/hero/ProfileCoverBand.tsx`

- M: `src/components/profile/hero/ProfileHero.tsx`

- M: `src/features/activity-v2/components/LedgerRow.tsx`

- M: `src/features/activity-v2/components/ledgerKinds.tsx`

- M: `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts`

- M: `src/features/activity-v2/utils/activityLinks.ts`

- M: `src/features/admin/components/health/jobNames.ts`

- M: `src/features/honours/HonourEarnedGate.tsx`

- A: `src/features/honours/StatusPlate.tsx`

- A: `src/features/honours/statusPlate.css`

- A: `src/features/honours/statusTypes.ts`

- A: `src/features/honours/useStatus.ts`

- A: `src/features/status/StatusEarnedSheet.tsx`

- A: `src/features/status/StatusLine.tsx`

- A: `src/features/status/StatusSheet.tsx`

- A: `src/features/status/YourNextLine.tsx`

- A: `src/features/status/status.css`

- A: `src/features/status/statusRules.ts`

- M: `src/integrations/supabase/types.ts`

- D: `src/lib/gam/seasonClock.ts`

- M: `src/lib/notifications/notificationCategories.ts`

- M: `src/pages/ProfilePageV2.tsx`

- M: `src/test/honoursPhase1.test.tsx`

- A: `src/test/honoursPhase3.test.tsx`

- M: `src/test/profile106.test.tsx`

- M: `src/test/pushTitleLength.test.ts`

- M: `supabase/functions/_shared/notifRoute.ts`

- M: `supabase/functions/_shared/pushCopy.ts`

- D: `supabase/functions/gam-evaluator/legendTitleTrigger_test.ts`

- M: `supabase/functions/gam-notifications-dispatcher/index.ts`

- Added: `.lovable/reports/brief227/report.md` (this report).

- Added: `.lovable/reports/brief227/final/s1.json`, `s2.json`, `s3.json`, `s4.json`, separately committed final verification evidence.
