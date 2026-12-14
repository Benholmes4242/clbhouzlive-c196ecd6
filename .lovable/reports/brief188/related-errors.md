# Brief 188 — runner errors, verbatim

## /dev-server/src/test/brief186.test.tsx — Brief 186 §1 Team activity page ready: one card, the kicker row, every line with no cap and no footer

```text
AssertionError: expected  to have a length of 1 but got +0
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/brief186.test.tsx:105:60
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief186.test.tsx — Brief 186 §1 Team activity page the lines read as the card reads them: "You" for the viewer, the sentence, the time

```text
AssertionError: expected '10am' to be 'Yesterday' // Object.is equality
    at /dev-server/src/test/brief186.test.tsx:122:68
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief186.test.tsx — Brief 186 §1.4 TeamActivityCard is unchanged renders exactly the markup it rendered before the line was extracted

```text
AssertionError: expected '<section class="team-list team-s4" da…' to be '<section class="team-list team-s4" da…' // Object.is equality
    at /dev-server/src/test/brief186.test.tsx:211:76
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief186.test.tsx — Brief 186 §4 your own activity line your own never-posted line reads "You · haven't posted as Hartwell Heath yet"; others keep "Hasn't posted…"

```text
AssertionError: expected 'You · haven\'t posted as Hartwell Hea…' to be 'You · haven\'t posted as Hartwell Hea…' // Object.is equality
    at /dev-server/src/test/brief186.test.tsx:273:28
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief186.test.tsx — Brief 186 §4 your own activity line the compact short-name variant of your own never-posted line uses the self wording too

```text
TypeError: Cannot read properties of null (reading 'textContent')
    at shown (/dev-server/src/test/brief186.test.tsx:283:153)
    at /dev-server/src/test/brief186.test.tsx:284:12
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief186.test.tsx — Brief 186 §4 your own activity line the counts line is unchanged for you and for others

```text
AssertionError: expected undefined to be 'You · 6 posts · active today' // Object.is equality
    at /dev-server/src/test/brief186.test.tsx:291:74
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief187.test.tsx — Brief 187 §2 Review access on a stale never-posted line the probe still holds the sentence alone, so the fit is measured as before plus the link

```text
AssertionError: expected undefined to be 'Hasn\'t posted as Hartwell Heath yet' // Object.is equality
    at /dev-server/src/test/brief187.test.tsx:146:71
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief187.test.tsx — Brief 187 §2 Review access on a stale never-posted line the compact short-name fit still applies, with the link after it

```text
AssertionError: expected 'Hasn\'t posted as Royal Example Golf …' to be 'Hasn\'t posted as Royal Example yet ·…' // Object.is equality
    at /dev-server/src/test/brief187.test.tsx:182:25
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief187.test.tsx — Brief 187 §2 Review access on a stale never-posted line the link's width counts towards the fit: a sentence that fits alone goes compact when the link pushes it over

```text
AssertionError: expected 'Hasn\'t posted as Royal Example Golf …' to be 'Hasn\'t posted as Royal Example yet ·…' // Object.is equality
    at /dev-server/src/test/brief187.test.tsx:190:25
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/brief187.test.tsx — Brief 187 §3 Team activity page kicker the Recent team activity card keeps its own kicker with no window

```text
AssertionError: expected 'Recent team activityLast 90 days' to be 'Recent team activity' // Object.is equality
    at /dev-server/src/test/brief187.test.tsx:245:27
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/cb74TeamFixes.test.tsx — CB74 elapsed pending invite rows an invite expiring -1 day from now retains its row in the CB77 invites card

```text
AssertionError: expected null to be truthy

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body[39m
    [33mstyle[39m=[32m""[39m
  [36m>[39m
    [36m<div />[39m
  [36m</body>[39m
[36m</html>[39m
    at /dev-server/src/test/cb74TeamFixes.test.tsx:145:115
    at runWithExpensiveErrorDiagnosticsDisabled (/persist/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:685:17)
    at processTimers (node:internal/timers:618:7)
```

## /dev-server/src/test/cb76TeamSectionTwo.test.tsx — CB76 rows owner badge has no amber; Hidden only when not public

```text
AssertionError: expected 'team-list-role' to contain 'team-list-role--owner'
    at /dev-server/src/test/cb76TeamSectionTwo.test.tsx:70:29
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```

## /dev-server/src/test/cb76TeamSectionTwo.test.tsx — CB76 rows title beats handle; Add job title link follows the matrix

```text
AssertionError: expected null to be truthy

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<section[39m
        [33mclass[39m=[32m"team-list"[39m
        [33mdata-team-list[39m=[32m"true"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-request-kicker"[39m
        [36m>[39m
          [36m<span>[39m
            [0mPeople[0m
          [36m</span>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-list-row"[39m
          [33mdata-member-row[39m=[32m"olivia"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-avatar"[39m
          [36m>[39m
            [0mOS[0m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-person"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"team-list-name"[39m
            [36m>[39m
              [36m<span>[39m
                [0mOlivia Smith[0m
              [36m</span>[39m
              [36m<span[39m
                [33mclass[39m=[32m"team-list-role"[39m
                [33mdata-role-badge[39m=[32m"owner"[39m
              [36m>[39m
                [0mOwner[0m
              [36m</span>[39m
            [36m</div>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-meta"[39m
              [33mdata-team-meta[39m=[32m"true"[39m
            [36m>[39m
              [0m@olivia[0m
            [36m</p>[39m
          [36m</div>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-list-row"[39m
          [33mdata-member-row[39m=[32m"adam"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-avatar"[39m
          [36m>[39m
            [0mAS[0m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-person"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"team-list-name"[39m
            [36m>[39m
              [36m<span>[39m
                [0mAdam Smith[0m
              [36m</span>[39m
              [36m<span[39m
                [33mclass[39m=[32m"team-list-role"[39m
                [33mdata-role-badge[39m=[32m"admin"[39m
              [36m>[39m
                [0mAdmin[0m
              [36m</span>[39m
            [36m</div>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-meta"[39m
              [33mdata-team-meta[39m=[32m"true"[39m
            [36m>[39m
              [0m@adam[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33maria-label[39m=[32m"Actions for Adam Smith"[39m
            [33mclass[39m=[32m"team-list-more"[39m
            [33mdata-team-more[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [36m<svg[39m
              [33mclass[39m=[32m"lucide lucide-ellipsis"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"18"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"18"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"12"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"19"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"5"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
            [36m</svg>[39m
          [36m</button>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-list-row"[39m
          [33mdata-member-row[39m=[32m"eve"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-avatar"[39m
          [36m>[39m
            [0mES[0m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-person"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"team-list-name"[39m
            [36m>[39m
              [36m<span>[39m
                [0mEve Smith[0m
              [36m</span>[39m
              [36m<span[39m
                [33mclass[39m=[32m"team-list-role"[39m
                [33mdata-role-badge[39m=[32m"editor"[39m
              [36m>[39m
                [0mEditor[0m
              [36m</span>[39m
            [36m</div>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-meta"[39m
              [33mdata-team-meta[39m=[32m"true"[39m
            [36m>[39m
              [0m@eve · Head Professional[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33maria-label[39m=[32m"Actions for Eve Smith"[39m
            [33mclass[39m=[32m"team-list-more"[39m
            [33mdata-team-more[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [36m<svg[39m
              [33mclass[39m=[32m"lucide lucide-ellipsis"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"18"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"18"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"12"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"19"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"5"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
            [36m</svg>[39m
          [36m</button>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-list-row"[39m
          [33mdata-member-row[39m=[32m"ed"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-avatar"[39m
          [36m>[39m
            [0mES[0m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-person"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"team-list-name"[39m
            [36m>[39m
              [36m<span>[39m
                [0mEd Smith[0m
              [36m</span>[39m
              [36m<span[39m
                [33mclass[39m=[32m"team-list-role"[39m
                [33mdata-role-badge[39m=[32m"editor"[39m
              [36m>[39m
                [0mEditor[0m
              [36m</span>[39m
            [36m</div>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-meta"[39m
              [33mdata-team-meta[39m=[32m"true"[39m
            [36m>[39m
              [0m@ed[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<button[39m
            [33maria-label[39m=[32m"Actions for Ed Smith"[39m
            [33mclass[39m=[32m"team-list-more"[39m
            [33mdata-team-more[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [36m<svg[39m
              [33mclass[39m=[32m"lucide lucide-ellipsis"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"18"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"18"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"12"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"19"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"5"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
            [36m</svg>[39m
          [36m</button>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-list-row team-list-invite"[39m
          [33mdata-team-invite-row[39m=[32m""[39m
          [33mrole[39m=[32m"button"[39m
          [33mtabindex[39m=[32m"0"[39m
        [36m>[39m
          [36m<span[39m
            [33maria-hidden[39m=[32m"true"[39m
            [33mclass[39m=[32m"team-list-invite-tile"[39m
          [36m>[39m
            [36m<svg[39m
              [33mclass[39m=[32m"lucide lucide-plus"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"18"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"1.9"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"18"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<path[39m
                [33md[39m=[32m"M5 12h14"[39m
              [36m/>[39m
              [36m<path[39m
                [33md[39m=[32m"M12 5v14"[39m
              [36m/>[39m
            [36m</svg>[39m
          [36m</span>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-person"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"team-list-invite-title"[39m
            [36m>[39m
              [0mInvite someone[0m
            [36m</div>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-invite-sub"[39m
            [36m>[39m
              [0mAdmin, editor, analyst or profile only[0m
            [36m</p>[39m
          [36m</div>[39m
          [36m<svg[39m
            [33maria-hidden[39m=[32m"true"[39m
            [33mclass[39m=[32m"lucide lucide-chevron-right team-list-invite-end"[39m
            [33mfill[39m=[32m"none"[39m
            [33mheight[39m=[32m"18"[39m
            [33mstroke[39m=[32m"currentColor"[39m
            [33mstroke-linecap[39m=[32m"round"[39m
            [33mstroke-linejoin[39m=[32m"round"[39m
            [33mstroke-width[39m=[32m"2"[39m
            [33mviewBox[39m=[32m"0 0 24 24"[39m
            [33mwidth[39m=[32m"18"[39m
            [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
          [36m>[39m
            [36m<path[39m
              [33md[39m=[32m"m9 18 6-6-6-6"[39m
            [36m/>[39m
          [36m</svg>[39m
        [36m</div>[39m
      [36m</section>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at /dev-server/src/test/cb76TeamSectionTwo.test.tsx:78:82
    at runWithExpensiveErrorDiagnosticsDisabled (/persist/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:685:17)
    at processTimers (node:internal/timers:618:7)
```

## /dev-server/src/test/cb76TeamSectionTwo.test.tsx — CB76 rows editor viewing others sees no link and no menu, but self does

```text
AssertionError: expected null to be truthy
    at /dev-server/src/test/cb76TeamSectionTwo.test.tsx:88:62
    at runNextTicks (node:internal/process/task_queues:65:5)
    at listOnTimeout (node:internal/timers:644:9)
    at processTimers (node:internal/timers:618:7)
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## /dev-server/src/test/cb77TeamInvites.test.tsx — CB77 row lines live and expired line 3

```text
AssertionError: expected null to be truthy

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div>[39m
      [36m<section[39m
        [33mclass[39m=[32m"team-list team-invites"[39m
        [33mdata-team-invites[39m=[32m"true"[39m
      [36m>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-request-kicker"[39m
        [36m>[39m
          [36m<span>[39m
            [0mInvites waiting[0m
          [36m</span>[39m
          [36m<span[39m
            [33mclass[39m=[32m"team-list-window tabular-nums"[39m
            [33mdata-invite-count[39m=[32m"true"[39m
          [36m>[39m
            [0m1[0m
          [36m</span>[39m
        [36m</div>[39m
        [36m<div[39m
          [33mclass[39m=[32m"team-list-row team-invite-row"[39m
          [33mdata-invite-row[39m=[32m"live"[39m
          [33mdata-invite-state[39m=[32m"live"[39m
        [36m>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-avatar"[39m
            [33mdata-invite-avatar[39m=[32m"true"[39m
          [36m>[39m
            [0mLH[0m
          [36m</div>[39m
          [36m<div[39m
            [33mclass[39m=[32m"team-list-person"[39m
          [36m>[39m
            [36m<div[39m
              [33mclass[39m=[32m"team-list-name"[39m
            [36m>[39m
              [36m<span[39m
                [33mdata-invite-name[39m=[32m"true"[39m
              [36m>[39m
                [0mLive Holmes[0m
              [36m</span>[39m
            [36m</div>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-meta"[39m
              [33mdata-invite-role-line[39m=[32m"true"[39m
            [36m>[39m
              [0mInvited as Editor[0m
            [36m</p>[39m
            [36m<p[39m
              [33mclass[39m=[32m"team-list-activity"[39m
              [33mdata-invite-when[39m=[32m"live"[39m
            [36m>[39m
              [0mSent 5 days ago · expires in 13 days[0m
            [36m</p>[39m
            [36m<button[39m
              [33mclass[39m=[32m"inline-flex items-center justify-center gap-2 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-transparent text-muted-foreground border-none active:opacity-70 h-11 px-5 py-2.5 rounded-[10px] team-request-pill team-invite-resend"[39m
              [33mdata-invite-resend[39m=[32m"true"[39m
            [36m>[39m
              [0mResend[0m
            [36m</button>[39m
          [36m</div>[39m
          [36m<button[39m
            [33maria-label[39m=[32m"Actions for Live Holmes"[39m
            [33mclass[39m=[32m"team-list-more team-invite-more"[39m
            [33mdata-invite-more[39m=[32m"true"[39m
            [33mtype[39m=[32m"button"[39m
          [36m>[39m
            [36m<svg[39m
              [33mclass[39m=[32m"lucide lucide-ellipsis"[39m
              [33mfill[39m=[32m"none"[39m
              [33mheight[39m=[32m"18"[39m
              [33mstroke[39m=[32m"currentColor"[39m
              [33mstroke-linecap[39m=[32m"round"[39m
              [33mstroke-linejoin[39m=[32m"round"[39m
              [33mstroke-width[39m=[32m"2"[39m
              [33mviewBox[39m=[32m"0 0 24 24"[39m
              [33mwidth[39m=[32m"18"[39m
              [33mxmlns[39m=[32m"http://www.w3.org/2000/svg"[39m
            [36m>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"12"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"19"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
              [36m<circle[39m
                [33mcx[39m=[32m"5"[39m
                [33mcy[39m=[32m"12"[39m
                [33mr[39m=[32m"1"[39m
              [36m/>[39m
            [36m</svg>[39m
          [36m</button>[39m
        [36m</div>[39m
      [36m</section>[39m
    [36m</div>[39m
  [36m</body>[39m
[36m</html>[39m
    at /dev-server/src/test/cb77TeamInvites.test.tsx:34:65
    at runWithExpensiveErrorDiagnosticsDisabled (/persist/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:685:17)
    at processTimers (node:internal/timers:618:7)
```

## /dev-server/src/test/cb77TeamInvites.test.tsx — CB77 copy invite link hidden for expired invites

```text
AssertionError: expected null to be truthy

Ignored nodes: comments, script, style
[36m<html>[39m
  [36m<head />[39m
  [36m<body>[39m
    [36m<div />[39m
  [36m</body>[39m
[36m</html>[39m
    at /dev-server/src/test/cb77TeamInvites.test.tsx:34:65
    at runWithExpensiveErrorDiagnosticsDisabled (/persist/node_modules/@testing-library/dom/dist/config.js:47:12)
    at checkCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:124:77)
    at Timeout.checkRealTimersCallback (/persist/node_modules/@testing-library/dom/dist/wait-for.js:118:16)
    at listOnTimeout (node:internal/timers:685:17)
    at processTimers (node:internal/timers:618:7)
```

## /dev-server/src/test/cb78TeamSectionFour.test.tsx — CB78 role table rows and marks exactly as listed

```text
AssertionError: expected  to have a length of 7 but got +0
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb78TeamSectionFour.test.tsx:66:57
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
```

## /dev-server/src/test/cb78TeamSectionFour.test.tsx — CB78 role table highlights the owner viewer's own column

```text
AssertionError: expected [] to have a length of 1 but got +0
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb78TeamSectionFour.test.tsx:73:20
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:863:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
```

## /dev-server/src/test/cb78TeamSectionFour.test.tsx — CB78 role table highlights the admin viewer's own column

```text
AssertionError: expected [] to have a length of 1 but got +0
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb78TeamSectionFour.test.tsx:73:20
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:863:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
```

## /dev-server/src/test/cb78TeamSectionFour.test.tsx — CB78 role table highlights the editor viewer's own column

```text
AssertionError: expected [] to have a length of 1 but got +0
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb78TeamSectionFour.test.tsx:73:20
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:863:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
```

## /dev-server/src/test/cb78TeamSectionFour.test.tsx — CB78 role table highlights the analyst viewer's own column

```text
AssertionError: expected [] to have a length of 1 but got +0
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1257:20)
    at Proxy.<anonymous> (file:///persist/node_modules/@vitest/expect/dist/index.js:1029:14)
    at Proxy.toHaveLength (file:///persist/node_modules/chai/index.js:1686:25)
    at /dev-server/src/test/cb78TeamSectionFour.test.tsx:73:20
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:863:59
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
```

## /dev-server/src/test/cb78TeamSectionFour.test.tsx — CB78 role table the note shows for editors and analysts only

```text
AssertionError: expected false to be true // Object.is equality
    at /dev-server/src/test/cb78TeamSectionFour.test.tsx:79:65
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
```
