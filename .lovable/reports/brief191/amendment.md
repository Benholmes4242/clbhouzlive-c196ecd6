# Brief 191 — amendment (14 Dec 2026)

Ben ruled that reviews by the club's own team count exactly like everyone else's. The server no longer returns `is_team` or `summary.team_count`; `photo_count` stays.

## Removed from the build

| Amendment | Brief § | What was removed | Where |
|---|---|---|---|
| 1 | §0.1 | `is_team` on a review, `team_count` on the summary, and their parsing. Only `photo_count` is added. | `src/hooks/useBusinessReviews.ts` |
| 2 | §0.2 | The `is_team` filter: counted reviews are every review in the analysis read (dots, categories, comparison, waiting). | `reviewsMath.ts` (`countedReviews`) |
| 3 | §1.2 | The "{n} reviews by your team aren't counted" line and its `teamNotCounted_one/_other` wording. | `ReviewsCards.tsx`, `en` and `en-XA` `common.json` |
| 4 | §5.1 | The "never on team reviews" exception; Awaiting reply shows on any unanswered review under All. | `ReviewCard.tsx` |
| 5 | §5.2 | The Team badge and the "By your team…" line, with `card.team` / `card.teamLine` wording and the unused badge colour. | `ReviewCard.tsx`, locales, `tokens.ts` |
| 6 | §5.6 | The "not a team review" condition; Write a reply shows when `canReply` and there is no response. | `ReviewCard.tsx` |
| — | — | The all-empty state no longer looks at `team_count`; it shows when the count is 0. | `BusinessReviewsPage.tsx` |

## Tests (`src/test/brief191.test.tsx` only, new in this brief; 66 → 61)

Removed (5):
- "the team line shows only when team_count > 0, singular and plural" — `expect(text('[data-reviews-team-line]')).toBe("2 reviews by your team aren't counted.")`; the line is gone.
- "team reviews are never dots" — `expect($$('[data-reviews-dot]')).toHaveLength(7)`; every review is a dot.
- "team reviews never wait" — `expect(waitingReviews([...SEVEN, ...TEAM])).toHaveLength(7)`; they wait like any other.
- "a team review: Team badge after the name, the line, no label and no reply button" — `expect(badge.textContent).toBe('Team')`; no badge.
- "a counted review has no Team badge or line" — `expect($('[data-review-team-badge]')).toBeNull()`; nothing left to distinguish.

Renamed / rewritten (3):
- "the read parses is_team, photo_count and team_count, and missing ones as false, 0 and 0" → "the read parses photo_count, and a missing one as 0" — now `expect(...map((r) => r.photo_count)).toEqual([3, 0])`.
- "needs 2+ courses each with a counted review; team reviews do not count" → "needs 2+ courses each with a review" — East-only reviews, `expect($('[data-reviews-vs]')).toBeNull()`.
- "Write a reply: only with canReply, no response and not a team review; styled as the mock" → "Write a reply: only with canReply and no response; styled as the mock" — the team row left the loop.

Kept by name, fixture only: the default fixture is the seven reviews without the two team ones; `team_count` left every summary; "is not drawn when no counted review has a category score" lost its team half; the plural-forms case no longer lists `teamNotCounted`.

## Checks after the amendment

- `brief191.test.tsx`: 61/61.
- Typecheck: 0 errors.
- The 13 Reviews files: 272 tests, 250 passed, 22 failed — the identical 22 names as before the amendment (`focused-after-amendment.json`). No existing test was edited; the stop in `.lovable/reviews/brief191-stop.md` still stands, with the projected total now 14,189 → 14,247.

## Replacement mock — received and retained

The replacement arrived as `reviews_page_mock-3.html` and is saved as `mock.html`. The superseded file is `mock-original.html`; their exact difference is `mock-amendment.diff`. The replacement removes Team badges/lines and updates the example figures to 8.4 from 9 reviews, East 5 / West 4, and 9 waiting. Benjamin's review has Awaiting reply and Write a reply like any other unanswered review. These figures remain mock examples, not constants in the app. Category scores are partly illustrative, as the mock itself states. No rendered-picture comparison or live-data check is claimed.
