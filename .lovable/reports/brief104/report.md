# Brief 104 report — coach avatar and head-to-head row

## Changes
- New `src/components/profile/handicap/whs/sections/compare/HeadToHeadFace.tsx`: the single 30×32, 34% radius, 2px A.CANVAS border, cover-photo / initials-on-fallback-gradient face. `HeadToHeadEntryRow`'s `Face` now renders it with identical styles (output unchanged, `data-hh-entry-face` kept).
- `CoachProfileLine` (BusinessCoachCards.tsx): `SquircleAvatar size={18} hairlineRing` replaced by `HeadToHeadFace` (`data-coach-face`); fallback id = `coachId(coach)` or the name. Text, PRO badge, chevron and 44px row unchanged.
- `profile98.css`: removed `.pf98-coach-shell .coach-profile-line > div` 24×24/8px override; removed the `.pf98-compare` box rule, line `display:none`, `b` font-size, last-span `font-size:0` and its `::after '›'`, and the face override. Kept `b::after ', head to head'`; added `.pf98-compare { padding:0 16px; }`. Row now ends with one "Compare ›" inside 16px gutters.
- No weight above 700, no amber, no press-scale, KNOWN list untouched. No SQL, migration or new query.

## Tests
- New `src/test/profile104.test.tsx`, 4 tests (a–d from the brief). (c) is asserted structurally (jsdom has no layout): row width 100% with no side margins, gutters from container padding.
- No existing test edited. Focused runs (one at a time): profile104 4/4, cb116NameCoach 44/44, brief60CoachPros 8/8, hh3HeadToHead 24/24, profile98 20/20, buttonBaseClassGuard 2/2, noPressScale 2/2.

## Full suite (4 sequential JSON shards)
| Shard | Tests | Files | Result | Commit |
|---|---|---|---|---|
| 1 | 2,892 | 263 | all passed | 9581c95831 |
| 2 | 2,882 | 263 | all passed | 0d9b4c7d2a |
| 3 | 2,916 | 263 | all passed | 740764129f |
| 4 | 3,145 | 262 | all passed | 550f20615f |

Before 11,831 / 1,050 → after 11,835 / 1,051. Per-file reconciliation: every file identical to Brief 103 except added `src/test/profile104.test.tsx` (+4 tests, +1 file). Build OK.

Implementation commit 6e6dde9d46.

## Open
- Real-device 320/390 visual check of the coach row and head-to-head row (Ben).
