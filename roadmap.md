# Brief 115 — Golf club profile

## Brief 118 — Courses tab
- [x] Apply exactly the 21 approved corrections; #13 retains adjacent ranked 10px and separate 0px/22px/12px boundary assertions; only #14/#20/#21 rename cases.
- [x] Apply the two subsequently approved test-only corrections (class/source z-index and direct sibling adjacency); all other assertions and counts unchanged.
- [ ] Jointly verify Briefs 117/118 in four sequential JSON shards, expected 12,492 / 1,068; blocked by the two affected-test failures.
- [x] Write Brief 117 report with source-audited Nedbank THRU cause, other changed board states and saved counts; final joint verification remains pending.
- [ ] Rebuild the hero and shared Courses/Top 100 switcher from canonical course-page pieces.
- [ ] Move every Courses-tab section to Head86 and the signed-off spacing, leads, tiles and loading shells.
- [ ] Remove gold except viewer-owned records; rank Best rated only at the shared two-rating floor, with chunked enrichment and in-memory reveals.
- [x] Add pure rules and `coursesTab118.test.tsx` (38/38); run every affected file and stop once with all unexpected failures.
- [ ] STOP: approved rerun is 839/841 (two failures at coursesHeroPlaceScrim:121 and coursesListPhotoCards:242); approval required for the two precise test-only proposals. Initial gate was 820/841 across 73 files, with 21 failures in 10 existing files. `.lovable/reports/brief118/report.md` lists every exact error and proposed count-preserving correction; no existing test edited and no shards run.
- [ ] After the new approval and a clean affected gate, run four sequential full-suite shards jointly verifying Briefs 117/118, expected 12,492 / 1,068, with evidence commits and every-file reconciliation.
- [ ] Attempt the required 390px/320px screenshots, measure the Top 100 switcher gap, finish the report and provide its commit hash. No SQL, migrations, feed_config changes, deployment or publishing.

## Brief 117 — Full board sheet
- [ ] Rebuild only the full-board head, opt-in search, field average and EVERYONE heading from existing sheet data.
- [ ] Apply the shared THRU visibility correction; identify the Nedbank root cause and every other affected board.
- [ ] Add pure fullBoard117 rules and comprehensive tests without changing existing tests.
- [ ] Run every affected file, then four sequential full-suite shards; reconcile against Brief 116's 12,413 tests / 1,066 files.
- [ ] Attempt 390px/320px finished/live sheet verification, finish the report and provide its commit hash. No SQL, migrations, feed_config changes, deployment or publishing.

## Brief 116 — Profile-only people
- [x] Build RPC-only feature reads/writes, invite option and title validation without membership changes.
- [x] Add admin list, activity acceptance and Settings listings; replace public people reads only.
- [x] Apply the approved Brief 116 stop corrections and rerun all 51 affected files: 1,211/1,211 passed; profileOnly116 retained 38/38 and the preview's last recorded build is OK.
- [x] Record signed-in verification refusal: external Supabase cannot mint a preview session; 390px/320px screens unverified, Ben checks on device.
- [x] Run four sequential JSON shards and commit evidence per shard: 12,413/12,413 passed across 1,066 files; shard 4 evidence commit `5b6cd096f9`.
- [x] Reconcile every file against 12,375/1,065: solely profileOnly116 +38/+1; all 1,065 existing file counts unchanged, none removed or duplicated.
- [x] Finish `.lovable/reports/brief116/report.md` with approved before/after, all shard evidence and the sole `process-push-queue` redeployment requirement. No SQL, migrations, deployment or publishing.

- [x] Build club-only hero, glass, actions and tiles while preserving the non-club Brief 110 path.
- [x] Add pure club formatting rules and rebuild You, How it plays, What golfers say, Their followers, The team, Visiting and Posts in the signed-off order.
- [x] Add `src/test/club115.test.tsx` coverage for every required rule and state.
- [x] Apply Ben's three exact new-test-only corrections, keeping 39 tests.
- [x] Apply the 29 approved corrections without changing test counts.
- [x] Apply the narrowed correction 22: separate member profile control; native review button owns chip/text/meta, without nested buttons or changing club115's profile assertion.
- [x] Apply the two further approved test-only corrections without count changes and key club team rows by member identity, falling back to row id.
- [x] Rerun all 21 club files: 389/389 passed, no count change.
- [x] Apply the five approved club-specific/source-placement test updates; retain counts and unrelated non-club assertions.
- [x] Rerun businessProfile110 and cb112–cb119: 338/338 passed, 9/9 files.
- [x] Run four sequential JSON shards, committing evidence and file-by-file reconciliation after each: 12,375/12,375 passed across 1,065 files.
- [ ] Signed-in named-club 390px/320px visual verification remains unverified: no authenticated named-club browser fixture was established in the prior build; not part of this final test/report continuation.
- [x] Reconcile every file against 12,336 tests / 1,064 files: solely club115 +39 tests / +1 file; every existing file count unchanged.
- [x] Finish `.lovable/reports/brief115/report.md` with all approved before/after, historical stop errors and final passing evidence; commit and provide its hash. No SQL, migrations, deployment or publishing.
