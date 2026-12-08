# Brief 135 — stop before build

Brief 135 says: "Run after Brief 134. Baseline: Brief 134's verified after-total."

Brief 134 has no verified after-total. It is stopped at commit 9f84364156:
- shard 3 failed 3,293/3,294 at src/test/brief18EyebrowInk.test.tsx:194 (skeleton headings duplicate data-eyebrow="review-course-search-sheet-1");
- shard 4 was never run;
- rulings are pending on the proposed eyebrow-marker fix, the reviewCourseSearch fixes and club-mode CSS scoping, and the no-course tile-tap Option A/B.

Brief 135 also builds on Brief 134 item 1 (full-height Review a golf course sheet), the code that is under that open ruling.

No code changed for Brief 135. No SQL, migrations or feed_config.

Proposed: Ben rules on Brief 134's stop; I apply it, rerun affected files and the four sequential shards to establish the verified total; then build Brief 135 against it.
