# Six follow-ups on handicap wording — report

Suite: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`
Before 14,758 / 1,168. After **14,768 / 1,168, 0 failing** (s1 3,515 · s2 3,628 · s3 3,736 · s4 3,889).
+10 checks, all new, all in `egNoArrangementWording.test.tsx`; none deleted or renamed; two assertions rewritten under unchanged names (see `reconciliation.json`).

## What changed
1. Connect intro: the availability sentence is gone; the one line is "Join the list for your country and we'll let you know if and when it goes live." The unused stored end line lost the same sentence.
2. Homepage answer: "You can connect an England Golf handicap - the one you use in MyEG, iPlay or iGolf. Other countries aren't available yet. You can join the list for yours in the app and we'll let you know if and when that changes."
3. Waiting-list notification title and email subject: "{country} is now available on clbhouz". Body left as "You can now connect your {body} handicap." (already in the same vocabulary).
4. "We connect to your governing body directly." removed from all six language files.
5. Admin labels: one scale (NO CONTACT, IN CONVERSATION, AGREEMENT DRAFTED, SIGNED, LIVE). Scottish Golf, Golf Ireland, Wales Golf, USGA, FFGolf = IN CONVERSATION. The repo holds no evidence of anything further for any of them. Bodies outside those five and England Golf carry no label, because nothing records a position for them.

## 375px (pictures in `375px/`)
Each screen was drawn on its own with the real styles and placeholder data, not through a signed-in session.
No sideways overflow on any screen.
- First sign-in: clean.
- First sign-in country sheet: narrower than the full-page list, so text is cut with "…": "ENGLAND GOLF · IGOLF · I…", "Fédération Française d…", "Federação Portuguesa de Golfe", "Federación Española de Golf". Not fixed.
- Country list (full page): nothing cut.
- Waiting-list screen (longest body name, Portugal): nothing cut; body sentence runs to three lines.
- Connect intro: the new line wraps to two, leaving "when it goes live." alone on the second. Not fixed.
