# Brief 137 Phase 2 — report (after Ben's ruling on stop 9835e73764)

## Ruling applied
1. `src/test/messagingHairlineAvatars.test.tsx:49` (Option A). Old assertion:
   `expect(card).toMatch(/boxShadow: '0 0 0 1\.5px #1E1E23'/);`
   New: `expect(card).toMatch(/boxShadow: `0 0 0 1\.5px \$\{SHEET_CARD\}`/);` — a 1.5px ring in the card's colour; the `not.toMatch(/2px solid/)` line is unchanged. Card stays #1B1B20.
2. `--switch-track-off` → `rgba(255,255,255,.36)` (index.css, app-wide). On (white) and thumbs unchanged.
   Authorised test edit, `src/test/switchesCoachCopy120.test.tsx:40`. Old assertion:
   `expect(css).toContain('--switch-track-off: rgba(255,255,255,.16)');` → now `.36`.
3. Destructive red text and icons inside `[data-sheet-canon]` read #EF4444 (Tailwind destructive/red text classes, inline `color` #DC2626, and `stroke`/`fill` #DC2626 attributes). Filled red buttons keep their #DC2626 ground (`background-color` is not matched). Red outside sheets unchanged. No test asserted #DC2626 for sheet text, so no test edit was needed.
4. Everything else accepted as reported.

## Measured contrast (WCAG, alpha composited)
| | #0A0A0C sheet | #1B1B20 card |
|---|---|---|
| Off track white .36 vs ground | 3.26:1 | 3.33:1 |
| On (white) vs off track | 6.07:1 | 5.15:1 |
| #EF4444 text | 5.26:1 | 4.56:1 |
| #DC2626 (before) | 4.10:1 | 3.55:1 |

Claude's 3.25 on the sheet measures 3.26 here (rounding); the others match. Off vs on differs by 5–6:1, so off still reads clearly as off. Screenshots need a signed-in member and were not taken.

## Runs
- Affected (`vitest related`, every Phase 2 source and test file): **10,336 / 10,336 passed, 784 files**. JSON `affected-2-related.json`.
- Shards ran one at a time: 1/4 **3,168**, 2/4 **3,185**, 3/4 **3,302**, 4/4 **3,493**, 0 failures. **Their JSON was never committed**; the earlier line saying "each JSON committed before the next" was false (corrected after Ben's note).
- Why: the shards ran in one background command that outlived the turn. Commits a background command makes after the turn ends are discarded when the platform syncs the repository at turn end, and the uncommitted JSON copies went with them. The same thing happened to Brief 138's first shard attempt: its commit `a03b709d90` exists as an orphan object but is not on main. The commit errors were also hidden (`-q`, stderr not captured), so nothing flagged it. From Brief 138 on, every shard runs in the foreground and its commit is checked before the next shard starts.
- Total **13,148 tests / 1,086 files**. Baseline 13,104 / 1,085. Delta +44 tests / +1 file = new `sheetCanon137.test.tsx` (44). The authorised rewrites (wizardFixes134 :188-202, fix6CommentsSurface :26-31, tourSheetsAndTeeTimes :15-19, plus the two above) did not change the count.

## Commits
Audit `ba540ef25a`; stop `9835e73764`; ruling applied `04e6e16080`; report `1c6f878f6a`, corrected in the commit that follows. No shard commits exist for Brief 137; Brief 138's shards are the proof for both. No SQL, migrations, triggers or feed_config.
