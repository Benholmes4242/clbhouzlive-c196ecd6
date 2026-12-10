# Brief 151 — Search overlay: build report

## Authorised test edits
1. src/test/brief26Search.test.tsx `renderOverlay`: `render(<MemoryRouter>…)` → `render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>…</MemoryRouter></QueryClientProvider>)`; plus import line `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';` (part of the wrap, ruling 2 §1).
2. src/test/searchOverlayYourCourses.test.tsx `renderIt`: same wrap, same import line.
3. src/test/searchOverlayYourCourses.test.tsx: added the ruled `vi.mock('@/integrations/supabase/client', …)` verbatim, with the module's only other export `SUPABASE_URL` copied in full (ruling 2 §2: "copy the module's other exports in full"). Nothing else changed.
4. Earlier authorised edit: brief26Search.test.tsx:16 recents mock (first brief).

## Network probe (not committed)
Temporary fetch-logging setup file across brief26Search, searchOverlayYourCourses, searchOverlay151: 38/38 passed, **zero live requests**. No suite file failed, so no other file was found reaching the database through the new reads (probe ran only on those three files).

## Runs
- related: 1,218 tests / 97 files, 0 failed.
- s1 3,205/277, s2 3,253/277, s3 3,331/277, s4 3,527/275 — all 0 failed.
- Total **13,316 / 1,106** vs baseline 13,286 / 1,103: +30 tests, +3 files.

## Reconciliation (file-by-file diff against brief150 shards)
- src/test/searchOverlay151.test.tsx: +22 (this brief).
- src/test/aliasMappingFirst3.test.ts: +5 (mapping item 3, committed after the brief150 baseline).
- src/test/whsNormaliseParity.test.ts: +3 (admin match-request normaliser parity, after the baseline).
No other file differs. No test deleted, renamed or rewritten beyond the edits above.
