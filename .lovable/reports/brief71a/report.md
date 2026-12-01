# Brief 71A — Player skeleton matches the hybrid hero

## Files touched
- src/components/skeletons/PlayerPageSkeleton.tsx — wrapper paddingTop removed (no env/--sat added); P1 squircle and bottom-aligned column removed; hybrid hero bone: band (PLAYER_BACKDROP, paddingTop HERO_CONTENT_TOP, paddingBottom HERO_CONTENT_BOTTOM), masked dark cutout bone at top CHROME_CLEARANCE / right -14 / 240 × 180, kicker row 16.5px, two-line name bone (30px × 1.02, max-width 200), two-line body bone (13.5 × 1.45, max-width 260), four 68px tiles, follow-pill row; first existing section bone follows.
- src/test/brief71aPlayerSkeleton.test.tsx — new, +1. First run failed on my own new assertion (jsdom drops the nested var()/env() CHROME_CLEARANCE value, `expected '' to be 'var(--chrome-clearance, …'`); the top is now read from source. Shard 4 rerun; no existing test touched.
- No existing skeleton test asserted the P1 anatomy, so none changed.

## Measured tops, 390×844 headless (status-bar inset 0)
Skeleton is the same for every player.

| Element | Skeleton | Wallace (1-line name, college) | Parry (1-line, no college) | Thompson (2-line, college) | Neergaard-Petersen (3-line, college) |
|---|---|---|---|---|---|
| band | 0 | 0 | 0 | 0 | 0 |
| cutout (top/right/w/h) | 72/404/180/240 | 72/404/180/240 | 72/404/180/240 | 72/404/218/240 | 72/404/180/240 |
| kicker | 193.9 | 193.9 | 193.9 | 193.9 | 193.9 |
| name | 218.4 | 221.9 (+3.5) | 218.4 | 221.9 (+3.5) | 221.9 (+3.5) |
| body | 285.6 | 258.5 (−27.1) | 255 (−30.6) | 289.1 (+3.5) | 319.7 (+34.1) |
| tiles | 354.7 | 366.7 | 363.2 | 397.3 | 408.4 |
| first section | 472.7 | 485 | 481.5 | 515.6 | 526.6 |

## STOP — rule 4 cannot hold for every player
The loaded hero's text tops depend on the data, so one fixed skeleton cannot match all of them within 2px:
- Name top: 218.4 without a college stamp and 221.9 with one (the stamp makes the kicker row 20px, not 16.5). I used 16.5, so names only move down (by 3.5px) and never up.
- Body top: the brief asks for a two-line name bone, so the body bone sits at 285.6. For one-line names the body moves up 27–31px when data lands, which breaks "nothing may move up". A one-line name bone would avoid that but go against item 2.
- Tiles and first section: these only move down (by 8–54px), because the loaded content is taller.
- Cutout width follows the photo (180–218px); the bone is 180 and the wider loaded photos extend it leftwards.
Needs a ruling on the name-bone lines (and whether ±3.5 on the name is accepted). Nothing else was adjusted.

## Item 5
The Suspense fallback and the in-page loading state both render this component. The in-page state was measured (data requests held). The Suspense fallback renders outside TourHubShell; it was not captured on its own.

## Captures
side-by-side-<id>.png (skeleton left, loaded right), <id>-skeleton.png, <id>-loaded.png.

## Tests
Four sequential shards, json: 2,781 / 2,718 / 2,855 / 3,075 = 11,429 tests, 1,017 files, 0 failed/skipped (shard 4 rerun after fixing the new test). Against 11,428 / 1,016: +1 test, +1 file, brief71aPlayerSkeleton.test.tsx "wrapper has no --chrome-total-h padding and the cutout bone sits in the cutout box". Build OK.
