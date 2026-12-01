# Brief 77C — Sign in and connecting

Commit: efbb2d7630 (build), report commit follows.

## Built
- EnglandGolfForm.tsx: ConnectBand (kicker "Step 2 · {body}", "Sign in once.", new sub); fit note with underlined "choose your country" link (returns to country stage); 11px/700/.16em labels, 50px #141418 inputs radius 14, 16px text, both inputs rgba(226,75,63,.6) on any error; trust rows now eyebrow "Your password" + one .ov48-card of three rows, wording unchanged. Field logic, Show/Hide, Forgotten password, linked-elsewhere line kept.
- Errors: one error block (16px margins, 12px 14px padding, radius 14, red .45 border, .08 wash). eg_auth_failed: title "England Golf didn't recognise those details.", body, "Choose your country ›" link → country stage. Other errors same style, no link. ERROR_MESSAGES.eg_auth_failed main sentence updated; others unchanged. Note: block renders inside the form (where errors already render); WhsConnectScreen passes the back-to-country callback.
- SyncingScreen.tsx: ConnectBand "Step 3 · Connecting"; eyebrow "What we're building"; one card, four 52px rows, 22px dots (done/current/todo per brief); order note under the card. Timer unchanged (cosmetic, one-way); screen still ends on callConnectWhs. No figure/ring/percentage.
- EyebrowHead exported from CountryScreen (77B's eyebrow-only head) and reused; HybridHead not used because it always renders a title row (same reason as 77B).

## Tests
- ob15SetupConnect.test.tsx (authorised, old markup): 4 `.animate-spin` selectors → `[data-step-state="current"]` (findByText selector and `querySelectorAll(...).length).toBe(1)`); line 158 `expect(stage.style.paddingLeft).toBe('24px')` → `'0px'` (band owns gutters). Case count unchanged.
- New brief77cSignIn.test.tsx +6: fit-note link → country; eg_auth_failed link → country; no link for eg_unavailable / internal_error / eg_connection_refreshing; syncing has no percentage text or progressbar.
- Focused: 16/16.

## Shards (stopped)
- 1: 2,799 passed · 2: 2,714 passed · 3: 2,856 passed, 2 failed · 4: not run.
- Both failures are the open 77A/77B stops, unchanged and unruled:
  1. src/test/brief18EyebrowInk.test.tsx:180:68 — "CountryScreen.tsx [GROUP_LABEL] is found exactly once: expected +0 to be 1" (stale 77B fixture sites).
  2. src/test/fixOverflowSource.test.ts:66:24 — "expected [ Array(1) ] to deeply equal []" (77A BackRow inline grid).
- No settled post-77B total exists, so 77C cannot be reconciled yet. Expected delta for 77C: +6 tests, +1 file.

## Screenshots (390px, stubbed session/data)
77c-form.png, 77c-error.png, 77c-sync.png (step 3 current). No horizontal overflow (scrollWidth 390).
Difference from mock: after a failed connect the form remounts with empty fields (existing behaviour, logic kept); mock shows them filled. "Ten digits" hint retained (existing field logic).
