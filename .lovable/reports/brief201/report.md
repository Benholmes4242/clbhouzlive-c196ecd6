# Brief 201 — Edit business, Settings tab: audit fixes (phase 1)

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
