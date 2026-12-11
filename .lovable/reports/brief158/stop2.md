# Brief 158 — STOP at shard 4 (after ruling)

Ruling applied: `src/test/messagingHairlineAvatars.test.tsx` line 49, old `/boxShadow: \`0 0 0 1\.5px \$\{SHEET_CARD\}\`/` → new `/boxShadow: \`0 0 0 2px \$\{RAISED\}\`/`. Nothing else in the file changed.

Related: 7,054/7,054, 510 files. s1 3,251/3,251 (279), s2 3,307/3,307 (279), s3 3,370/3,370 (279), s4 3,544/3,545 (276).

Unexpected failure: `src/test/canvasSurfaceToken.test.ts:189`, "canonical member surface tokens routes the named inverted-control foregrounds through INK_ON_LIGHT":
`AssertionError: src/pages/messaging-v2/Composer.tsx: expected 'import React, { useCallback, useEffec…' to contain 'INK_ON_LIGHT'`

Cause: the Brief 158 Composer rewrite dropped `import { INK_ON_LIGHT }` / `const SEND_FG = INK_ON_LIGHT;` — the send arrow is now `MSG.BLACK` per §6. The test reads source text, so `vitest related` did not select it. No retry, no test edit, no report.md final.
