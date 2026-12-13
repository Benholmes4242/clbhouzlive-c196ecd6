# Brief 175 — Review wizard media tiles match the post wizard; one viewer for both wizards

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json`.

## Build
- §1 `src/features/review-v2/components/MediaTray.tsx` (appearance="step1", non-empty only): each `.rw-tile` takes inline width/height from `wizardTileSize({ naturalWidth: item.width ?? undefined, naturalHeight: item.height ?? undefined }, items.length)`, radius 18; strip gap 10 (inline). Add tile: 120 wide (110 with one item), tile height, radius 18, 1.5px dashed rgba(255,255,255,0.22), Plus 22 then "Add" 13px/600 rgba(248,250,252,.72), column gap 6; same onClick, aria-label, data-step1-add and `rw-add` class. `review-wizard130.css` is unchanged: the empty state still reads its 92×116 `.rw-add` rule, and the geometry for filled strips is inline so that rule keeps serving the empty state.
- §2 `src/features/post-v2/StageComposer.tsx`: `openShot` keeps `setHeroShotId` and opens `MediaPreviewViewer` (portalled to `document.body`) at the tapped index; items built as ReviewComposerV2 builds them (hlsUrl only for a video with a streamId whose previewUrl is not a blob). The pencil (`onEdit`) still opens the media sheet. The video composer uses the same strip, so its single tile opens the viewer too.
- A tile tap no longer calls `setActiveIndex` (the brief says closing the viewer leaves the composer unchanged); the pencil still sets it.

## z-index values (§2)
- `MEDIA_PREVIEW_Z` = 9999 (unchanged; the viewer's default floor).
- `POST_COMPOSER_Z` = 12000 (unchanged); media sheet = 12001 (unchanged).
- New `POST_COMPOSER_VIEWER_Z` = `POST_COMPOSER_Z + 2` = 12002 in `src/lib/zLayers.ts`.
- `MediaPreviewViewer` gained an optional `floorZ` prop (default `MEDIA_PREVIEW_Z`); only the post wizard passes it. Every other caller is layered exactly as before. The viewer still claims its layer, so its z is max(12002, highest claimed + 10).

## Tests
Authorised edits (recorded in `test-edits.diff`), each one out / one in:
- `reviewStepOne.test.tsx`: 'step 1 tiles are 92×116 with the add tile after them and chips drawn' → 'step 1 tiles follow the post wizard shot geometry with the add tile after them and chips drawn'. Removed `expect(wizardCss).toMatch(/\.rw-tile\{[^}]*width:92px;height:116px/)` and `expect(wizardCss).toMatch(/\.rw-add\{[^}]*width:92px;height:116px/)`; added the four inline size expectations (360px, 270px, 110px, 360px). Why: the filled strip now follows the post wizard's geometry.
- `brief171.test.tsx`: '…tapping photo 2 opens its media sheet' → '…tapping photo 2 opens the viewer at photo 2'. Removed `expect(screen.getByRole('dialog')).toHaveTextContent('2/3')`; added `getByText('2 / 3')` and no dialog. Why: a tile tap opens the viewer.
- `wizardFixes134.test.tsx`: "opens that shot's media sheet" → "opens that shot in the viewer". Removed `expect(screen.getByRole('dialog')).toBeInTheDocument()`; added `getByText('2 / 2')` and no dialog. Same reason.

New `src/test/brief175.test.tsx`: 16 cases (the brief lists 6). The six listed, plus: portrait floor 0.6; radius/gap/dashed edge/Plus/label typography; Add keeps label, marker and picker tap; video duration and play marks; default appearance keeps 72px tiles; the viewer's z above the composer; a video with no streamId carries no hlsUrl. Mutation check: with the old `openShot` restored, 6 of 16 fail.

## Runs
| Run | Passed | Files | Commit |
|---|---|---|---|
| brief175.test.tsx | 16 / 16 | 1 | 2d3d6b74d5 |
| Related | 729 / 729 | 53 | 8251a0e600 |
| Shard 1 | 3,274 / 3,274 | 283 | c5b17ab948 |
| Shard 2 | 3,335 / 3,335 | 283 | 36be5812ad |
| Shard 3 | 3,597 / 3,597 | 283 | c815106135 |
| Shard 4 | 3,673 / 3,673 | 283 | 209fc9d931 |

## Reconciliation against brief174
13,863 / 1,131 → 13,879 / 1,132 (+16 cases, +1 file). Sole count delta: `src/test/brief175.test.tsx` 0 → 16. Three cases renamed one-out/one-in (above), net 0 in each file. No file removed. Full list in `reconciliation.json`.

## Not checked
Nothing was exercised signed in or on a real phone.
