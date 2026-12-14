# Brief 201 addendum — two verification checks (report only)

No code, copy, schema or test was changed for this report. No SQL was run (standing rule), so anything that depends on live rows or live function definitions is marked **Not determined** with the read-only statement that would settle it. Server findings below come from the migration files in the repo, which stop at 18 Sep 2026; statements run by hand since then are not in the repo.

## CHECK A — the fifth switch and the stored `dm` value

**A1. Keys in storage for a business profile**

Storage is one column, `business_accounts.notification_preferences` (jsonb, NOT NULL, default `{}`). Its documented shape is `{ muted_types: text[] }`. There are no per-key defaults: a type absent from `muted_types` is on.

| Value in `muted_types` | Default | Control on the business Settings tab today |
|---|---|---|
| `like` | not muted | Yes — Likes |
| `comment` | not muted | Yes — Comments |
| `follow` | not muted | Yes — New followers |
| `mention` | not muted | Yes — Mentions |
| `dm` | not muted | **No** (had one until §7) |
| the three course-claim types you named | not muted | No, and never had one |

The app writes no top-level key other than `muted_types`. Which other keys or values exist in live rows: **Not determined** — needs
`select key, count(*) from business_accounts, jsonb_object_keys(notification_preferences) key group by 1;` and
`select v, count(*) from business_accounts, jsonb_array_elements_text(coalesce(notification_preferences->'muted_types','[]')) v group by 1;`

**A2. The tab immediately before §7 and §8**

Five switches, in this order: Likes, Comments, New followers, Mentions, Direct messages. `dm` had a switch then ("Direct messages — New conversations and messages") and does not now. It did not go missing: it was removed on purpose by §7 of your first addendum — "Remove the dm entry from TOGGLES (both branches), leaving four switches: Likes, Comments, New followers, Mentions. Leave any stored 'dm' in muted_types untouched."

**A3. The stored `dm` value**

- Written from: only the business Settings tab's save. Since §7 that save can no longer add or remove `dm`; it writes back whatever list it loaded, so an existing `dm` is rewritten unchanged. Before §7, tapping Direct messages added or removed it. Only owners and admins can write the column.
- Read or changed by a member today: nowhere. Business Settings has no control for it. Personal Settings has a "Messages" switch, but that writes a different store (the member's own `notification_preferences` row, types `message`, `message_received`, `dm`). Messages has a per-conversation mute (`conversation_members.muted_until`), also separate.
- Read at send time: nothing reads `dm` by name. The push trigger on `notifications` (`auto_queue_push_notification`) skips a business recipient when the row's type is in the business's `muted_types`. Message alerts do not go through that trigger: `msg_send` writes straight to the push queue with type `message` and does not look at the business's `muted_types`. So a stored `dm` has no effect on any send in the repo's server code. Live definitions: **Not determined** — `select pg_get_functiondef('public.msg_send'::regproc);` and the same for `auto_queue_push_notification`.
- Whether any business row holds `dm` at all: **Not determined** (second statement in A1).

**A4. Is `dm` orphaned (stored, honoured when sending, no way to see or change it)?**

**No.** It fails the middle condition: nothing sent to a business has type `dm`, so the value is never honoured. It is a dead value — it can be stored, no member can see or change it, and it changes nothing.

**A5. Options (not implemented)**

Given as asked, although A4 is No.

- (a) Restore a Direct messages switch. App work: one line back in the list; re-correct the existing tests (be1's four-switch case, brief201's §6 cases and its four §7 cases) with your approval; four quarters. That alone restores a switch that does nothing. To make it work, `msg_send` must skip the managers of a business whose `muted_types` holds the chosen value — a server statement for you to run — and the value must match what the switch stores.
- (b) Remove the value. No app code reads `dm` on the business side, so there is no code to remove. Work: one statement, run by you, that strips `dm` from stored lists, if A1 shows any. Optional: one test that the tab never writes `dm`.

**A6. Personal profiles**

The question does not apply in the same way. Personal Settings → Notifications has a "Messages" switch ("Direct and group messages") that stores `message`, `message_received` and `dm` in the member's own row, so the value is visible and changeable there. Separate observation, not checked further: in the repo's `msg_send`, message pushes are queued without consulting that row either; whether the push sender filters on it later is **Not determined** from the part I read.

**Also found (no change made)**

Brief 201 §1 said the server already reads a `new_post` mute from the business object, and my code comment repeats it. In the repo, `new_post` is read from the personal preferences table only. §1's fix (keep every stored key) is still correct; the comment's example may be wrong.

## CHECK B — the shared delete dialog

**B1. Old and new description** (with a business named Sample business)

| Old | New |
|---|---|
| This will permanently remove Sample business from clbhouz. This action can't be undone. | This removes Sample business from clbhouz, with its posts, followers, likes and team. It can't be undone. |

**B2. Entry points**

Three live entry points; my earlier list was complete in number but imprecise about two of them:

1. Edit business → Settings tab.
2. My businesses (business home) → the "More options" menu on the selected business's header.
3. A business's public page, only while its club listing is **rejected** → the status card.

A fourth caller exists in code (`BusinessCommandCard`, menu item "Delete business profile") but that card is not mounted on any screen.

**B3. What each shows**

All three show the same dialog: title "Delete business profile?", the new description with that business's name, buttons "Cancel" and "Delete business".

| Entry point | Tapped immediately before | Who is offered it |
|---|---|---|
| Settings tab | the red row "Delete business" at the foot | owner only; never clbhouz's own account |
| My businesses | "More options" (⋯), then "Delete business profile" | owner only; never clbhouz's own account |
| Rejected listing card | "Delete profile" (beside "Fix and send again") | any member of that business |

**B4. Does it read correctly in each?**

- Settings tab: yes. Names the business; does not assume anything the screen does not show.
- My businesses: yes. Several businesses can be in the switcher, but the description names the selected one and never says "this business".
- Rejected listing: correct but loose. A rejected listing was only ever visible to its own team, so "posts, followers, likes" will usually be empty lists.

In all three the list matches what the repo's delete routine removes (team, the business's posts, its follows both ways, its likes). "It can't be undone" is true for the member, though the business row itself is flagged deleted rather than erased. Live routine: **Not determined** — `select pg_get_functiondef('public.soft_delete_business'::regproc);`

**B5. Ambiguous or wrong**

Nothing is wrong. Two things to weigh:

- The three buttons that lead here use three names — "Delete business", "Delete business profile", "Delete profile" — and the dialog uses two ("Delete business profile?" / "Delete business").
- If you want the rejected-listing case tighter, it could read: "This removes Sample business from clbhouz. It can't be undone." The other two would keep the new wording. One shared string is otherwise sufficient.

**B6. Reachable for a business the member does not own or administer?**

- Not a member at all: no.
- Settings tab and My businesses: owner only, so admins and editors never see the entry.
- Rejected listing card: **yes for admins and editors of that business.** The "Delete profile" button is shown to any member, with no owner check. The dialog opens exactly as for an owner. On "Delete business" the dialog closes and the server refuses (repo routine: "Only the owner can delete this business"), shown as the toast "Couldn't delete business". Nothing is deleted. Proposed fix, not applied: show "Delete profile" on that card to the owner only.

## Could not be determined without running signed in

- The exact rendered look of each dialog on a phone, and the exact refusal toast text in B6 (it is the live server's message).
- Everything marked **Not determined** above (live rows and live function definitions).
