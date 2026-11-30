# Brief 63E — Live tab, nothing live

- `useLiveTournaments` empty (no error) now renders `leaderboard/NothingLive.tsx` instead of the noLive EditorialEmpty. Error + retry branch untouched.
- Page starts at CHROME_CLEARANCE; card (6px 16px 0 / 22px 18px / r22, ov48 gradient + border), LIVE eyebrow, 24/700/-0.02em title, 13.5px body.
- Next up: HybridHead "Next up" + "{short name} starts {today|tomorrow|weekday}" (comingHeadCountdown keys); list = useComingUp(null,12) → selectComingUpRail → first three, ov48 list rows, weekday/date right, row → /tourhub/tournament/:id, footer "Full schedule ›" → /tourhub?tab=schedule. Empty schedule → card only.
- §2 island caption: the Tour island has no live caption in this codebase (only the Tour menu's Leaders dot), so the conditional clause did not apply; nothing changed there.
- Copy is English inline, matching the sibling OverviewHybridComingUp; no locale keys added. The `empty.leaderboard.noLive.*` keys are now unread but kept.
- Eyebrow style approximated in tab CSS (10.5px/700/.14em label colour) because HybridHead's eyebrow is not exposed separately — please check it against the mock.
- Tests: new `src/test/brief63eNothingLive.test.tsx` (6, passing). No existing test edited. Four shards still held behind Brief 63's 12 pending legacy-layout failures.
- No preview screenshot taken (sign-in required). No SQL, migrations, feed_config or round_pool_cap.
