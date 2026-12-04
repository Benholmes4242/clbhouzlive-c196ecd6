# Brief 100: rulings needed before implementation

## Brief / signed-off mock conflicts

1. **Visitor rating kicker**
   - Brief §4: `How {name} rates`.
   - Mock, “Benjamin's profile, as a friend”: `How he rate`.
   - These are different copy rules. Neither has been applied.

2. **Filtered Recent year-group meta**
   - Brief §7: right meta is `"{n} courses · {c} countries"`, counting what is showing.
   - Mock, “Top 100 in GB&I”: the 2026 group shows `14 courses` only, without the country count.
   - Neither has been selected as authoritative.

The mock's default Recent sample also puts Woking (`Last played 20 Nov`) before Sundridge Park East (`Last played 24 Nov`). The brief explicitly makes rowDate drive Recent sorting. Since sample figures are illustrative, implementation would sort actual dates rather than reproduce that sample order.

## Required Share stop

Brief §9: `If the exported image is rendered from the same component, the export must not change: STOP AND REPORT before touching it.`

This condition is true. `src/components/profile/courses/CourseLegacyCard.tsx:83–89` calls `exportShareCard(cardRef.current)`. The same `cardRef` is attached to the visible preview at lines 112–114. Restyling that preview would change the exported image.

Proposed resolution, pending approval: retain the current export markup and styles in a separate capture target; render the new on-page preview independently using the same existing figures. Do not change the export helper or sharing path.

## Status

- No application, test, fixture, SQL, migration or AGENTS.md edits.
- No tests run; no test-count delta. Brief baseline is 11,790 tests / 1,047 files, not independently rerun in this review.
- The existing analytics hook supplies all requested scoring and hole fields.
- These initial rulings were resolved on 4 December 2026: the brief wins for the named visitor kicker, filtered country meta and real Recent ordering. The new visible card is also the export source, with no hidden old design. Rounded PNG corner transparency is approved. The helper and share path remain unchanged.
- Implementation is now checkpointed; the first existing voice-test failure and exact proposed assertions are recorded in `.lovable/reviews/brief100-voice-approval.md`.