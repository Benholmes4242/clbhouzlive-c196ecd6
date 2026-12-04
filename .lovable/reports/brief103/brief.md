BRIEF 103 — Golfer profile, Posts tab, Feed view: review cards match the Clubhouse review card

Reference: the Clubhouse feed review card exactly as it is today (Ben's screenshots of Billy Drummond's Monte Rei review and Sam Walsh's Beaverbrook review, attached). Brief 102 stays withdrawn. Sequence: start only after the Brief 100 report is complete and committed.

WHAT CHANGES
On a golfer's profile, Posts tab, Feed view, a review card with media renders exactly like the Clubhouse review card below its header: the media as on the Clubhouse (single photo, video, swipe album, or the FeedPhotoGrid mosaic with +N, all unchanged), the played-with chip on the media where the Clubhouse shows it, then the course name and region, then the glass score tile (ReviewScoreRow variant "tile": overall, divider, the four breakdowns), then the actions row with the Clubhouse spacing. Nothing else on the profile changes: keep the Brief 99 short header row (date, REVIEW / TOP 100 chips, ⋯ on own posts), month groups, chips, the Grid / Feed switch and the whole Grid view. The Clubhouse feed itself does not change. No SQL, no migration, no new query, no feed_config, round_pool_cap untouched.

1. REMOVE THE BRIEF 99 PHOTO BAND
- ReviewPostCard: remove the band path (band, bandContents, the pp99-fade and pp99-band markup including its with-line button, and the {band ? <ReviewScoreRow variant="band" .../> : null} row). The profile owner card then takes the same showGridScores path as the Clubhouse card.
- FeedCard: remove reviewBand and everything keyed on it (the actionsTop: 8 override, the PlayedWithMediaOverlay suppression, the with-people offset change to shotPlaceChip), so the played-with chip and chip positions are exactly the Clubhouse's.
- ReviewScoreRow: remove the 'bandOverall' variant (its only caller was the band) and its CSS (.pp99-band-overall, -figure, -label), and the now-unused .pp99-fade, .pp99-band, .pp99-band-left, .pp99-band-region, .pp99-band-with*, .pp99-band-faces* rules in profilePosts99.css. KEEP the 'band' variant and its .pp99-band-row / -cell / -figure / -label CSS (DossierCard100 uses it) and the 'tile' variant (the Clubhouse card and ReviewTileOverlay use it). Update the ReviewScoreRow header comment.

2. CHECK
- Side by side at 320 and 390, the same review renders identically on the Clubhouse and on its author's profile Feed view from the media down: single photo, video, mosaic upright, mosaic wide, a long course name, played-with people, no overall.
- Font weights cap at 700. No amber. Press feedback opacity only.

3. TESTS
- New file src/test/profile103.test.tsx: (a) a profile owner review card renders no data-pp99-band and no data-pp99-fade, and renders [data-review-grid-scores] with data-variant="tile" after the media; (b) it shows the PlayedWithMediaOverlay chip when there are played-with people; (c) a 4-image mosaic review renders the grid unchanged, then the same block; (d) the profile card's block markup matches the Clubhouse card's for the same post (same course, region and tile cells); (e) DossierCard100 still renders variant "band".
- Existing test edits authorised, and only these: in src/test/profile99.test.tsx, assertions that require the photo band, its fade, bandOverall, the band breakdown row or the reviewBand action spacing on a profile review card may be changed to assert their absence and the Clubhouse block's presence. List every changed line (old → new) in the report. Any other existing test that fails: STOP AND REPORT with the exact error. Do not add to buttonBaseClassGuard's KNOWN list.
- Run each focused file on its own (profile103, profile99, reviewGridScores, feedMediaChrome, feedReviewGlass and any other test that renders ReviewPostCard or FeedCard review cards), then the full suite: four sequential JSON shards, one per call, eight-way fallback only on the tool limit, posting one line and committing evidence per shard. Baseline is the Brief 100 after-total; reconcile every file.

4. REPORT
.lovable/reports/brief103/report.md: files changed, the authorised test edits (old → new), counts reconciled per file, preview screenshots at 320 and 390 of a profile review card next to the same card on the Clubhouse if the preview can show them. Ben does the signed-in device check. Post the summary with the report commit hash when done.