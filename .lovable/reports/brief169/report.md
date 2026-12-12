# Brief 169 — Settings redesign: build report

Baseline: Brief 168, 13,684 tests across 1,125 files.
Now: **13,717 tests across 1,126 files, all passing.**
Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=/root/b169/s<n>.json`

| Run | Result | Commit |
|---|---|---|
| Build | — | `3354d278a6`, `f336ad95ff` |
| Affected files (29) | 645/645 | — |
| Shard 1 | 3,261/3,261, 282 files | `87dbce2ed8` |
| Shard 2, first run | STOP — see below | `7fd36aa676` (note only) |
| The ten stopped files alone | 43/43, 10 files | `db0b8737f8` |
| Shard 2, rerun | 3,323/3,323, 282 files | `a6cf61aa4e` |
| Shard 3 | 3,489/3,489, 282 files | `dd4bca624f` |
| Shard 4 | 3,644/3,644, 280 files | `c953805234` |

## Reconciliation by name against Brief 168 (`reconciliation.json`)

13,684 / 1,125 → 13,717 / 1,126. Delta +33 tests, +1 file.

- New file: `src/test/brief169.test.tsx`, 0 → 33.
- No other file changed its count. Four cases were renamed (one out, one in each), all in files Brief 169 authorises:

| File | Old name | New name | Assertion changed | Why |
|---|---|---|---|---|
| st1SettingsAccountHelp | opens the existing sign-out confirmation without signing out automatically | opens the sign-out sheet without signing out automatically (Brief 169) | `getByRole('alertdialog')` → `queryByRole('alertdialog')` is null and `getByRole('dialog', { name: 'Sign out?' })` holds Cancel; `logout` still not called | Sign-out is now a sheet |
| st3SettingsPrivacy | …aria-checked=true and its .ep-radio… | …aria-checked=true and its .ep7-rad… | `.ep-radio` → `.ep7-rad` | Sheet options use the Brief 167 shape |
| st4SettingsNotificationsFriends | removes Invite friends and Notification Preferences rows | has no Share your link or Notification Preferences rows; Invite friends is the card button only | `queryByText('Invite friends')` null → `queryByText('Share your link')` null, Invite friends present once as the card button | The mock's card carries one Invite friends button |
| st5SettingsYourData | reads the three facts only when opened, with no header action | reads the three facts only when opened; Done in the header closes the sheet (Brief 169) | header-action absent → Done closes the sheet | The mock's sheet has Done |

Edits inside unrenamed cases (full lines in `test-edits.diff`):

- brief168: `'Send request'` → `'Send'`; `'Handicap / WHS'` → `'Handicap'`; `'Request received'` → `'Request sent'`; `'Send verification code'` → `'Send a code'`.
- st3: summary values `['Friends', 'Only me', 'Friends', …]` → `['Friends only', 'Only me', 'Friends only', …]`.
- st4: the invite tap uses the button named `'Invite friends'` instead of `'Share your link'`; still expects `invite('settings')`.
- wagrSettings: `not_a_wagr_link` copy → "That isn't a WAGR profile link. Open your own profile on wagr.com and copy its address."

No test was deleted.

## The shard 2 stop (12 Dec 2026, 19:34 UTC)

The first run took 7m52s and reported 3,280 passed of 3,280 counted, 0 failed tests, and ten files failed as files:
brief25Geocode, cb75DotOneNoticeDot, courseVerdict, membersListRules, profileSheetV3, scorecardGlassAccessibility, searchOverlayYourCourses, tourPlayerHeroBand, youTabNoGate, feedMapper.streamId.
/tmp was wiped during that run, taking the JSON, log and runner script, so no error text survives.
Ben ruled it environmental. The ten files then passed alone (43/43), and shard 2 passed from a clean start with output under /root/b169. No test or source was changed for this.

## Reported, not silently adopted

- Page titles follow the mock: "Contact us", "Your requests", "Legal", "Blocked", "Help centre".
- The privacy summary label is "Friends only".
- Blocked rows show `blocked {d Mon}` from the block's own date.
- Kept from the build, not in the mock: the "Use a different email" path; the always-on notifications line at 13px.

## Not verified

- Live backend and a real phone. Screenshots (/mnt/documents/brief169/) use a sample member answered by the test browser; frame 11's keyboard is simulated at 292px.
- Frames other than 1, 2, 4, 8, 11, 16, 18, 22, 24 at 390px and 2, 31 at 320px were not photographed.
