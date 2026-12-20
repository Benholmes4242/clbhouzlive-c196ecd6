# Brief 225: brief versus signed-off mock

These are not canon exceptions. Both sources are Ben's; no ruling has been assumed. The current implementation follows the brief on these points, but is not an exact match of these mock details.

1. **Earned body (part 14).** Brief §5: "{value} {unit}. {Next tier} is at {next_at}." Mock: "Your round at Rye was your 50th course. Gold is at 100." The listed unseen-honours payload contains no round or course name. Current implementation uses the generic brief sentence; the mock's named-course sentence cannot be derived from that payload.
2. **Albatross list (part 13).** Brief §4.5: sub "Albatross", with the date. Mock: "Hole 3 · par 5 in 2", date "19 May 2026". The listed items payload contains hole_no but not par or strokes. Current implementation uses "Albatross" and the common date rule.
3. **Albatross tiers (part 13).** Brief §4.3: "Albatross shows Gold only". Mock has no tier row. Current implementation renders Gold when its threshold is non-null.
4. **Course regular progress (part 11).** Brief §4.2: "OWN ONLY, when next_at exists". Mock shows Bronze at 1 course and Silver at 2 courses but no progress block. Current implementation shows progress when the server supplies next_at.
5. **Rarity (parts 9–11).** Brief §4.4 specifies rarity for these earned honours. The Crowns, Course records and Course regular mock sheets contain an explainer but no rarity figure. Current implementation displays rarity when supplied by the server.
6. **Visitor explainer (part 8).** Brief §4.4 says the visitor gets "A course counts once it's on their handicap record, or once they've rated or ticked it." The visitor mock omits that explainer. Current implementation includes it.

The server, not example figures in the mock, supplies thresholds, values, dates and rarity. That is expressly required by the brief, not a mismatch to fix by hardcoding.

Canon differences expressly allowed: Section86/Head86 chrome and its shared kicker; the shared dark sheet and Pressable; no size change on press. Activity keeps the existing shared row spacing around its new medal, title, message and time.


## Rulings (Ben, 20 Dec 2026)

1. Earned body: the brief. Generic sentence; no round or course exists in the payload.
2. Albatross list: the brief. "Albatross" with the date; par and strokes are never invented.
3. Albatross tiers: the mock. No tier rows; the header "Gold · 1" carries it.
4. Course regular progress: the mock. No progress block for anyone, even with next_at. Crowns and Course records keep theirs.
5. Rarity: the mock. No rarity line on Crowns, Course records and Course regular; explainer only. Every other honour keeps it.
6. Visitor explainer: the mock. No Courses played explainer on a visitor's sheet; other kinds keep theirs.

Rulings 1 and 2 needed no change. Rulings 3 to 6 are built in `honourRules.ts` (`showsTierRows`, `showsProgress`, `showsRarity`, `explainer`) and read by `HonourSheet.tsx`.
