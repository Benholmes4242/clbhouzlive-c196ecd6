BRIEF 102 (REPLACES THE HELD VERSION) — Golfer profile, Posts tab, Feed view: review cards without breakdowns, a name-sized overall, and album mosaics with the words underneath

The earlier Brief 102 you were told to hold is withdrawn; do not build it. This brief replaces it. Reference mock (signed off by Ben, 4 Dec): mock102_profile_review_cards.html, attached. The mock is the spec: match it exactly. Sequence: start this only after the Brief 101 and Brief 100 reports are both complete and committed.

SCOPE
Only review cards that carry the Brief 99 photo band, i.e. FeedCard's reviewBand (owner profile card, post.isReview, has media, layout 'mediaFirst'), rendered through ReviewPostCard. Nothing else changes: the Grid view, the Clubhouse feed, course pages, non-review posts, business posts, words-first/no-media reviews, the fullscreen viewer, comments, likes, the full review sheet and all data reads stay exactly as today. No SQL, no migration, no new query, no feed_config, round_pool_cap untouched.

1. THE FOUR BREAKDOWNS LEAVE THE CARD
- ReviewPostCard no longer renders the breakdown row when band is true (today: {band ? <ReviewScoreRow variant="band" .../> : null}). The four scores remain in the full review, untouched.
- Remove the reviewBand-only actionsTop: 8 override in FeedCard's mediaFirstFooter call so the actions row uses the default (9px), as on every other media card.
- If ReviewScoreRow's 'band' variant then has no caller anywhere in src, remove the variant and its pp99-band-row / pp99-band-cell / pp99-band-figure / pp99-band-label CSS. ReviewScoreRow stays the single owner of review score rows (AGENTS rule).

2. THE OVERALL IS THE SIZE OF THE COURSE NAME, CENTRED ABOVE ITS LABEL (every band card)
- ReviewScoreRow variant="bandOverall" keeps its markup; restyle in profilePosts99.css:
  .pp99-band-overall: flex none; text-align CENTER (the figure is centred above the OVERALL label).
  .pp99-band-overall-figure: 20px, weight 700, letter-spacing −0.025em, line-height 1.15, #fff, tabular-nums (same size, weight and tracking as the course name).
  .pp99-band-overall-label: margin-top 5px, 8.5px, weight 700, letter-spacing .14em, rgba(248,250,252,.6).
- The band row aligns to the TOP (align-items: flex-start, gap 14px), so the overall sits level with the first line of the course name, including when the name wraps to two lines.
- The left column is unchanged: course name 20px/700, −0.025em, line-height 1.15, max two lines, full course name (CourseNameLink, as today); region 12.5px rgba(248,250,252,.62), one line, ellipsis; played-with line 12.5px rgba(248,250,252,.82) with 18px faces (r6), tapping opens the existing PlayedWithSheet.
- Review with no overall: bandOverall renders nothing (as today); the left column takes the full width.

3. WORDS ON THE PHOTO: single photo, video, mixed albums, and albums of 2–3 items (no mosaic)
- As today (swipe, dots, mute, hole chip unchanged), with the band on the photo: band inset left 16, right 16, bottom 14. Fade (pp99-fade) height 42% of the media, gradient rgba(10,10,12,0) 0% → rgba(10,10,12,.55) 45% → #0A0A0C 97%.

4. WORDS UNDERNEATH: album reviews that use the mosaic
- When FeedPhotoGrid renders (feedPhotoGridLayout: 4+ media, all images; upright or wide shape), the mosaic is shown exactly as today and NOTHING is drawn on it: no fade, no band over any tile. The small tiles, the +N, tile taps (fullscreen at that index), double-tap like and per-tile hole/place chips are unchanged.
- The same band content (left column + centred overall, section 2) renders directly beneath the mosaic as a normal block on the card background: padding 12px 16px 0, display flex, align-items flex-start, gap 14px. Same type, colours, two-line name limit and played-with behaviour as the on-photo band. Full course name (no short name). Then the actions row with the default spacing.
- PlayedWithMediaOverlay stays off for band cards (as today). The with-people offset passed to shotPlaceChip for the grid's bottom-left tile only exists to clear that overlay, so with reviewBand pass false and chips keep their normal positions.
- Data attributes for tests: the under-mosaic block carries data-pp102-band="under"; the on-photo band keeps data-pp99-band and adds data-pp102-band="photo".

5. STATES AND EDGES
- No played-with people: no with-line.
- Photo fails to load: on-photo band still legible over the dark placeholder; under-mosaic block unaffected.
- 320px wide: no overflow; name clamps at two lines, region and with-line ellipsis, the overall never wraps.
- Loading, error, empty and filter states of the Posts tab are unchanged.
- Font weights cap at 700. No amber. Press feedback opacity only.

6. INVESTIGATE, DO NOT FIX: THE BROKEN TILE
On Ben's own profile, the review of Vale do Lobo (Ocean) dated Sun 8 Nov shows one mosaic tile as a blank with a "?" (a media item that fails to load). Read-only: identify which post_media row it is (post id, media id, display_order, media_url / stream_id / poster_url) and why it fails (missing object, bad URL, unsupported format, upload never finished). Report the finding and the recommended fix. Do not change data, storage or code for it in this brief.

7. TESTS
- New file src/test/profile102.test.tsx, concrete cases: (a) a band card renders no [data-variant="band"] breakdown row and still renders the overall; (b) the overall figure and its OVERALL label sit in one column with text-align center, and the figure uses the 20px band style; (c) a single-media review renders data-pp102-band="photo" over the media; (d) a 4-image all-photo review renders FeedPhotoGrid with no band markup or fade inside any tile and renders data-pp102-band="under" after the grid, with the full course name and the +N still present; (e) a mixed album (photo + video) and a 3-photo album render the on-photo band, no mosaic; (f) a review with no overall renders no overall cell; (g) the same 4-image review outside the owner profile (Clubhouse feed, non-owner card) is unchanged: no band, mosaic as before; (h) a non-review 4-image post is unchanged.
- Existing test edits: the ONLY authorised changes are in src/test/profile99.test.tsx: assertions that require the band card's breakdown row (data-variant="band", the four band cells, their order or labels) to be PRESENT may be changed to assert it is ABSENT; assertions pinning the old overall size (44px) or right alignment may be changed to the new values in section 2; and, if the 'band' variant is removed, test cases whose sole purpose is pinning that variant's markup may be removed. List every changed or removed line (old → new) in the report. Any other existing test that fails: STOP AND REPORT with the exact error. Do not add to buttonBaseClassGuard's KNOWN list.
- Run each focused file on its own (profile102, profile99, and the feed review / FeedPhotoGrid / ReviewScoreRow files that touch these components), then the full suite: four sequential JSON shards, one per call, eight-way fallback only on the tool limit, committing evidence per shard. Baseline is the Brief 100 after-total; reconcile every file.

8. REPORT
.lovable/reports/brief102/report.md: what changed (files and paths), the authorised test edits (old → new), counts reconciled per file, preview screenshots at 320 and 390 of the four mock cases (album tall, album wide, album with long name and people, single video review) if the preview can show them, and the section 6 finding. Ben does the signed-in device check.
