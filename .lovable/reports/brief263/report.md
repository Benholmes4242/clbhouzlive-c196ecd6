# Brief 263 — Collection chrome claim

## Files changed

- src/features/top100-collection/Top100CollectionPage.tsx: only imports and the Brief 260 layout effect changed. Uses claimOverlayChrome with top100-collection / dark / FFECE6D8 / transparent; cleanup releases the claim in the existing try/catch. All previous snapshots, direct paper paint, class and restoration order retained.
- src/test/brief263.test.tsx: exactly T1 resume, T2 cold-launch second mount and T3 restore/release. T2 runs first to exercise actual first-apply timers. Existing tests untouched: none deleted, renamed or rewritten.
- roadmap.md and this report track verification.

routeChrome.ts, useMedianStatusBar.ts, other overlays, styles, feed_config, get_suggested_feed_v3 and buttonBaseClassGuard's KNOWN list untouched. No SQL, migrations, deployments or secret changes.

## Checks

Focused: bunx vitest run src/test/brief263.test.tsx --maxWorkers=2 — 3/3, one file, zero failures, 1.44s from 11:13:21 UTC. DB guard refused zero requests.
Platform typecheck: build OK 11:12:51 UTC (no tsc run; platform's typecheck is authoritative).
Lint: bunx eslint src/features/top100-collection/Top100CollectionPage.tsx src/test/brief263.test.tsx — zero errors / 21 warnings, all in the existing collection page; new test clean.
Ten isolated brief259 runs: bunx vitest run src/test/brief259.test.tsx --maxWorkers=2, repeated consecutively 10 times. Runs 1–10 each passed 29/29, no failures (290 assertions/test executions across repetitions; inventory remains 29). Combined loop 36s; logs /tmp/brief263-isolated/run-1.log through run-10.log.
Full suite restart: ten passes verified; all four parts will restart from part 1 and each result will be committed before next starts.

## Count reconciliation

Last full pass: 16,936 tests / 1,253 files (Brief 262).
Image completion: +4 tests / +1 file.
Brief 263: +3 tests / +1 file.
Expected: 16,943 tests / 1,255 files. No extra weight-guard case because no new feature folder. No existing test edits.

## Other overlays — report only

FullscreenFeedOverlay.tsx:777–778 paints html/body black, uses direct status-bar setter, no claimOverlayChrome in the file. Same exposure to route/ready/resume/failsafe reassertions while open. It also defers its close restoration by 50ms; this brief changes nothing there.
MediaPreviewViewer.tsx:254–255 paints html/body black, uses direct status-bar setter, no claimOverlayChrome in the file. Same exposure while open; preserves prior backgrounds on close. No fix here.
Search of non-test src found no additional direct-paint overlay outside these two and the collection. routeChrome is the canonical writer; useMedianStatusBar also paints backgrounds as a hook, not a separate overlay.

## Corrected cron targets — report only

Ben's live cron read maps job 129 onboarding-nudge-sequence to onboarding-nudges at 04:20 UTC every day, with Vault INTERNAL_FN_SECRET. Repository receiver at 380–389 accepts either environment CRON_SECRET or INTERNAL_FN_SECRET; no hardcoded key in auth. The historical hardcoded-command finding is superseded by Ben's verified Vault command.
Job 125 verification-document-retention-purge calls verification-document-purge with mode retention at 03:15 UTC every day. Job 126 verification-document-orphan-purge calls the same receiver with mode orphans at 03:45 UTC Sundays. Both send Vault whs_cron_secret.
verification-document-purge/index.ts:90–93 compares x-cron-secret with nonempty environment CRON_SECRET only; otherwise it attempts verified full-admin bearer auth. It does not accept INTERNAL_FN_SECRET as a cron alternative. Thus both jobs require their Vault whs_cron_secret value to equal deployed CRON_SECRET. Names alone do not prove mismatches. No secrets inspected or exposed; no side-effecting auth probe.
WHS jobs also require environment CRON_SECRET; poster accepts CRON_SECRET or INTERNAL_FN_SECRET. These are repository comparisons, not verification of deployed secret equality. Missing endpoint-source request resolved by corrected job/endpoint mapping, not newly downloaded code.


## Restart part 1 complete

4,086 tests / 314 files / zero failures; 201.13s from 11:15:26 UTC. Saved and committed before starting part 2. Combined result remains incomplete.


## Restart part 2 complete

4,168 tests / 314 files / zero failures; 166.34s from 11:20:23 UTC. Parts 1–2 total 8,254 passing tests / 628 files. Saved and committed before starting part 3; combined result remains incomplete.


## Restart part 3 complete

4,363 tests / 314 files / zero failures; 168.84s from 11:24:00 UTC. Parts 1–3 total 12,617 passing tests / 942 files. Saved and committed before starting part 4; combined result remains incomplete.
