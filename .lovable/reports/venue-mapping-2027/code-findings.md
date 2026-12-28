# 2027 venue mapping — what the code says (28 Dec 2026, 15:52 UTC)

## Correction after Ben’s live checks, 20:16 UTC

This is a historical source investigation, not live authority. Ben reports an
automatic `sr_course_map_link_events` trigger: the claim below that nothing
automatic writes event links is withdrawn. Its body and the reason Evans Scholars
missed propagation remain unverified. Source permits a zero-confidence photo
match write; it does not prove any such write succeeded or persists. Ben reports
no 0.00 rows. Query A is withdrawn; catalogue coverage is the principal blocker.
The current findings and holds are in `closure-28dec.md`.

Source read only. No SQL run, no code changed, nothing deployed. Every "live" fact
below is marked as needing Ben's query; the queries were pasted in chat.

## 1. Live-window vocabulary (for the record; gating itself is withdrawn)

`tournament-live-sync` is the only edge-function writer of all three columns.

| Column | Values written | Where |
|---|---|---|
| `sr_tournaments.status` | `inprogress` (status resolver, when a `created`/`scheduled` event inside its dates returns a leaderboard) · feed playoff/suspended values written through: `playoff`, `inplayoff`, `in_playoff`, `suspended`, `delayed`, `weather`, `holdup` · back to `inprogress` when the feed leaves a held state · `closed` at close-out | `index.ts:856`, `:696-701`, `:586`; `liveStatus.ts:12-36` |
| `current_round_status` | `live` (active round derived from leaderboard rows) · `scheduled` (derived from tee times/date maths) · `complete` (at close only) | `index.ts:405-410`, `:460`, `:704`, `:589` |
| `last_live_sync` | timestamp on every pass for every polled event, including gated (outside playing hours) ones | `index.ts:408`, `:586`, `:695`, `:856` |

- Liveness lives in **`status`**: the poll selects `status IN LIVE_POLL_STATUSES`
  (`index.ts:299`). `sportradar-sync` also writes `status` straight from the
  vendor schedule (`:388`), which is where `scheduled`, `closed`, `cancelled`
  and `created` come from.
- `current_round_status` is a round-level hint only; `last_live_sync` is a
  heartbeat, stamped even when no provider call is made, so it never proves play.
- Observation, not changed: the app reads `current_round_status` values
  `suspended` and `closed` (`TournamentPage.tsx:213`, `tournamentHeadRules.ts:16`)
  that no edge function writes. Suspension is written to `status` only.

## 2. Is the event-to-course link genuinely unwritten?

By the code: **yes, genuinely unwritten — and nothing automatic would ever write it.**

There are two separate facts in the database:

1. `sr_course_map` — one row per venue NAME, a remembered match.
2. `sr_tournaments.golf_course_id` — the event's actual link. Every member
   surface reads this (schedule, Coming up, Big ones, leaderboard meta, venue
   record, course door).

Writers of `sr_tournaments.golf_course_id` found in the repository: **one** — the
admin Venue mapping page's Approve action (`VenueMappingPage.tsx:239-243`).
- `auto-map-tournament-venues` writes `sr_course_map` only (`:239-249`).
- The in-app photo matcher writes `sr_course_map` only (`useBatchCourseImages.ts:317`).
- `sportradar-sync` upserts events without the column, so it neither sets nor clears it.
- The 2026 links came from a one-off backfill (noted in `venueGeography.ts:5-7`: 180 linked, 6 wrong).

So 158 new 2027 events with zero links is the expected state, not a join error,
PROVIDED the report read `sr_tournaments.golf_course_id`. Not visible from here:
database functions `link_tournament_venue`, `tour_venue_course_for`, the view
`sr_tournament_course_resolution`, and any trigger on either table. They exist
in the generated types and are called by nothing in the app or edge functions.

## 3. Where the zero-confidence rows come from

Not the scheduled auto-mapper: it refuses anything under 0.6 (`:236`) and its
lowest written value is 0.6.

They come from the **in-app photo matcher** (`useBatchCourseImages.ts`), which
runs in any member's browser when a Tour screen needs a photo:

- `findBestMatch` returns its best candidate **whatever the score** — the last
  line returns the match with `isLowConfidence: true` instead of nothing (`:296-298`).
- `cacheMatch` then saves it: `void isLowConfidence` discards the flag and the
  row is written as `fuzzy` with the raw score, 0.00 included (`:313-325`).
- The same low match's photo is also shown to members (`:432-435`).

Why a perfect match loses (each consistent with the report's examples):

- **Ordering.** Rank = score×100 + variant boost (up to 120 for " black ",
  " south ", " links " …) + 100 for an equal base name + 200 when the vendor's
  course name appears anywhere in the candidate + 5 for a photo. A boost on an
  unrelated course can outrank a 1.00 name match.
- **Shared generic words.** Keywords fall back to generic words of five letters
  or more ("hills", "island"), 100 rows per keyword ordered by name.
- **Geography gate fails closed.** A candidate with no `sub_country` is removed
  before scoring, so the true course can vanish and the best of the rest is
  saved. Needs Ben's check on the four courses.

Why Royal St George's and Grand Reserve stay unmapped: the scheduled mapper only
accepts a character-exact name or a prefix match, and only for courses that
already have a photo (`.not('thumbnail_image','is',null)` on every tier). It
never uses coordinates. The in-app matcher only runs for events a screen shows.

Normalisation gaps, both matchers: no diacritic folding, "St." vs "St",
"&" vs "and", leading city names.

## 4. Proposed order (nothing built)

1. Ben's five checks (in chat) — confirms section 2 and what the database
   functions do.
2. Confidence floor in the in-app matcher: no save and no photo under the
   floor. Member-visible (some events lose a wrong photo) and
   `tourCoursePhotoResolver.test.tsx` covers this file, so it needs a brief.
3. Ordering: exact name first, boosts only as tie-breaks.
4. The four wrong rows and the two 0.0 km matches: corrected by Ben, or
   through the admin Venue mapping page (which writes map and link together
   and protects manual rows).
5. Normalisation shared by both matchers.
6. Catalogue additions (about fifteen, Fields Ranch East first) and the four
   events with no venue.

Quota note (spend cap): none of this adds a table or grows storage; 148 venues
is a bounded one-off.
