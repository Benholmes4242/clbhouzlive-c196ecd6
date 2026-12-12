# Brief 168 — Settings: email sync, notification switches, support requests, silent saves and error text

No SQL, no migration, no deployment. `feed_config`, `round_pool_cap` and `get_suggested_feed_v3` untouched. `buttonBaseClassGuard` KNOWN list untouched. `src/integrations/supabase/types.ts` already carried `create_support_ticket`, so no hand edit was made.

## Totals

Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=…`

| Run | Result | Files | Commit |
|---|---|---|---|
| Implementation | — | — | `8d6424f8ff` |
| Related | 472/472 | 22 | — |
| Shard 1 | 3,261/3,261 | 282 | `5b7bf4a04b` |
| Shard 2 | 3,323/3,323 | 282 | `2f7cae45c2` |
| Shard 3 | 3,489/3,489 | 282 | `026348d496` |
| Shard 4 | 3,611/3,611 | 279 | `c2b1774fc4` |
| **Total** | **13,684/13,684** | **1,125** | |

Type check: `oj typecheck -b --noEmit` exit 0; newest build entry "build OK".

## Reconciliation against Brief 167b (13,646 / 1,124)

13,646 / 1,124 → **13,684 / 1,125**. `reconciliation.json` diffs every file's test count; the only difference is:

- `src/test/brief168.test.tsx` 0 → 38 (new).

Every other file's count is unchanged, including the four edited files below.

## Rulings by Ben during the build

1. **Badges stay retired.** `badge_earned` is in no category, the gamification sub reads "Levels, streaks, crowns and rate-a-course prompts", and `removeBadges1.test.tsx` is untouched. `brief168.test.tsx` case (2) asserts `badge_earned` appears nowhere. Still 16 categories.
2. **`st1SettingsAccountHelp.test.tsx`** Verification case updated (below).

## Test edits, old → new (full diff in `test-edits.diff`)

**st4SettingsNotificationsFriends.test.tsx** (§9, three lines)
- line 44: `toBe('All 11 on')` → `toBe('All 16 on')` (test name on that line left as written; §9 named the assertion only)
- line 45: `toBe('9 of 11 on')` → `toBe('14 of 16 on')`
- line 48: `'NotificationsPage renders all 11 shared categories'` → `'… all 16 shared categories'`; `toHaveLength(11)` → `toHaveLength(16)`

**st1SettingsAccountHelp.test.tsx** (Ben's ruling)
- `it('keeps the existing verification enquiry destination', …` → `it('opens the verification explainer (Brief 168)', …`
- `toBe('/manage/contact?category=account&subject=Verification%20enquiry')` → `toBe('/legal/business-verification')`

**st3SettingsPrivacy.test.tsx** (§5, one line, mock only)
- `r({ error: null })` → `r({ data: [{ id: 'me' }], error: null })`
- `Promise.resolve({ error: null })` → `Promise.resolve({ data: [{ id: 'me' }], error: null })`

**ep4LinksPrivacy.test.tsx** (§5, one line, mock only)
- `resolve({ error: h.error ? new Error('refused') : null })` → `resolve({ data: [{ id: 'me' }], error: h.error ? new Error('refused') : null })`

### Deviation to note on the two §5 edits
§9 words the edit as "add `.select` returning `{ data: [{ id }], error: null }`". Both mocks already had a `.select` that returns the shared chain (their reads use it), so replacing it would have broken those reads. The failures came from the chain's resolved value carrying no rows, so the returned row was added there instead. Before the edit: st3 failed 4 cases (New rounds, Profile/Leaderboards/Courses sheets) and ep4 failed 1 ("Profile handicap changes read back in Settings summary…"), each because the save was now treated as zero rows.

`st2SettingsHandicapCard`, `proStatusControls` and `brief167` needed no edit.

## What changed, by section
- §1 `SettingsTabContent.tsx`: the `sync_user_email` effect is deleted; nothing replaces it.
- §2 `notificationCategories.ts`: 16 categories in the stated order, with Ben's badge ruling. `NotificationsPage.tsx`: the always-on line (13px, mute, margin-top 10, padding 0 4px).
- §3 `ContactPage.tsx`: one `create_support_ticket` call, notify kept with the returned id, Billing removed, two fixed messages, `console.error` keeps the original. Label maps in MyRequestsPage and SupportThreadPage untouched.
- §4 `EmailPage.tsx`, `SupportThreadPage.tsx`, `HandicapManagePage.tsx`, `useDeleteAccount.ts`: fixed messages; originals go to `console.error`.
- §5 `usePrivacySettings.ts`: all five updates chain `.select('id')`; zero rows reverts, toasts and returns false; every setter returns true/false. `handleToggleHandicapChip` the same.
- §6 Verification row → `/legal/business-verification`; label and value unchanged.
- §7 `APP_VERSION` removed; version from `window.median.deviceInfo()` or "clbhouz" alone.

## Additions not spelled out in the brief
- `usePrivacySettings` had no `console.error`; one was added per setter so the original error is kept.
- With no signed-in member the setters now return `false` rather than nothing.
- EmailPage verify step: "invalid or expired" is recognised by `otp_expired`, status 401/403, or the words expired/invalid/token in the message, as before.

## Settings tab: nothing else changed
The diff to `SettingsTabContent.tsx` is the removed effect, the version effect and line, the chip `.select('id')`, and the Verification destination. No layout, row order, sheet or wording changed; privacy labels, section-label colour, dialogs, the WAGR sheet and the stranger summary are untouched.

## Not verified
- Nothing was exercised against the live backend, including `create_support_ticket` and its rate limit.
- No real device: the version line was checked only with a stubbed Median bridge.
- The EmailPage code-verify messages are asserted from source, not by entering a code.
