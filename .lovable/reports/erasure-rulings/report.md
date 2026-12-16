# Two erasure rulings, reported before building (16 Dec 2026)

Nothing here is built. Read from the code; the database's own delete rules (cascades, triggers) for the game tables are not in the repository and need R6-R8 of `legal-consent/sql/05-fields-and-delete-rules-read-only.sql`.

## Ruling 1: a disconnected member leaves other members' friends lists, deleted not hidden

### What the other member sees
Nothing new. Every reader already hides a friend with no live connection, so the other member's list shrinks, silently, the moment someone disconnects today. Deleting changes what is retained, not what is shown.
- Compare sheet, "Played most recently": the row is gone; if it was the only one the empty state shows. No explanation.
- Message thread settings: the "Index" line for that person is absent.
- No notification, no line anywhere saying a friend disconnected.
One real difference: on reconnect, a hidden row reappears at once; a deleted row returns only at the other member's next sync (up to 6 hours), and that friend's handicap history in the other member's list starts again from nothing.

### Rows to delete (about member A, held under other members)
whs_friends (friend_passport_id = A), whs_friend_handicap_snapshots (same), whs_friend_leaderboard_snapshots, friend_rivalry (either side), friend_featured_round (A's round featured to others), the friend sentence in whs_ai_insights where A was a friend (cleared whole; a name cannot be cut out of a sentence).

### Found while tracing
Disconnect keeps A's OWN friends list (rows about other members under A's dead connection). By the same test those go too. Needs a yes.

## Ruling 2: "Delete my handicap data" deletes everything derived

### Where a bare delete changes another member's standing
1. Course records and crowns (gam_course_legends): the next best round is promoted. Needs the board recomputed per course and category. Open: is the promoted member notified?
2. Rivalries: the other member's head-to-head record against A, and a badge another member earned by beating A (rival_sweep_5). Open: does the other member keep it?
3. Leaderboards and cached boards (latest gross, in form, most improved, Top 100 race, champions, standout rounds, league standings, eagle and legendary leaders, latest records, hardest holes, toughest courses, handicap distribution): everyone below A moves up at the next refresh. Stored rank milestones other members already earned were computed with A present.
4. Rarity and population shares (gam_round_feat_rarity, badge share): other members' percentages shift.
5. Course figures (how it plays, hardest hole, card against course, club Insights course pulse, who's playing, regulars): A's rounds leave the sample; a section near its minimum sample can disappear.
6. Round posts: carry other members' likes, comments, saves, tags and shares in messages. Their comments go with the post, as with any deleted post.
7. Notifications already in other members' Activity that point at A's round: the tap must land safely.
8. Competition standings and archived season podiums where A placed. Open: are archives history or recomputed?
9. A's own level: built from round events; needs recomputing, not just rows removed.
10. A's hole photos that used a round as proof (course_hole_media.proof_score_id): photo stays, pointer cleared. Open.
11. Things already sent cannot be recalled: weekly digest emails, share-card images saved to a phone, CSV exports.

### What each action deletes under both rulings
See the chat reply of 16 Dec 2026 12:30; the table is reproduced there for checking against the documents.
