# Brief 77D — Connected payoff and no-handicap screens

Build commit 75dc62c283; this report follows.

## Built
- WelcomeAboardScreen.tsx: ConnectBand, kicker "Connected · {provider}"; title is the same headline logic as before; the sub adds "On your record since {year}. " when the year is known (pending/empty subs unchanged). Three record tiles (index, rounds, courses); an unknown figure is dropped, not shown as a dash; coursesSince removed. "Where your shots go / Over par, on average" uses HybridHead; the par tiles are signed one-decimal figures with a true minus, a "{n} holes" third line, plain ink and no colour class. ParRings is no longer used here (the file stays). Damaging holes: eyebrow head with "Vs field" note, one .ov48-card, 36px hole box, "Hole {n} · {course}", "Par {p} · " + holeStat, member avg on the right in plain ink. courseUnknown and shotsLanding are kept; the CTA is unchanged.
- Retired with the old hero figure: the ▲/▼ 12-month index change, which is not in the brief or the mock. Hole figures went from 2dp to 1dp to match the mock.
- Logic change (please rule): before, the floor line only appeared after the 180s poll ceiling, so a record with 1–7 complete rounds stayed on "still reading" forever. Now the floor line shows as soon as any complete round has landed and the record is under the floor. The floor constants are unchanged.
- DeclinedScreen.tsx: band, "Still yours" card of three rows and "When you get one" iGolf card, as signed off. "Actually, I do hold one" is kept under the CTA (existing, not in the mock).

## Tests
- linkedHandicapDone.test.tsx (authorised, old markup): case "unresolved counts are not interpreted as a confirmed empty record".
  Before: `expect(r.container.querySelector('[data-done-index]')).not.toBeNull();`
  After: `expect(r.container.querySelector('[data-done-index]')).toBeNull(); expect(r.container.querySelector('[data-done-shots]')).not.toBeNull();`
  Why: an unknown index is now left out rather than shown as a dash. Case count unchanged.
- New brief77dPayoff.test.tsx +3: below-floor floor line / no par tiles; par values carry no class (and a true minus); unknown rounds drops its tile.
- Focused: 99 passed across 5 files.

## Shards (stopped)
1: 2,799 · 2: 2,714 · 3: 2,855 passed, 2 failed · 4: not run.
Same two open failures as 77A/77B/77C, no new ones:
- src/test/brief18EyebrowInk.test.tsx:180:68 — "CountryScreen.tsx [GROUP_LABEL] is found exactly once: expected +0 to be 1"
- src/test/fixOverflowSource.test.ts:66:24 — "expected [ Array(1) ] to deeply equal []"
No settled total after 77C exists. Expected 77D delta: +3 tests, +1 file.

## Screenshots (390px, temporary harness with stubbed data, harness removed)
full.png, floor.png, declined.png. No horizontal overflow.
