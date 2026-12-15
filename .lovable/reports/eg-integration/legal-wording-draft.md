# Draft wording: the stored England Golf password

Drafts for Ben. Nothing in the app's legal pages has been changed.
One sentence is deliberately left open in each document: **who can decrypt**.
It is marked `[HELD - V1 to V4 of sql/06-vault-read-only.sql]` and must not be
written until Ben has run that file, because the answer is not in the project.

Every other sentence below is true of the code as it stands today, with two
exceptions marked "true once built".

## What the three documents say today

None of them mentions a password. The Privacy Policy says handicap information
is "retrieved from England Golf at your request" (sections 2 and 5). The Terms
(section 6) and the Handicap and Third-Party Data Policy say "you authorise us
to retrieve your handicap information from England Golf on your behalf".

## 1. Privacy Policy

**Section 2, replace the Golf data bullet with:**

> Golf data: scores and rounds you record. If you choose to connect an England
> Golf account, also the handicap index, score history, hole-by-hole scorecards
> and handicap history we retrieve from England Golf for you, and your England
> Golf membership number and password, which we store so that we can keep
> retrieving them.

**Section 5, replace the England Golf entry with:**

> England Golf: only if you connect your England Golf account. We sign in to
> England Golf as you, using the membership number and password you gave us, to
> retrieve your handicap index, your score history and scorecards, and your
> friends list. We ask for your friends list only to find which of your friends
> are also connected clbhouz members; everything about a friend who is not is
> discarded as it arrives and is never stored. The first retrieval happens when
> you connect. After that we retrieve again automatically several times a day,
> and whenever you ask, until you disconnect.

**New subsection under section 10 (security), "Your England Golf password":**

> If you connect an England Golf account, we store your England Golf password.
> We have to: England Golf issues a sign-in that can be used once, so we sign in
> again with your password each time we retrieve your data.
>
> The password is stored encrypted, separately from the rest of your account.
> It is used for one thing only, signing in to England Golf on your behalf, and
> is sent only to England Golf, over an encrypted connection. It is never shown
> in the app, never included in logs or analytics, and never shared with anyone
> else.
>
> [HELD - who can decrypt it. V1 to V4 of sql/06-vault-read-only.sql.]
>
> The password is destroyed when you disconnect England Golf, when you delete
> your England Golf data, when you delete your clbhouz account, and when you
> sign in again with a new one (the old one is destroyed). Disconnecting keeps
> your imported rounds so that reconnecting resumes them; deleting your England
> Golf data removes those too.

**Section 7 (retention), add:**

> England Golf connection: your password is kept only while the connection is
> active. Your membership number and imported rounds are kept after you
> disconnect, until you delete your England Golf data or your account.

*True once built:* "is destroyed" is unconditional in this wording. Today a
failed delete is not noticed (see hardening item 2). Either build that first or
say "we delete".

## 2. Terms of Service, section 6

**Replace the first paragraph with:**

> clbhouz lets you record scores and track a handicap. If you choose to connect
> an England Golf account, you give us your England Golf membership number and
> password and you authorise us to sign in to England Golf as you, store that
> password in encrypted form for as long as you stay connected, and use it to
> retrieve your handicap index, scores, scorecards and friends list, when you
> connect and automatically afterwards. The connection is optional and started
> by you. You can disconnect at any time in the app, which stops retrieval and
> destroys the stored password.
>
> You are responsible for making sure you are entitled to share those sign-in
> details with us under your agreement with England Golf.

The second paragraph ("not affiliated with or endorsed by England Golf") stays
as it is.

*For Ben, not for the page:* the last sentence is the honest position. Whether
England Golf's own terms allow a member to give their password to a third
party is a question I cannot answer from the project.

## 3. Handicap and Third-Party Data Policy

**Under "The England Golf connection", replace the first two lines with:**

> Connecting is optional and always started by you. To connect, you enter your
> England Golf membership number and password in clbhouz. England Golf does not
> currently offer clbhouz a way to connect without them.
>
> **What we store.** Your membership number and your password. The password is
> stored encrypted, separately from the rest of your account.
>
> **Why we keep the password.** England Golf issues a sign-in that can be used
> once. To keep your handicap and rounds up to date we sign in again each time,
> which needs the password each time.
>
> **When it is used.** When you connect, then automatically several times a day,
> and when you tap Sync now. Each time it is sent to England Golf's sign-in
> over an encrypted connection, and nowhere else.
>
> **What we retrieve.** Your handicap index and its history, your score history,
> hole-by-hole scorecards, and your friends list. We ask for your friends list
> only to find friends who are also connected clbhouz members. Everything about
> a friend who is not is discarded as it arrives: not stored, not shown.
>
> **Who can decrypt it.** [HELD - V1 to V4 of sql/06-vault-read-only.sql.]
>
> **When it is destroyed.** When you disconnect, when you delete your England
> Golf data, when you delete your clbhouz account, and when you replace it by
> signing in again. Disconnecting stops retrieval and keeps your imported
> rounds; "Delete all England Golf data" removes them as well.
>
> **If your England Golf password changes.** Syncing pauses and the app asks you
> to sign in again. Nothing already imported is lost.

"Disconnecting stops further retrieval." stays. The "Accuracy and status"
section, including the not-affiliated paragraph, stays as it is.

## Things these drafts depend on

| Sentence | Depends on |
|---|---|
| "a sign-in that can be used once" | A comment in the code says so. Within one sync the same sign-in is used for several requests, so "once" means one session, not one request. Whether it survives to a later sync has never been tested; its stated lifetime is now being measured (hardening item 1). If it turns out to be reusable, this sentence changes to "a short-lived sign-in" |
| "several times a day" | True (four sweeps a day). The Manage screen says "every 6 hours" and the disconnect sheet says "daily": pick one in the connection copy rewrite |
| "everything about a friend who is not is discarded… never stored" | True for new data now. True of old data only after `05-finish.sql` |
| "is destroyed" | Hardening item 2 |
| "separately from the rest of your account" | True of the password. The membership number sits in the ordinary table (hardening item 3) |
| "never included in logs" | True of the password. See the note on the vault entry's label in hardening-proposal.md |
| Dates at the top of each document | "Last updated" must change when these go in |
