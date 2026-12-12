# Brief 170 — Six walk-through fixes

Baseline: Brief 169, **13,717 tests / 1,126 files**. Now: **13,745/13,745 tests passing / 1,127 files**. Sole count delta: `src/test/brief170.test.tsx`, 0 → 28; every existing file count is unchanged. `reconciliation.json` checks all filenames and case names; three authorised one-out/one-in renames, no deleted test.

| Shard | Passed | Files | Separate commit |
|---|---:|---:|---|
| 1 | 3,261/3,261 | 282 | `a4786099b0` |
| 2 | 3,323/3,323 | 282 | `b917e0b8eb` |
| 3 | 3,516/3,516 | 282 | `bb6e8f1e7e` |
| 4 | 3,645/3,645 | 281 | `8528e1ac20` |

Latest platform build check: build OK.

Command: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=/root/b170/s<n>.json` (runner and output outside `/tmp`). Each JSON is verified and committed separately before the next shard starts.

## Changes

- Sign-up Back on steps 2–4, hidden while syncing/busy/saving; closes the existing connect body first, otherwise changes the shown step without saving, lowering completed progress or tracking completion. Saved custom username is restored after reload.
- Profile hero never supplies the home-club invitation; existing ProfileCoverBand props and its prompt styling remain untouched.
- Club-mode search focuses in a layout effect with `preventScroll`, locks the page and uses the shared keyboard inset; all three old entrypoints opt into keyboard search. Review mode remains unfocused and undocked.
- Rounds tab uses `isPersonal && !proMember && (isSelf || (visibleRoundCount ?? 0) > 0)`; pending requests keep it.
- Posts “+ New post” raises the unconditional picker request after the existing guest gate; requestReopen retains its handoff condition.
- Round feat label sits in its own 12px in-flow row above the unchanged 80px SVG; no-feat cards retain their first-child SVG.

Source commit: `457063889d`; temporary related-result cleanup: `73a9206b57`. Ruling-only test correction: `f82ac3775c`.

## Checks and original stop

- New Brief 170 cases: 28/28. Five mutation checks made the corresponding cases fail when their fixes were temporarily removed.
- Original related run: 139 files, 2,104/2,105. The sole conflict was `src/test/ep52SheetsCropperCoach.test.tsx:53–57`, the old “KeyboardSearchSheet passes no bottomOffset in any mode” case. Its assertions prohibited `bottomOffset` and required `autoFocus={club}`, contrary to §3. It was left unchanged until Ben explicitly authorised the exact replacement on 12 December 2026.
- After the ruling, `bunx vitest run src/test/ep52SheetsCropperCoach.test.tsx src/test/brief170.test.tsx --maxWorkers=2 --reporter=json --outputFile=/root/b170/focused.json`: **36/36**, 2 files.

## Existing test changes (full old/new lines in test-edits.diff)

No tests deleted; no existing file count changes.

- `profile98.test.tsx`, same case: `expect(heroKicker({ location: 'Kent', isSelf: true })).toBe('+ Add your home club')` → `.toBe('Kent')`; §2 removes the prompt.
- `tourPro114.test.tsx`: “empty kicker retains owner prompt and omits visitor” → “empty kicker is empty for owner and visitor”; first expectation `.toBe('+ Add your home club')` → `.toBeNull()`. Visitor expectation unchanged; §2 makes both empty.
- `coach108.test.tsx`: “own bare pro retains the home-club invitation” → “own bare teaching pro reads Teaching pro”; `.toBe('+ Add your home club')` → `.toBe('Teaching pro')`; §2 retains the professional label, not the prompt.
- `ep52SheetsCropperCoach.test.tsx`: “KeyboardSearchSheet passes no bottomOffset in any mode” → “KeyboardSearchSheet lifts club mode on the keyboard and never autofocuses”. Replaced only the old two assertions with `expect(file).toContain('bottomOffset={club && lift ? lift : undefined}'); expect(file).not.toContain('autoFocus={'); expect(file).toContain('focus({ preventScroll: true })');`. Describe block and source-file read unchanged; count remains 8. Explicitly authorised by Ben’s EP5.2 ruling.

## Requested answers

### §1 Saved username after reload

The saved username can be distinguished: `progress.completed >= 1` plus `username_is_custom === true` plus the existing username validity expression. Step 1 writes `username_is_custom`; availability excludes `user.id`, so the member’s own saved username remains available. Tests exercise saved custom usernames, placeholder exclusion, state retained on Back and advancing again unchanged.

The existing Step 5 finishing side effect remains. On Step 4 with no suggested golfers, Back shows Step 3 but its existing empty-suggestion auto-advance can return immediately to Step 4; no unrelated change made.

### §3 Older club picker

All production calls to `openHomeClubPicker` pass `keyboardSearch: true`: ProfilePageV2, HomeClubPrompt, ByRegionSection and EditProfileGolf (including additional clubs). HomeClubPickerHost retains its legacy branch and HomeClubPickerSheet remains in the code as instructed; no current caller opens it.

Small additions within the club-search fix: `overscroll-behavior: contain` prevents results-edge dragging from scrolling the page; only taps on non-controls blur the input so buttons/rows do not move beneath the finger.

### §4 Pro Rounds links

The requested `?tab=rounds` fallback **does not happen for an owner**: ProfilePageV2 calls `resolveProfileTab` without its optional `allowedTabs`. The separate hidden-rounds effect returns early for `isSelf`; a pro owner’s URL can remain rounds while the content branch returns null. The brief requested reporting rather than changing this discrepancy, so it is unchanged.

ProfileHero retains the shared tile handler `tap('rounds')`. Tour-pro tiles override it with their Tour action; the page’s shared `onStatTap('rounds')` is guarded by `showRoundsTab`, so it cannot switch a verified pro into Rounds. No other production profile control was found switching a pro into Rounds.

### §5 Navigation owner

App mounts GlobalBottomNavigation outside the route switch, including `/profile/:username`; it subscribes to `reopenRequested`, consumes it and opens the existing Post or review picker. No separate composer or handoff implementation was added.

## Not verified

Live signed-in screens and a real iOS keyboard: `lovable auth-session --json --self` refused because this user-managed Supabase backend cannot have preview tokens minted by Lovable. No credentials requested and no guest account created. The keyboard-height check is a mocked visualViewport test, not a physical-device check. No SQL, migrations, deployment or publishing.
