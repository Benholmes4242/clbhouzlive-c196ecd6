# Brief 202 — delete-dialog authorisation fix and Brief 201 clean-up

## Result

Items 1–4 built; item 5 given below, not run. No SQL, migration, server change, `feed_config` change, deployment or publishing. The four business notification switches, the delete dialog's title and description, and the 8 corrections applied for the Brief 201 addendum are untouched. **No existing test failed, and no existing test was edited, renamed or removed.**

Commits: build `eb025ef199`; quarters `0a9234d113`, `b3fe58cb3e`, `f9b7e1c9e8`, `38da707163`.

## 1. "Delete" on the rejected-listing card is owner-only

**Shared predicate: `canDeleteBusiness(role, businessId)`** in `src/lib/business/clbhouzAccount.ts`.

Before this brief the Settings tab and My businesses did not share a named predicate: each held the same expression inline, `role === 'owner' && !isProtectedBusiness(business.id)`. That expression is now the body of `canDeleteBusiness`, unchanged, and the inline copies are gone. Three screens read it:

| Screen | File | Use |
|---|---|---|
| Edit business → Settings | `BusinessEditSettings.tsx` | `canDeleteBusiness(role, business.id) ? <row + dialog>` |
| My businesses → More options | `BusinessHomeHeader.tsx` | `canDeleteBusiness(role, business.id) && <menu item>` |
| Business page, rejected listing | `ListingStatusPanel.tsx` | hands the card `onDelete` only when it holds |

`ListingStatusCard` renders the button only when it is given `onDelete`, so for an admin, editor, analyst or an unknown role the button is not in the page at all (not hidden, not disabled). `BusinessProfilePage` passes `membership.role` to the panel and mounts the dialog itself only under the same predicate, so a non-owner has no dialog to reach. The app's own account stays excluded, as on the other two screens.

Not changed, for your decision: the rejected card's body still ends "…or delete the profile." for every member. An admin or editor now reads that sentence with no delete button beside it.

## 2. The `new_post` comment (`NotificationsSection.tsx` header)

Old:

> Brief 201: the whole stored object is kept from the read and written back with only muted_types replaced, so keys owned elsewhere (the server reads a 'new_post' mute) survive a tap.

New:

> Brief 201: the whole stored object is kept from the read and written back with only muted_types replaced, so any key this tab does not own survives a tap. (A 'new_post' mute is not one of them: the server reads that from the member's personal settings, never from this business object.)

No behaviour changed.

## 3. One name for the action

Trigger: **"Delete business"**. Confirm button: **"Delete business"** (already that; unchanged). Dialog title "Delete business profile?" and description unchanged, as instructed.

| Where | Old | New |
|---|---|---|
| Settings tab row | Delete business | unchanged |
| My businesses menu item (`BusinessHomeHeader.tsx`) | Delete business profile | Delete business |
| Rejected-listing card button (`ListingStatusCard.tsx` fallback and `en/profile.json` `businessPending.deleteProfile`) | Delete profile | Delete business |
| `en-XA/profile.json`, same key (test language) | [~~Đéļéţé ƥřőƒíļé~~] | [~~Đéļéţé ƀúšíñéšš~~] |
| Dialog confirm button | Delete business | unchanged |

"Delete business" was chosen because the Settings row and the confirm button already used it, so two strings change rather than three. The locale key name `deleteProfile` is kept (only its value changed).

## 4. The fourth caller

`BusinessCommandCard` is imported by no screen: the only non-test references to its name are comments in `BusinessHomeSections.tsx`, `ClubProfileHero.tsx` and `useClubCourseLink.ts`. No route, lazy import or other component mounts it, so it is unreachable from every route. Two test files render it directly (`cb100CoursesRowCaption`, `cb75DotOneNoticeDot`), both with `bodyOnly`, which has no menu.

Removed from `BusinessCommandCard.tsx`: the "Delete business profile" menu item and its separator; the `onRequestDelete` prop and its doc comment; the `canDelete` constant; the `isProtectedBusiness` and `Trash2` imports; the closing note about the hoisted confirm dialog.

Not removed: the card itself. Deleting the whole file would remove those two test files' cases, which needs your approval. Say if you want it and I will list them.

## 5. Read-only statement (not run)

```sql
select count(*) from business_accounts where notification_preferences->'muted_types' ? 'dm';
```

Returns one number. It reads only; rows where `muted_types` is missing or not a list count as not holding `dm`.

## Tests and totals

Baseline (Brief 201 with addendum): **14,566/14,566 across 1,156 files**.

Final: **14,593/14,593 across 1,157 files, 0 failing**.

Delta: **+27 tests, +1 file**, solely `src/test/brief202.test.tsx` (27 cases). By name against the Brief 201 quarter records: 27 added, 0 gone, 0 renamed; files added `brief202.test.tsx`, none gone (`reconciliation.json`; it keys by file + full name, where 28 repeated names collapse in both baseline and final, 14,538 → 14,565).

New cases cover: the predicate's truth table; the four files reading it with no inline owner test left; the page mounting the dialog only under it; a rejected listing with no delete control for an admin and for an editor (your first required test), and for a missing role or analyst; the owner still seeing it and it calling the page (your second); the app's own account; the card without `onDelete`; the comment; the one label in all three places with the dialog unchanged; the unused card holding no delete.

Related: `bunx vitest run <45 files in related-files.txt> --maxWorkers=2` → **1,031/1,031 across 45 files** (`related.json`). Typecheck exit 0; preview build OK.

Whole suite, sequentially for i = 1..4, each JSON committed alone before the next started:

`bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b202/s{i}.json`

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| s1 | 3,471 | 290 | 0 |
| s2 | 3,611 | 290 | 0 |
| s3 | 3,709 | 290 | 0 |
| s4 | 3,802 | 287 | 0 |
| Sum | **14,593** | **1,157** | **0** |

The quarter sizes differ from Brief 201's (3,469 / 3,598 / 3,686 / 3,813) because one more file reshuffles which files land in which quarter; the by-name comparison shows no test moved in or out other than the 27 new ones.

## Not checked

Signed in, on a phone: the rejected-listing card as an admin or editor, and the three labels. No live data was read.
