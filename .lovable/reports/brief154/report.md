# Brief 154 — Implemented; authorised verification resumed

## Status and baseline
Baseline: **13,342 tests / 1,108 files** (Brief 153 final verified report). All seven chrome changes are implemented. After Ben authorised only the fade assertion correction, related verification passed **1,252/1,252 across 96 files**. Shard 1 is running; later shards await its checked and committed result. Projected inventory: **13,373 / 1,109**, solely the new 31-case file. Not yet a passing full-suite after-total.

## Changes per file
- `src/features/chrome-v2/useIslandsCondensed.ts`: export `useIslandsSolid`, gated by route `condense === true` and existing nav condensed/scrolled signals; false without LocationContext. No new listener. Existing condensed hook unchanged; local header documents material-versus-fold ownership.
- `src/features/chrome-v2/ChromeIsland.tsx`: slot/logo glass follows solid, member right glass follows `rightCondensed || solid`, guest fold glass follows `condensed || solid`. Only backgrounds changed their signal. Clubhouse `/` and `/clubhouse` soft fade now follows condensed OR scrolled, other routes retain their old bleed/non-bleed rule. All three handicap captions changed 8.5→9px and 0.12→0.13em; weights, colours and margins untouched. Search gains 46px height and stretch alignment; glyph, width and fold styles untouched. Local header documents the scoped fade exception.
- `src/features/chrome-v2/IslandBackCapsule.tsx`: `data-solid` added alongside unchanged `data-condensed`; name and fold behaviour unchanged.
- `src/features/chrome-v2/island-back.css`: exact `[data-solid="true"]` background rule added; existing condensed rule retained.
- `src/components/GlobalBottomNavigation.tsx`: dark fill uses ISLAND_GLASS in both fallback and @supports paths; dark filter 22px/150%, shadow 0.35 plus unchanged top rim; light material unchanged. Expanded width `min(456px, 100vw - 24px)`, folded width unchanged. Both tab-button kinds radius 14px, height 46px unchanged. Added separate keyed Clubhouse/dark/showNavigation floor fade with exact 128px gradient, opacity transition, `Z.bottomNav - 1`, pointer-events none and aria-hidden. It has no folding/clearance coupling; local comment records that ownership. Nav measurements, live rule, picker, tabs and handlers unchanged.
- `src/test/clubhouseChrome154.test.tsx`: **31 new cases** cover hook threshold/top/condensed/noncondense/routerless states, solid/unfolded logo and right controls, slots, guest and narrow-width behaviour, back state/CSS, Clubhouse and sibling fade rules, three captions, full-height search, dark/light nav material, expanded/folded widths, both button types, exact floor gradient/animation and all conditional absences. Full Supabase client-module mock supplies both exports; local chain/auth/storage/function/channel paths never import the live client. Fetch is stubbed; representative member/nav tests assert no fetch calls. All 31 cases passed in the related run.
- `src/test/navSq1.test.tsx`, `src/test/roundsGateNav.test.tsx`: only documented-rule changes described below.
- `roadmap.md`: completed implementation and held verification tasks recorded.

## Authorised existing-test edits — exact old → new
No test deleted. One authorised case rename; no count delta.

### src/test/navSq1.test.tsx — 3 → 3 cases
- `pill computed radius stays20px expanded and condensed`: `expect(pill.style.maxWidth).toContain('396px')` → `expect(pill.style.maxWidth).toContain('456px')`; Brief 154 §6 changes the expanded cap. Pill 20px and folded 324px checks unchanged.
- Case renamed `selected tab tile computed radius is16px` → `selected tab tile computed radius is14px`; the documented value is now 14, so its name reflects the same case, not a new case.
- Same case: `expect(getComputedStyle(home).borderRadius).toBe('16px')` → `expect(getComputedStyle(home).borderRadius).toBe('14px')`; Brief 154 §6 changes selected/tab-button corners. Active-page and 46px-height checks unchanged.

### src/test/roundsGateNav.test.tsx — 6 → 6 cases
- `overrides scroll condensation while locked and permits it again after leaving`: the two occurrences of `expect(document.querySelector<HTMLElement>('[data-chrome="bottom-nav"]')?.style.maxWidth).toContain('396px')` → identical assertions with `'456px'`; Brief 154 §6 changes expanded nav width, including while held expanded by the rounds gate. Both folded 324px checks and lease/navigation checks unchanged.

### src/test/tourOverviewBand.test.tsx — 8 → 8 cases
- In `all three opted routes have one persistent soft fade and no legacy band`, Ben authorised replacing only `expect(layer('island-scrim-soft')?.outerHTML).toBe(before)` with `expect(layer('island-scrim-soft')).toBe(fade)` and `expect(layer('island-scrim-soft')?.style.opacity).toBe(path === '/tourhub' ? '0' : '1')`. The obsolete `const before = fade?.outerHTML` capture was removed. The same element must persist, while scrolled Clubhouse uses opacity 1 and Tour uses 0. All eight cases, single-fade count, legacy-layer checks and every other assertion remain unchanged. App code unchanged in this continuation.

## Verification
Historical related command and full tool error are in stop.md and `related.json`. After the authorised correction, the same command with `--outputFile=/tmp/brief154-related-ruling.json` passed **1,252/1,252 tests across 96 files**; evidence: `related-ruling.json`, commit `fb78326c01`. Assertion-only commit: `537c786b13`. New file 31/31; navSq1 3/3; roundsGateNav 6/6; tourOverviewBand 8/8.

| Shard | Tests | Files | Status |
|---|---|---|---|
| s1 | Pending | Pending | Running |
| s2 | Pending | Pending | Awaiting checked, committed s1 |
| s3 | Pending | Pending | Awaiting checked, committed s2 |
| s4 | Pending | Pending | Awaiting checked, committed s3 |

Suite accounting: **13,342 / 1,108 → projected 13,373 / 1,109** (+31/+1, solely `clubhouseChrome154.test.tsx`); all existing case counts unchanged, one explicitly disclosed case rename. No executed full-suite after-total exists.

## Frozen areas, mock differences and limits
Island positions/heights/insets/radii, fold timing and accessibility, avatar/badge, index figures and arrows, glances, PostingAsMenu, SearchOverlayV2, routes/registry, icons/labels/colours/live/badge, Post/Review mark, picker Close, nav fold width/behaviour, measured clearance and light nav were preserved. `src/index.css` unchanged, including the top gradient/height/transition. Mock imagery and example member data were not substituted into the app. Only changed spec values were adopted; frozen geometry and actions defer to the build.

Signed-in screenshots of mock sections 1–3 are unavailable: fresh `lovable auth-session --json --self` was refused for user-managed Supabase (exact refusal in stop.md). No visual/device acceptance or real-user end-to-end verification is claimed. No SQL, migrations, feed_config, get_suggested_feed_v3, KNOWN list changes, press-to-shrink, publishing or server deployment.
