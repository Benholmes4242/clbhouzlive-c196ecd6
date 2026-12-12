# Brief 167 — Edit profile and sign-up set-up redesign (mock167, frames 1–39)

## Result
- Full suite: **13,601 tests / 1,123 files → 13,643 / 1,124**. Sole delta by name: `src/test/brief167.test.tsx` 0 → 42. No other file's count moved (see `reconciliation.json`).
- Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=…`
- Build log: `build OK`. No SQL run, no migration written, `feed_config` and `get_suggested_feed_v3` untouched. `types.ts` already carried `get_my_previous_username`; no hand edit.

| Run | Result | Commit |
|---|---|---|
| Build + authorised test edits + new test | 11 authorised files 260/260 (count unchanged), brief167 42/42 | `03a4d8a348`, `4ac6c71659` |
| Related (442 files) | 7,349/7,349 | not committed (run before the last visual fix; superseded by the shards) |
| Shard 1 | 3,259/3,259, 281 files | `b0300b1de5` |
| Shard 2 | 3,313/3,313, 281 files | `07dd20b141` |
| Shard 3 | 3,486/3,486, 281 files | `03053b7243` |
| Shard 4 | 3,585/3,585, 281 files | `b4c2fcd92c` |

No failure occurred outside the eleven authorised files at any point.

## Authorised test edits
Every changed line, old → new, is in `test-edits.diff` (eight of the eleven files changed; `ep51SearchAndCarets`, `brief59ClubConfirmation` and `brief166` needed none). No test was deleted and every file keeps its case count. Renamed or rewritten cases:

- **ep1** `…the cover at the personal aspect` → `…the cover as the 150px band`: was `style.aspectRatio toBe(PERSONAL_COVER_ASPECT_CSS)`; now no inline style, class `ep7-cov`, CSS `height:150px` (§2).
- **ep1** `a failed save shows the retry line…` → `…the retry bar and Try again saves again`: was `line.tagName toBe('BUTTON')` + click; now text "Couldn't save your photo." + click Try again. Two `data-state 'idle'` waits now `'saved'` (§1).
- **ep2** `too-soon … no action…` → `…Done as the action…`: `.bizc-sheet-done` null → text `Done` (§6).
- **ep3** Connect button name → `Connect your handicap`; `Top 10 opens profile editor…` → opens its sheet first, then the editor (§7).
- **ep4** the three visibility cases and the two handicap cases now mount `EditProfileGolf` (the new owner) instead of the removed group; "closes" → sheet stays open with Done; `Friends` → `Friends only`. What is saved/called is asserted unchanged, plus `toHaveBeenCalledTimes(1)`.
- **ep5** `complete` fixture loses `coach`/`topTen`; `an unlinked manual index does not complete…` → `an unlinked own figure completes handicap…` (§3: any display handicap or a link); the `coach`/`topTen` rows of two `it.each` tables became `%s is no longer a completion item` (2 cases) and `Top 10 has no completion row`; `coach counts with zero handicap…` → `coach never counts…`; `three-action cap` → `two-action cap`; totals 5/7 → 3/5; `N things left` → `N of 5`; `coach chip opens the existing finder` → `coach has no completion row; the Coach row still opens the existing finder`; `Add a cover` → `Add a cover photo`.
- **brief59EditProfile** close button `Close` → `Done`. **cr1** `Skip` → `Skip the rest`.
- **ob1** `Skip` → `Skip the rest` (4); pro status `Verification requested ·` → `Being checked ·`; club-less course asserts no "This is my course" and clicks `Continue`; `COURSE` and two card fixtures gain `club_id: 'club'` so they still exercise the linked-course rules they name.

**Points for Ben's ruling (inside authorised files, outside the brief's enumerated list, made under its general rule "copy, structure or flow that this brief changes"):** the ep1 cover-aspect assertion; the ep3 Top 10 flow; mounting `EditProfileGolf` and adding fixtures in ep4; fixture `club_id` additions in ob1.

## Unauthorised test kept green without edit — please confirm
`proStatusSurfaceCoverage.test.tsx` asserts a pro has no `[data-row="handicap"]`. §4 requires a pro's Handicap row reading "Not needed · PRO". The pro row is an inert `div` marked `data-row="handicap-pro"`, so that test passes unchanged and its intent (a pro cannot open handicap) holds. If you would rather that test be updated instead, say so.

## Where the build differs from the mock, and why
1. **Page header and tabs** (back button glass, 16px title, 14px tabs): unchanged — shared with the Settings tab, which is out of scope. The Profile body is #0A0A0C; the shared header stays #0B0B0D.
2. **Profile type**: mock draws Creator and Golf professional in one card; build keeps two cards 12px apart. The brief says the pro row is unchanged apart from styling, and Brief 59's 12px gap is still tested.
3. **Completion, frame 3**: mock lists "Add a photo" and "Add your home club" with no cover; the build follows the brief's rule (next two undone in order), so it lists photo then cover. The bar fills the first N segments as drawn.
4. **Pro Handicap row**: keeps the mock's chevron although it opens nothing.
5. **Avatar**: mock's 76px / radius 24 / 3px card-coloured border and person outline, not the canonical squircle ring or PlayerSilhouette.
6. **Username suggestion**: mock shows `benjaminholmes7` for a typed `bholmes`; the brief says the suffix loop runs on the edited name, so the build offers `bholmes1`.
7. **Websites error**: mock says "Try sundridgepark.co.uk"; the unchanged rule needs a scheme, so the build says "Try https://sundridgepark.co.uk". The `.co.uk` for a bare word is taken from the mock.
8. **Club initials**: first letters of the first two words (mock's "WG" for West Kent reads as a slip; build gives "WK").
9. **Club search place line**: course names appear only when every course carries a bracketed variant ("East and West courses"); otherwise region only.
10. **Step 5 "Start here"** stays dim: the brief freezes step 5 apart from the home-course line.
11. **Home club arrival/completion door** still opens the search directly (unchanged); only the row opens the new sheet first.
12. **Privacy choices keep the sheet open** (the mock gives each sheet Done); Gender still closes on tap, as today.
13. **Home club sheet for a pending club** shows the pending name with "Pending"; the mock has no such frame.

## Other notes
- `usePrivacySettings.setHandicapVisibilityLevel` now returns true/false so the page pill and bar can follow it; Settings ignores the return value and behaves as before.
- English copy for `welcome.skip`, `welcome.taken`, `welcome.invalidUsername` changed in `en` and `en-XA` `auth.json` (the stored value wins over the default at runtime).
- The Other clubs and Home club sheets keep the existing per-club read; the Edit profile search adds one batched read for tiles.

## Screenshots
Saved to Files as `brief167/frame01-390.png`, `frame02-390.png`, `frame02-320.png`, `frame03-390.png`, `frame19-390.png`, `frame21-390.png`, `frame25-390.png`, `frame29-390.png`, `frame33-390.png`.
**Not from the signed-in preview**: the sandbox has no member session (and automated browsers never mint one), so these render the real pages and styles in headless Chromium at 390×844 and 320×700 with the mock's sample member stubbed in. Sheets render in the sandbox's fallback font. A real-device, signed-in check is still owed.

## Not verified
- Nothing was exercised against the live backend: `get_my_previous_username`, the visibility saves and the `additional_clubs_visibility` default are covered by mocks only.
- Saving/Saved pill timing, keyboard behaviour and safe areas on a phone.
