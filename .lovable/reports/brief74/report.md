# Brief 74 — same-week events (STOPPED at shard 1)

Files touched: src/hooks/useTournamentsCache.ts (upcoming read `.gt('start_date')` → `.gte('end_date')`), src/features/tourhub/overview/sections/overviewEventSelection.ts (isAlsoThisWeek UTC-day compare), src/features/tourhub/hooks/useHeroCarouselData.ts (same-tour sibling overlap pass), src/features/tourhub/components/overview-v3/useOverviewFallbackSlides.ts (firstGroupPerTour for upcoming and completed fallbacks), new src/test/brief74SameWeek.test.tsx (+7, cases a–g).

No existing test changed. Focused: 6 files / 121 passed.

Shard 1/4 (json): 2,781 tests, 2,780 passed, 1 failed — src/test/noPressScale.test.ts:122 "no source file contains a press scale", STACK_TRACE_ERROR at the test registration (timeout pattern seen before). Shards 2–4 not run. Tour picker screenshot not taken.
