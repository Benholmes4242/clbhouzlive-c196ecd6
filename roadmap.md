# Brief 249 — Admin invitation sender checks, two findings to ignore

- [x] `accept_invite` refuses with 410 when the invitation is not pending, or its sender is no longer a full admin or is suspended
- [x] Deployed `admin-invite-manage` only
- [x] Cloudflare finding ignored with Ben's reason
- [x] `brief249.test.ts` (16); suite 16,611 / 1,236 / 0, each part saved before the next
- [ ] `user_season_stats` Error ignore: waits on Ben's approval on the card
- [ ] Waits on Ben: should `resend_invite` refuse an invitation that is no longer pending?
