# Brief 165 — STOP (focused run)

Command: `bunx vitest run src/test/brief165.test.tsx --maxWorkers=2`
Result: 8/9 passed, 1 failed.

- File: `src/test/brief165.test.tsx:193:15`
- Case: "8 new group: tile at 2+, upload before msg_create_group with the URL; upload failure creates nothing"
- Assertion/tool output: `Error: Unable to fire a "click" event - please provide a DOM element.`
- Actual value: `create()` returned `undefined`. The footer button label comes from `t('action.createGroup')` with no defaultValue, so under the mandated react-i18next mock (defaultValue or '') its text is `''`; the lookup by text "Create group" finds nothing.

Up to the failing click the case passed: no tile at 0 or 1 selected, "Add a group photo" tile at 2, and "Change group photo" after a file is chosen.

Proposed fix (test only, new file): find the footer button by its structure (the last button whose text is '' or 'Starting', or the footer row's button) instead of by its translated word. No component change, since components must not change to suit mocks.

Nothing else was run. No shards, no deploy.
