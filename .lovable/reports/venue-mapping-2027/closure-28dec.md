# Venue closure — 28 December 2026, 20:16 UTC

Documentation and source inspection only. No app changes, SQL, migrations,
deployments, mapping writes or catalogue additions.

## Ben’s reported live results and decisions

Catalogue coverage is the principal blocker. Query A is withdrawn. The sixteen
missing venues require Ben’s catalogue/source decision, not matcher implementation.
Duplicate-course and mixed country/region hygiene are flagged, not scoped.
Six manual 1.00 rows with null course ids are deliberate no-match markers.

The mapping-only 0.5 floor is approved in principle. Ben reports exactly two
under-floor fuzzy rows, 0.17 and 0.33, both known wrong. Their references remain
to check; neither deletion nor a photo-floor change is authorised.

Stonebridge has two identical catalogue names. Verify Aurora, Illinois before
linking Evans Scholars. Broken Sound is present/unmapped; Oak Tree National is
ambiguous. No identification or live correction was performed here.

## Photo matcher write destination — verified source

`src/features/tourhub/hooks/useBatchCourseImages.ts:317–325` upserts
`sr_course_map`, storing the supplied raw score in `confidence`, the chosen id in
`golf_course_id`, and `source: 'fuzzy'`, keyed by `sr_venue_name`.

`findBestMatch` can return a low-confidence candidate at lines 294–297.
`cacheMatch` discards the flag at line 314. It can skip for incompatible geography
or a manual row; an unsuccessful write is logged at lines 327–331. The returned
image map is also cached by TanStack Query, not another persistent match table.

Consequently the supplied correction claiming a different write table conflicts
with saved source. The live absence of zero-score rows is accepted as Ben’s
evidence; its cause is unknown. No claim about the published version or successful
historical zero-score writes follows. The existing cache read at lines 395–400
does not select confidence, so changing only future writes would not prevent
existing under-floor photos being read. This is a scope warning, not a change.

## Propagation — what is and is not established

Ben reports `sr_course_map_link_events` fires AFTER INSERT OR UPDATE OF
`golf_course_id, source`, and a valid map row has not populated Evans Scholars.
This establishes the gap, not its historical cause. No saved definition of that
trigger was found in the migrations search.

An UPDATE listing `source` can fire an UPDATE OF trigger even if its value is
unchanged. A WHEN condition or an early return in the function can still make
that touch ineffective. The live trigger definition and full called function
are prerequisites; no touch-update or sweep is recommended before they are read.
The duplicate Stonebridge identity must also be resolved first. Reconciliation
must preserve deliberate event links and manual no-match markers.

## Remaining evidence

Ben: trigger and called function definitions; Stonebridge Aurora identity;
references to the two under-floor rows; Broken Sound mapping; Oak Tree identity;
catalogue source decision. Photo-floor impact remains separate and unapproved.
All other security, cron, overlay, repair, Vault and pacing holds are unchanged.

No tests changed or ran for this documentation-only request; no new suite total
is claimed. No live signed-in or published-version verification was performed.