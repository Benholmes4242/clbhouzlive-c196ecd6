# Brief 254 — Clubhouse first load

24 December 2026. Source baseline: `f1113457f0`; tested code: `8dee087ef2`.

## Result and scope

The first page waits for one eight-source readiness gate, with the specified 1,500ms cap. Later pages wait for their enrichment. Own posts cannot insert above the first card after first paint except the existing deliberate receipt-arrival path. Pending round cards preserve their geometry; painted unresolved cards wait until outside the viewport before removal, with same-frame scroll anchoring. Late attached-round and detailed-video layouts, and the Top 10 pill row, are held per card until out of sight. Follow/creator rails reserve measured space and defer empty collapse; the variable-height Tour slot waits until out of sight rather than reserving an invented height.

Housekeeping: deleted the two named Brief 253 screenshot extras; get-club-media now requires a session identity and keys its read by club and user.

No SQL, migrations, database or edge-function changes, deployment, publishing, ranking/eligibility changes, feed_config changes or round_pool_cap changes. Existing skeleton timing constants and the profile/business 600ms round-chain cap are unchanged. No existing test assertions were changed.

## Full suite, saved sequentially

Command for each part: `bunx vitest run --shard=N/4 --maxWorkers=2` (JSON reporter added for saved evidence).

| Part | Tests | Actual test files | Failed | Saved before next part |
| --- | ---: | ---: | ---: | --- |
| 1 | 4,061 | 312 | 0 | 84799fdabd |
| 2 | 4,132 | 312 | 0 | b66544cade |
| 3 | 4,327 | 312 | 0 | 197ac80b0a |
| 4 | 4,301 | 309 | 0 | f55e8a219c |
| Total | **16,821** | **1,245** | **0** | |

Previous reported baseline: **16,787 / 1,244 / 0**. Delta: **+34 tests and +1 file**, entirely `src/test/brief254.test.tsx`. No test deleted, renamed or rewritten. The two authorised deletions are screenshot helpers, not suite test files: `src/test/brief253Shots.browser.py` and `src/test/fixtures/brief253Shots.tsx`; they contain no Vitest assertions.

The original JSON reporter's `numTotalTestSuites` counts nested suites (1,032/1,033/1,028/1,017), not test files. Actual file counts above use `testResults.length`. Each original commit is present as a Git object, but the background commits were no longer on the active HEAD after the turn boundary. Their saved summaries were recovered with `git show`, not recreated from an unrun suite. This is a history-persistence gap, not a claim that the commits remain in the active ancestry.

## Checks

- `bunx tsgo -b --noEmit`: exit 0.
- `bun run build`: exit 0; 56.94 seconds. Existing large-chunk warning remains.
- Current platform build entry: `2026-12-24T16:13:39Z`, **build OK**.
- ESLint on all existing changed TS/TSX files: exit 1, **20 errors / 20 warnings**, the same totals as the baseline changed-file comparison. Not a clean-lint claim. Full findings are in `lint.json`; existing literal-copy, any-type, query-key and hook warnings remain.
- Browser measurements exercise the real Clubhouse route with synthetic data and a stand-in session. No browser page errors in the saved shift runs. The dev-server console also records the development tagger's existing `data-lov-id` on React.Fragment warning in HoleMarks; it was not changed by this brief.

## Before/after layout shifts (§4)

375 × 812 CSS pixels, ten seconds from the first observed hidden skeleton, no member input, PerformanceObserver for layout-shift.

**Important limitation:** these are controlled, stubbed network reads, not a real member's live feed or a browser Fast 3G bandwidth/CPU throttle. Fixed per-read latency approximates delayed sequential reads; it does not prove the exact requested live Fast 3G scenario. Synthetic images and member/round data were used, and video delivery was blocked.

| Simulation | Before shifts | Before score | After shifts | After score |
| --- | ---: | ---: | ---: | ---: |
| 560ms per read (3G-like latency) | 1 | 0.0099 | 0 | 0 |
| 20ms per read (fast) | 0 | 0 | 0 | 0 |
| 900ms per read (slower chain) | 2 | 0.8134 | 0 | 0 |

The slow before run moved two initially visible cards; after moved none. There were still changes below the fold in the after delayed runs: the attached-round row added 60px to a card extending below the viewport, and subsequent off-screen cards moved. The zero shift score must not be presented as zero geometry changes everywhere.

A separate scripted removal check put the unreadable round at y=150, height=419, with the next card at y=569. The visible card stayed while the read settled. Once scrolled fully above the viewport it was removed, and the next card stayed at the expected position within 1px, checked across twelve painted frames.

## Measured heights (§2)

- Waiting and resolved round card: **419px at both 375px and 390px** in the synthetic eighteen-hole case. Header, body and footer were included.
- Top 10 rail body without optional pills: **349.4px** at 375px (308px rail, 3px ticks, 14.4px hint, intervening gaps). Placeholder and rail share this height. Optional visitor pills are an additional 36px and are held until out of sight if late.
- Follow rail: **392.25px + 8px bottom margin = 400.25px** at the measured 375px and 390px widths. Who to follow and the corresponding kind rails use this reserve.

These measurements are sandbox Chromium results, not phone/Safari measurements or an exhaustive round-length/content matrix. A pending round without its hole count assumes an eighteen-hole plot. The requested exact-height guarantee for every possible round remains unverified.

## Payload limits and departures

1. The feed payload does not reliably identify an attached round before the golf-context read. No speculative FeedRoundRow placeholder was introduced. The first-page/later-page gates and held per-card layout are the fallback.
2. A single video's media/duration does not prove whether its metadata qualifies for the detailed layout. No guessed detailed-teaser height was introduced. The same gates and held per-card layout are the fallback.
3. The Tour slot's final height depends on live tournament content. It has no guessed placeholder; late insertion waits until its marker is fully outside the viewport. This is a reported departure from the literal placeholder requirement in §2.6.
4. The 1,500ms cap is shorter than some delayed multi-read chains. The fallbacks matter; the cap is not evidence that every read has finished before first paint.
5. Real signed-in feed / real Fast 3G proof, a real phone/Safari check, and full pending-round height coverage are still open verification items. This run used a stand-in session, not a verified member session.

## Files and diffs

Every changed source file, including both authorised deletions and the new test file, is listed with its complete diff in `diffs.md`. Four part summaries and the browser measurement JSONs are included alongside this report. No screenshot fixture was added to app routes.
