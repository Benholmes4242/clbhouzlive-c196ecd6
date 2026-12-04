# Brief 99 · shard 6/8 stop
Failure: src/test/fixOverflowSource.test.ts:66:24 — "all non-test inline grids declare columns except the three wizard-owned files"
AssertionError: expected [ …(3) ] to deeply equal []
Violations (Brief 99 origin, golfer owner-card "…" button):
- src/components/feed/FeedCard.tsx (×2): { flex: 'none', display: 'grid', placeItems: 'center', width: 30, height: 26, marginRight: -6 }
- src/components/feed/ReviewPostCard.tsx: same object
Shards 1–5 clean (exit 0, zero marker hits). Shards 7–8 not run. No fix applied, no test edited.
Proposed app-only fix: add gridTemplateColumns: '1fr' (or switch to display:flex + alignItems/justifyContent center) on those three objects; no test edit.
