# Brief 114 — pre-implementation stop report

**Status: stopped at two explicit brief stop conditions; implementation and verification are not complete.** No app or existing test was changed. No SQL, migration, `feed_config` change, deployment, or publishing occurred.

## Baseline

Brief 113 final report commit `8dc89ea1ea`: **12,285 tests / 1,063 files**. Its accepted shard totals are 2,989 + 3,010 + 3,118 + 3,168. This turn ran no tests; the inventory remains unchanged, **12,285 / 1,063 before and after**, with no added, rewritten, deleted or renamed tests. No full-suite pass for Brief 114 is claimed.

## Stop 1 — signed-off mock contradicts points-bar rule

Brief 114 section 3(e), line 127:

> Points bar under the sub: margin-top 7, height 4, radius 2, track rgba(255,255,255,.08), fill #3DDC97, width = points / top points.

The signed-off `mock114_tour_pro_profile.html`, line 144, column “Form, season on season, biggest weeks”, gives each of the three `.pbar i` elements:

```html
<i style="width:100%"></i>
```

Their points are 1.42, 0.88 and 0.50, so proportional widths would be 100%, approximately 62%, and approximately 35%, not three full bars. This is a changed element, not a frozen golfer element. The cross-area conflict rule requires quoting both and waiting rather than silently choosing. A question card asks Ben which rule governs; neither option has been applied.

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

**Proposed next step:** Ben authorises a trustworthy alternative event-location source or an explicit correction policy before any parser change. The current brief authorises neither. A captured full public response accompanies this report as `country-event-11495.json`.

### Existing-row refresh audit (read-only source inspection)

`eventImportTarget` at `eventImportRules.ts:9–10` finds existing rows by `owgr_event_id`. `index.ts:110–123` places parsed country in the event fields, builds the payload, and updates the matched row by its existing ID and user ID. Thus a future authorised parser correction would rewrite the country for an existing imported event included in a later sync's counting-event response. This is not a guarantee for events outside that response, nor a verified hosted write.

No parser rule was changed, so there is no new-rule stored-event delta to enumerate. Stored rows were not read; no SQL or manual backfill was attempted.

## Remaining work

The hero, analytical Overview, Tour and Courses changes, authorised assertion ledger, new `tourPro114` tests, screenshots and measurements, four sequential shards, and per-file reconciliation are **not yet done**. This report records the required stops, not completion of Brief 114.

No edge function needs deployment for this turn because no function changed. The prior Brief 113 note about `process-push-queue` deployment remains independent and unchanged.