# Brief 125 — Tour hero full names, no glass photos

## Changes (client only; no SQL, migrations or feed_config)
- HybridGlassCard: faces block and `faces` field removed; SquircleAvatar import removed. .ov48-faces CSS kept for HeroCourseRecord.
- overviewStrokeCard: full trimmed name for leader/champion; team names = resolveBoardEntity 'full' lines joined "\n"; tied sub = full names (teams: full prose) joined " · ". facesFor deleted with its avatar import and unused surname imports.
- overviewSkinsCard: tied/shared names use full `name`; faces removed. Recap card: faces removed, winner.name kept. News glass inherits via overviewStrokeCard.
- CSS: .ov48-glass-name pre-line / overflow visible / clip / overflow-wrap anywhere / line-height 1.2 (16px/14px <360 unchanged); .ov48-glass-sub line-height 1.4.

## Tests
- New src/test/tourHeroNames125.test.tsx: 12 tests.
- Approved corrections (6), commit 6a7a391cbc:
  1. tourOverviewHybrid48 "a confirmed stroke champion has one face…" → "…has no face and a to-par figure": `expect(c?.faces).toHaveLength(1)` → `expect(c).not.toHaveProperty('faces')`; figure '−3' kept.
  2. "tied live leaders … two faces" → "… no faces": `expect(c?.faces).toHaveLength(2)` → `expect(c?.name).toBe('2 tied'); expect(c).not.toHaveProperty('faces')`.
  3. "glass faces are capped at three" deleted (`toHaveLength(3)` on [data-face]); faces no longer exist.
  4. brief64News line 270: `expect(card?.faces?.[0].key).toBe('winner')` → no faces + `card.name` = 'Nicolai Von Dellingshausen'.
  5. brief64News line 284: `expect(empty?.faces).toBeUndefined()` → `not.toHaveProperty('faces')` (typecheck).
  6. tourOverviewHybrid48 line 80: same pattern (typecheck).
- Affected files: 138/138 across 7 files; typecheck clean.

## Full suite (foreground, sequential)
| Shard | Tests | Files | Record commit |
|---|---|---|---|
| 1 | 2,592/2,592 | 268 | b7553fcedd |
| 2 | 3,640/3,640 | 268 | c8c13f3cf4 |
| 3 | 3,097/3,097 | 268 | da0b3e3ea5 |
| 4 | 3,554/3,554 | 270 | 634f474ef1 |

Before: 12,872 / 1,073 (Brief 124). After: **12,883 / 1,074**, zero per-file deltas vs expected. Delta: +12 tests/+1 file tourHeroNames125.test.tsx; −1 test tourOverviewHybrid48.test.tsx (deleted "glass faces are capped at three").

## Visual checks
Signed-in 390/320 screenshots unavailable in the sandbox (preview sits on /auth); Ben checks on device after publishing.
