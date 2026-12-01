# Briefs 74/75 rulings 2

youAndTour solo (3 runs, all 11/11 passed): file 3,136ms / 3,066ms / 3,140ms; card-placement cases 45/16/42, 28/5/24, 29/5/40 ms.

Files touched: src/test/youAndTour.test.tsx (beforeAll import, 60s hook timeout; beforeAll added to the vitest import; nothing else), src/features/tourhub/_shared/countryName.ts (HK → "Hong Kong" override; flag unchanged), src/test/venueCountryCodes.test.ts (+ HKG → "Hong Kong" assertion, same case).

Shards (json, one per call; shard 1 rerun first because countryName.ts changed):
1/4 2,781 passed · 2/4 2,711 · 3/4 2,865 · 4/4 3,086 = 11,443 tests, 1,020 files, 0 failed, 0 skipped. Matches 11,443 / 1,020.
