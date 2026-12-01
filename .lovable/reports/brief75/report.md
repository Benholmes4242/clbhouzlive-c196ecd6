# Brief 75 — event switcher (STOPPED at shard 1)

Files touched: new OverviewEventSwitcher.tsx; OverviewHero.tsx (switcher rendered under OverviewTourSwitcher; chipOptions memo and its TOUR_LABEL/shortTournamentToken imports removed — shortTournamentToken stays in tourOrder.ts, still imported by OverviewHybridComingUp.tsx); hybridOverviewRules.ts (eventSwitcherName, eventSwitcherPlace); new _shared/countryName.ts (countryIso/countryName moved verbatim); player-v2/playerRules.ts (imports them); tour-overview-hybrid.css (brief rules + `height:auto` on segments, matching .ov48-switcher, to override the Button default height); new src/test/brief75EventSwitcher.test.tsx (+6).

Not changed: chipRowRef and its scroll effect in OverviewHero.tsx are also dead (ref never attached) but were not used only by chipOptions; left in place.

Stored values (read-only REST read): Nedbank Golf Challenge in honour of Gary Player — venue_city "Sun City", venue_country "ZAF"; Capital.com Australian Open — "Melbourne", "AUS". countryName does not map ZAF (only RSA→ZA), so the segment reads "Sun City, ZAF", not the mock's "Sun City, South Africa". Awaiting ruling.

Shard 1/4: 2,781 tests, 2,780 passed, 1 failed — noPressScale.test.ts:122 (18.3s, STACK_TRACE_ERROR), same as Brief 74 shard 1. Shards 2–4 not run.
