# Brief 151 — STOP

## The failure (complete edit, related run)
`vitest related --run` over every changed source: **960 tests / 75 files, 9 failed / 2 files.** All nine fail with the same error, from the tool:

> Error: No QueryClient set, use QueryClientProvider to set one
> ❯ Module.useCourseThumbnails src/features/search-v2/hooks/useCourseThumbnails.ts:16:13
> ❯ SearchOverlayV2 src/features/search-v2/SearchOverlayV2.tsx:211:18  (brief26Search)
> ❯ SearchEmptyState src/features/search-v2/components/SearchEmptyState.tsx:90:18  (searchOverlayYourCourses)

- `src/test/brief26Search.test.tsx` — 6 tests that render SearchOverlayV2 (`All renders People…`, `an old response…`, `a pro opens the person`, `a coaching business opens the business profile`, `Pros & coaches scope with no results…`, `Businesses scope with no results…`).
- `src/test/searchOverlayYourCourses.test.tsx` — all 3 (`J.1`, `J.5 no rounds`, `J.5 with rounds`).

## Why
§5 and §7 require `useCourseThumbnails` and `useVisibleHandicaps` as React Query reads in the overlay and the empty state. Neither test renders inside a QueryClientProvider. Before 151 neither surface made a query. No assertion fails; the render throws.

## Not covered by the authorisation
The brief authorises one edit in brief26Search (the recents mock, applied) and edits to tests that assert the changed rules. Neither covers adding a provider. AGENTS.md forbids changing components to suit mocks, so making the hooks tolerate a missing client is ruled out without a ruling.

## Ruling needed (one of)
1. **Recommended:** authorise wrapping the render in `QueryClientProvider` with a new QueryClient. That is `renderOverlay` in brief26Search and `renderIt` in searchOverlayYourCourses, with no other line changed. If supabase is unmocked for `from`, both reads stay disabled or fail closed.
2. Something else you name.

## Built (complete, build OK)
- tokens.ts: ROW_BASE with py-[10px] and min-h-[64px]. ROW_TITLE (15/500/INK/1.3) and ROW_SUB (13/QUIET/mt 3). HEADING_PAD is 20px 16px 6px, used by SearchSectionHeader, SectionEyebrow and LoadingBlock.
- useRecentSearchesV2: optional `entity`, saveEntity (de-duplicated by kind and id), remove(id), RECENTS_SHOWN = 6. Same key, MAX 8.
- lib/rowLines.ts (new): entity builders with the §3 sublines, countryCase (§8), and yourCoursesParts / toParText / lastPlayedText (§6).
- RecentsList: entity tiles by kind, ticks via ProMemberName/BusinessName, a × that removes without opening, and word rows with the clock and "Search". Course recents get one thumbnail read.
- Overlay: commit(fn, entity) saves the entity, and videos and posts save nothing. Enter saves the words. Commit mode is unchanged. Tapping an entity recent opens it through navPerson / navClub / navCourse / navPlayer and closes. There is one thumbnail read and one handicap read per result set.
- ProRow/BusinessRow pass pro and business entities.
- SearchEmptyState: LiveChip and Zap deleted. Live eyebrow is "Live now · {TOUR_DISPLAY}" with a 7px TOUR_LIVE_GREEN dot and 3px ring, plus a SECTION_TITLE event title that wraps. "Tour players" when not live. Your courses rows show the member's figures with no rating. Every open saves an entity. Skeletons use the new geometry.
- CourseRow: CourseTile (new, 44px, radius 12, inset edge, CourseImageFallback). Name clamps at two lines. The rounds subline has no amber and no glyph. Rating uses `size="row"`. MapPin, BarChartGlyph and ownRoundsTone are removed.
- CourseCommunityRating: opt-in `size="row"`. Other sizes unchanged, tone rule unchanged.
- lib/handicap/useVisibleHandicaps.ts (new). usePostLikers and useThreadIdentities are untouched.
- PersonRow: `hcp` gives PersonLine with "@username" in the standing slot. Undefined renders as before.
- PlayerRow: flag, then the country in normal case.
- ClubRow: title and subline type tokens only.

## Deviations to rule on
- **`normaliseTourSlug` does not exist** in the codebase. `liveTourName` lower-cases and trims the slug before the TOUR_DISPLAY lookup, as `resolveTourSlot` does with tour_name. An unknown slug gives "Live now".
- **The × on word recents**: §3 describes the × with entity rows, but mock frame 1 draws it on the word row ("coach") too. I followed the mock and put it on every row. Say if word rows should lose it.
- Row titles keep the `text-[15px] font-medium` classes beside the style tokens, because brief26Search locates rows by `p.text-[15px]`.

## Tests
- New `src/test/searchOverlay151.test.tsx`: **22 tests, pass** (a–i).
- Authorised edit, brief26Search.test.tsx:16. Old: `useRecentSearchesV2: () => ({ items: [], save: () => {}, clear: () => {} }),`. New: the same plus `saveEntity: () => {}, remove: () => {}`. This is the mock the brief names.
- No other test edited. None of the authorised rule-change assertions (min-h 60, paddings, YOUR ROUNDS, ownRoundsTone, LiveChip, MapPin, caps country) failed.
- Shards not run, because of the stop. Projected total if the ruling is option 1: 13,286 + 22 = 13,308 tests / 1,104 files.
- No screenshots.

## Ruling applied (20:22 UTC) and second stop

Edits, as authorised:
- src/test/brief26Search.test.tsx renderOverlay: `render(<MemoryRouter …>…</MemoryRouter>)` → same tree wrapped in `<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>`. Plus one import line `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';` (needed for the wrap; not otherwise authorised — named here).
- src/test/searchOverlayYourCourses.test.tsx renderIt: `render(<MemoryRouter><SearchEmptyState …/></MemoryRouter>)` → same wrapped in the provider above. Plus the same import line.

Result: both files pass (13 + 3), searchOverlay151 22/22.

STOP: searchOverlayYourCourses.test.tsx makes real network calls. A temporary fetch probe (deleted, not committed) recorded three live requests from useCourseThumbnails:
`GET https://ybxkehyomcakqjvuhnna.supabase.co/rest/v1/golf_courses?select=id,thumbnail_image&id=in.(p1)` (x2) and `…id=in.(east,p1,west)`.
Cause: the file does not mock @/integrations/supabase/client and setup.ts does not either. brief26Search.test.tsx mocks the client with `rpc` only, so its `.from` throws inside the query and no request leaves.
No mock added, per ruling. Related run and shards not started.
