# Brief 218: STOP — four stale checks, awaiting approval

Suite: 15,392 checks / 1,194 files / 4 failing. All four are in the two files the brief named. Nothing else fails. No check file was edited.

| File | Check | Why it fails | Proposed edit |
|---|---|---|---|
| src/test/composerTagging.test.tsx | typing @th and picking a member retains markup, plain title and plain counter | pins `maxLength: 80` and the counter `23/80`; the limit is now 200 | `maxLength: 200`, `23/200` |
| src/test/composerTagging.test.tsx | title blocks a mention pick exceeding eighty plain characters | starts from 70 a's; 70 + a mention no longer passes the limit, so the pick is accepted | start from 190 a's, so the pick would pass 200 and is refused |
| src/test/composerTagging.test.tsx | title truncates ordinary text to eighty plain characters | types 90 a's and expects 80 | type 210 a's and expect 200 |
| src/test/pf3aVideoUi.test.tsx | title enforces 80 characters and updates the counter | expects `maxlength="80"` and 90 a's cut to 80 | `maxlength="200"`, 210 a's cut to 200 |

Exact edits: `.lovable/reviews/brief218/proposed-test-edits.diff`. Tried in a scratch state: the three files pass 38/38 and the typecheck passes; the check files were then restored.

Choice for Ben: the diff changes values only, so three check names still say "eighty" or "80". Renaming them is a separate, reportable change; say if wanted.
