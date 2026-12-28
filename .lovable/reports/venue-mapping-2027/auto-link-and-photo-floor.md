# 2027 venue mapping — auto-link count and photo floor (28 Dec 2026, 16:17 UTC)

Source read only. No SQL run, no code changed, nothing deployed.

## Correction to the 15:52 report (mine)

"The scheduled mapper accepts only a character-exact or prefix name" was incomplete.
`auto-map-tournament-venues/index.ts` has five tiers, every one requiring a photo:

| Tier | Rule | Confidence | Lines |
|---|---|---|---|
| A | `name = venue_name` | 1.0 | 109-121 |
| B | `name = expanded` (GC, CC, GCC, G&CC spelled out) | 0.95 | 124-138 |
| C | `name ILIKE venue_name%`; same-country club preferred, else SHORTEST name | 0.9 / 0.85 | 141-180 |
| D | `name ILIKE expanded%`, shortest name | 0.8 | 183-196 |
| E | `name ILIKE %core%` AND club country equals venue country; one hit 0.7, several → shortest 0.6 | 0.7 / 0.6 | 199-232 |

Two further facts:
- It skips every venue that already has ANY `sr_course_map` row (`:77-84`). A wrong
  row saved by the photo matcher therefore blocks the scheduled mapper for that
  venue for good.
- Tier E compares `golf_clubs.country` with `sr_tournaments.venue_country` through a
  ten-entry alias table (`:35-50`). If the vendor sends ISO3 codes other than USA,
  Tier E can never fire for them. Not verified against live values.

## Question 1 and 2 — how many would link, how many fail only on the photo

Cannot be answered from source. Query A (pasted in chat) reproduces tiers A-D
exactly, with and without the photo requirement, per venue and per event.
Tier E is left out of the auto-link count on purpose: "contains" is not a rule
that should write a link unseen.

## Auto-link mechanism — outline only, awaiting the figures and Ben's word

- Write `sr_tournaments.golf_course_id` only where it is NULL; never overwrite.
- Tiers A and B (exact) only, plus Tier C/D when exactly ONE course matches the
  prefix. "Shortest of several" stays a suggestion for the admin page.
- No photo requirement for a link.
- Ignore existing `sr_course_map` rows whose source is not `manual` when deciding;
  a manual row is the answer and is used as it stands.
- One writer: the existing scheduled mapper, on its existing schedule. No new job,
  no new table, no storage growth.
- Open: does the database's `link_tournament_venue` already do the write? Check 3
  decides whether the mapper calls it or writes the column itself.

## Photo matcher floor — proposal

Today (`useBatchCourseImages.ts:253-298`): the best geography-compatible candidate
is shown and saved at any score. "Confident" means similarity >= 0.3 OR combined
>= 100, and combined reaches 100 from a variant word alone (" black " = 120) or
the vendor course name alone (200) with zero name overlap.

Proposed:
1. A candidate is shown or saved only when its name similarity is >= 0.5, or its
   base name equals the venue's base name. (Sea Island → Grand Island scores 0.33.)
2. Variant and course-name bonuses only order candidates that passed rule 1.
3. Saved `fuzzy` rows under 0.5 are ignored when reading (step 3 of the resolver),
   so existing wrong rows stop showing without any data change. The scheduled
   mapper's own rows are 0.6 or higher and are unaffected.
4. In place of a wrong photo the member sees the surface's existing no-photo
   state. Not checked screen by screen.

Query B gives how many saved matches and how many unlinked events fall under
0.3, 0.5 and 0.6. The floor value is Ben's to rule on those numbers.

## Logged, not urgent

`current_round_status === 'suspended'` drives the suspended hero at
`TournamentPage.tsx:213` and `LeaderboardTab.tsx:306, 417`; no server function
writes that value there (suspension is written to `status`). `closed` appears only
in an exclusion list at `tournamentHeadRules.ts:16`.
