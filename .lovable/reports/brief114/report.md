# Brief 114 — implementation and verification report (in progress)

**Status: implementation resumed after Ben’s 18:11 UTC ruling on 6 December 2026; verification remains pending.** At the initial stop no app or existing test was changed. No SQL, migration, `feed_config` change, deployment, or publishing occurred.

## Baseline

Brief 113 final report commit `8dc89ea1ea`: **12,285 tests / 1,063 files**. Its accepted shard totals are 2,989 + 3,010 + 3,118 + 3,168. The initial stop ran no tests and changed no inventory. The current expected inventory is **12,336 tests / 1,064 files**, solely new `src/test/tourPro114.test.tsx` (+51 / +1). Existing case counts remain unchanged. This after-total is not yet a verified full-suite result; all four shards remain pending.

## Stop 1 — signed-off mock contradicts points-bar rule

Brief 114 section 3(e), line 127:

> Points bar under the sub: margin-top 7, height 4, radius 2, track rgba(255,255,255,.08), fill #3DDC97, width = points / top points.

The signed-off `mock114_tour_pro_profile.html`, line 144, column “Form, season on season, biggest weeks”, gives each of the three `.pbar i` elements:

```html
<i style="width:100%"></i>
```

Their points are 1.42, 0.88 and 0.50, so proportional widths are 100%, approximately 62%, and approximately 35%, not three full bars. Ben resolved this at 18:11 UTC: the brief governs and proportional bars are implemented and tested; the equal mock bars were a data slip.

## Stop 2 — THE COUNTRY CAUSE

Public fetches used the exact endpoint and headers used by `sync-pro-world-rankings/index.ts:54–69`, with 15-second timeouts:

1. `https://apiweb.owgr.com/api/owgr/playerprofile/getPlayerProfileEventsTable?playerId=22499&year=-1&countingEventsNumber=52` — HTTP 200.
2. `https://apiweb.owgr.com/api/owgr/events/getEvent?eventId=11495` — HTTP 200.

Alfie's event table identifies event **11495**, “Scottish Challenge supported by The R&A”, week 32, year 2026, finish T8. The event response supplies start `2026-08-06T00:00:00` and end `2026-08-09T00:00:00`.

Its raw event-level country is:

```json
{
  "id": 237,
  "name": "United States",
  "iocCode": "USA",
  "code2": "US",
  "code3": "USA",
  "region": null
}
```

There are **no event-level venue, course, or location fields**. `fieldBreakdown[*].country` contains player nationalities (rows also contain `playerId`, names, and world rankings); these include Scotland but cannot identify the event's location. `results[*].player` likewise describes players, not a venue. No alternative field in the fetched payload establishes the real event country.

The present parser at `supabase/functions/sync-pro-world-rankings/owgrParse.ts:65` reads `row.country.name`; it is faithfully storing the incorrect event-level source value, not choosing the wrong available venue field. A country fix cannot be justified from this payload. Section 6's explicit source-data stop applies; no speculative name-based country inference or player-nationality fallback was added.

**Resolved by Ben:** retain OWGR's published country verbatim and make no parser fix, payload test or changed-event list. A captured full public response accompanies this report as `country-event-11495.json`.

### Existing-row refresh audit (read-only source inspection)

`eventImportTarget` at `eventImportRules.ts:9–10` finds existing rows by `owgr_event_id`. `index.ts:110–123` places parsed country in the event fields, builds the payload, and updates the matched row by its existing ID and user ID. Thus a future authorised parser correction would rewrite the country for an existing imported event included in a later sync's counting-event response. This is not a guarantee for events outside that response, nor a verified hosted write.

No parser rule was changed, so there is no new-rule stored-event delta to enumerate. Stored rows were not read; no SQL or manual backfill was attempted.

## Remaining work

The main hero, analytical Overview, Tour and Courses changes and the new 51-case `tourPro114` file are written. Focused verification is complete at 444/444 across 26 files. Four sequential shards, final per-file reconciliation and signed-in screenshot measurements are **not yet complete**. This is an in-progress report, not completion of Brief 114.

No edge function needs deployment for this turn because no function changed. The prior Brief 113 note about `process-push-queue` deployment remains independent and unchanged.
## Ben’s continuation ruling — 18:11 UTC

- Proportional bars govern: event points / top event points; the equal mock bars were a data slip.
- Retain `parseEventDetails` unchanged and store OWGR country verbatim. The country finding above is an OWGR data fault, with the raw response retained. No parser fix, payload test or changed-event list is required or authorised.
- Continue the rest of Brief 114; an unexpected test failure remains a stop.

## Implementation snapshot

- Tour pros use the actual shared ProfileHero on ProfilePageV2; optional glass/season slots do not override golfer dimensions. The page owns the visitor analytics and one-shot ranking navigation.
- Overview-first tabs, pending/empty Overview visibility, Courses wrapper alignment and pro course-map tiles are implemented.
- TourProOverview renders Ranking, Form, Season on season and Biggest weeks; live/stat cards retain their existing controllers; completion precedes the results and existing bag/partners/career/Ask follow.
- ProProfileBuildOne is no longer imported or rendered by the page. Its legacy component remains imported by standalone existing tests; HeroShell and ProSeasonSection are retained for their tested callers and canonical result exports.
- Local ownership is documented in module headers; no protected AGENTS rule was compressed. No change to buttonBaseClassGuard’s KNOWN list.

## Focused verification so far

Command pattern (each file runs independently):

```text
bunx vitest run <file> --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief114/focused/<name>.json
```

Accepted final focused runs: **444/444 across 26 files**. The authorised obsolete Tour year-heading first-run failure is retained separately in `failure-history.md`; it is not counted as a pass. The test-only heading correction and every other existing assertion/fixture change are quoted in `authorised-case-ledger.md`. No case was deleted and every existing file count remains unchanged.

| File | Accepted cases |
| --- | ---: |
| `tourPro114` | 51/51 |
| `profile98` | 20/20 |
| `profileScrollStage2.test` | 7/7 |
| `proVerification2Hero.test` | 2/2 |
| `coach108.test` | 67/67 |
| `proProfileBuildOne.test` | 11/11 |
| `proProfileBuildOneB.test` | 50/50 |
| `proProfileSeason.test` | 7/7 |
| `proSeasonForm.test` | 43/43 |
| `proResultsSwitch.test` | 5/5 |
| `proResultsSwitchPage.test` | 2/2 |
| `proOwnerRedesign.test` | 18/18 |
| `proOwnerClubs.test` | 4/4 |
| `proProfileOwnerMenu.test` | 4/4 |
| `proVerification1.test` | 43/43 |
| `proVerification2.test` | 19/19 |
| `proVerification2B.test` | 17/17 |
| `brief37ProfileSectionTitles.test` | 5/5 |
| `allHeroesMatch.test` | 20/20 |
| `wagrProfileLinePage.test` | 1/1 |
| `profile100.test` | 20/20 |
| `profileCoursesArchive.test` | 13/13 |
| `brief50ProfileCourses.test` | 7/7 |
| `cssImportOrder.test` | 4/4 |
| `noPressScale.test` | 2/2 |
| `buttonBaseClassGuard.test` | 2/2 |

The individually-run focused sequence has finished with exit 0. Full-suite baseline has been verified from Brief 113’s four accepted JSON reports and saved as `full-suite/baseline-by-file.json` (1,063 unique files, 12,285 assertions). No Brief 114 full shard has yet run.

## Preview access and limitations

`lovable auth-session --json --self` refused with: `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials`.

Public REST identity lookup returned HTTP 200 and zero visible Alfie/Mason rows. No credentials were requested and no guest was minted. At 320×844 and 390×844, `/profile/masonessam?tab=overview` redirected to `/auth`; screenshots capture the launch/auth transition, not a pro profile. Both checks had zero profile hero/actions, no horizontal overflow and no page errors. Evidence: `profile-check.json`, `screenshots/mason-auth-barrier-320.png`, `screenshots/mason-auth-barrier-390.png`.

All requested Alfie/Mason Overview-top/lower, Tour, Courses, owner and guest comparisons remain unverified. Section edges, avatar/action measurements, and four-action clipping at 320 cannot be asserted from these captures. No mock-match or signed-in end-to-end claim is made.

Automatic preview build entries through 18:29:43 UTC report `build OK`; this is not full test or signed-in verification.
