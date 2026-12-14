# Brief 188 — STOP AND REPORT: existing tests the brief breaks

No existing test has been edited. Build commits: f0be2296fa, efe79eea56, 4faa9d0366. New `src/test/brief188.test.tsx`: 60 / 60.
Focused run (16 Team files): 376 / 398; the 22 failures below are all in existing files. Each is listed with the assertion that fails, the clause that causes it, and the exact edit proposed. Nothing else in the 16 files fails.

The completed related run confirms exactly these same 22 failures: 8,148 / 8,170 passed across 549 files; no additional failures. Command: `bunx vitest related --run $(cat /tmp/b188-files.txt | tr '\n' ' ') --maxWorkers=2 --reporter=json --outputFile=/tmp/b188-related.json`. The raw result is saved in `.lovable/reports/brief188/related-stop.json`; each runner error, including its file and line, is preserved verbatim in `.lovable/reports/brief188/related-errors.md`.

Full-suite baseline remains 14,089 tests / 1,144 files (Brief 187). No new full-suite run has been performed; the proposed net +57 tests would produce 14,146 / 1,145, subject to four-shard verification. Signed-in and phone checks remain unverified.

## src/test/brief186.test.tsx (6)

1. **"ready: one card, the kicker row, every line with no cap and no footer"**
   Fails: `expect(card().querySelectorAll('.team-s4-act--first')).toHaveLength(1);` (got 0).
   Why: §6, lines now sit under day headings; no line carries a "first" class.
   Edit: delete that line; change `expect(card().children[1]?.className).toContain('team-s4-act--first');` to `expect(card().children[1]?.className).toBe('team-s4-days');`. The uncapped count, no-footer and kicker assertions stay.

2. **"the lines read as the card reads them: "You" for the viewer, the sentence, the time"**
   Fails: `expect(rows[0].querySelector('[data-feed-time]')?.textContent).toBe('Yesterday');` (got `'10am'`).
   Why: §6, a line under Yesterday shows the clock time.
   Edit: `.toBe('10am')`.

3. **"renders exactly the markup it rendered before the line was extracted"** (describe "TeamActivityCard is unchanged")
   Fails: the whole `outerHTML` string.
   Why: §6, the kicker gains "Last 90 days", lines are grouped under day headings, times change.
   Edit: replace the expected string with the card's markup today, and rename the case to "renders the day-grouped markup":
   `<section class="team-list team-s4" data-team-activity-card="true"><div class="team-request-kicker"><span>Recent team activity</span><span class="team-list-window">Last 90 days</span></div><div class="team-s4-days" data-feed-days="true"><div data-feed-day-group="true"><div class="team-s4-day team-s4-day--first" data-feed-day="true">Yesterday</div><div class="team-s4-act" data-feed-line="post"><div class="team-s4-tile"><img src="https://img.test/a.jpg" alt=""></div><div class="team-s4-tx"><b data-feed-actor="true">Adam</b> posted 2 times as Royal Example</div><div class="team-s4-time" data-feed-time="true">11am</div></div></div><div data-feed-day-group="true"><div class="team-s4-day" data-feed-day="true">Thursday</div><div class="team-s4-act" data-feed-line="team_member_left"><div class="team-s4-tile">O</div><div class="team-s4-tx"><b data-feed-actor="true">You</b> left the team</div><div class="team-s4-time" data-feed-time="true"></div></div></div><div data-feed-day-group="true"><div class="team-s4-day" data-feed-day="true">4 Oct</div><div class="team-s4-act" data-feed-line="team_invite_sent"><div class="team-s4-tile">A</div><div class="team-s4-tx"><b data-feed-actor="true">Adam</b> invited Jay as an Admin</div><div class="team-s4-time" data-feed-time="true"></div></div></div></div></section>`

4. **"your own never-posted line reads "You · haven't posted as Hartwell Heath yet"; others keep "Hasn't posted…""**
   Fails: `expect(line('olivia')).toBe("You · haven't posted as Hartwell Heath yet" + "You · haven't posted as Hartwell Heath yet");` and the two `.team-list-probe` lookups.
   Why: §3.2, the one-line fit and its hidden probe are removed, so the text appears once.
   Edit: the three expects become `expect(line('olivia')).toBe("You · haven't posted as Hartwell Heath yet");` and `expect(line('eve')).toBe("Hasn't posted as Hartwell Heath yet · Review access");`.

5. **"the compact short-name variant of your own never-posted line uses the self wording too"**
   Fails: `p.querySelector('.team-list-probe')!.textContent` (no probe).
   Why: §3.2, there is no compact variant any more; the line wraps with the full name.
   Edit: rename to "a long business name is shown in full on your own never-posted line"; replace the `shown` helper and its two expects with `expect(line('olivia')).toBe("You · haven't posted as Royal Example Golf Club yet");` and `expect(line('eve')).toBe("Hasn't posted as Royal Example Golf Club yet · Review access");`. The two width spies become unused and are removed.

6. **"the counts line is unchanged for you and for others"**
   Fails: `expect(row('olivia').querySelector('.team-list-probe')?.textContent).toBe('You · 6 posts · active today');` (no probe).
   Why: §3.2.
   Edit: read the line instead of the probe: `expect(line('olivia')).toBe('You · 6 posts · active today');` and `expect(line('adam')).toBe('1 post · 1 reply · active yesterday');`.

## src/test/brief187.test.tsx (4)

7. **"the probe still holds the sentence alone, so the fit is measured as before plus the link"**
   Fails: `expect(row('eve').querySelector('.team-list-probe')?.textContent).toBe("Hasn't posted as Hartwell Heath yet");`.
   Why: §3.2 removes the probe.
   Edit: rename to "there is no hidden probe: the sentence and the link appear once"; the two expects become `expect(row('eve').querySelector('.team-list-probe')).toBeNull();` and `expect(text('eve')).toBe("Hasn't posted as Hartwell Heath yet · Review access");`.

8. **"the compact short-name fit still applies, with the link after it"**
   Fails: `expect(text('eve')).toBe("Hasn't posted as Royal Example yet · Review access");` (got the full name).
   Why: §3.2.
   Edit: rename to "a long business name is shown in full, with the link after it"; expect `"Hasn't posted as Royal Example Golf Club yet · Review access"`; remove the two width spies.

9. **"the link's width counts towards the fit: a sentence that fits alone goes compact when the link pushes it over"**
   Fails: `expect(text('eve')).toBe("Hasn't posted as Royal Example yet · Review access");`.
   Why: §3.2, there is no fit for the link to count towards.
   Edit: delete this case (brief187 20 → 19). Case 8 then covers the same line.

10. **"the Recent team activity card keeps its own kicker with no window"**
    Fails: `expect(k.textContent).toBe('Recent team activity');` (got `'Recent team activityLast 90 days'`).
    Why: §6, the kicker's right side is "Last 90 days".
    Edit: rename to "the Recent team activity card's kicker carries Last 90 days"; `expect(k.textContent).toBe('Recent team activityLast 90 days');` and `expect(k.querySelector('.team-list-window')?.textContent).toBe('Last 90 days');`.

## src/test/cb74TeamFixes.test.tsx (1)

11. **"an invite expiring -1 day from now retains its row in the CB77 invites card"** (the `[-1, 'expired']` row of the `it.each`)
    Fails: `expect(r).toBeTruthy()` for `[data-invite-row="invite-1"]`.
    Why: §4, the invites card holds live invites only; an expired one is a Needs you row.
    Edit: remove `[-1, 'expired']` from the table, leaving `[[1, 'live']]` (cb74 loses one expanded case). brief188 covers the expired invite as a Needs you row.

## src/test/cb76TeamSectionTwo.test.tsx (3)

12. **"owner badge has no amber; Hidden only when not public"**
    Fails: `expect(badge.className).toContain('team-list-role--owner');`.
    Why: §3.2, one badge style for every role, and no Hidden badge.
    Edit: rename to "owner badge has no amber and no variant; no Hidden badge"; `expect(badge.className).toBe('team-list-role');`; the last line becomes `expect(row('ed').querySelector('[data-team-hidden]')).toBeNull();`. The no-amber assertion stays.

13. **"title beats handle; Add job title link follows the matrix"**
    Fails: `await waitFor(() => expect(row('ed').querySelector('[data-team-add-title]')).toBeTruthy());`.
    Why: §3.2, the meta line is "@handle · job title" and the Add job title link is removed.
    Edit: rename to "meta is the handle then the job title; no Add job title link"; the wait becomes `await waitFor(() => expect(row('ed').querySelector('[data-team-meta]')).toBeTruthy());`; `'Head Professional'` becomes `'@eve · Head Professional'`; the final `row('adam')` expect becomes `.toBeNull()`. The owner-row menu assertion stays.

14. **"editor viewing others sees no link and no menu, but self does"**
    Fails: `expect(row('ed').querySelector('[data-team-add-title]')).toBeTruthy();`.
    Why: §3.2.
    Edit: rename to "editor viewing others sees no menu, but self does; no link anywhere"; that expect becomes `.toBeNull()`.

## src/test/cb77TeamInvites.test.tsx (2)

15. **"live and expired line 3"**
    Fails: `await findRow('dead');`.
    Why: §4.
    Edit: rename to "live line 3; an expired invite has no row"; `await findRow('live');`; the `row('dead')` expect becomes `expect(row('dead')).toBeNull();`.

16. **"hidden for expired invites"** (the Copy link item)
    Fails: `openMenu('dead')` finds no row.
    Why: §4, an expired invite has no row and so no menu here.
    Edit: delete this case (cb77 loses one case). brief188 "not drawn when every invite has expired" covers the card.

## src/test/cb78TeamSectionFour.test.tsx (6)

17. **"rows and marks exactly as listed"**
    Fails: `expect(document.querySelectorAll('[data-ability]')).toHaveLength(7);` (got 0).
    Why: §5, the table is in a sheet behind the row.
    Edit: add `fireEvent.click(document.querySelector('[data-team-role-row]') as HTMLElement);` after the `wrap(...)` line (and `fireEvent` to the testing-library import if absent). Assertions unchanged.

18–21. **"highlights the owner / admin / editor / analyst viewer's own column"** (four cases of one `it.each`)
    Fails: `expect(bright).toHaveLength(1);` (got 0).
    Why: §5.
    Edit: the same one added line after `wrap(...)`. Assertions unchanged.

22. **"the note shows for editors and analysts only"**
    Fails: `expect(!!document.querySelector('[data-team-role-note]')).toBe(shown);` for editor and analyst.
    Why: §5.2, the note line is removed.
    Edit: rename to "no role note for any role"; all four `shown` values become `false`.

## Count effect of the proposed edits
brief186 25 → 25; brief187 20 → 19 (case 9); cb74 loses one expanded case (case 11); cb76 unchanged; cb77 loses one (case 16); cb78 unchanged. Net existing −3; brief188 +60.
