# Roadmap

- [x] Brief 95: restore GuestJoinCard as a static import; remove only its contrary speed95 assertion.
- [x] Rerun all four Brief 95 after-shards sequentially: 11,734 tests / 1,043 files, +8 / +1 solely speed95.
- [x] Refresh Brief 95 measurements and report the guest-card scope change and clean after-total.
- [ ] Brief 96: trace the three remaining focused failures to their sheet callers; revert only callers absent from the launch-critical static graph, and stop with the chain for any launch-reachable caller.
- [ ] Brief 96: rerun the original focused set with unchanged mocks; if clean, limit speed96 test 3 to launch-reachable callers and document static reversions.
- [ ] Brief 96: use the clean 11,734 / 1,043 baseline; finish speed96, typecheck, four sequential shards, MEASURE and the full report, including Brief 95 report commit b6c1d253e3.
- [ ] Signed-in 320px/390px states: Ben's device check; unavailable here.
