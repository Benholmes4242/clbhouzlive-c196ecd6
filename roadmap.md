# Brief 115 — Golf club profile

- [x] Build club-only hero, glass, actions and tiles while preserving the non-club Brief 110 path.
- [x] Add pure club formatting rules and rebuild You, How it plays, What golfers say, Their followers, The team, Visiting and Posts in the signed-off order.
- [x] Add `src/test/club115.test.tsx` coverage for every required rule and state.
- [x] Apply Ben's three exact new-test-only corrections, keeping 39 tests.
- [x] Apply the 29 approved corrections without changing test counts.
- [x] Apply the narrowed correction 22: separate member profile control; native review button owns chip/text/meta, without nested buttons or changing club115's profile assertion.
- [x] Apply the two further approved test-only corrections without count changes and key club team rows by member identity, falling back to row id.
- [x] Rerun all 21 club files: 389/389 passed, no count change.
- [ ] **STOP:** unchanged businessProfile110 and cb112–cb119 run: 333/338 passed, five unexpected failures in cb112, cb113, cb115, cb117 and cb119; exact errors in report. No further corrections authorised.
- [ ] Verify 390px and 320px layouts where preview access permits; record signed-in limitations.
- [ ] Run four sequential full-suite JSON shards against 12,336 tests / 1,064 files, committing evidence per shard and reconciling every delta.
- [x] Update `.lovable/reports/brief115/report.md` with every approved before/after, exact stop errors and evidence; commit and provide its hash. Full completion remains blocked by the five failures. No SQL, migrations, deployment or publishing.
