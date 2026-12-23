# Brief 250 — liquid glass badges (A1, clear pill) and the admin resend fix

23 December 2026. Source save: `87abf6d8c1`. Nothing published. No SQL run, no migration written.

## The four parts

| Part | Result |
|---|---|
| Typecheck (`oj typecheck -b --noEmit`) | exit 0 |
| Lint (`eslint . --ignore-pattern .oj-cache`) | exit 1: 3,536 errors and 3,325 warnings across the whole project, all already there. The two changed screens are identical before and after: `ReviewPostCard.tsx` 0 / 0, `ReviewBottomSheet.tsx` 3 errors / 8 warnings (same lines' rules as before). No new lint finding from this brief. |
| Tests (`bunx vitest run --shard=N/4 --maxWorkers=2`) | **16,701 tests / 1,240 files / 0 failed** (before: 16,671 / 1,238) |
| Build (`vite build`) | exit 0, built in 1m 2s |

Suite parts, each saved before the next started:

| Part | Tests | Files | Failed | Save |
|---|---|---|---|---|
| 1 | 4,015 | 310 | 0 | `08e8816c94` |
| 2 | 4,079 | 310 | 0 | `974ff57f0e` |
| 3 | 4,286 | 310 | 0 | `200ca4ce24` |
| 4 | 4,321 | 310 | 0 | `5ae918a9de` |

Reconciled by file against the last baseline (operator sync, 16,671 / 1,238): `src/test/brief250.test.tsx` 0 → 24 and `src/test/brief250AdminResend.test.ts` 0 → 6. No other file's count moved. +30 tests, +2 files.

## Files changed

Styles and markup:
- `src/features/pro-verification/pro-label.css` (Part 1a six lines at the top; 1b `2.5px 5px` → `2.5px 7px`)
- `src/features/honours/statusPlate.css` (whole file replaced, Part 2)
- `src/features/top-coach/topCoach.css` (`.tc-plate` to `.tc-sq .tc-foil` replaced; header comment and everything from the hero line onwards untouched)
- `src/components/shared/glassTag.css` (new, Part 4a)
- `src/components/feed/ReviewPostCard.tsx` (import; tag's inline style → `className="glass-tag"`; wrapper untouched)
- `src/components/posts/ReviewBottomSheet.tsx` (import; TOP 100 tag → `className="glass-tag"`)
- `src/features/pro-verification/status-mark.css` (5a)
- `src/features/pro-verification/pro-status-controls.css` (5b)
- `src/features/member-badge/member-badge.css` (5c; `[data-tappable]` and its `::after` untouched)
- `src/index.css` (5d: the three `--member-badge-*` lines deleted)

The CSS of Parts 1 to 4 was copied from the brief by script and then compared with the mock's own style block: **identical, character for character** (`diff` reported no difference across the 33 lines from `.pro-label` to `.glass-tag::after`).

Function:
- `supabase/functions/admin-invite-manage/index.ts` (Part 6)

Tests:
- `src/test/proBadgeMembers.test.ts`, `honoursPhase3.test.tsx`, `brief241.test.tsx`, `memberBadgeCard.test.tsx`, `brief245.test.tsx` (Part 7 lines only, below)
- `src/test/brief250.test.tsx` (new, 24), `src/test/brief250AdminResend.test.ts` (new, 6)
- `src/test/fixtures/brief250Shots.tsx`, `src/test/brief250Shots.browser.py` (screenshot fixture and runner; not part of the app)

## Part 5 search

Search of `src` (leaving out `src/test`) for `#26272B`, `#B9BEC6`, `#B8892F`, `#8E99A8`, `#A9683A` and `--member-badge`:

- `src/features/honours/honours.css:4` (`#26272B`, the honour medals) — allowed
- `src/lib/tokens/medals.ts:8` (`#8E99A8`) and `:9` (`#A9683A`) — allowed

No other hit.

## Part 6 — resend_invite

- The read is now `.select("id, accepted_at, status")`.
- The 404 "Invite not found" and the 409 "Invite already accepted" are unchanged.
- After those: a status other than `pending` returns 409 `{"error":"This invitation is no longer pending"}` with the same headers.
- The update carries `.eq("status", "pending")` beside `.is("accepted_at", null)` and ends `.maybeSingle()`; no row back returns the same 409 before any notification or email.
- **Deployed: `admin-invite-manage` only**, 23 Dec 15:50 UTC. Probe without sign-in: 401.

Tests (`brief250AdminResend.test.ts`): (a) revoked → 409, no email; (b) expired → 409, no email; (c) pending resends with the same token and a new expiry seven days out, the update guarded on id, accepted_at and status; (d) update returning no row → 409, no email; plus the unchanged 404 and "already accepted" answers, and a source check.

## Part 7 — existing test lines changed (these and no others)

`src/test/proBadgeMembers.test.ts`
- :30 — before `toContain('var(--member-badge-plate) padding-box, var(--member-badge-rim) border-box')`; after `toContain('backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)')`.
- :55–59 → :55–56 — test renamed from 'defines the exact plate, amber rim and foil tokens and retires the pearl plate' to 'retires the old plate tokens'. Before: three `tokens toContain` lines for the plate, rim and foil gradients plus `not.toContain('--pro-label-plate')`. After: `not.toContain` each of `--member-badge-plate`, `--member-badge-rim`, `--member-badge-foil`, `--pro-label-plate`. Why: the tokens are deleted.
- :64–65 → :61 — list before `['height:16px', 'padding:0 5px', 'border-radius:5.4px', 'border:1px solid transparent', 'box-sizing:border-box', 'var(--member-badge-plate) padding-box, var(--member-badge-rim) border-box']` and `expect(css).not.toContain('box-shadow')`; after `['--lg-h:16px', 'height:16px', 'padding:0 7px', 'border-radius:999px', 'border:0', 'box-sizing:border-box', 'backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)']`, the `not.toContain('box-shadow')` line removed.
- :70 → :66–67 — list before ended `'background:var(--member-badge-foil)', 'background-clip:text', '-webkit-text-fill-color:transparent'`; after ends `'color:rgb(var(--lg-tx))', 'text-transform:uppercase'`, plus `expect(css).not.toContain('background-clip')`.
- :75 → :72 — before `['height:12px', 'padding:0 4px', 'border-radius:4.1px']`; after `['--lg-h:12px', 'height:12px', 'padding:0 5px']`.
- :81 → :78 — before `['height:18px', 'padding:0 6px', 'border-radius:6.1px', 'border:1px solid transparent', 'var(--member-badge-plate) padding-box, var(--member-badge-rim) border-box']`; after `['--lg-h:18px', 'height:18px', 'padding:0 7.5px']`. Its 8.5px line and `not.toContain('box-shadow')` kept.
- :91 → :88 — before `/border-radius:\s*999px|animation\s*:|transition\s*:/`; after `/animation\s*:|transition\s*:/`.

`src/test/honoursPhase3.test.tsx`
- :116 — `height:16px; padding:0 5px; border-radius:5\.4px;` → `height:16px; padding:0 7px; border-radius:999px;`
- :118 — `\{ height:20px; padding:0 7px; border-radius:6\.5px; \}` → `\{ --lg-h:20px; height:20px; padding:0 8\.5px; \}`
- :120 — `\{ height:34px; padding:0 12px; border-radius:10px; \}` → `\{ --lg-h:34px; height:34px; padding:0 14px; \}`
- :122–124 — the three rim gradients → `'--lg-t:255,204,96; --lg-tx:255,236,190;'`, `'--lg-t:205,214,226; --lg-tx:240,244,250;'`, `'--lg-t:226,140,82; --lg-tx:255,214,184;'`

`src/test/brief241.test.tsx`
- :185 — `\{ height:12px; padding:0 4px; border-radius:4\.1px; \}` → `\{ --lg-h:12px; height:12px; padding:0 5px; \}` (status mark)
- :186 — the same change for `.pro-label[data-size="small"]`

`src/test/memberBadgeCard.test.tsx`
- :137 — the regex's closing `;` after `rgba\(255,255,255,0\.18\)` becomes `,`

`src/test/brief245.test.tsx`
- :403 — `toContain('linear-gradient(135deg,#FFFFFF 0%,#B9BEC6 38%,#FFFFFF 62%,#8A9099 100%) border-box')` → `toContain('backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)')`
- :560 — unchanged; it still passes.

No test was deleted. One was renamed (above). No other existing test file changed.

## Browser check (fixture data)

`src/test/brief250Shots.browser.py` draws every badge with the app's own components and measures each one: 12, 16, 18, 20, 34 and the 40px squared mark at exactly those heights; pill corners (13px on the squared mark); the glass filter present; no border; the rim drawn; the not-held plate at 55%. All 12 measurements pass. Screenshots are saved beside the mock's own scenes in `screenshots/`.

## For Ben's word

1. **Two new test files, not one.** Part 7 says one new file; Part 6 says to add the resend tests next to the Brief 249 tests. The Brief 249 file's stand-in for the database cannot run a resend, and changing it would have meant editing an existing test, so the resend tests sit in their own file beside it (`brief250AdminResend.test.ts`).
2. **The review post test reads the app's real English wording.** The standard translation stand-in returns an empty string for these two tags, and the brief asks for REVIEW and TOP 100 to be read, so `brief250.test.tsx` uses the real translation provider with the English files instead of the stand-in. No component and no wording changed.
3. **The mock has one rule the brief does not:** `.pro-label[data-pressed], .st-plate[data-pressed] { --lg-a:.14; }`. The brief says press behaviour stays exactly as today, and nothing in the app sets `data-pressed`, so it was not built.
4. **Standing performance rule.** The project's rule is to avoid always-on background blur on phones. This brief puts a 1.5px blur behind every badge, about 116 screens' worth of names. It is built as signed off; its effect on scrolling on a real phone was not measured from here.
5. **`brief250.test.tsx` has two checks beyond the seven listed:** the not-held marker stays, and all four stylesheets share the one material line.

## Not checked

- The badges inside the real signed-in app (feed, profiles, the account island, the tap card's open ring, names that wrap across lines): only the components on fixture data were drawn.
- Safari and a real iPhone: the check ran in Chromium only. The rim uses a mask, which is the part most likely to differ.
- A real resend against a live invitation: only the deployed function's 401 without sign-in was probed.
