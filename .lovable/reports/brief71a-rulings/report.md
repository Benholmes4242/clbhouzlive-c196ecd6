# Brief 71A rulings

1. The name bone is now one line (30 × 1.02). The body bone is 77px tall (just under four 13.5 × 1.45 lines), so the skeleton lands at or above John Parry's loaded tops.
2. The name bone stays at 218.4. A +3.5px move down with a college stamp is accepted.
3. Both loading paths were measured: the cold load (Suspense fallback, with the PlayerPage module held) and the in-page loading state (with data requests held).

## Measured tops, 390×844 headless
| Element | Skeleton, cold load (Suspense) | Skeleton, in-page loading | Wallace | Parry | Thompson | Neergaard-Petersen |
|---|---|---|---|---|---|---|
| band | 0 | 0 | 0 | 0 | 0 | 0 |
| cutout (top/right/w/h) | 72/404/180/240 | 72/404/180/240 | 72/404/180/240 | 72/404/180/240 | 72/404/218/240 | 72/404/180/240 |
| kicker | 193.9 | 193.9 | 193.9 | 193.9 | 193.9 | 193.9 |
| name | 218.4 | 218.4 | 221.9 | 218.4 | 221.9 | 221.9 |
| body | 255 | 255 | 258.5 | 255 | 289.1 | 319.7 |
| tiles | 362 | 362 | 366.7 | 363.2 | 397.3 | 408.4 |
| first section | 480 | 480 | 485 | 481.5 | 515.6 | 526.6 |

Against Parry: body is equal, tiles are 1.2px above and first section is 1.5px above. Nothing moves up for any of the four players.

## Files
- src/components/skeletons/PlayerPageSkeleton.tsx
- src/test/brief71aPlayerSkeleton.test.tsx — authorised: added `expect(container.querySelectorAll('[data-player-skeleton-name] > *').length).toBe(1);`. Same case; count unchanged.

## Tests
Shards 2,781 / 2,718 / 2,855 / 3,075 = 11,429 tests, 1,017 files, 0 failed/skipped. Unchanged from 11,429 / 1,017. Build OK.

Captures: ruling-cold-skeleton.png, ruling-inpage-skeleton.png.
