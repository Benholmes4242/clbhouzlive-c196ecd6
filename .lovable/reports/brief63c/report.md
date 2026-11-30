# Brief 63C — Live tab, suspended (report)

Status: built; four shards NOT run (held with Brief 63's 12 pending test failures; no tests edited).

## Built
- §1 Trigger: existing `suspended` flag (live and current_round_status = 'suspended').
- §2 Hero: unchanged suspended path of OverviewHybridPhoto — kicker from the existing suspended heroStateLine, `ov48-kicker-suspended` (#F2A33A via --ov48-warning), no live dot. Leader card sub-line "{Lead words} when play stopped" via the Brief 63A tab-only `betweenTab` opt-in, now also applied when state is suspended (overview passes none). Lead words shared with 63A through one helper (`liveTabLeadWords`), new `liveTabSuspendedSub`.
- §3 Note card `.lb63c-note` directly under the hero, above the tiles, at the exact specified geometry/colours/copy.
- §4 Tiles, Your players and board as Brief 63; board head `live={!between && !suspended}`. Scores rendered as received.
- Locale keys `liveTab.suspended.*` in six locales.

## Tests
- New `src/test/brief63cSuspended.test.tsx` (4): suspended hero + note + no board live dot; flag cleared returns to live; sub-line wording; real hero renders the amber kicker with no live class.
- Focused: 5 files / 60 tests passed.
- Projected full total once shards run: 11,150 / 994 + 12 + 4 + 3 + 4 (brief63, 63a, 63b, 63c). Not claimed until shards pass.

No SQL, migrations, feed_config or round_pool_cap changes. No suspended event in preview: no screenshots.
