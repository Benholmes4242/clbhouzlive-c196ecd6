# Brief 126 — final
Suite: 12,905 / 12,905 across 1,075 files (shards 3,119 + 3,124 + 3,272 + 3,390; 269/269/269/268 files), sequential foreground, `vitest run --shard=i/4 --maxWorkers=2`.
Baseline Brief 125: 12,883 / 1,074. Delta +22 tests / +1 file:
- +25 in new coursesPage126.test.tsx (24 brief tests, plus 1 approved test: "a fresh round does not reorder the Abroad rail and a new course appends at the end").
- −3 deleted (approved #12, #14, #33): brief78 "(h) NEW tag is dark glass…", 79A "Your county renders below the default For you rail…", Top100CoursesHubPanel "the leaderboard card shows with four played".
App fix #5: lower rails hold their load-time order (holdRailOrder in playedRings.ts, used by WhoPlayingSection.tsx).
Typecheck clean. Affected 950/950 across 69 files.
