# Brief 249 — Admin invitation sender checks, two findings to ignore

- [x] `accept_invite` refuses with 410 when the invitation is not pending, or its sender is no longer a full admin or is suspended
- [x] Deployed `admin-invite-manage` only
- [x] Cloudflare finding ignored with Ben's reason
- [x] `brief249.test.ts` (16); suite 16,611 / 1,236 / 0, each part saved before the next
- [x] `user_season_stats` Error ignored with Ben's reason
- [ ] Waits on Ben: should `resend_invite` refuse an invitation that is no longer pending?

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
