# Profile pages open at the tab bar — stage 1 (investigation only, no app change)

Primary cause: src/hooks/useDeepLinkTabScroll.ts:23-28 skips only initialTab === 'activity' (old default), but
src/lib/profile/profile98Rules.ts:348-359 now resolves no-?tab to 'overview' (creators 'videos'); ProfilePageV2.tsx:356-359
calls the hook unconditionally, so a plain visit runs scrollIntoView({block:'start'}) on the tab bar (hook :30-45), re-asserted
by ResizeObserver for SETTLE_MS = 1500 (:4-5, :47-58). Lands at the tab bar exactly (scrollMarginTop var(--chrome-clearance), ProfilePageV2.tsx:106-107).
Secondary: ProfilePageV2.tsx:98-108 scrollIntoView({block:'nearest'}) on the active tab when tabs >= 6, on mount and every tab change.
Focus: none (plain buttons, no autoFocus/.focus()).
Restoration: custom ScrollRestoration (src/components/ScrollRestoration.tsx:10-56) + ScrollToTop (src/components/ScrollToTop.tsx:11-18) reset to 0 on PUSH; the profile hook fires after data loads and overrides that. No history.scrollRestoration, no profile storage key.
Types: personal/creator/pro member share ProfilePageV2 (Tour pro default 'activity' skips the hook). Business (BusinessProfilePage, no tabs, CB108) and Tour player (PlayerPage.tsx:46 scrolls to top) do not mount this code.
Profile->profile: no route key; instance reused (ProfilePageV2.tsx:479-489); initialTab memo [] and hook firedRef not reset, so the second profile does NOT get the jump — differs from a cold open.
Runtime observation (point 6): not done — needs a signed-in session; Ben's device check.
