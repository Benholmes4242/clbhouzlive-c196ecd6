# Brief 232 — Top 100: triangles instead of arrows

Top100CompareChart.tsx line 43 gap: `${up ? '▴' : '▾'}${Math.abs(row.divergence)}`; line 30: `▴{move} this month` / `▾{Math.abs(move)} this month`. No other ↑/↓ on the tab.

Tests changed (arrow swap only): top100GolfersVersus.test.tsx:97; brief73Top100OneChart.test.tsx:44,49,54,59,81 (two names renamed); Top100CoursesHubPanel.test.tsx:196 (authorised by Ben at 12:20 UTC).
New: src/test/brief232.test.tsx, 5 checks.

Suite (`bunx vitest run --shard=N/4 --maxWorkers=2`): before 16,224 / 1,220 / 0; after 16,229 / 1,221 / 0. +5 in brief232.test.tsx; two brief73 names renamed ↑2→▴2, ↓3→▾3. Parts f27feacb46, 546c8733dd, bc896a4129, 8dcec20697.
Screenshot: brief232-top100-triangles.png in Files. The this-month line had no live data at capture; covered by tests only.
