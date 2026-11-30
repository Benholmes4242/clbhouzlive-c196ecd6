# WEB FIX — clbhouz.co.uk homepage

## Two-tap cause (reproduced in Playwright Chromium, 1280×1800 and iPhone 13, on the gate at 127.0.0.2:8080)
A native `<a href="#why">` fragment navigation fires `popstate`; BrowserRouter reports it as a POP on "/".
`src/components/ScrollRestoration.tsx:22-25` saves the old "/" scroll position in the effect cleanup and
`:35-46` restores it 100ms later for POP, undoing the browser's fragment scroll. Observed: tap 1 on Courses
left `#root` at 3278 (the previous Features position); tap 2 changes no hash, fires no popstate, so it worked.
Fix: every in-page link goes through `scrollToSection(id)` (preventDefault → scrollIntoView smooth/auto under
reduced motion → `history.replaceState(history.state, …)`). Router state is kept rather than nulled so
react-router's history index survives. A one-shot settle check re-lands the section if content above grew
during the smooth scroll (seen on a first tap during page load).

Terms/Privacy: could not reproduce the two-tap in Chromium (desktop click, iPhone touch tap, fresh page, after a
hash link, and on the live clbhouz.co.uk). They are router `<Link>`s to gate-exempt routes and open on one
click. Most likely the reported second tap was the hash-link jump above; real iOS Safari is unverified.

## After the fix (Playwright)
Each nav link (desktop) and footer Why/For business (both viewports): heading top = 76px (iPhone footer Why 81px
on a first tap during load). Brand → `#root` 0 and hash cleared. Terms opens on one click. `/#business` lands at 76px.
Wordmark computes `filter: invert(1)`; footer sits on the dark `.web-home` canvas (#0B0D10); no Brand on a light surface.
Nav height is 76px at every breakpoint (no mobile override), so one scroll-margin-top serves all.

## Get the app
Shared action (nav / how / lookup): iOS incl. iPadOS-as-Mac → App Store, Android → Play, else smooth scroll to
`section#download`. `store_link_tapped` is tracked only when a store opens (desktop scroll opens no store).

## index.html
No splash markup or mark painted before JS: body and #root placeholder are plain #0A0A0C, the homepage's own dark
canvas. The mark is only `<link rel="preload">`.

## Files
AppDownloadGate.tsx, gate/home/HomeSections.tsx, gate/home/CourseLookup.tsx, gate/home/scrollToSection.ts (new),
styles/web-home.css, utils/native/isNativeApp.ts (isCertainBrowser), utils/native/envStatus.ts.

## Tests
New src/test/webHomeFixes.test.tsx (29 cases). No existing test changed (no assertion encoded the business
button or `#get` hrefs). Nav/footer "Courses"/"Look up a course" cases check no router change only, because
`#look` does not render with the mocked empty popular list.

## Ruling on the guestStage3 stop (Option 2)

Stand-in completion under the AGENTS.md "copy the whole thing" rule: the `isNativeApp` mocks lacked the new `isCertainBrowser` export.

`src/test/guestStage3.test.tsx` factory before:
```ts
vi.mock('@/utils/native/isNativeApp', () => ({
  isNativeAppSync: () => h.native,
  isPreviewHost: () => h.preview,
  waitForNativeBridge: (timeout: number) => { ... },
}));
```
After: identical, with `isCertainBrowser: () => false,` added directly after `isNativeAppSync`.

Other files mocking `@/utils/native/isNativeApp` (grep): only `src/test/guestStage2.test.tsx`.
Before: `vi.mock('@/utils/native/isNativeApp', () => ({ isPreviewHost: () => h.preview }));`
After: `vi.mock('@/utils/native/isNativeApp', () => ({ isPreviewHost: () => h.preview, isCertainBrowser: () => false }));`

No assertion, fixture or other mock changed in either file. Returning false keeps those tests on the pending-wait path; the real `isCertainBrowser` is covered by `webHomeFixes.test.tsx`.

Terms/Privacy double tap: not reproduced, no change; unconfirmed on a real iPhone.
