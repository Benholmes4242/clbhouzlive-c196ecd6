# Profile scroll — stage 2 (approved fix, AF–AI)

Changes
- AF: `defaultProfileTab()` in profile98Rules.ts is the one default source; `resolveProfileTab` uses it for its fallback, and the page passes it to the hook. The hard-coded 'activity' skip is gone.
- AG: useDeepLinkTabScroll's comment ("?tab= naming a non-default tab") now matches the code. The hook takes the raw mount-time ?tab= and the default, and returns before any work when ?tab= is absent or resolves to the default.
- AI: the ResizeObserver, rAF and 1.5s window are created only after that check, so a default-tab mount creates none of them (tested: observer count 0).
- 2: ProfileTabSwitcher (6+ tabs) now sets the strip's scrollLeft only; scrollIntoView is gone, so the page never moves vertically.
- 3: the profile-identity effect (the same one that resets the starting tab) sets the page scroller to top. Guards: not on the first id arrival (initial load), and not on Back/POP, so restored positions survive.

Before → after
- Cold open, golfer (overview) / creator (videos): jumped to the tab bar, re-asserted for 1.5s → opens at top, nothing runs.
- Cold open, tour-pro member (activity): already skipped → unchanged, top.
- Cold open, 6+ tabs: could nudge the page vertically to the active tab → strip scrolls sideways only.
- Profile → profile: instance reused, kept the old scroll position → resets to top together with the tab. Back still restores.
- ?tab=<non-default> deep link: scrolls the tab bar to the top → unchanged (tested). ?tab=<default>: scrolled → no longer scrolls.
- Tab switching mid-page: the 6+ strip could move the page → page stays put.
- Unchanged: the explicit "See all results"/"Open ranking" taps still scroll to the tab bar by design.

Known gap: the hook's one-shot ref isn't reset on profile → profile, so a ?tab= deep link arriving on an already-mounted profile does not scroll (as before).

Tests: new src/test/profileScrollStage2.test.tsx (7) — hook-level for the three profile-type defaults (no scrollIntoView, no observer, scroll 0), ?tab=default no-op, ?tab=courses still scrolls, single default source, 6+ strip never calls scrollIntoView. Pre-existing ProfilePageV2 page suites: 146/146 across 11 files. Full-suite shards not run yet. Ben's device check still open.
