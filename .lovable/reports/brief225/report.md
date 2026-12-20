# Brief 225 — Honours Phase 2

## Status

The golfer Overview section, honour detail sheets, earned moment, Activity rows and both notification routers are built. Six brief/mock differences await Ben's ruling; see .lovable/reviews/brief225/mock-conflicts.md. No named round, par or strokes were invented to reproduce copy the given payload cannot supply.

## Checks

Baseline: Brief 224b, 15,688 checks / 1,202 files / 0 failing / 0 uncaught.

Suite command (N = 1, 2, 3, 4): `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile.json=/tmp/q225/shardN.json`. Quarters 1–4: 3,777 / 3,852 / 4,128 / 4,026; files 301 / 301 / 301 / 300, with zero failures and no uncaught errors. Final total: 15,783 checks / 1,203 files. Each shard JSON was committed separately. The platform build entry after the final application edit reported build OK; the log was unavailable on final resumption, so `oj typecheck -b --noEmit` was run again and exited 0.

Focused new file: 93/93 pass. The original focused four-file run passed 241/241 before the two review regression checks were added. The independent review found one medium sheet-stacking problem; fixed with a shared sheet-availability helper and two regression checks. No second independent review was run.

The cold-start combination passes a browser example with real honour components and cached example responses at 390 and 320px: the detail sheet waits for the earned sheet; after Escape only the detail sheet remains; See your honours drops the pending detail intent. This did not sign in or read/write live member data. Temporary example files were removed.

All mock states were rendered with example data, not a signed-in live profile, at 390 and 320px. Parts 1–4, 6–15 have screenshots; part 5 is an absent section, covered by the state-matrix checks. No horizontal overflow was observed. Combined comparisons and individual screenshots were inspected; data figures in the examples are not production measurements.

## Mock self-check

| Part | Checked presentation at both widths | Difference |
|---|---|---|
| 1 | Four-column earned grid, count, closest-next rows, bars | Canon section chrome; server ordering wins mock's example order |
| 2 | Visitor earned grid only | Canon section chrome |
| 3 | Empty owner's line and closest rows, no count/grid | Canon section chrome |
| 4 | Four locked question tiles and white connect card action | Canon section chrome |
| 5 | No visitor section when no honours; no visible=false surface | Absence tested, not photographed |
| 6 | Eight squircle shells and two line bars | Canon section chrome |
| 7 | Own sheet, current medal, progress, tier dates, rarity, latest list | Server figures/dates; shared sheet |
| 8 | Visitor sheet without progress | Brief includes visitor explainer; mock omits it |
| 9 | Crowns grouped per course, crown names, count, See all | Brief includes supplied rarity; mock omits it |
| 10 | Records, score/date, member figure, tier rows | Brief includes supplied rarity; mock omits it |
| 11 | Held now, regular course, next-best figure | Brief includes next_at progress and supplied rarity; mock omits both |
| 12 | One scoped Top 100 honour, ranks and See the list | Thresholds read, never hardcoded |
| 13 | Gold Albatross sheet and latest item | Brief asks for Gold tier row and Albatross sub; mock has no tier row and par/strokes wording |
| 14 | Centred 104px medal, glow, rarity and two actions | Generic brief body; mock names a round/course absent from unseen payload |
| 15 | Four example Activity rows, medal, supplied title/body/time | Existing Activity row geometry retained; no generated replacement of server messages |

## Preserved

AwardMark and round-award medals have no diff. No SQL, migrations, feed_config, get_suggested_feed_v3 or database permissions changed. Business, teaching-pro and tour-pro Overview honours stay out of scope. Thresholds come from reads. All eight requested analytics names use the existing tracker; no matching client-side analytics coverage manifest was found. The admin Analytics hooks still read their five RPCs and were not changed.

## Files

Added application files:
- src/features/honours/honourTypes.ts
- src/features/honours/honourRules.ts
- src/features/honours/HonourMedal.tsx
- src/features/honours/honours.css
- src/features/honours/useHonours.ts
- src/features/honours/HonoursSection.tsx
- src/features/honours/HonourSheet.tsx
- src/features/honours/HonourEarnedGate.tsx
- src/features/honours/honourSheetAvailability.ts

Changed application files:
- src/App.tsx
- src/components/profile/overview/ProfileOverviewTab.tsx
- src/pages/ProfilePageV2.tsx
- src/features/activity-v2/components/ledgerKinds.tsx
- src/features/activity-v2/components/LedgerRow.tsx
- src/features/activity-v2/utils/activityLinks.ts
- src/lib/notifications/notificationCategories.ts
- supabase/functions/_shared/notifRoute.ts

Platform-generated RPC types: src/integrations/supabase/types.ts.

Added test file: src/test/honoursPhase2.test.tsx, 93 cases.

Authorised existing test edits:
- src/test/brief168.test.tsx: expected sub "Crowns, course records and rate-a-course prompts" becomes "Honours, crowns, course records and rate-a-course prompts".
- src/test/honoursPhase1.test.tsx check (f): full category becomes label "Crowns, records and honours", sub "Honours, crowns, course records and rate-a-course prompts", six retained types plus honour_earned. No case renamed; the older name still says six.
- src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts: added fixture "honour_earned", asserting it resolves identically in both routers.

No test file or case deleted or renamed. No existing case changed beyond these three authorised edits. Verified delta: +95 checks, +1 file. honoursPhase2.test.tsx adds 93 cases (listed in check-inventory.md); notifRoute.parity.test.ts adds one generated fixture assertion; weightCanonSweep.test.ts automatically adds one assertion for the new honours folder, "Weight canon in completed app-wide scopes src/features/honours uses only 400, 500, 600 and 700 in all five forms". That test file was not edited. No other per-file count or assertion-name delta exists. Before 15,688 / 1,202; after 15,783 / 1,203, both zero failing / zero uncaught.

Review regression names:
- "an honour intent waits for an open modal and is cancelled if the intent is removed".
- "a cold-start honour link never stacks detail over the earned moment".

Reporting files: .lovable/reports/brief225/report.md, check-inventory.md, s1.json through s4.json; .lovable/reviews/brief225/mock-conflicts.md; roadmap.md. Each shard JSON is committed alone before the next shard starts.

## Not verified

Live signed-in member reads, privacy enforcement in deployed RPC definitions, real share/push delivery and successful live mark-seen writes were not exercised. Ben states the RPCs exist and supplies their contract; no live database query was run to confirm them. The pre-existing suite-isolation audit is not resolved by this brief. No app publishing.

## Push router deployment

process-push-queue deployed successfully after the full suite passed; the shared honour route is included. Submitted source SHA-256: aac154e6822557e177fa8352536fbfb6798e009acef58478afe6bb285d2c7a67. No live push was sent or verified. No dispatcher code changed; no app publishing.

## Rulings pass (Ben, 20 Dec 2026)

Six rulings applied; text in `.lovable/reviews/brief225/mock-conflicts.md`. Rulings 1 and 2 needed no change.

Code: `honourRules.ts` (`showsTierRows`, `showsProgress`, `showsRarity`; `explainer('courses_played', false)` is null), read by `HonourSheet.tsx`.

Authorised check edits in `src/test/honoursPhase2.test.tsx`:
- Renamed: "Albatross shows the Gold row only" → "Albatross shows no tier rows; the header carries it". Old assertion `expect(qa('[data-honour-tier]')...).toEqual(['gold'])` became no tier block and zero tier rows (ruling 3).
- Renamed: "someone else's: no progress block, visitor wording, everything else the same" → "... no Courses played explainer, everything else the same". Old assertion `toBe(explainer('courses_played', false))` became no explainer, rarity line still present (ruling 6).
- Renamed: 'Course regular: reached tiers read "Held now"' → '... with no progress block and no rarity line'; added those assertions (rulings 4, 5).
- "the explainer, own and visitor": `explainer('courses_played', false)` now null (ruling 6).
- "Crowns: the sub counts crowns and courses...": added progress kept, no rarity, explainer present (rulings 4, 5).
- Added: "rulings of 20 Dec 2026: which kinds leave out tier rows, the progress block and the rarity line".

Suite, same command, quarters saved in `.lovable/reports/brief225-rulings/`: 3,777 + 3,852 + 4,129 + 4,026 = **15,784 / 1,203 / 0 failing**. Before: 15,783 / 1,203. Delta +1 = the one added case; three renamed, none deleted.
