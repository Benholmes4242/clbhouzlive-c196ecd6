# Brief 78 — What's been played: one stack of rails, one card

## Built
- Section (`WhoPlayingSection.tsx`): head, sub line "The last 30 days, nearest first.", then rails Picked for you → Your county → Around the country → The rest of GB&I → Abroad. Chips, ring row and inline tile removed. Empty rails hidden; no home place skips the county rail.
- Rails (`playedRings.ts` `buildRails` with `{ county, seen }`, `railHeading`): each active course in exactly one area rail; unseen first from the load snapshot, then busiest (ties most recent). County "See all ›" writes country + region the way ByRegion does. One behaviour change to note: a grouping course with no sub_country used to be dropped from every rail; it now joins the rest rail so every course appears once.
- Seen: only opening a sheet writes seen (one owner). The default-ring-on-load rule is gone. NEW reads the live map, order reads the load snapshot, so a card loses NEW without moving.
- Card (`RegionRails.tsx` PlayedCard): 156/252×216, NEW dark-glass tag, count chip rounds → reviews → posts, rounds/review/posts lead, footer; Best round retired on the card (`bestLately` stays exported, still used by tests of the pure helper).
- Background (`useCardMediaRows` + `pickCardBackground`): get_course_media_v2 returns `post_user_id` and `post_created_at` (plus `post_actor_type`), so no stop was needed. Page of 24, near-viewport only. Business-actor rows are not members. Fallback course image drawn with saturate(.75) brightness(.85).
- Sheet (`PlayedTile.tsx`): review card now shows beside Rounds lately.
- Shell (`sectionShells.tsx` WhoPlayingShell): head, sub line, two rails of three 156×216 bones. Note: if the loaded section has only one rail the shell is taller than the section (the brief's two-rail shape); please rule if that matters.
- Removed (no other importers once shell reshaped; only the removed tests used them): RING_* constants, TABS_TOP, TAB_H, BADGE_RADIUS, NEW_RING_BG, NEW_COUNT.

## Screenshots (390px, stubbed session and data)
section.png, card-new.png, card-landscape.png (Knole Park 252px, member photo), sheet-rounds-review.png. Reviewer names are blank in the stub only because the stub returns no member-face rows.

## Tests
Added `src/test/brief78PlayedRails.test.tsx` (+16): (a)×3, (b)×1, (c)×1, (d)×1, (e)×4, (f)×4, (g)×1, (h)×1.

Removed (authorised: chips, ring row, inline tile, ring seen-on-load, Best round), 39 tests, two files deleted whole (`brief21PlayedRings.test.tsx`, `whatsBeenPlayedV5.test.tsx`):

**latestReviewTap.test.tsx**
- "the main tile card opens the tapped review in the review sheet and never navigates" — `expect(f.reviews).toHaveLength(1);`
- "the LATEST REVIEW kicker is ink, like BEST LATELY" — `expect(kicker.style.color).toBe('rgb(248, 250, 252)');`

**whatsBeenPlayed.test.tsx**
- "rings follow the tab; the first ring is selected and its tile shows" — `expect([...container.querySelectorAll('[data-played-ring]')].map((n) => n.getAttribute('data-played-ring'))).toEqual(['selected', 'new', 'new']);`
- "rounds lately shows the latest two with to par beside the score, under par red, otherwise dim (V6 §4)" — `expect(entries).toHaveLength(2);`
- "no photos shows the add tile" — `expect(container.querySelector('[data-tile-add]')).not.toBeNull();`
- "selecting a ring stores its newest round as seen" — `expect([...container.querySelectorAll('[data-played-ring]')].map((n) => n.getAttribute('data-played-ring'))).toEqual(['selected', 'seen']);`
- "a ring selected with pending photo reads stays mounted with two placeholders, then swaps" — `expect(container.querySelectorAll('[data-tile-pending]')).toHaveLength(2);`
- "a tab change with pending reads behaves the same" — `expect(container.querySelectorAll('[data-tile-pending]')).toHaveLength(2);`
- "a session resolving after cached rounds keeps the stored seen map" — `expect(window.localStorage.getItem(seenKey(null))).toBeNull();`
- "the ring whose tile is showing counts as seen on load and after a tab change" — `expect(JSON.parse(window.localStorage.getItem(seenKey('me')) ?? '{}')).toEqual({ fife: ['round:8', 'round:7', 'round:6'] });`

**whatsBeenPlayedV2.test.tsx**
- "tabs run Featured, county, nation, then world tabs with activity; the first is selected" — `expect(getAllByRole('tab').map((t) => t.textContent)).toEqual(['Featured', 'Kent', 'England', 'GB&I']);`
- "rings are top-aligned whatever their label lines" — `expect(row.style.alignItems).toBe('flex-start');`
- "rounds lately is the latest two rounds with full names; no county in the head; played line" — `expect(entries.map((e) => e.textContent?.slice(0, 2))).toEqual(['80', '78']);`
- "a course with no rounds opens on its latest review and is "shared it lately"" — `expect(container.querySelector('[data-best-lately]')).toBeNull();`
- "no rounds and no review: no first card" — `expect(container.querySelector('[data-best-lately]')).toBeNull();`
- "rails hold active courses outside the first tab with Best round, or media counts (V3 §3)" — `expect(ids.some((t) => t?.includes('Sundridge'))).toBe(false);`
- "a course may sit in a tab and a rail: England tab courses outside Kent are on a rail too" — `expect(container.querySelectorAll('[data-played-ring]')).toHaveLength(4);`

**whatsBeenPlayedV3.test.tsx**
- "V6 §2: rings carry no count in any state" — `expect(new Set(rings.map((r) => r.getAttribute('data-played-ring')))).toEqual(new Set(['selected', 'seen', 'new']));`
- "the ring row takes 10px top padding" — `expect(RING_ROW_PAD_TOP).toBe(10);`
- "ROUNDS LATELY kicker is ink; to par sits beside the score, red under, dim over; day alone" — `expect((container.querySelector('[data-best-kicker]') as HTMLElement).style.color).toBe('rgb(248, 250, 252)');`
- "captions carry face and full name; course photos keep the day; COURSE tag white" — `expect(hole.querySelector('[data-photo-credit] [data-face]')).not.toBeNull();`
- "count is white; a played course names its best golfer and a white Best round" — `expect((card.querySelector('[data-rail-count]') as HTMLElement).style.color).toBe('rgb(255, 255, 255)');`

**whatsBeenPlayedV4.test.tsx**
- "titles the full course name in two clamped lines, plain sub line, no county" — `expect(title.textContent).toBe('Sundridge Park (East Course)');`
- "Rounds lately and the faces line open the course page at Lately" — `expect(where(a.container)).toBe(courseLatelyHref('sun'));`
- "tapping the 3rd photo opens one page per source in rail order (BRIEF 20 B), on the tapped photo" — `expect(tiles).toHaveLength(3);`
- "Explore opens the course page top" — `expect(where(container)).toBe('/courses/sun');`

**whatsBeenPlayedV6.test.tsx**
- "tapping through the row does not reorder it until a tab switch, then seen rings sit at the back" — `expect(rings().map((r) => r.getAttribute('data-played-ring'))).toEqual(['selected', 'new']);`
- "is the first tab and selected on load" — `expect(getAllByRole('tab')[0].textContent).toBe('Featured');`
- "rails still exclude the home county, not the Featured set" — `expect(container.querySelector('[data-region-rail]')?.textContent ?? '').not.toContain('Sundridge');`
- "ROUNDS LATELY shows the latest two, the same golfer allowed, with the footer" — `expect(roundsLately([r('1', 'nl', '2026-11-08'), r('2', 'nl', '2026-11-12'), r('3', 'ab', '2026-11-01')]).map((x) => x.whs_score_id)).toEqual(['2', '1`
- "the add tile shows only with no photos at all, with its wording and tap" — `expect(a.container.querySelector('[data-tile-add]')).toBeNull();`
- "faces line names the golfers, with no chevron" — `expect(golfersLine(['Andrew Yetzes'], false, 1, true)).toEqual({ bold: 'Andrew Yetzes', rest: ' played here lately' });`

**brief21PlayedRings.test.tsx**
- "a ring selected before reviews land is grey after remount; a new review turns it amber; nothing new stays grey" — `expect(readSeen('me')).toEqual({});`

**whatsBeenPlayedV5.test.tsx**
- "draws a new ring with a transparent border over the amber gradient and no count" — `expect(box.style.border).toBe('1.5px solid transparent');`
- "leaves selected and seen rings solid, as before" — `expect(box('selected').style.border).toMatch(/^1.5px solid (#f8fafc|rgb\(248, 250, 252\))$/i);`
- "has no sub line under the tile title" — `expect(container.querySelector('[data-tile-title]')).not.toBeNull();`
- "draws Best lately and photo tiles 156 × 216, radius 16, 8px apart, with 12px card padding" — `expect(row.style.gap).toBe('8px');`
- "draws the latest review card at the same size" — `expect(cardSize(card)).toEqual(['156px', '216px', '16px']);`
- "V6 §4: the no-photos add tile is 156 wide at 216 high, radius 16" — `expect(cardSize(empty)).toEqual(['156px', '216px', '16px']);`

Updated (the brief changes the rule each encodes; reported, not silent):
- whatsBeenPlayed "maps the headings": `title: 'Played lately'` → `'Around the country'` for the home rail.
- whatsBeenPlayed "rest-of rail card…": `querySelector('[data-region-rail]')` → `'[data-region-rail="rest"]'` (rails now start with For you).
- whatsBeenPlayed "contains every row at 320": ring row / tile row / Explore width checks → every rail row has `overflowX: 'auto'`.
- whatsBeenPlayedV3 "home nation, then one BEYOND rail…": `['home', 'rest']`, `rails[1]` → `['featured', 'county', 'home', 'rest']`, `rails[3]`.
- whatsBeenPlayedV3 "media wording…": DOM check `stat.textContent).toBe('2 videos & 3 photos')` → the review-only course leads with its review and has no media line (mediaLine assertions unchanged).
- whatsBeenPlayedV3: removed empty describe blocks left behind; whatsBeenPlayedV4/V6 likewise.
- whatsBeenPlayedV4 §4 sheet tests: click `[data-rail-card]` → `[data-rail-card][data-rail-course="surrey"]` (first card is now Picked for you).
- courseRailAutoplay "RegionRails spreads its layer…": `...LAYER` count `toBe(3)` → `toBe(4)` (NEW tag layer).
- coursesPageV5Sections "V5 §2 shell row": 216px bars `toHaveLength(3)` → `6` (two rails).
- playedMemberMediaAutoplay ×3: fixture gains `post_user_id`, `post_actor_type`, `post_created_at` (now); `p_page_size: 1` → `CARD_MEDIA_PAGE`.
- railTileShapes ×5: fixtures gain `post_created_at` (now); `[data-best-gross]` → `[data-card-round] b` ('70').
- proVerification2B "course members": mounted ids `ids.slice(0, 2)` → all three; label count 1 → 2 for this surface (pro's course is in Picked for you and its rail); `[data-best-entry]` 2 → `[data-card-round]` 6.

## Shards (json, sequential)
2,814 / 2,711 / 2,857 / 3,078 = 11,460 passed, 0 failed, 1,025 files.
Reconcile: 11,483 / 1,026 (after 77F) − 39 removed + 16 added = 11,460; files −2 deleted + 1 added = 1,025.

## Files touched
- src/components/courses/browse/WhoPlayingSection.tsx, RegionRails.tsx, playedRings.ts, PlayedTile.tsx, sectionShells.tsx, useNewestCourseMedia.ts, playedParts.tsx
- src/test/brief78PlayedRails.test.tsx (new); deleted brief21PlayedRings.test.tsx, whatsBeenPlayedV5.test.tsx; edited whatsBeenPlayed, V2, V3, V4, V6, latestReviewTap, courseRailAutoplay, coursesPageV5Sections, playedMemberMediaAutoplay, railTileShapes, proVerification2B tests
