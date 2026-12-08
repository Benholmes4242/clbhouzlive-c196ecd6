# Brief 137 Phase 2 — STOP at the first affected run

## Run
`vitest related` over every changed source file: **10,322 tests / 783 files, 1 failed**. JSON: `affected-1-related.json`. No shards run. Nothing fixed after the failure.

## The failure
`src/test/messagingHairlineAvatars.test.tsx:49`, "messaging avatars: hairline everywhere (c) the fourball wrapper has no 2px solid border":

> AssertionError: expected 'data-testid="fourball-card"…' to match /boxShadow: '0 0 0 1\.5px #1E1E23'/

Cause: the New message sheet's group preview card (`NewConversationSheet.tsx:469`) moved from `#1E1E23` to `SHEET_CARD #1B1B20`, so its avatar separation ring became `` `0 0 0 1.5px ${SHEET_CARD}` `` to keep matching the card it sits on. The audit (item 5) listed this assertion among the "not sheet-specific" tests, so it isn't covered by the authorisation.

## Proposed (not done)
Option A: authorise changing the regex to `/boxShadow: `0 0 0 1\.5px \$\{SHEET_CARD\}`/`. The intent stays the same: a 1.5px ring in the card's colour, never a 2px border.
Option B: leave the card at #1E1E23. That breaks the brief's card canon on this one sheet.

## Done so far (uncommitted work committed with this stop)
- Tokens: `SHEET_CANVAS` (= PAGE_CANVAS #0A0A0C), `SHEET_CARD` #1B1B20, `SHEET_EDGE`, `SHEET_CARD_EDGE`, `SHEET_FIELD` in surfaces.ts. SHEET_SURFACE, MEMBER_PANEL and --card keep their values.
- Primitives: shared BottomSheet (canon and panel) and the composer BottomSheet paint SHEET_CANVAS with a 1px top edge, as do the Radix SheetContent, the Vaul Drawer, GamSheet and bizc-sheet. All carry `[data-sheet-canon]`, which re-points the shared card/field CSS variables (index.css block at the end of the file).
- `.pw134-sheet` deleted, both the CSS rule and every class use.
- Hand-built and ruled sheets converted: comments sheet + composer + action/report sheets, CourseSearchSheet, MoreOptionsDrawer (was light), GenderPromptSheet (was white), VisibilityDropdown mobile, TourSideMenu, ProDetailsSheet, CourseWebsiteSheet. The tournament Holes sheet, Video About and pro status are on the canvas with their !important overrides removed.
- On-sheet elements converted per the audit (cards → #1B1B20, fields → #141418, on-card controls → white .08). The team visibility toggle is now the shared Switch.
- Left by ruling: admin sheets (#12161D); Echo history sheet (EchoHistoryPage has no route and no entry point); glass/unsure list. BoardFilterPanel is a full-screen panel already on #0A0A0C, so it was kept as is and only its chips/field were converted.
- Authorised test edits: wizardFixes134 :188-202, fix6CommentsSurface :26-31, tourSheetsAndTeeTimes :15-19, all rewritten. sheetCanon137.test.tsx is new (44 tests).
- Contrast: #F8FAFC at .45 measures 4.35 (canvas) / 4.29 (card), so `--tour-holes-faint` was raised .45→.55. .42 is used only for tertiary labels (3.93). #DC2626 destructive red on canvas is 4.10; left unchanged by the "red doesn't change" rule.
- Switch off track `--switch-track-off rgba(255,255,255,.16)`: 1.52:1 on #0A0A0C, 1.64:1 on #1B1B20. Proposed `rgba(255,255,255,.28)` (2.42 / 2.53). **Not changed**; awaiting Ben.
