# Brief 227 — status hero first-paint follow-up

## Result and scope

Ben's 20 Dec 16:17 UTC ruling replaces both reserving height and accepting a status insertion after paint. The status read now starts beside useUserProfile, using profileUserId immediately; it does not wait for the returned profile or the pro classification. The existing profile-ready condition is extended by a visit-local status decision. It waits for success, empty or failure, or 800ms from profile readiness. That choice freezes the hero's line for the visit, including through refetches. Timeout paints without the line; a subsequent visit can show it. Nothing in the canonical band geometry changed, and no reservation or status placeholder was added. The existing ProfileSkeleton remains the pre-ready surface.

The independent review found three timing problems introduced by delayed mounting. Ordinary tab scrolling now waits for final heroReady and preserves status-next ownership. Bio measurement reruns after heroReady mounts the bio, keeping the expanded guard. Target transitions increment the visit generation, so A → pending B → A cannot reuse A's previous decision and old timers cannot affect another visit.

## Browser height regression

Command: copy src/test/statusHeroPaint.browser.py into /tmp/browser/status-hero-first-paint/check.py, then run `python3 /tmp/browser/status-hero-first-paint/check.py`. The runner serves a local entry document using the actual dev server's scripts. It intercepts all data reads and uses the production readiness hook, status query and ProfileCoverBand. No signed-in account or live member data was used. All eight scenarios passed and screenshots were inspected. The fixture's profile response is held until the status request starts, proving parallel reads. A ResizeObserver plus explicit before/after measurements assert every measured height equals first paint, not merely that content is frozen. Slow-result scenarios also prove the line can appear on the next visit.

| Width | First paint with line | First paint without line (empty/error/800ms) | Change after result/refetch |
| --- | --- | --- | --- |
| 390px | 410.53125px | 390.625px | 0px in all four scenarios |
| 320px | 406.0625px | 388.234375px | 0px in all four scenarios |

These are controlled canonical-band fixture heights with the displayed name, social row and index glass, not live-profile measurements. They are not numerically comparable to the previous temporary fixture (different glass/content). The states deliberately remain different natural heights; each one never changes after its own first paint. No geometry was reserved or forced equal.

The first browser attempt failed because the fixture's controls were under the canonical photo overhang; only the fixture controls were moved above it. The next attempt caught dev-server WebSocket errors, not app errors; the runner ignores only those tooling messages and redacts token query parameters. No production component was changed for either fixture fault, no test assertion was loosened and no unexpected Vitest failure occurred.

## Focused checks

Command: `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run src/test/statusHeroReady.test.tsx src/test/honoursPhase3.test.tsx src/test/honoursPhase2.test.tsx --maxWorkers=2`.

15 new readiness checks + 76 existing status checks + 94 existing honours checks = 185/185 passed. Latest checked build entry 16:26:31 UTC: build OK.

## Existing test edit (authorised by the changed readiness rule)

src/test/honoursPhase3.test.tsx, `the profile page gates it: golfers only, nothing while loading or with no tier, the same for owner and visitor`: original assertion `expect(page).toContain('const heldStatus = statusShown && holdsTier(memberStatus.data) ? memberStatus.data : null;')` is replaced by `expect(page).toContain('status: statusShown && holdsTier(memberStatus.data) ? memberStatus.data : null,')` and `expect(page).toContain('const heldStatus = statusHero.status;')`. Reason: Ben explicitly requires the live read to be frozen at first paint; the existing eligibility assertion and all other assertions remain. This case is not renamed, removed or added; honoursPhase3 stays 76 cases. No other existing test was edited. No cases were deleted or renamed.

## Added cases — src/test/statusHeroReady.test.tsx (0 → 15)

- starts status beside the profile read, with the target id rather than the returned profile
- does not spend the 800ms allowance before the profile is ready
- paints once with a settled tier and freezes that exact first-paint choice through refetches
- paints once without status after a settled empty and never inserts a later tier
- paints once without status after a settled error and never inserts a later tier
- accepts the status at 799ms, before the 800ms fallback
- at 800ms paints without status and never inserts a result arriving later that visit
- does not restart the deadline when another pending status render occurs
- waits for eligibility so a pro classification cannot add a late line
- paints non-golfers immediately without awaiting their status read
- a next visit can show a tier omitted by the previous visit deadline
- starts a fresh decision and deadline when the target member changes
- returning to A before B settles starts a new A visit, not its expired previous decision
- ordinary tab arrivals wait for the final hero mount and retain status-next ownership
- the long-bio measurement attaches after hero paint and still respects expanded state

## Full suite

Baseline, final Brief 227: **15,861 checks / 1,205 files / 0 failing**. Final after first-paint ruling: **15,876 checks / 1,206 files / 0 failing**. Quarter totals: 3,785 + 3,856 + 4,145 + 4,090. All assertion results are passed; no unhandled-error section occurred. All 1,205 previous test files remain with exactly their previous case counts; the sole delta is +15 in statusHeroReady.test.tsx. No existing case was removed or renamed.

Command: `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/q227-first-paint/shardN.json`, N = 1, 2, 3, 4, sequentially. Each JSON is committed alone before the next starts. Passing evidence is s1.json through s4.json in this report's directory. The real-height browser checks and the focused 185/185 run cover the final source, including every review correction; no source changed after those checks.

## Limits

This is frontend-only; nothing deployed or published for this follow-up. No SQL or migration. Live signed-in status reads, mark-seen persistence, native sharing and push delivery remain unverified from the prior brief. ProfileCoverBand/ProfileHero styling and avatar geometry are unchanged.
