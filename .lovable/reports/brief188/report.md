# Brief 188 — Team page redesign (phase two)

## Changed
- **§1 Your team** (`TeamOverviewCard.tsx`, rules in `teamOverview.ts`): People, Posts and Review replies over the last 30 days (Review replies only with a club), the profile line, and "Who's doing the work" bars for owner, admin and editor only, highest first. Ben ruled: a team of one never shows "Who's doing the work".
- **§2 Needs you** (`TeamNeedsYouCard.tsx`): one list in fixed order: requests to join, expired invites, idle or stale members the viewer can act on, nobody on the profile, and the solo-team invite row only when nothing else is listed and invites are unlocked. Absent when empty and for editors and analysts. Approve/Decline open the existing sheets; Resend calls `resend_business_invite` through new `useResendInvite.ts`.
- **§3 People** (`TeamListSection.tsx`): meta line "@handle · job title", one badge style for every role, no Hidden badge, no Add job title link; the activity line wraps, so the one-line fit and its hidden probe are removed.
- **§4 Invites waiting** (`TeamInvitesSection.tsx`): live invites only; expired invites are Needs you rows.
- **§5 Roles** (`TeamRolesActivity.tsx`): one row per role opening a sheet with the seven-row table and Done; the role note is removed.
- **§6 Activity**: lines grouped under day headings (Today, Yesterday, weekday, date) with a time column; the card's kicker carries "Last 90 days" and shows eight lines; the Team activity page uses the same grouping.
- **§7 Sheets**: sheet tiles and field ground from the shared sheet material (`teamSheet.ts`); Remove, Leave and Cancel invite confirms are red.
- **Section order**: Ben ruled the mock's order: People → Invites waiting → On your profile only.
- **§9 Copy**: new keys under `business.team.overview`, `.needs`, `.rolesRow`, `.sectionFour.days`; en-XA values added for this brief's keys only.
- No SQL, migration, new server function, deployment or publishing. `buttonBaseClassGuard`'s KNOWN list is untouched.

## Existing test edits
The brief's §10 required a stop with a list. The list of 22 failing existing cases (file, name, failing assertion, cause, exact edit) is preserved verbatim in `approved-edits.md`; the runner's own errors at the stop are in `related-errors.md` and `related-stop.json`. Ben replied "Approve all 22". Exactly those edits were applied in commit fdfd7d5bc5; the full diff is `test-edits.diff`.

Deleted (3):
- `brief187.test.tsx` "the link's width counts towards the fit: a sentence that fits alone goes compact when the link pushes it over": `expect(text('eve')).toBe("Hasn't posted as Royal Example yet · Review access");`. §3 removes the fit, so there is nothing for the link's width to count towards.
- `cb74TeamFixes.test.tsx` "an invite expiring -1 day from now retains its row in the CB77 invites card" (the `[-1, 'expired']` row of the `it.each`): `expect(r).toBeTruthy()`. §4: an expired invite has no row in that card.
- `cb77TeamInvites.test.tsx` "hidden for expired invites": `openMenu('dead')`. §4: an expired invite has no row, so no menu.

Renamed and rewritten (9):
- `brief186` "renders exactly the markup it rendered before the line was extracted" → "renders the day-grouped markup": expected `outerHTML` replaced with the day-grouped markup (§6).
- `brief186` "the compact short-name variant of your own never-posted line uses the self wording too" → "a long business name is shown in full on your own never-posted line": expects `"You · haven't posted as Royal Example Golf Club yet"` (§3).
- `brief187` "the probe still holds the sentence alone, so the fit is measured as before plus the link" → "there is no hidden probe: the sentence and the link appear once": `expect(row('eve').querySelector('.team-list-probe')).toBeNull();` (§3).
- `brief187` "the compact short-name fit still applies, with the link after it" → "a long business name is shown in full, with the link after it" (§3).
- `brief187` "the Recent team activity card keeps its own kicker with no window" → "the Recent team activity card's kicker carries Last 90 days": `expect(k.textContent).toBe('Recent team activityLast 90 days');` (§6).
- `cb76` "owner badge has no amber; Hidden only when not public" → "owner badge has no amber and no variant; no Hidden badge": `expect(badge.className).toBe('team-list-role');` (§3).
- `cb76` "title beats handle; Add job title link follows the matrix" → "meta is the handle then the job title; no Add job title link": `'@eve · Head Professional'` (§3).
- `cb76` "editor viewing others sees no link and no menu, but self does" → "editor viewing others sees no menu, but self does; no link anywhere": `[data-team-add-title]` now `.toBeNull()` (§3).
- `cb77` "live and expired line 3" → "live line 3; an expired invite has no row": `expect(row('dead')).toBeNull();` (§4).
- `cb78` "the note shows for editors and analysts only" → "no role note for any role": all four `shown` values `false` (§5).

Rewritten, name kept (9):
- `brief186` "ready: one card, the kicker row, every line with no cap and no footer": `.team-s4-act--first` line removed; `expect(card().children[1]?.className).toBe('team-s4-days');` (§6).
- `brief186` "the lines read as the card reads them: "You" for the viewer, the sentence, the time": time `'Yesterday'` → `'10am'` (§6).
- `brief186` "your own never-posted line reads "You · haven't posted as Hartwell Heath yet"; others keep "Hasn't posted…"": text appears once, no probe (§3).
- `brief186` "the counts line is unchanged for you and for others": reads the line instead of the probe (§3).
- `cb78` "rows and marks exactly as listed" and the four "highlights the owner / admin / editor / analyst viewer's own column" cases: one added line opening the roles row; assertions unchanged (§5).

(The rename list above holds ten entries because cb78's note case is both renamed and rewritten; 3 deleted + 10 renamed + 9 name-kept = 22.)

New `src/test/brief188.test.tsx`: 60 cases. Mutation check (`mutation.txt`): against the commit before the build the file cannot load, so 0 of 60 pass without the build.

## Tests
Commands: `bunx vitest run <focused files> --maxWorkers=2 --reporter=json`; `bunx vitest related --run $(cat /tmp/b188-files.txt) --maxWorkers=2 --reporter=json --outputFile=/tmp/b188-related2.json`; `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b188-sN.json`. Related scope: the fifteen changed source and locale files plus `brief188.test.tsx`.

| Run | Passed / executed | Files | Commit |
|---|---|---|---|
| Focused at the stop (no existing test edited) | 376 / 398 | 16 | efe79eea56 |
| Related at the stop | 8,148 / 8,170 | 549 | 17c7da9ca2 |
| Seven Team files after the approved edits | 196 / 196 | 7 | fdfd7d5bc5 |
| Related | 8,167 / 8,167 | 549 | 615a66ae25 |
| Shard 1 | 3,369 / 3,369 | 287 | 515d4db67d |
| Shard 2 | 3,448 / 3,448 | 287 | 242f6bf9c5 |
| Shard 3 | 3,641 / 3,641 | 287 | 0b1232d3cd |
| Shard 4 | 3,688 / 3,688 | 284 | 7f7362bf11 |

The 22 failures at the stop were exactly the 22 listed; no other failure appeared in any run. The seven-file 196/196 figure is from the run recorded in commit fdfd7d5bc5; its JSON was not kept.

Full suite: **14,089 tests / 1,144 files → 14,146 tests / 1,145 files** (+57, +1 file), reconciled by test name against Brief 187's four shard JSONs (`reconciliation.json`; no file appears in two shards):
- `src/test/brief188.test.tsx` 0 → 60 (new file)
- `src/test/brief187.test.tsx` 20 → 19 (the deleted fit case)
- `src/test/cb74TeamFixes.test.tsx` 22 → 21 (the expired `it.each` row)
- `src/test/cb77TeamInvites.test.tsx` 23 → 22 (the deleted expired-menu case)
- `brief186` 25 → 25, `cb76` 33 → 33, `cb78` 16 → 16: names differ only by the authorised renames above.
- Every other file is identical by name.

Each shard result was committed alone before the next began. Typecheck: `oj typecheck -b --noEmit`, exit 0 (`typecheck.log`), after the approved edits; the newest build entry reads "build OK".

## Readings (§8, Invite to team; nothing changed)
Mock states 24–27 against today's `BusinessInvitePage.tsx`. Matching: title, search placeholder, "Home club: …" and "Your followers" headings, "plays here" sub-line, "On the team" / "Invite pending" marks that cannot be picked, button labels, both fine-print lines, and the Admin / Editor / Analyst descriptions. Differences, left as built:
1. State 25, the chosen person: the mock keeps "@alikhan · plays here" with a filled radio and puts "Change" on its own line below. The build shows "@handle" only, no radio, and "Change" on the right of the same row.
2. State 25, Profile only: the mock reads "Shown on the profile with a job title. No access to the business." with no tag. The build reads "Shown on your profile with their job title. No access to anything else: no Insights, no posting, no messages." and carries a NEW tag.
3. State 26, invite by email: the mock lists three roles. The build also shows Profile only, disabled, reading "Needs a clbhouz account. Search for them by name instead."

## Other readings and not checked
- Static renders of states 1, 2 and 12 were compared with the mock at 393px during the build; the member name was set to 15.5px / 600 from that comparison. The other states were not compared pixel for pixel.
- No signed-in preview or phone check was performed. Live figures, the Resend call against the server, sheet behaviour on a device and wrapping of long activity lines on a real phone remain unverified.
