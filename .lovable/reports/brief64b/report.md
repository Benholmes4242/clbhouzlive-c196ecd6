# Brief 64B — Hybrid event story

Status: **CLOSED under Ben’s acceptance** — accepted four-shard run on 6cba82ed21: 11,253 tests / 1,003 files, zero failed/skipped. News-only close-out audit and 90/5 affected checks passed; see the final close-out section below. Historical checks/projections are retained as history.

## Result
- `/tour/news/:slug` uses shared bleeding dark islands with history back and `/tour/news` fallback. StoryPage no longer imports NewsChromeBridge or mounts the news-header padding wrapper. Loading/not-found start at CHROME_CLEARANCE; existing copy and exact bottom-nav spacer remain.
- Hybrid StoryArticle renders the unchanged canonical HybridPhotoFrame, scoped 28px News title, inert photo band, joined kicker/tag and local day/month + existing caption-inclusive reading time + optional photo credit facts. No duplicate credit overlay, venue, or StoryLeaderboardStrip. Event stories use the existing shared glass with story-only margin/board-door copy.
- Hybrid body owns its gutters and cards: paragraphs, headings, quote, ten-row embedded HybridBoard with scorecard row taps and full-board footer, player card with cached board score/position/champion, natural-height images/caption/inline credit, stat/round material. Player identity/subline and stat/round data remain unchanged.
- Cards engagement uses the existing reaction hook/toggle/availability and canonical CommentsSheetV2. Member zero/one/many discussion doors are supported; guest has read-only Like alone and `/join`, no comment count/button/sheet. Both-unavailable actions omit card 1. The story-card opt-in draws the signed-off heart; all other ReactionAction callers keep their existing glyph.
- More tour news reuses the existing story window, shared week boundary/count grammar, NewsListRow, read-only visit history and engagement counts; it never records a visit or reads member follows/live rows.
- Real Wire admin preview opts into StoryArticle hybrid; Amateur article/admin preview remain default callers and are unchanged.

## Opt-ins and defaults
- `StoryArticle hybrid=false`: legacy article and StoryLeaderboardStrip unchanged by default.
- `StoryBody hybrid=false`, `tournamentId` absent: legacy blocks unchanged by default. Only hybrid story-player event figures mount keyed `useTourLeaderboard` / `useTournamentMeta`, identical cache owners to the inline board; no alternative board query introduced.
- `StoryEngagementBlock variant='default'`: existing Amateur/default engagement unchanged. `'cards'` selects the two-card layout.
- `HybridBoard embed=false`: existing default heading/card/scorecard output retained; true omits HybridHead and adds the in-card full-board door.
- `ReactionAction cardLabel` absent: every existing caller retains its default output/behavior. Defined only by cards engagement, it presents a labelled heart button or inert guest span while preserving toggle/pressed/hidden behavior.
- Internal block `hybrid` defaults also remain false; `NewsEventGlass variant='news'` is unchanged, while the already-existing story variant gets pure `storyGlassSub` output.
- Architecture ownership recorded in StoryPage/StoryBody/newsPageRules headers; root AGENTS only points to local headers, replacing the pointer added in 64A without compressing user rules.

## Verification and count reconciliation
Last executed full-suite baseline: **11,178 tests / 1,001 files** (63–63D). Brief 64 added `brief64News.test.tsx` **23/+1 file**; 64A added **12 cases** to that file (23 → 35), projecting **11,213 / 1,002**. Brief 64B adds **30 tests / 1 file**, `src/test/brief64Story.test.tsx`. Cumulative projected inventory **11,243 / 1,003**, +65/+2 from last executed full suite; not an executed full-suite result.

Final command:
`bunx vitest run src/test/brief64Story.test.tsx src/test/brief64News.test.tsx src/test/newsBottomClearance.test.ts src/test/storyEngagementActor.test.tsx src/test/overviewHybridPhotoNavigation.test.tsx src/test/tourNewsPage.test.tsx src/test/tourNewsCard.test.tsx src/test/newsIslands.test.tsx src/test/tourOverviewHybrid48.test.tsx src/test/tourOverviewHybrid48d.test.tsx src/test/contentReactionsActor.test.tsx src/test/reactionReadersActor.test.tsx src/test/fixTourNotif1.test.tsx src/test/adminContentV3Newsroom.test.tsx src/test/noPressScale.test.ts --maxWorkers=2`

Actual **202 tests / 15 files passed**, zero failures. Named counts: brief64Story 30, brief64News 35, newsBottomClearance 3, storyEngagementActor 2, overviewHybridPhotoNavigation 2, tourNewsPage 31, tourNewsCard 8, newsIslands 11, tourOverviewHybrid48 37, tourOverviewHybrid48d 8, contentReactionsActor 4, reactionReadersActor 3, fixTourNotif1 6, adminContentV3Newsroom 20, noPressScale 2. Log: final-focused.log. Press scan passed in 9.958s without changing its timeout/assertions. Earlier focused 122/8, shared 78/6 and standalone press 2/1 runs also passed, retained in their logs; they are not added again to the final distinct-test total.

Existing tests deleted/renamed/rewritten: **none**. Existing assertions changed: **none**. Every existing test file is untouched. The new file copies the complete required react-i18next mock and asserts structure/descriptors rather than translated words. No tests failed.

### New cases (30 in brief64Story)
1. StoryPage removes the legacy bridge and admin preview opts into the real hybrid article
2. story route uses shared dark bleeding history-back islands and is immersive
3. hybrid article renders an inert band, kicker/facts parts and no strip or credit overlay
4. hybrid article adds event glass only when it has a tournament
5. default article retains the tournament strip and does not mount the hybrid band
6. guest page renders the story, marks it opened and never records a news visit
7. local day-month omits weekday and invalid or absent dates
8–13. story glass sub keeps only the won-by / playoff / leads-by / team-lead / tied / none margin clause
14. quote mounts as a card with opening mark and attribution, without the legacy rule
15. embed board omits the head, ends with the full-board door and keeps scorecard row taps
16. default HybridBoard retains its head and has no embedded full-board row
17. hybrid leaderboard uses the ten-row cap, shared champion and tournament door
18. player figure uses the same cached event board and marks the canonical champion
19. on-board nonchampion has the right figure without the champion label
20. off-board player has no event figure
21. player without a story event has no figure or board read
22–24. member discussion cards use the correct count descriptor at 0 / 1 / 6
25. member like uses the existing reaction toggle and pressed state
26. guest has a read-only like alone and a join link, without comment count or sheet
27. unavailable guest likes omit the first card but retain the join card
28. default engagement retains its legacy layout rather than cards
29. More title uses the shared Monday boundary and number-word grammar
30. More rows share one list card with history freshness and no live/followed metadata

## Locale keys
Tourhub `news.hybrid.story`: `finalBoard`, `fullBoard`, `winner`, `more`, `moreWeek`, `moreStories`.
Common `story.cards`: `like`, `comment`, `empty`, `read_one`, `read_other`, `guest`.
No existing locale keys removed. `news.liveRound` retains existing wording.

## Browser acceptance and limits
Real signed-out Australian PGA story `/tour/news/ten-years-in-an-albatross-and-a-first-major-at-33`, with its published body and real photograph, verified at **390×844**, **320×844**, **1280×1800**. Shared left back/right islands render on all three; no fallback header. Settled glass reads “Won by two · tap for the full board”; canonical champion, ten-row inline board, quote cards, guest Like-only card, join door and three More rows render. No horizontal overflow/runtime errors. Screenshots captured and inspected under `/tmp/browser/brief64b` (temporary); browser.log retained.

At 390 a real inline winner tap opened the existing scorecard dialog with read-back round-four holes; screenshot inspected. The glass opened `/tourhub/tournament/a9b66471-e3bd-4f2b-a81d-516727691a53` at all widths. Facts contain no photo credit because this real story's credit is absent; no invented credit. Its stored round values/name differ from the mock's illustrative five-row example; existing server payload and ten-row requirement win, with no data edits.

Signed-in production comments/reaction persistence is **not verified**; member states and sheet handoff are component-tested, while real acceptance here is signed-out. No session was invented. Image-block geometry is implemented as specified but remains subject to 64C's explicitly upcoming pinning. No shards run.

Latest preview build **build OK** (12:27:08 UTC), after the completed edit; git diff --check passed. Intermediate missing-prop compile messages at 12:20:34 were superseded by successful completed-edit builds, not surviving errors. No unmet implementation clause or test failure. No SQL, migrations, backend writes, feed_config or round_pool_cap changes.

## Files touched
- AGENTS.md, roadmap.md
- src/components/header/globalHeaderRules.ts
- src/features/chrome-v2/registry.ts
- src/features/admin/components/wire/WireStoryEditor.tsx
- src/components/explore-tab-new/courseled/ReactionAction.tsx
- src/features/stories/StoryEngagementBlock.tsx
- src/features/tourhub/components/overview-v3/OverviewHybridSections.tsx
- src/features/tourhub/news/StoryPage.tsx
- src/features/tourhub/news/StoryBody.tsx
- src/features/tourhub/news/NewsEventGlass.tsx
- src/features/tourhub/news/newsPageRules.ts
- src/features/tourhub/news/newsHybridRules.ts
- src/features/tourhub/news/storyTime.ts
- src/features/tourhub/news/news64.css
- src/locales/en/tourhub.json, src/locales/en/common.json
- src/test/brief64Story.test.tsx
- .lovable/reports/brief64b/report.md and verification logs

## Accepted close-out — 30 November 2026

Status: **CLOSED under Ben's acceptance**. The accepted sequential full-suite run on **6cba82ed21da3d57741d544c8224bc8ced8a6472** stands. This close-out changes only `src/features/tourhub/news/news64.css` and documentation; no source outside News changes and no new full shard run is required under the close-out ruling.

### Accepted sequential shard table

| Shard | Exact command | Tests passed | Failed | Skipped | Files passed | Files failed/skipped |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | `bunx vitest run --shard=1/4 --maxWorkers=2` | 2,687 | 0 | 0 | 251 | 0 / 0 |
| 2 | `bunx vitest run --shard=2/4 --maxWorkers=2` | 2,660 | 0 | 0 | 251 | 0 / 0 |
| 3 | `bunx vitest run --shard=3/4 --maxWorkers=2` | 2,842 | 0 | 0 | 251 | 0 / 0 |
| 4 | `bunx vitest run --shard=4/4 --maxWorkers=2` | 3,064 | 0 | 0 | 250 | 0 / 0 |
| Batch | Four shards run sequentially, from shard 1 | **11,253** | **0** | **0** | **1,003** | **0 / 0** |

Evidence: `.lovable/reports/brief64c-fix/shard-1.log` through `shard-4.log` and `shards-summary.log`, inspected again for this close-out. The failed earlier attempt on e489c747d0 remains historical, not acceptance.

Full-suite reconciliation: **11,178 / 1,001 before → 11,253 / 1,003 accepted → 11,253 / 1,003 after close-out**, +75 tests/+2 files for the batch, **0/0 for this close-out**. `src/test/brief64News.test.tsx`: absent → 36 (64 +23; 64A +12; authorised chip fix +1). `src/test/brief64Story.test.tsx`: absent → 39 (64B +30; 64C +9). `src/test/newsIslands.test.tsx`: 11 → 11, six already-authorised updates (five case renames, one retained name with selector correction), quoted in the historical Brief 64/64C reports. All other test files retain their inventory. No test deleted, renamed, rewritten, added or edited in this close-out.

### Eleven additional native controls — scope and a/b/c/d audit

Line numbers identify JSX opening tags in the close-out source. Full classes are shown; `active:opacity-70` is retained where previously added.

**A** = file and control touched by the indicated original brief, verified against the original implementation commits (`ab9f286eaf` = 64; `8005d445b9` = 64A; `c28c71c379` = 64B; `e489c747d0` = 64C). **B** = opacity .7 on `:active`, opacity-only 120ms transition, no size-changing feedback. **C** = visible 2px semantic `--ring` keyboard-focus outline, inset -2px to avoid clipping by list/card parents. **D** = accessible label or existing text retained, as individually specified. Each row passes A/B/C/D; no out-of-brief conversion found, **none reverted**.

| File:line | Full class | What it is | A: original brief | B | C | D: unchanged label/text |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/tourhub/news/NewsTab.tsx:264` | `nw64-archive-row active:opacity-70` (optional `read`) | Hybrid archive row and reused search-result row | 64; search reuse 64A | Pass | Pass | `aria-label="Read ${story.headline}"`; date, headline and metadata unchanged |
| `src/features/tourhub/news/NewsTab.tsx:556` | `nw64-search active:opacity-70` | Search stories entry | 64 | Pass | Pass | `aria-label="Search stories"`; `news.hybrid.searchPlaceholder` text unchanged |
| `src/features/tourhub/news/NewsTab.tsx:576` | `nw64-older active:opacity-70` | Show older stories action | 64 | Pass | Pass | Existing `news.page.showOlder` / `Show older stories` text unchanged |
| `src/features/tourhub/news/NewsListRow.tsx:27` | `nw64-row active:opacity-70` | Shared story list row | 64 | Pass | Pass | Existing kicker, headline and metadata text unchanged |
| `src/features/tourhub/news/NewsPairCard.tsx:6` | `nw64-pair-card active:opacity-70` | Paired story card | 64 | Pass | Pass | Existing kicker, headline and metadata text unchanged |
| `src/features/tourhub/news/NewsEventGlass.tsx:49` | `nw64-glass` | News/story event leaderboard door | 64; story variant 64B | Pass | Pass | `aria-label="${displayEventName(tm.name)} leaderboard"`; existing glass content unchanged |
| `src/features/tourhub/news/StoryBody.tsx:347` | `ov48-card st64-player` | Hybrid player card | 64B; same file touched 64C | Pass | Pass | Existing player name, subline and optional event score/position text unchanged |
| `src/features/tourhub/components/overview-v3/OverviewHybridSections.tsx:65` | `st64-full-board` | Embedded full-board footer only | 64B | Pass | Pass | `news.hybrid.story.fullBoard` text unchanged; default board rows untouched |
| `src/components/explore-tab-new/courseled/ReactionAction.tsx:84` | `st64-eng-action` | Story-card Like, cardLabel branch only | 64B | Pass | Pass | Existing dynamic `aria-label={label}`, `aria-pressed={reacted}`, cardLabel and optional count retained |
| `src/features/stories/StoryEngagementBlock.tsx:83` | `st64-eng-action` | Story-card Comment | 64B | Pass | Pass | Existing `story.cards.comment` text and optional positive count retained |
| `src/features/stories/StoryEngagementBlock.tsx:85` | `ov48-card st64-discussion` | Member discussion door | 64B | Pass | Pass | Existing `t(discussion.key, discussion.values)` zero/one/many text retained |

The two `lb63-chip` sites are the original authorised fix, not part of these eleven. Their JSX/container and `liveTab63.css` remain unchanged. The guard and its KNOWN set remain unchanged. Cancel remains a shared Button as previously ruled.

### Close-out corrections and verification

**B needed correction:** native controls lacked a guaranteed 120ms opacity transition after removing Button's base styles. Existing .7 active feedback was present through scoped CSS or `active:opacity-70`; the new shared scoped rule explicitly guarantees it for every audited native control.

**C needed correction:** no News-local keyboard focus rule guaranteed a clearly visible ring after conversion; the global app-shell rule is a faint border-token outline. Added the visible semantic ring under `.nw64`, without changing geometry. **D needed no change:** every original label/text survives byte-for-byte; no JSX changes made.

All corrections are the three appended scoped rules in `src/features/tourhub/news/news64.css:84–86`, owned by its adjacent module comment. They target ten unique class names for eleven sites (Like and Comment share `st64-eng-action`), use `transition:opacity 120ms ease`, `:active { opacity:.7; }`, and `:focus-visible { outline:2px solid hsl(var(--ring)); outline-offset:-2px; }`. No transform, scale, sizing, layout, shared tokens or default branch changes.

Command after completed CSS edit:
`bunx vitest run src/test/brief64News.test.tsx src/test/brief64Story.test.tsx src/test/newsIslands.test.tsx src/test/noPressScale.test.ts src/test/buttonBaseClassGuard.test.ts --maxWorkers=2`

| Affected file | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| `src/test/brief64News.test.tsx` | 36 | 0 | 0 |
| `src/test/brief64Story.test.tsx` | 39 | 0 | 0 |
| `src/test/newsIslands.test.tsx` | 11 | 0 | 0 |
| `src/test/noPressScale.test.ts` | 2 | 0 | 0 |
| `src/test/buttonBaseClassGuard.test.ts` | 2 | 0 | 0 |
| Focused total | **90 / 5 files** | **0** | **0** |

Focused inventory before/after: **90/5 → 90/5**, no delta. NoPressScale source scan passed in 8.035s, unchanged. Evidence: `.lovable/reports/brief64c-fix/closeout-focused.log`.

Browser at 438×970: real published News search and result have visibly inspected inset rings; query Tiger yields the published result `Tiger is back, and golf's quiet month just got loud`, and Cancel restores News. Separately, explicitly labelled inert browser-only DOM probes (not authenticated controls, not production data) checked all ten unique CSS classes: computed focus-visible 2px ring, opacity transition 0.12s, pressed opacity 0.7, identical pressed/unpressed width and height, transform none. Like/Comment use the same verified class. No runtime errors. Evidence: `.lovable/reports/brief64c-fix/closeout-browser.log`; temporary inspected screenshots under `/tmp/browser/brief64-closeout/`. This verifies CSS material, not signed-in production persistence.

Latest available automatic preview build: **build OK, 2026-11-30T13:32:52Z** after the completed CSS edit. `git diff --check` passed. Signed-in member production likes/comments persistence remains unverified and non-blocking, as in the accepted briefs. No SQL, migration, feed_config or round_pool_cap changes.
