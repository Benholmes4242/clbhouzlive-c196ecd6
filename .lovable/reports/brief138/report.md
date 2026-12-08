# Brief 138 — darker picker tiles, photo-layer morph, round play icon

Client only. No SQL, migrations, triggers or feed_config.

## 1. Picker tiles state = search
- Backdrop `rgba(10,10,12,.80)`, blur 26px saturate 1.3 in both states (was .55 in tiles). The `[data-view=search] .prp-blur` override is removed, so the backdrop no longer transitions on expand. The swipe fade still multiplies .80 by `--prp-k`.
- Both tiles `rgba(255,255,255,.05)` / border `.12` (was .07 / .14). The search-state tile override and the tile's background-color/border-color transitions are removed. Grow, Post fade/drop and the content crossfade are unchanged. Reduce transparency and the opaque fallback are unchanged.

### Contrast (tile composited on the .80 backdrop; app page #0A0A0C, and the worst case of a white page behind)
| Element | on #0A0A0C page | white page behind (worst) |
|---|---|---|
| Title #F8FAFC | 17.23:1 | 9.18:1 |
| Line rgba(248,250,252,.66) | 7.98:1 | 5.07:1 |
| Chip border .20 (before) | 1.88:1 ✗ | 1.78:1 ✗ |
| Camera outline .28 (before) | 2.52:1 ✗ | 2.21:1 ✗ |
| Chip border and Camera outline **raised to .36** | **3.34:1** | 2.71:1 |

**Raised:** the chip border went .20 → .36 and the outline Camera button border .28 → .36. Both now pass 3:1 on the app's #0A0A0C pages. Only a bright page blurred behind the picker stays below 3:1, and reaching 3:1 there would need about .42; that is left for Ben to rule. No test asserted the old values.

## 2. Round play icon
`.pw-hero-play` now has width/height 44px. PlayGlyph's circle has `flex: none` and `minWidth: size`; size, colour, triangle and position are unchanged. Other PlayGlyph users (SlideThumb strip/drafts/editor, MomentTile, GolfPostSections) only gain the no-shrink rule, so their circles stay round.

## 3. Photo into review
ReviewCourseHero wraps the photo (or fallback) and `<PhotoBandFade>` in `.rv2-photo-layer` (absolute, inset 0). `review-course-photo` moves to that layer, still only while `morphCourseId === courseId`. The `<img>` keeps its `data-morph-photo` marker only so the decode wait still finds it. The masthead gets `review-course-masthead` while morphing: new-only, opacity 0 until 250ms, then a 200ms fade with a 6px rise. Old/new photo snapshots use object-fit cover at 100%. Timing (450ms, cubic-bezier(.2,.8,.2,1)), the 15px→0 corners, the 300ms root crossfade and the no-view-transition fallback are unchanged. With no morph, the layer has no name and draws the same pixels in the same order, so other arrivals are unchanged. This was **not confirmed visually**: step 1 needs a signed-in member. The iOS morph, and whether any jump remains on landing, **were not observed**: no device here. Ben checks both.

## 4. Tests
- New `pickerDark138.test.tsx`: 6 tests.
- Authorised edit, `pickerSearch136.test.tsx` "…darker values" (one body, generated for both `find` and `tile`). Old assertions:
  - `expect(css).toContain('.prp[data-view=search] .prp-blur{background:rgba(10,10,12,calc(.80 * var(--prp-k)))}');` → `expect(css).toContain('.prp-blur{background:rgba(10,10,12,calc(.80 * var(--prp-k)))');`
  - `expect(css).toContain('.prp[data-view=search] .prp-tile[data-tile=review]{overflow:hidden;cursor:default;background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.12)}');` → two assertions on the base tile's `.05` background and `.12` border.
- No postReviewPicker135 assertion checked the old values. No test asserted the morph name on the `<img>`, so neither file needed further edits.
- Affected run: **854 / 854, 71 files** (`affected.json`).

## Shards (foreground, one at a time, each JSON committed and checked in `git ls-tree` before the next)
| Shard | Tests | Files | Commit |
|---|---|---|---|
| 1/4 | 3,145 | 272 | `3d426dc425` |
| 2/4 | 3,211 | 272 | `c8782a7a01` |
| 3/4 | 3,304 | 272 | `07c113b6c2` |
| 4/4 | 3,494 | 271 | `a75429d9ad` |

Total **13,154 tests / 1,087 files**, 0 failures. Per-file comparison against Brief 137's shard JSON (still in the sandbox's /tmp, never committed): the only file that changed count is `src/test/pickerDark138.test.tsx`, which is new (absent → 6). Delta +6 tests / +1 file. Shard totals differ from 137 only because the new file shifts the shard boundaries.

## Commits
App `b4602a37d8`; Brief 137 report correction `6589659cd0`; shards above; this report is the next commit. An earlier background shard-1 commit `a03b709d90` was lost when the turn ended (the same cause as Brief 137) and is not on main.

## Ruling follow-up (after 6e90b39153)
- Chip border and Camera outline raised .36 → **rgba(255,255,255,.42)**. Measured: **4.09:1** on the app's #0A0A0C page and **3.13:1** with a white page behind the picker, so both meet 3:1. Nothing else changed. No test asserted .36 for these edges, so no test was edited.
- App commit `14cc086e77`. Affected run **140 / 140, 9 files** (`affected-2.json`).
- Shards in the foreground, each JSON committed and checked before the next: 1/4 3,145 `b2cc87b598`; 2/4 3,211 `8afa20621e`; 3/4 3,304 `4fd36fe539`; 4/4 3,494 `d5630a58cf`. Total **13,154 / 1,087**, 0 failures, identical to the baseline.
