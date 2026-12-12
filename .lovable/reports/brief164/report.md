# Brief 164 — report

## Files changed
- src/index.css — §1 viewer top/bottom shade values.
- src/components/fullscreen-feed/fullscreen-stack.css — §1 legibility text-shadow on the two author lines (see below).
- src/components/feed/PostGolfContext.tsx, src/features/explore-magazine/FeaturedRoundCard.tsx, src/features/explore-magazine/ExploreCard.tsx, src/components/posts/ReviewBottomSheet.tsx — §2 name taps.
- src/components/feed/PostGolfTags.tsx, src/components/feed/FeedCard.tsx — §3 compact grid chips.
- src/components/posts/ReviewBottomSheet.tsx — §4 review comparison clauses.
- src/lib/courseMedia/shotTags.ts (new), src/components/course-media-tab/CourseMediaTabNew.tsx, CourseMediaCanonGrid.tsx, HolePhotoTagButton.tsx — §5 approved media tags; old "Hole N" badge removed, "Tag a hole" kept for own untagged shots.
- src/components/shared/media/MediaPreviewViewer.tsx — §6 preview video controls and scrubber.
- src/test/brief164.test.tsx (new, 9 cases).
- Authorised existing-test edits: reviewSheetCalibration.test.tsx (2 assertions), reviewCardRedesign.test.tsx (1 assertion) now read the two `[data-review-clause]` spans; brief164.test.tsx:243 now asserts the `disablepictureinpicture` attribute (ruled after the 8/9 stop, recorded in stop.md).
- src/integrations/supabase/types.ts appears in the range diff; this brief did not edit it by hand.

## §1 legibility at 390×844
Checked on a pure white photo (worst case) with the real shade and real stack CSS at the real stack offset (16 + 44 + 14 = 74px above the bottom). Screenshot: legibility-390x844.png.
- Scores strip (≈93px above bottom, shade ≈.60): readable; unchanged.
- Pill row (≈194px, shade ≈.26): readable, because the Played-with chip carries its own glass backing; unchanged.
- Author name line (≈133px, shade ≈.48): white measured about 3.6:1, not readable enough on a bright photo → `.fs-author-name` gets `text-shadow: 0 1px 8px rgba(0,0,0,.45)`.
- Author meta line (time · Follow, 65% white, just below): weaker than the name → `.fs-author-meta` gets the same shadow.
The shade was not darkened. After the change the viewer tests passed again (55/55 across brief164, brief21ViewerChrome, fullscreenViewerFollow, fullscreenViewerStack, memberShotCredit, pf2HoleGuide; shadow-recheck.json). The shards ran before this CSS-only line; no test reads text-shadow on these selectors.

## §2d audit
No cards beyond the three named files print a member or round name that lacked a tap.

## §6d finding
The post wizard's other video players already have no native controls; nothing changed there.

## Tests
- Focused: stopped at 8/9 (brief164.test.tsx:243, `disablePictureInPicture` undefined in jsdom), then 35/35 after the ruled change.
- Related: 109 files, 1,395/1,395 (a9c5afb6de).
- Shards, each JSON in its own commit: s1 3,249 (bcb6de0ea9), s2 3,311 (4d851de01a), s3 3,432 (87e5c975f5), s4 3,578 (2b91788382).
- Before (brief163c): 13,561 / 1,119. After: **13,570 / 1,120**. The only difference by filename: `src/test/brief164.test.tsx` 0 → 9.

No deploys (no edge function changes).
