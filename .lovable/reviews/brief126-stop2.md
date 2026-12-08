# Brief 126 — STOP 2 (after the 37 approved test corrections)

Applied: #1–20, #22–24, #26–37 exactly as proposed. Held: #21 and #25 (wrong as written — the key items are already inside `.t100b-key`, so scoping cannot change the count; the third item is a real "Golfers agree" now that the official top 10 includes an agreeing row).
Typecheck: clean (0 errors). Affected rerun (69 files): **944/949, 5 failed** — record `.lovable/reports/brief126/affected-run2.json`. Shards not started.

Failures:
1. top100GolfersVersus "the key has Official and Golfers items without agreement" — expected 2, got 3 (held #21).
2. top100GolfersVersus "'Golfers agree' joins the key only where an agreeing row is on screen" — expected 2 on the card, got 3 (held #25).
3. whatsBeenPlayedHero "shows the list card row…" L40 — `'Best of 172 rounds'` vs expected `'Lowest gross of 172 rounds'`. The stop report's #9 named only the label line; this sub line was missed.
4. coursesRecentlyPlayed79A "background promotion excludes…" L106 — my abroad-fixture expectation `['county','nation','rest']`; the rail renders `['county','rest','nation']`. Fixture-order guess of mine.
5. coursesRecentlyPlayed79A "background activity refreshes lower cards without replacing their load-time seen ordering" L120 — after a fresh round on `nation`, the abroad rail order changed. Either the abroad-only rail no longer holds load-time ordering (possible app regression) or the fixture needs a seen state; needs investigation before any test change.

Proposed: #3 → `'Best of 172 rounds'`; #4 → `['county','rest','nation']`; #1/#2 → expect 3 items with items[2] 'Golfers agree' on rows(19), and pick a fixture without agreeing top-10 rows for the card in #2; #5 → investigate first, no change proposed yet.

## Update (user ruling 10:40)
Applied #1 (fixture `reversed(18)`: no agreeing row anywhere, 2 key items), #2 (fixture `reversed(21)`: agreeing row at rank 11; 2 on page, 3 in SEE ALL 21), #3 ('Best of 172 rounds'). Both files 45/45.

Investigation (read-only):
- #4 follows the rail rule. county has 3 rounds → first. rest and nation tie on activity (1) and latest date (2026-12-02); `orderRings` has no further key, so the stable sort keeps input order (rest, nation). Fixture-only. Proposal: give `rest` and `nation` distinct dates so the rule decides, e.g. nation 2026-12-02 and rest 2026-12-01, and expect `['county','nation','rest']`.
- #5 is a pre-existing app gap that Brief 126 exposed, not a regression it introduced. Before and after Brief 126, the lower rails snapshot only `seen` and the exclusion set at load; `buildRails` re-sorts live `groups` by activity on every render. Pre-126 the test passed only because `nation` sat alone in the home rail. Under the Brief 78 rule (new rounds must not reorder lower rails), the code breaks the rule. Proposed app fix in WhoPlayingSection.tsx: snapshot each lower rail's course order once, at first ready. Later renders keep that order, refresh card contents from live groups, and append any newly qualifying course at the end. No test change needed for #5 then.
