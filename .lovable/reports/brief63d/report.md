# Brief 63D — Live tab, search (report)

Status: built; four shards NOT run (held with Brief 63's 12 pending test failures; no existing tests edited).

## Built
- §1 Existing 34×34 head button toggles the field and swaps to ✕; closing clears the query; existing effect autofocuses.
- §2 Shared SearchFieldBox unchanged; tab-scoped CSS skin in liveTab63.css (`.lb63-search-field`) applies 40px/14 radius/#18181D/1px .12 border/0 14px padding/10px gap, .5 magnifier, 15px/500 text, plain 13px .5 clear ✕ (shown only with text, SearchFieldBox behaviour). Overrides use !important because the shared box sets inline styles.
- §3 Existing name filter. Board header/rows unchanged; Your players and cut line hidden while a query is active; footnote via `liveTabSearchFoot` ("{n} players match “{query}” · clear the search to see everyone", singular "1 player matches"); no match shows the existing noPlayersMatch empty state inside the card.
- Locale keys `liveTab.search.matchOne/matchOther` in six locales.

## Tests
- New `src/test/brief63dSearch.test.tsx` (4): open/filter/clear with autofocus; Your players and cut hidden while searching; footnote keys singular/plural; no-match in card. Focused 63–63D: 27 passed.
- Projected full total once shards run: 11,150 / 994 + 12 + 4 + 3 + 4 + 4. Not claimed until shards pass.

No SQL, migrations, feed_config or round_pool_cap changes. No live event in preview: no screenshots.
