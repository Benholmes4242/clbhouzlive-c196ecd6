# Brief 79A — implemented, verification STOP

## Status
The head, pills, cards, ruled lower-rail exclusions, recommendation scoring and single-rail shell are implemented. Both labelled 390px test-data screenshots are captured. Tests remain stopped on two unexpected file failures pending the scoped empty-block repair ruling; no full shard has started.

No SQL, migrations, new RPCs, feed_config edits or round_pool_cap changes. No tests outside the authorised list were edited. No existing test cases were deleted.

## Blocks requiring rulings
1. **Area and lower-rail conflicts resolved by Ben's 79A rulings:** every pill retains featured-score order, unseen first; lower rails exclude only the INITIAL For you set captured once on load, not the first area tab. Pill taps change only the top rail. A nonempty remaining county rail stays; empty lower rails disappear.
2. **Shell test permission received:** `coursesPageV5Sections.test.tsx`, only `expect(big).toHaveLength(6)` → 3. Single pill-bone row and single card rail asserted in the new 79A file.
3. **Cache test permission received:** `persistedCourseSignals.test.tsx`, payload count 10 → 11; affinity payload asserted as 1 while all other payloads stay arrays. Existing round-trip and legacy checks retained. One authorised case added for array/string/null/NaN/Infinity cached affinity → n=0 and base +4.
4. **Unexpected test-file failure STOP remains:** affected run exited 1 despite all 147 assertions passing. Exact JSON evidence below. No rerun or empty-block repair followed. `whatsBeenPlayed.test.tsx:163–178` and `whatsBeenPlayedV2.test.tsx:87–102` contain empty legacy describe blocks; this is a source observation, not a runner-supplied diagnosis. The reporter emitted no message/failing assertion text. The first file's unrelated old rail assertion was subsequently updated only under the explicit new 79A rail ruling. Permission requested to remove the two empty blocks without touching any test case, then resume checks.

## Implemented
- Pill row: For you first/default on each mount; area tabs come only from buildAreaTabs. Every pill uses score order with the existing ties and unseen-first snapshot; a pill changes only the top rail. Lower-rail exclusion is latched once after all initial reads settle and retains its separate load-time seen snapshot.
- Shell: head, one 34px pill-bone row, one 156×216 rail; loaded and shell geometry share their constants.
- Section head: RECENTLY PLAYED / Picked for you; old subline and duplicate featured-rail heading removed.
- One PlayedCard body: short name with full-name fallback, location, one latest golfer with canonical mark; round → review → post priority.
- Latest round is one most-recent actual gross with to-par omitted for unknown par. Review rating sits in the golfer row, without review quote. Post line retains canonical mediaLine counts. Count chip retains activity-kind words; NEW, dimensions, radius, scrim, media selection rules and sheet callbacks retain their owners.
- Location uses region and actual nation (subCountry), appending abroad and normalising all three supported US spellings to USA; no region → country. Completely absent location data displays “Location unavailable”; a completely empty name displays “Course”. Neither fallback invents a place.
- Haversine miles from home course: ≤15 +8, ≤40 +5, ≤100 +2, missing/invalid coordinates 0.
- Following +8 versus connected +5 takes max, never sum; the existing two underlying social reads remain in one query.
- Active Top 100 affinity: distinct viewer played ∪ reviewed memberships, sorted/unique, chunked at 200; +4/+7/+12 at n=0/2/5+, and all partial results discarded on any failed chunk.
- Existing 10/10/10/5/2 weights, cap and tie rules are preserved. New body colours are global CSS tokens; press is opacity only, all new weights ≤700.
- Pure scoring/read ownership is documented next to those modules; root AGENTS.md has no available budget and was not compressed or changed.

## Verification and counting
Latest reported baseline: **11,460 tests / 1,025 files** (Brief 78). No 78 follow-up is present in this checkout.
New file `src/test/coursesRecentlyPlayed79A.test.tsx`: **+39 cases / +1 file**; `persistedCourseSignals.test.tsx`: **+1 authorised legacy-affinity case / +0 files**. Every other changed file retains its count; zero removed. Projected inventory: **11,460 + 39 + 1 = 11,500 tests / 1,026 files**. This is NOT an executed full-suite result. The later ruled rail/shell/cache tests have not run because the STOP is still active.

First focused command:
`bunx vitest run src/test/coursesRecentlyPlayed79A.test.tsx src/test/featuredTop100Active.test.ts src/test/whatsBeenPlayedV6.test.tsx src/test/railTileShapes.test.tsx src/test/proVerification2B.test.tsx src/test/playedMemberMediaAutoplay.test.tsx --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79a/focused.json`
**88/88 assertions, 6/6 files, exit 0** (before the new head test).

Affected command:
`bunx vitest run src/test/coursesRecentlyPlayed79A.test.tsx src/test/brief78PlayedRails.test.tsx src/test/featuredTop100Active.test.ts src/test/whatsBeenPlayed.test.tsx src/test/whatsBeenPlayedV2.test.tsx src/test/whatsBeenPlayedV3.test.tsx src/test/whatsBeenPlayedV4.test.tsx src/test/whatsBeenPlayedV6.test.tsx src/test/whatsBeenPlayedHero.test.tsx src/test/railTileShapes.test.tsx src/test/coursesSectionHeads.test.tsx src/test/playedMemberMediaAutoplay.test.tsx src/test/latestReviewTap.test.tsx src/test/proVerification2B.test.tsx --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief79a/affected.json`
**147/147 assertions, 12 passed files / 2 failed files, exit 1**; runner reports `numFailedTestSuites: 4` (nested-suite count). No full shard was started.

Runner output:
```text
JSON report written to /dev-server/.lovable/reports/brief79a/affected.json
```
Exact failed-file fields:
```json
{
  "name": "/dev-server/src/test/whatsBeenPlayed.test.tsx",
  "status": "failed",
  "message": "",
  "startTime": 1796195304849,
  "endTime": 1796195305040.3882
}
```
File interval: 191.3882 ms. All 18 assertions passed, failureMessages empty.

```json
{
  "name": "/dev-server/src/test/whatsBeenPlayedV2.test.tsx",
  "status": "failed",
  "message": "",
  "startTime": 1796195314450,
  "endTime": 1796195314469.6729
}
```
File interval: 19.6729 ms. All 3 assertions passed, failureMessages empty.


## Existing test updates (all authorised; no case-count delta)
- `featuredTop100Active.test.ts`, “a course on two active lists scores +10 once” renamed to “a course on two active lists scores the base +4 once (79A)”; assertion `expect(base(ids)).toBe(10)` → `toBe(4)`. Why: flat +10 replaced by base +4 affinity.
- `whatsBeenPlayedV6.test.tsx`, “scores each signal: +10 home, played, Top 100, unseen; +5 reviewed, connected; +2 liked” renamed to “scores each signal: +10 home, played, unseen; +4 base Top 100; +5 reviewed, connected; +2 liked (79A)”; only Top 100 `toBe(10)` → `toBe(4)`. Why: base affinity.
- `proVerification2B.test.tsx`, retained case “course members: verified-only labels with one batched screen read”: mounted-id expectation derives `['pro', 'pending']` instead of all three ids, label count 2 → 1, and `expect(container.querySelectorAll('[data-card-round]').length).toBe(6)` → 2. Why: only one latest golfer per card and no duplicate lower cards; the ordinary golfer is no longer displayed. Other surfaces unchanged.
- `brief78PlayedRails.test.tsx`, retained “runs For you, county, nation, rest, abroad”: old kind array `['featured', 'county', 'home', 'rest', 'abroad']` → `['featured']`, because this small fixture fits entirely into For you; corresponding heading array → `[undefined]` (the head is above the rail); subline text assertion → `expect(container.querySelector('[data-played-subline]')).toBeNull()`; old `expect(container.querySelector('[role="tab"]')).toBeNull()` → selected For you pill. Retained “hides empty rails”: old `['featured', 'county', 'abroad']` → `['featured']`, for the same exclusion rule. Retained “drops NEW without moving the card”: selector `[data-region-rail="county"]` → `[data-region-rail="featured"]`; seen-key/order assertions unchanged, as the two courses now appear only in For you.
- `whatsBeenPlayedV3.test.tsx`, “home nation, then one BEYOND rail for every other nation, then Abroad” renamed to “all active courses in For you leave no duplicate lower rails (79A)”; old kind array `['featured', 'county', 'home', 'rest']` → `['featured']`. Removed old `expect(rails[3].textContent).toContain('BEYOND ENGLAND')`, `toContain('The rest of GB&I')`, `expect(rails[3].querySelectorAll('[data-rail-card]')).toHaveLength(2)` and local See all assertion; replaced by top rail four cards and whole-section absent See all. Why: all four active fixture courses fit in For you and lower rails must be empty; direct buildRails tests remain unchanged.
- `whatsBeenPlayed.test.tsx`, “rest-of rail card with no top-ups (V3 §3, §4)” renamed to “For you includes the rest-of course without duplicating it below (79A)”; old selector rest → featured, `expect(rail.textContent).toContain('BEYOND ENGLAND')` → rest rail absent; old one-card assertion → exactly one fife card in the top rail. No-top-up/See all assertions retained. Why: all three active courses fit into For you. Empty legacy describe block untouched.
- `coursesPageV5Sections.test.tsx`, retained “draws the tile row bars at 156 × 216, radius 16, 8px apart, with no sub line”: ONLY `expect(big).toHaveLength(6)` → 3 under explicit approval. No other edit to that file.
- `persistedCourseSignals.test.tsx`, retained “persists Featured signals and browse Top 100 as arrays, restores membership, and treats legacy objects as empty”: ONLY payload-count/affinity assertions updated, including affinity=1 in the wait; old `expect(dehydrated.queries).toHaveLength(10)` → 11, and old all-arrays assertion now branches to affinity=1. All JSON round-trip/restored-membership/legacy checks remain. New case below explicitly authorised, +1.
No existing case was deleted. The renamed/rewritten cases are all named above, with old assertions quoted and reasons; every existing-file case-count delta is zero except the authorised +1 cache case.

## New cases
- the section head carries Recently played and Picked for you without the old subline
- 79A card activity uses one latest round, actual gross and known to-par
- 79A card activity omits to-par when course par is unknown
- 79A card activity review rating belongs to the golfer row with no quote or lower line
- 79A card activity posts show the latest poster and the canonical media line
- 79A card activity round wins over one review and four posts on a three-round course
- 79A card activity count chip names rounds activity, not a bare figure
- 79A card activity count chip names review activity, not a bare figure
- 79A card activity count chip names posts activity, not a bare figure
- 79A card activity keeps the full typical name and its canonical badge together
- 79A card activity card tap retains the existing sheet callback
- 79A geography formats {"region":"Kent"} as Kent
- 79A geography formats {"region":"Co. Cork","subCountry":"Ireland"} as Co. Cork, Ireland
- 79A geography formats {"region":null,"subCountry":"Ireland"} as Ireland
- 79A geography formats {"region":"California","subCountry":"United States"} as California, USA
- 79A geography formats {"region":"California","subCountry":"United States of America"} as California, USA
- 79A geography formats {"region":"California","subCountry":"USA"} as California, USA
- 79A geography course name and location have nonempty fallbacks
- 79A recommendation scoring 0 miles scores +8
- 79A recommendation scoring 15 miles scores +8
- 79A recommendation scoring 16 miles scores +5
- 79A recommendation scoring 40 miles scores +5
- 79A recommendation scoring 41 miles scores +2
- 79A recommendation scoring 100 miles scores +2
- 79A recommendation scoring 101 miles scores +0
- 79A recommendation scoring either point missing coordinates scores zero
- 79A recommendation scoring following and connected use the higher score, never their sum
- 79A recommendation scoring active Top 100 affinity n=0 scores +4
- 79A recommendation scoring active Top 100 affinity n=2 scores +7
- 79A recommendation scoring active Top 100 affinity n=5 scores +12
- 79A recommendation scoring active Top 100 affinity n=9 scores +12
- 79A recommendation scoring failed affinity read returns zero and retains base four points
- 79A recommendation scoring affinity reads unique course ids in chunks of at most 200

- 79A ruled rails and shell: For you is the first pill and the default on every mount
- 79A ruled rails and shell: an area pill filters only its courses in featured-score order, not busiest first
- 79A ruled rails and shell: Your county renders below the default For you rail when unselected courses remain
- 79A ruled rails and shell: initial For you courses never appear in any lower rail
- 79A ruled rails and shell: lower rail membership and order are identical before and after a pill tap
- 79A ruled rails and shell: shell reserves one pill-bone row and one card rail
- persistedCourseSignals.test.tsx: legacy affinity arrays, strings and null read as zero and retain base four points

## Files changed
- src/components/courses/browse/RegionRails.tsx
- src/components/courses/browse/WhoPlayingSection.tsx
- src/components/courses/browse/playedRings.ts
- src/components/courses/browse/useFeaturedSignals.ts
- src/components/courses/browse/sectionShells.tsx
- src/index.css
- src/test/coursesRecentlyPlayed79A.test.tsx (new)
- src/test/brief78PlayedRails.test.tsx
- src/test/featuredTop100Active.test.ts
- src/test/proVerification2B.test.tsx
- src/test/whatsBeenPlayedV6.test.tsx
- src/test/whatsBeenPlayedV3.test.tsx
- src/test/whatsBeenPlayed.test.tsx
- src/test/coursesPageV5Sections.test.tsx
- src/test/persistedCourseSignals.test.tsx
- roadmap.md
- .lovable/reports/brief79a/report.md, focused.json, affected.json, for-you-390.png, kent-390.png
- .lovable/reviews/brief79a-test-stop.md

## Not verified
390×844 test-data views use the actual WhoPlayingSection/PlayedCard, canonical inline names/seals and CSS, with isolated mocked reads/session and embedded mock photographs served only in the browser fixture. `for-you-390.png` and `kent-390.png` were captured and visually inspected. Kent top cards were princes/etch/rochester/sundridge; lower text/membership stayed exactly identical. Darren Goff measured clientWidth=scrollWidth=61px on a 156px card, with the genuine seal present; no truncation. Landscape review media settled to 252px. Final fixture URL `/courses`, no runtime errors. Early fixture import/context failures were resolved in temporary browser code only, with no app change. These are labelled fixture captures, not a signed-in production session or live personalization proof.

No live signed-in Courses flow was verified: `lovable auth-session --json --self` refused with `gateway_error`: “this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it”. No credentials requested. Full shards and newly approved tests remain unrun pending the test-stop ruling.
Latest automatic preview check after completed edits: **build OK, 2026-12-02T07:13:16Z**. `git diff --check` passed.
