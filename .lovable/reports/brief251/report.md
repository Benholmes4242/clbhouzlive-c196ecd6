# Brief 251 — honour medals in liquid glass (M1)

## Result

| Part | Result |
| --- | --- |
| Typecheck (`oj typecheck -b --noEmit`) | exit 0 |
| Lint (`eslint . --ignore-pattern .oj-cache`) | exit 1: 3,536 errors and 3,329 warnings across the whole project, all already there. Errors unchanged from Brief 250. The 4 extra warnings are in `src/test/fixtures/brief250Shots.tsx` (the Brief 250 screenshot fixture, added after that brief's lint run). `HonourMedal.tsx` has 0 errors and 1 warning at line 45 (the `HONOUR_MEDAL_SIZES` export, not touched). `brief251.test.tsx`, `honoursPhase2.test.tsx`, `brief235.test.tsx`: 0 / 0. |
| Tests (`bunx vitest run --shard=N/4 --maxWorkers=2`) | **16,737 tests / 1,241 files / 0 failed** (before: 16,701 / 1,240) |
| Build (`vite build`) | exit 0, built in 54.95s |

Test parts, each committed before the next started:

| Part | Tests | Files | Failed | Commit |
| --- | --- | --- | --- | --- |
| 1 | 4,051 | 311 | 0 | afd6c95f17 |
| 2 | 4,087 | 311 | 0 | 70ae1e1de6 |
| 3 | 4,289 | 311 | 0 | f9d1f26ccb |
| 4 | 4,310 | 308 | 0 | 9fbb022aa1 |

Reconciliation by file against the Brief 250 run: `src/test/brief251.test.tsx` 0 → 36. No other file's count moved. The known flaky AdminShell test passed.

## Changes

- Part 1, `src/features/honours/honours.css`: header line added after the first line; the four old medal rules replaced by the brief's 13 lines in order. The 13 lines are identical, character for character, to the 13 `.hon-m…` lines in `honour_medals_glass_M1.html`. Nothing from the profile section comment onwards changed.
- Part 2, `src/features/honours/HonourMedal.tsx`: 2a `--lg-h` added to the medal span's style; 2b `color` removed from the figure's style. `stroke={tone}` and `--tone` untouched.
- Part 3, test lines changed (exactly the two authorised):
  - `src/test/honoursPhase2.test.tsx:294` — before `expect(css).toMatch(/\.hon-medal \{[^}]*border-radius:34%;[^}]*#26272B 0%,#141417 60%,#0B0B0D 100%[^}]*border:1\.5px solid transparent/);` after `expect(css).toMatch(/\.hon-medal \{[^}]*border-radius:34%;[^}]*backdrop-filter:blur\(1\.5px\) saturate\(1\.3\) brightness\(1\.06\)/);` — the old plate and rim are replaced by the glass.
  - `src/test/brief235.test.tsx:145` — before `expect(t.style.color).not.toBe('');` after `expect(t.style.color).toBe('');` — the CSS now colours the figure.
- New `src/test/brief251.test.tsx` (36 checks): 28 size × tier cases (--lg-h, width, height, data-tier); no inline colour on the figure; locked keeps is-locked and the padlock, text medals have none; the three tier rules with exact tints, locked 55%, 22px lock bubble at -5px; no #26272B, :active, scale(, transition or animation in honours.css; the 13 medal rules carry font-weight 700 only.

## Files changed

- src/features/honours/honours.css
- src/features/honours/HonourMedal.tsx
- src/test/honoursPhase2.test.tsx
- src/test/brief235.test.tsx
- src/test/brief251.test.tsx (new)
- .lovable/reports/brief251/ (this report and the four part summaries)

## Not checked

- The medal was not looked at in a browser this round: the brief asked for no screenshots. The match with the mock rests on the identical CSS and the same markup attributes (data-tier, --lg-h).
- Safari and a real iPhone (the rim mask and the always-on blur are the parts most likely to differ there).

No SQL run, no migration written, nothing deployed or published. buttonBaseClassGuard's KNOWN list untouched.
