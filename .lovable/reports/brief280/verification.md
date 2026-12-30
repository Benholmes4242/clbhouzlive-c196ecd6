# Brief 280 — patch verification

Patch commit: `537c1e2b71`.
SHA-256: `a22d82aba4beb742523f28c0f83a2b9d7397f3cd9b7f8c9d45cf201da74dcac0`.
Requested commit diff check: empty (exit 0).
Compilation: build OK, 2026-12-30T21:40:57Z.

Mocked-data isolated-component Chromium check at 1280px, 390px and 320px: pin visible, 18px, aria-hidden; own and other literal count lines visible; no RARE band; 11px/11px origin and settled 4-degree transform; reduced motion has no animation. Live signed-in rendering was not checked. Harness uses a stand-in logo and photograph ground, not real club media.

Full-suite baseline: 1,272 files / 17,111 tests. Expected: 1,273 files / 17,117 tests (+ brief280.test.tsx and its six supplied tests).
Only authorised existing-test changes in brief277.test.tsx:
- T1: two literal expectations now “Their 23rd GB&I Top 100 course” and “Their 1st Global Top 100 course”, replacing old rank-style/rarity copy.
- T6: line assertion now “Max earned a stampTheir 23rd GB&I Top 100 coursePassport ›”, matching the new count grammar.
- T7 renamed to 'your own post says "You"; a rare course shows no rarity on the feed': exact line “You earned a stampYour 23rd GB&I Top 100 coursePassport ›” and no /rare/i anywhere in card, replacing rarity assertions.
- T13: “[data-feed-stamp-tile] [data-feed-stamp-pin]” exists, replacing the ink-ring assertion.
No existing test deleted; test count unchanged in brief277.test.tsx. All five changes are byte-identical to the supplied patch. No KNOWN edits, SQL, migrations, generated-type changes or deployment.
