BRIEF 112 — Restore the app's stylesheets: the Brief 110 CSS block broke src/index.css imports (heroes lost their fade)

Urgent and small. Start now; Brief 111 is finished. No SQL, no migration.

WHAT BEN SEES
Every photo hero in the app (tour overview, Courses, course detail, golfer profile) has lost its dark fade. The photo now sits bright, with a hard straight edge where it meets the page, and the hero kicker text is barely readable.

THE CAUSE (traced; confirm it)
- Brief 110's draft commit 4fbd1a04 (6 Dec, 10:05 UTC) inserted the Brief 110 CSS block (the ":root { --biz110-… }" tokens and every .biz110-* rule, now src/index.css lines 5 to about 124) between the first three @import lines and the rest.
- CSS only honours @import before any other rule. So every @import after that block (lines 125 to 139) is now ignored. That is 15 stylesheets:
  - hub-warm, liquid-glass, profile-spacing, bottom-nav-fixed, chrome-autohide;
  - theme-tokens, dropdown-portal, style-tokens, handicap-dark, studio-filters;
  - social-dock, vertical-spacing, dark-golf-passport, create-moment-light, tour-hub-tokens.
- tour-hub-tokens.css defines --th-overview-photo-fade. PhotoBandFade (photoBandMaterial.tsx) paints var(--th-overview-photo-fade), so with the token missing the fade paints nothing. That is the regression Ben sees.
- Before Brief 110 (d56659bf) all the @imports were contiguous at the top of the file.

1. FIX
- Move the whole Brief 110 block out of src/index.css into a new file, src/styles/business-profile-110.css, unchanged.
- Add "@import './styles/business-profile-110.css';" as the last line of the contiguous @import list, directly after tour-hub-tokens.css and before @tailwind base.
- After the fix, src/index.css must begin with an unbroken run of @import lines followed by the @tailwind directives, exactly as at d56659bf, plus the one new import. Do not reorder or change any existing import, and change no rule in any stylesheet.
- Check the remaining body of src/index.css against d56659bf. Apart from removing the moved block, it must be identical; list any other difference in the report.

2. GUARD, SO IT CANNOT HAPPEN AGAIN
Add src/test/cssImportOrder.test.ts. It reads every .css file under src that contains @import. For each file it asserts that no rule, custom property block, comment-wrapped rule or at-rule other than @charset, @import and @layer comes before the last @import.
- Comments are allowed. Report each offending file and line.
- Add a one-line rule to AGENTS.md under Cross-area rules: "@import lines stay contiguous at the top of every stylesheet; never insert rules above an @import (browsers ignore imports after any rule). Enforced by cssImportOrder.test.ts."

3. VERIFY
- Build, then in the preview check computed styles on the tour overview and on a golfer profile.
- getComputedStyle(document.documentElement).getPropertyValue('--th-overview-photo-fade') must be non-empty.
- The [data-photo-band-fade] element's computed background-image must be the gradient.
- Name one rule from each of the other 14 restored stylesheets and confirm it is applied again, or note any sheet whose rules the preview can't reach.
- Take 390-wide preview screenshots of the tour overview hero and a profile hero, showing the fade back.
- Also check that the business profile still renders its Brief 110 styles from the new file (for example .biz110-card radius 22).

4. TESTS
- The new guard test, plus the existing hero and photo-fade tests run on their own.
- Some existing tests may now pass or fail differently because stylesheets are applied again. No existing test edits are authorised. Any failure: STOP AND REPORT with the exact error and your proposed change.
- Then run the full suite in four sequential JSON shards, one call per shard, against the Brief 111 after-total (12,205 / 1,061), committing evidence per shard and reconciling every file by name.

5. REPORT
.lovable/reports/brief112/report.md should include:
- the confirmed cause;
- the before and after first 25 lines of src/index.css;
- the computed-style evidence and screenshots;
- counts.

Post the summary with the report commit hash. Ben publishes once it lands.
