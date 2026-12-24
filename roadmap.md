# Brief 249 — Admin invitation sender checks, two findings to ignore

- [x] `accept_invite` refuses with 410 when the invitation is not pending, or its sender is no longer a full admin or is suspended
- [x] Deployed `admin-invite-manage` only
- [x] Cloudflare finding ignored with Ben's reason
- [x] `brief249.test.ts` (16); suite 16,611 / 1,236 / 0, each part saved before the next
- [x] `user_season_stats` Error ignored with Ben's reason
- [x] `resend_invite` refuses a non-pending invitation (Brief 250 Part 6)

# Handicap sync — one fetch per member per day (23 Dec 2026)

- [x] Release: stale-index guard; still sends the date so the claim's signature holds
- [x] Enqueue closes rows an earlier run left open
- [x] Worker: hand back, 30-minute token pause, paced catch-up, one further try after 6 hours
- [x] Refresh on opening the handicap screen (function-enforced hour, parked and deleted excluded)
- [x] Wording: once a day (manage, disconnect, consent)
- [x] Deployed whs-release, whs-sync-enqueue, whs-sync-worker, sync-whs-one; suite 16,637 / 1,237 / 0
- [ ] Waits on Ben: remove the date filter in the release claim, then change the enqueue schedule
- [ ] Waits on Ben: publish the wording when the schedule changes

# sync-whs-one — operator secret (23 Dec 2026)

- [x] Vault-only secret, session precedence, existing sync reuse and audit-before-fetch
- [x] Deployed sync-whs-one only; invalid-secret live recheck returns 401
- [x] Full suite 16,671 / 1,238 / 0; +34 syncWhsOperator.test.ts only; build and independent review clean
- [x] Final report records recovered sequential suite commits and history-persistence gap
- [ ] Malformed-input detail currently caps at 200 characters rather than preserving the full raw input; reported departure
- [ ] Waits on Ben's shell: successful operator sync and real audit-row check
- [ ] Waits on Ben: nightly sensitive_source re-baseline

# Brief 250 — liquid glass badges and the admin resend fix (23 Dec 2026)

- [x] Parts 1–5: PRO, status, Top coach and review tags in the A1 glass, identical to the mock's CSS; old plate tokens removed
- [x] Part 6: resend refuses a non-pending invitation; deployed admin-invite-manage only
- [x] Part 7 test lines; brief250.test.tsx (24) and brief250AdminResend.test.ts (6)
- [x] Typecheck 0; build 0; suite 16,701 / 1,240 / 0, each part saved before the next; lint backlog unchanged
- [ ] Waits on Ben: check the badges on a real iPhone (mask rim, scrolling with the blur)

## Brief 251 — honour medals in liquid glass (M1)
- [x] honours.css medal rules identical to the mock; HonourMedal passes --lg-h, CSS colours the figure
- [x] Two authorised test lines; brief251.test.tsx (36)
- [x] Typecheck 0; build 0; suite 16,737 / 1,241 / 0, each part saved before the next; lint backlog unchanged
- [ ] Waits on Ben: check the medals on a real iPhone (mask rim, blur)

## Brief 252 — seven changes (24 Dec 2026)
- [x] Seven app changes saved; authorised test edits only; new brief252.test.tsx passes 29/29
- [x] Full-suite part 1 saved: 4,051 tests / 311 files / 16 expected failures
- [x] Full-suite parts 2 and 3 saved before the next: 4,108 / 8 failed; 4,293 / 2 failed
- [x] Full-suite part 4 saved: 4,301 / 35 failed; total 16,753 / 1,242 / 61 failed; +29 new minus 13 authorised replacement
- [x] Stop report: all 61 assertions and proposals, before/after totals, Part 1c and 6f inventory
- [x] Lint checked: exit 1, 3,537 errors / 3,340 warnings; increased, not an unchanged backlog. Production build exit 0
- [ ] Browser comparison and phone check not performed
- [ ] Part 7g incomplete: canonical scorecard still uses ScoreMark rather than HoleMarks; reported
- [ ] Holds for Ben's ruling: existing Top 10% test values block typecheck; expected played-tile and composer assertions stay unchanged
- [ ] Part 1c deletion held: brief247.test.ts still imports courseStatusesCache and asserts CourseStatusMark.tsx owns onClick
