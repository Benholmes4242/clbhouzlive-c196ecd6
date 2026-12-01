# Brief 77F — Connect band alignment

## Cause (confirmed)
`WhsConnectScreen.tsx` rendered, in flow, an interim 77A spacer (`data-connect-chrome-spacer`, safe-area + 6 + 48px) on form/sync/declined, and `ConnectTopChrome` returned an in-flow `connect-done-spacer` on done. Both pushed the band below the notch onto the SURFACE wrapper ground. Both deleted.

## Changes
- `ConnectTopChrome`: immersive = absolute floating BackRow on every stage; done renders an empty absolute layer (no back control). Non-immersive done renders nothing (previously a 6px spacer); onboarding/setupEmbedded use hideChrome and are unchanged.
- Every stage already used `Stage padding 0` with ConnectBand first and `CONNECT_BAND_TOP`; no screen edits needed.
- Copy: `seatYouLine` "Your index goes here" (en + defaultValue). The key exists in no other locale file, en-XA included, so no pseudo transform was needed.

## Measured at 390×844 (stubbed session/data)
| Screen | Band top y | Kicker y |
|---|---:|---:|
| Intro | 0 | 80 |
| Sign in | 0 | 80 |
| Connecting | 0 | 80 |
| Connected | 0 | 80 |
Screenshots: intro.png, signin.png, connecting.png, connected.png.

## Tests
New `src/test/brief77fBandAlignment.test.tsx` (+10): 7 per-stage absolute chrome, form→sync→done band-first/no spacer/same immersive band as intro, source holds no spacer, You row copy. jsdom drops max()/env() styles, so pixel kicker equality is proven by the browser run above, not in jsdom. No existing test changed (`connectDoneChrome.test.tsx` still passes as written).

Shards (json): 2,804 / 2,719 / 2,869 / 3,091 = 11,483 passed, 0 failed, 1,026 files.
Reconcile: 11,470/1,024 + 3 (`connectWhsAttemptRules.test.ts`, connect-whs brief) + 10 (`brief77fBandAlignment.test.tsx`) = 11,483/1,026.

## Files touched
- src/components/profile/handicap/whs/WhsConnectScreen.tsx
- src/components/profile/handicap/whs/connect/EmptyStateScreen.tsx
- src/locales/en/handicap.json
- src/test/brief77fBandAlignment.test.tsx
- .lovable/reports/brief77f/*
