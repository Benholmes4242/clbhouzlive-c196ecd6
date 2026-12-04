BRIEF — PROFILE PAGES OPEN SCROLLED TO THE TAB BAR, NOT THE TOP.

THE FAULT. Opening any profile page lands the member at the tab switcher (Overview / Posts / Rounds / Courses …) with the hero scrolled off or partly off the screen. It must open at the very top of the page, hero fully visible, on every profile type.

STAGE 1 — INVESTIGATE AND REPORT, CHANGE NOTHING. Report, with file and line for each:
1. Every place that scrolls, focuses or calls scrollIntoView / scrollTo / focus() on mount in the profile page tree, including the tab switcher component and any sticky-header wrapper.
2. Whether a scroll position is being restored — browser scroll restoration, a router scroll behaviour, a saved offset in state or storage, or a key change remounting the page at a retained position.
3. Whether the tab bar or the active tab receives focus on mount. A focused element inside a scroll container pulls the container to it, and that is the most common cause of exactly this symptom.
4. Whether a tab is being set from the URL on mount (a tab param or hash), and whether that path also scrolls.
5. Which profile types share the code: golfer, pro, business, and any other. Name the components each one mounts and say whether the fault is in shared code or repeated per type.
6. Confirm by observation on each profile type whether the landing position is the tab bar exactly, or merely below the hero — they point at different causes.

Do not fix anything until that report is in. Report, then wait.

STAGE 2 — THE FIX, ONCE I HAVE RULED. The requirement is that every profile page opens at scroll position 0 with the hero fully visible, on first open and on navigating from one profile to another, on every profile type. Two things the fix must NOT do: it must not scroll the page to the top on every tab change (switching from Overview to Rounds must leave the member where they are), and it must not fight a restoration with a scroll-to-top in a layout effect, which produces a visible jump. Fix the cause named in stage 1.

ALSO REPORT: whether navigating between two profiles back to back behaves the same as a cold open, since a remount and a prop change often differ here.