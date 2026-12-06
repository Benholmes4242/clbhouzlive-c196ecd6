# Brief 112 — Restore stylesheet imports

## Status and baseline

Complete. Stylesheet move, isolated checks and all four full-suite shards passed. Baseline: Brief 111 report commit **8a4e5e75bd**, **12,205 tests / 1,061 files**. Expected after-total: **12,209 / 1,062**, solely `src/test/cssImportOrder.test.ts` (+4 tests / +1 file). No existing test edits, deletions, renames or rewrites.

## THE CAUSE — confirmed before editing

Brief 110 placed its `:root` custom-property block and `.biz110-*` rules after the first three imports and before the remaining 15 imports in `src/index.css` (original lines 5–124; imports 125–139). CSS imports after a rule are ignored. `tour-hub-tokens.css` supplies `--th-overview-photo-fade`; `PhotoBandFade` consumes it. The interrupted import list removed the token and therefore the photo fade. The pre-Brief-110 file at `d56659bf` has all imports before the Tailwind directives. Source inspection confirmed this cause before changes; no before-repair computed-style capture was taken.

## Exact move and guard

Moved the entire Brief 110 block byte-for-byte to `src/styles/business-profile-110.css`, including its canonical verification-seal rule. Added its import directly after tour-hub-tokens and before `@tailwind base`. No existing import order or stylesheet rule changed. `move-integrity.json` records the moved block SHA-256 and exact comparisons. From `@tailwind base` onward, the remaining index body is byte-identical to `d56659bf`. Only other difference: one fewer blank line after the glassToast import than at `d56659bf`; no rules differ.

The guard parses every source CSS file containing imports using PostCSS, ignoring comments and permitting only @charset, @import and @layer before the final import. It names offending files and lines and rejects nested imports. Four files currently contain imports, so the new file has four tests. The requested cross-area rule was added in AGENTS.md's managed Cross-area rules section; the existing non-managed section has only 112 bytes left, so no existing rule was compressed, reworded or removed.

## First 25 lines — before

```css
@import './styles/web-home.css';
@import './styles/top-ten.css';
@import './styles/glassToast.css';

/* Brief 110: semantic material and geometry scoped to non-club business surfaces. */
:root {
  --biz110-card:linear-gradient(180deg,#18181D,#131317);
  --biz110-ink:#F8FAFC;
  --biz110-soft:rgba(248,250,252,.6);
  --biz110-mute:rgba(248,250,252,.5);
  --biz110-sub:rgba(248,250,252,.55);
  --biz110-dim:rgba(248,250,252,.45);
  --biz110-marker:rgba(248,250,252,.4);
  --biz110-link:rgba(248,250,252,.75);
  --biz110-edge:rgba(255,255,255,.06);
  --biz110-rule:rgba(255,255,255,.05);
  --biz110-track:rgba(255,255,255,.08);
  --biz110-fill:rgba(248,250,252,.35);
  --biz110-icon:#1F1F25;
  --biz110-avatar:#1C1C21;
  --biz110-thumb:#232329;
  --biz110-logo:#F4F4F2;
  --biz110-button:#141418;
  --biz110-bone:rgba(255,255,255,.06);
  --biz110-mention-fade:linear-gradient(180deg,transparent 45%,rgba(10,10,12,.85));
```

## First 25 lines — after

```css
@import './styles/web-home.css';
@import './styles/top-ten.css';
@import './styles/glassToast.css';

@import './styles/hub-warm.css';
@import './styles/liquid-glass.css';
@import './styles/profile-spacing.css';
@import './styles/bottom-nav-fixed.css';
@import './styles/chrome-autohide.css';
@import './styles/theme-tokens.css';
@import './styles/dropdown-portal.css';
@import './styles/style-tokens.css';
@import './styles/handicap-dark.css';
@import './styles/studio-filters.css';
@import './styles/social-dock.css';
@import './styles/vertical-spacing.css';
@import './styles/dark-golf-passport.css';
@import './styles/create-moment-light.css';
@import './styles/tour-hub-tokens.css';
@import './styles/business-profile-110.css';
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { --eyebrow-ink: #F8FAFC; }
```

## Build and computed-style evidence

The automatic build signal reports **build OK** at 2026-12-06T15:09:21Z. No manual project build/typecheck was run (the environment runs these automatically). The preview successfully compiles and renders the restored imports. Full log copied to build-status.txt.

Real 390×844 Tour overview at `/tourhub`: the root token is non-empty and the real `[data-photo-band-fade]` computes to:

```css
linear-gradient(rgba(10, 10, 12, 0.15) 0%, rgba(10, 10, 12, 0) 20%, rgba(10, 10, 12, 0.62) 48%, rgba(10, 10, 12, 0.97) 88%, rgb(10, 10, 12) 100%)
```

Screenshot `screenshots/tour-390.png` was inspected: the real Albany photograph, readable title and dark fade into the page are restored. Raw values and loaded-photo evidence: `computed-styles.json`.

**Golfer profile limitation:** choosing Benjamin Holmes from real public search redirects to `/auth`. Session minting was refused with:

```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it; check the pages that need no sign-in, tell the user signed-in checks are not available for this project, and do not ask them for credentials
```

`screenshots/profile-390.png` captures this auth barrier, **not a verified profile hero**. No signed-in profile computed fade or screenshot is claimed. Existing canonical profile/fade tests pass unchanged. No credentials were requested and no guest account was minted.

### Other 14 restored sheets and business CSS

Each row records an applied computed value from the running preview. Root tokens are real-page reads; temporary browser-only class probes are explicitly labelled and removed immediately. For those probes, the corresponding real app surface was not reached; these do not pretend to verify an authenticated screen or interaction.

| Sheet | Rule | Property | Computed value | Evidence scope |
|---|---|---|---|---|
| hub-warm.css | `:root` | `--warm-orange-primary` | `24 94% 53%` | real preview element |
| liquid-glass.css | `.liquid-glass` | `backdrop-filter` | `blur(12px)` | temporary browser-only CSS probe; matching app surface not reached |
| profile-spacing.css | `.stack-16` | `row-gap` | `16px` | temporary browser-only CSS probe; matching app surface not reached |
| bottom-nav-fixed.css | `.bottom-nav-fixed` | `position` | `fixed` | temporary browser-only CSS probe; matching app surface not reached |
| chrome-autohide.css | `.chrome-header` | `transform` | `matrix(1, 0, 0, 1, 0, 0)` | temporary browser-only CSS probe; matching app surface not reached |
| theme-tokens.css | `:root` | `--hub-bg-top` | `#0e0e0e` | real preview element |
| dropdown-portal.css | `.dropdown-portal-content` | `min-width` | `160px` | temporary browser-only CSS probe; matching app surface not reached |
| style-tokens.css | `:root` | `--glass-blur` | `12px` | real preview element |
| handicap-dark.css | `.hcp-dark` | `--hcp-bg-1` | `#1B1E27` | temporary browser-only CSS probe; matching app surface not reached |
| studio-filters.css | `.clb-filter-vivid` | `filter` | `contrast(1.12) saturate(1.18)` | temporary browser-only CSS probe; matching app surface not reached |
| social-dock.css | `.social-dock-card-inner` | `transform-origin` | `50px 100px` | temporary browser-only CSS probe; matching app surface not reached |
| vertical-spacing.css | `.mt-section` | `margin-top` | `24px` | temporary browser-only CSS probe; matching app surface not reached |
| dark-golf-passport.css | `:root` | `--dgp-bg-primary` | `#F4F5F7` | real preview element |
| create-moment-light.css | `:root` | `--cm-surface-card` | `#ffffff` | real preview element |
| business-profile-110.css | `.biz110-card` | `border-radius` | `22px` | temporary browser-only CSS probe; matching app surface not reached |

The moved `.biz110-card` still computes to **22px** radius in a browser-only class probe. The real business page was not verified signed in. The pre-existing cascade intentionally overrides `--glass-blur` to 12px; no rule was changed to force a value.

## Isolated tests

Each file ran alone in its own Vitest invocation with:

```text
bunx vitest run src/test/<name>.test.ts[x] --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief112/focused/<name>.json
```

| File | Passed / total |
|---|---|
| allHeroesMatch | 20 / 20 |
| brief64Story | 39 / 39 |
| brief68News | 9 / 9 |
| businessProfile110 | 126 / 126 |
| cb103ClubHero | 24 / 24 |
| cb112BusinessHero | 38 / 38 |
| courseHeroesMatch | 9 / 9 |
| coursesHeroPlaceScrim | 10 / 10 |
| cssImportOrder | 4 / 4 |
| heroBlocks | 15 / 15 |
| heroStartLine | 4 / 4 |
| overviewHeroBStrip | 12 / 12 |
| profile98 | 20 / 20 |
| profileCoverFallback | 24 / 24 |
| reviewStepOne | 21 / 21 |
| tournamentV3Sections | 15 / 15 |

Isolated total: **390 / 390 across 16 files**. No failures. Existing tests unchanged. Full-suite results must be reported separately.

## Full-suite shards and reconciliation

Four sequential JSON shards, one invocation each, evidence committed after each. Command for each N:

```text
bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief112/full-suite/shard-N.json
```

| Shard | Files | Passed / total | Baseline comparison |
|---|---:|---:|---|
| 1 | 266 | 2,942 / 2,942 | Every executed file matches Brief 111 by name and count; no additions or count changes |
| 2 | 266 | 2,990 / 2,990 | Every executed file matches Brief 111 by name and count; no additions or count changes |
| 3 | 266 | 3,120 / 3,120 | Every executed file matches Brief 111 by name and count; no additions or count changes |
| 4 | 264 | 3,157 / 3,157 | Matches Brief 111 by name and count except the new `src/test/cssImportOrder.test.ts` (+4 tests / +1 file) |
| **Total** | **1,062** | **12,209 / 12,209** | Baseline 12,205 / 1,061 (8a4e5e75bd); sole delta `cssImportOrder.test.ts` +4 / +1 |

All four shards exited 0, with no failed or pending tests. Their JSON, logs, exit statuses and per-file manifests are retained. Every result file is reconciled by name against before-manifest.json from 8a4e5e75bd. No other Brief 112 full-suite run is planned.

During shard 2, Ben separately requested the teaching-pro tile correction. That one-rule CSS change was committed independently at **3e04966b2a**; it is not part of Brief 112's unchanged block move. Subsequent shards include that separately authorised correction. It changes no test inventory. Its three isolated files and a separate four-shard suite follow the dedicated coach-hero-tiles report.

## Scope and publication

No SQL, migrations, feed_config, round_pool_cap, business logic or unrelated stylesheet changes. No edge-function deployment is needed. App not published; Ben publishes after the report lands. Unverified profile screenshot/readback is a session-access limitation, not replaced by synthetic data.
