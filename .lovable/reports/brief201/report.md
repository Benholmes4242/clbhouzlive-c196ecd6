# Brief 201 — Edit business, Settings tab: audit fixes (phase 1), with the §7–§8 addendum

## Result

Built §1–§6 on the Settings tab only (`BusinessEditSettings.tsx`, `NotificationsSection.tsx`, their rules in `business-edit.css`). No SQL, migration, server change, `feed_config` change, `get_suggested_feed_v3` change, deployment or publishing. Profile tab untouched. Nothing added to buttonBaseClassGuard's KNOWN list. No existing test edited, renamed or removed.

## Implementation

- §1: the whole stored `notification_preferences` object is kept from the read and written back as `{ ...stored, muted_types: next }`; after a successful save the held object advances, so later taps keep every other key too. A null or non-object stored value writes `muted_types` alone.
- §2: a failed read (error, or no row) disables all five switches and replaces the note with a tappable line, #FF6B60 at 12.5px, "Couldn't load these settings. Try again.", which reads again. Switches stay disabled while loading, as before.
- §3: the update reads `.select('id')` back; an error or zero rows reverts to the value held before that tap (kept outside render closures) and shows the existing "Could not save notification preference" toast.
- §4: the verification title is an inline-flex row, centred, gap 6; the tick's wrapper is `display:flex`; tick at size sm. Measured in a browser at 393px: tick centre within 1px of the title's centre line.
- §5: with an action present and a member who is not owner or admin, "Only owners and admins can do this." sits under the body at 12.5px, rgba(248,250,252,.42), margin-top 8. Not shown to owners/admins or on "Verified".
- §6: `TOGGLES` carries the five Settings descriptions and both appearances print `def.help`; the index array is gone. No on-screen wording changed on the Settings tab. The card appearance (not mounted anywhere today) now carries the same five strings and the same failed-read line.

Note on §4: project memory places the verification mark at capital-top, 2px after a *name*. This title is not a name and the brief states centre line with gap 6, so the brief was followed here; say if the name rule should apply instead.

Commits: build `0bbb7ba32e`; related record `a4ffb8186d`; quarters `66991ea44d`, `27f7a37703`, `b14622c9c0`, and quarter four.

## Tests and totals

Baseline (Brief 200): **14,530/14,530 tests across 1,155 files**.

Final: **14,561/14,561 tests across 1,156 files, 0 failing**.

Delta: **+31 tests, +1 file**, solely `src/test/brief201.test.tsx` (31 cases). By name: 31 added, 0 gone. Record: `reconciliation.json`.

Related: `bunx vitest run` on brief201, be1BusinessEditSettings, brief183, buttonBaseClassGuard, brief199, brief200, be2BusinessPreview, be3BusinessWhereContact, be4BusinessProfileLinks, canvasSurfaceToken, cb78TeamSectionFour with `--maxWorkers=2` → **289/289 across 11 files** (`related.json`).

Whole suite, sequentially for i = 1..4, each JSON committed alone before the next started:

`bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b201/s{i}.json`

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| s1 | 3,469 | 289 | 0 |
| s2 | 3,598 | 289 | 0 |
| s3 | 3,681 | 289 | 0 |
| s4 | 3,813 | 289 | 0 |

Typecheck 0.

## Not checked

- Signed in on a phone with a real business (real stored preferences, real save, real refusal). Pictures and the failed-read line were checked on a temporary test page at 393×852, since removed.
- Nothing published.


---

# Addendum — §7 Direct messages switch removed, §8 delete wording

The sections above describe Brief 201 before the addendum (five switches; totals 14,561 / 1,156; its quarter JSONs are kept in `before-addendum/`). This section is the final state.

## Implementation

- §7: the `dm` entry is removed from `TOGGLES`, so both appearances show four switches: Likes, Comments, New followers, Mentions. A stored `dm` in `muted_types` is never touched — every write starts from the held list.
- §8: `DeleteBusinessDialog` description reads "This removes {businessName} from clbhouz, with its posts, followers, likes and team. It can't be undone." Title and buttons unchanged. The dialog is shared, so the wording also changes where it opens from My businesses and the business page.

Commits: build `9e6eb500f0`; stop review `396a178c02`; approved corrections `5263d7cdcc`; quarters `793ba1c926`, `99b7c78688`, `f3fb62e08e`, `16ffcb169d`.

## Existing tests changed (approved in full, 14 Dec 2026 20:33 UTC)

8 replacements in 2 files, 3 renames, no removals; applied diff byte-identical to the proposal (`cmp`). Detail: `approved-edits.md`; diff: `test-edits.diff`.

- be1: "reads all five notification types from muted_types" → "reads all four notification types from muted_types; a stored dm has no switch". Assertion `toHaveLength(5)` → `toHaveLength(4)`; the `['Likes', 'Direct messages']` off-loop → Likes is off and no Direct messages switch exists. Why: §7.
- brief201: "keeps a server-owned mute and every other key across two taps" — second tap `Direct messages` → `Mentions`; second expected save `muted_types: ['like']` → `['dm', 'like', 'mention']`. Not renamed. Why: the switch is gone and the stored `dm` stays.
- brief201: "TOGGLES carries the five Settings descriptions in order" → "…the four…"; `DESCRIPTIONS` drops 'New conversations and messages'; keys lose 'dm'.
- brief201: "the Settings appearance prints them" — passes through the `DESCRIPTIONS` change; no edit of its own.
- brief201: "the card appearance prints the same five" → "…the same four"; `toHaveLength(5)` → `toHaveLength(4)`.

## Tests and totals (final)

Baseline (Brief 200): **14,530/14,530 across 1,155 files**. Before the addendum: 14,561 / 1,156.

Final: **14,566/14,566 tests across 1,156 files, 0 failing**.

- From Brief 200: **+36 tests, +1 file**, all `src/test/brief201.test.tsx` (36 cases). By name: 37 added, 1 gone = 36 new + the one be1 rename.
- From before the addendum: **+5 tests, +0 files** — five new brief201 cases (four in §7, one in §8). By name: 8 added, 3 gone = 5 new + 3 renames.

Related (same 11 files): **294/294** (`related.json`).

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| s1 | 3,469 | 289 | 0 |
| s2 | 3,598 | 289 | 0 |
| s3 | 3,686 | 289 | 0 |
| s4 | 3,813 | 289 | 0 |

A pre-approval sweep on the untouched tests was cancelled part-way when approval arrived; the quarters above cover the whole suite and found nothing outside the approved list. Preview build OK 20:49:27Z.

## Not checked

- Signed in on a phone with a real business. Nothing published.
