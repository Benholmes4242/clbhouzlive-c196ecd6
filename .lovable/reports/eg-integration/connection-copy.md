# Handicap connection: the words on screen today, and what is true

15 December 2026. Every quoted line is copied from the app as it stands; nothing is paraphrased inside quote marks. `{…}` marks a value filled in at the time (a name, a number, a date). Where a screen shows a body name it is "England Golf".

The legal pages are stored in the database, not in the app's code, so they were read by opening the public pages in a browser.

---

## Part 1 — Current text, screen by screen

### 1. Invitations to connect (before the flow)

**Top-bar handicap button, opened**
- "Official handicap index"
- "Connect your handicap"
- "Your index, your form and every round you play, synced from England Golf and the other unions."
- "Your last rounds" / "Now"
- Button: "Connect your handicap"
- On hiding it: "Hidden. You can turn it back on in Settings." / "Could not update. Please try again."

**Card on the member's own profile**
- "Connect your handicap"
- "Your index, your form and every round you play, synced from England Golf and the other unions."
- "Hide" / "Connect"

**Settings, Official handicap card, not connected**
- "Official handicap"
- "Connect yours and every round arrives on its own, scored hole by hole and measured against the course it was played on."
- Button: "Connect your handicap"
- Switch: "Connect prompts" / "On your profile and in the top bar"

**First sign-in (welcome) handicap step**
- "Got an official handicap?"
- "Connect it and every round you've played comes in, hole by hole. No handicap? Courses, reviews, the Top 100, the tours and your Clubhouse all work without one."
- "I don't have one"
- Group labels: "Connect now" / "Partnership agreed" / "Coming soon"
- "{count} more countries" / "On the list" / "{count} waiting" / "Change country" / "Connect ›"
- Afterwards: "{count} rounds brought in." / "Your rounds are coming in now." / "{count} rounds brought in from your handicap account." / "From your handicap account" / "{count} golf friends are already here"

### 2. The explainer (first screen of the flow)

Page title: "Handicap"

When golfers the member follows have connected:
- Kicker: "Connect your handicap"
- Title: "1 golfer you follow is already here" / "{count} golfers you follow are already here"
- "Connect your official handicap and take your seat."
- "Your seat" / "if you play off about {h}"
- "Your circle" / "Where you’d sit"
- "You" / "Your index goes here"
- "Between {a} and {b}" / "Above {a}" / "Below {a}"

When none have:
- Kicker: "Official handicap"
- Title: "Connect your handicap"
- "Your index, every round you've posted, and how you score hole by hole."

Both:
- Four tiles: "30s" / "To connect" · "Read" / "Only, never posts" · "Vault" / "Password encrypted" · "Any time" / "Disconnect"
- "{live} is live now, with {count} more countries on the way."
- Button: "Connect your handicap"
- Link: "I don't hold an official handicap"

### 3. Choosing who holds the handicap

- Kicker: "Step 1 · Your handicap"
- Title: "Who holds your handicap?"
- "We read your record straight from the body that holds it. Pick the one that issued yours."
- "Open now"
- "Member of a club in {country}" / "Your {body} handicap"
- "No club, playing in {country}" / "iGolf or iPlay"
- "Not open yet" / "{n} countries"
- "Held anywhere else? Your federation hasn’t opened to us yet. Join its list and we’ll tell you the day it does."
- "Join list" / "On the list ✓" / "Couldn't add you. Tap to try again."

**A country not yet open**
- Kicker: "Step 1 · {country}"
- "You’re on the list."
- "{body} hasn’t opened its records to us yet. The day it does, {country} moves to Open now and we’ll let you know."
- "Waiting for {country}" / "Notified" / "In-app and email"
- "Hold a handicap in England too, through a club or iGolf? You can connect that now."
- "Done" / "Choose another country" / "Leave the {country} list"
- "✓ You’re on the list for {country}"

**"I don't hold an official handicap"**
- "No official handicap" / "No handicap, no problem."
- "Almost none of clbhouz needs one. Connect whenever you get one; it takes a minute."
- "Rate and review the courses you play" / "Your top 10, your verdicts"
- "Follow players and clubs" / "The clubhouse, rounds and posts"
- "Follow every tour" / "Round by round, live"
- "When you get one"
- "No club? iGolf gives you an official handicap"
- "England Golf’s handicap for golfers without a club. Connect it here once it’s issued."
- Button: "Carry on to the app"

### 4. The credentials screen

- Kicker: "Step 2 · England Golf"
- Title: "Sign in once."
- "The membership number and password you use for the England Golf app, iGolf or iPlay."
- "Only for handicaps held in England. If yours is held elsewhere, choose your country."
- Field: "Membership number" — hint "Ten digits, on your member card"
- Field: "Password" — "Show" / "Hide"
- Button: "Connect to England Golf"

**The consent and trust text.** There is no tick box, no terms line and no link to the privacy policy or terms on this screen. The only text of that kind is this card, headed "Your password":

- **"Why we need your password"** — "England Golf issues a sign-in token that works once, so every sync has to sign in again. Yours is held in an encrypted vault and decrypted only to fetch your scores."
- **"We only ever read"** — "Your scores and your handicap record. Nothing is written back to England Golf, and a synced round is never posted anywhere."
- **"Disconnect and it is gone"** — "One tap destroys the stored password. Deleting your account does the same."

### 5. Error states on the credentials screen

Each appears as a bold line, some with a second line beneath.

| When | Bold line | Beneath |
|---|---|---|
| England Golf rejects the details | "England Golf didn't recognise those details." | "Check them in the England Golf app. If your handicap is with Golf Ireland or another federation, it can’t be connected here yet." Then "Choose your country ›" and "Forgotten your password?" (opens englandgolf.org/forgotten-password). Button becomes "Try again". |
| clbhouz's own access to England Golf has lapsed | "This one is ours" | "Our connection to England Golf is being refreshed — this is on our side, not yours. Leave your details exactly as they are and try again shortly." Button becomes "Try again". |
| The handicap is linked to another clbhouz account | "This handicap is already linked to another clbhouz account." | "Sign in to that account to see it, or use a different membership number." |
| Already connected | "Your England Golf account is already linked. Pull down to refresh." | |
| England Golf not answering | "England Golf is temporarily unreachable. Please try again in a few minutes." | |
| A field left empty | "Please fill in both your membership number and password." | |
| Not signed in to clbhouz | "Please sign in to clbhouz first, then try again." | |
| Anything else | "Something went wrong on our side. Please try again in a moment." or "Something went wrong. Please try again." | |

The server holds its own wording for the same cases; the app shows the lines above instead, except as a fallback: "England Golf rejected those credentials. Check your membership number and password." / "Something went wrong connecting to England Golf" / "Already connected to England Golf — disconnect first to re-link" / "membership_number and password are required".

### 6. While connecting

- Kicker: "Step 3 · Connecting"
- Title: "Pulling your record."
- "Under a minute for most accounts. It finishes on our servers either way."
- "What we’re building"
- "Reading every round on your record" / "Working out where your shots go" / "Ranking the holes that cost you most" / "Comparing you to the field at each course"
- "The ticks show the order of the work, not how far along it is."

### 7. Success

- Kicker: "Connected · England Golf"
- Title, one of: "Your rounds are landing." / "You're connected." / "Your index is here." / "{rounds} rounds, all here." / "{years} years of golf, all here." / "Your record is all here."
- Lead, one of:
  - "Your index is live. The rounds finish arriving on our servers - you can carry on either way."
  - "Your rounds will start arriving once England Golf gives you an official handicap. Not got one yet? Keep submitting scores and they'll show here soon after it arrives."
  - "Your first round will arrive here on its own."
  - "Nothing else to do - your index and your rounds move on their own from here."
- Sometimes before the lead: "On your record since {year}."
- Tiles: "Handicap index" / "Rounds" / "Courses"
- "Where your shots go" / "Over par, on average" / "Par 3s" / "Par 4s" / "Par 5s" / "{n} holes"
- "Still reading your holes. This finishes on our servers - the breakdown appears here and on your record the moment it lands."
- "Your scoring breakdown builds as you post rounds."
- "Your most damaging holes" / "Vs field" / "Hole {n} · {course}" / "You {you} · Field {field} · {plays}" / "You {you} · {plays}" / "{count} play" / "{count} plays" / "Unmapped course"
- Button: "See your full record"

### 8. An existing connection

**Settings, Official handicap card, connected**
- "England Golf" / "Connected · synced {how long} ago" or "Connected" / "Manage"
- Figures: "Index" / "Rounds" / "First round"
- "Every round arrives on its own, scored hole by hole against the course it was played on."
- Switch: "Index in the top bar" / "The handicap button beside search"

**Manage screen, healthy**
- "Last round in" (or "Connection" when there are no rounds) / "Synced"
- "No rounds yet" / "England Golf has no rounds on your record. The next one you play will arrive here on its own."
- "Not checked yet. We check England Golf every 6 hours." / "Checked just now. We check England Golf every 6 hours." / "Checked {how long} ago. We check England Golf every 6 hours."
- Button: "Sync now" / "Checking England Golf" / "Try again"
- "1 new round in" / "{n} new rounds in" / "Nothing new at England Golf."
- "Our connection to England Golf is being refreshed — this is on our side, not yours. Try again shortly."
- "England Golf did not answer. We will keep trying in the background."
- "You can check again in a minute."
- "Contact support"

**Manage screen, England Golf rejecting the saved details**
- "Sync paused" / "Action needed"
- "Nothing new yet" / "Nothing new for {n} days"
- "England Golf is turning away the details we have saved — almost always because the MyEG password changed. Everything already imported is safe and still yours; new rounds just are not arriving."
- Button: "Sign in again" / "Contact support"

**Manage screen, England Golf unreachable**
- "Sync paused" / "Retrying"
- "We have not been able to reach England Golf since {date}. Your index and rounds are safe — we will keep trying, and this usually clears on its own."

**Manage screen, lower panels**
- "Your record" / "See all {n}" / "Rounds" / "Courses" / "Friends"
- "What we hold"
- "Your MyEG password sits encrypted in a vault and is decrypted only for the moment a sync runs."
- "Membership number" {number} / "England Golf ID" {id} / "Connected" {date}
- "Stop syncing, keep my rounds" — "Disconnect"
- "Remove everything from clbhouz" — "Every round, every handicap snapshot and the connection itself. This cannot be undone." — "Delete"

**Disconnect confirmation**
- "Disconnect" / "Disconnect England Golf?"
- "Your handicap and round history will be kept. You can reconnect any time to resume daily syncing."
- "Disconnect" / "Disconnecting…" / "Cancel"
- Afterwards: "Disconnected" — "Your historical data is kept." Or: "Couldn't disconnect. Try again."

**Delete confirmation**
- "Permanent" / "Delete everything?"
- "Your synced index, every round, the hole-by-hole detail and your England Golf friends list all go. This cannot be undone."
- "Friends on clbhouz keep seeing your last known figures, with no new updates."
- "Type DELETE to confirm" / "Delete everything" / "Deleting" / "Keep my data"
- Afterwards: "Data deleted" Or: "Couldn't delete your handicap data. Try again."

### 9. Legal pages that mention England Golf, handicaps or syncing

None of these is linked from the connection flow. They are reached from Settings, Legal.

**Privacy Policy** (Last updated 13 October 2026)
- Section 2: "Golf data: scores and rounds you record, and, if you choose to connect an England Golf account, your handicap information retrieved from England Golf at your request."
- Section 3: "To provide the Service: creating and operating your account, showing your content and feed, enabling messaging, ratings, handicap tracking, and social features."
- Section 4: "Consent: where required, for example for optional connections such as England Golf, and for push notifications via your device permissions. You can withdraw consent at any time."
- Section 5: "England Golf: only if you connect your England Golf account, to retrieve your handicap information at your request."
- Section 7: "If you delete your account (available in the app under Settings), your profile and content are deleted from the Service. Residual copies may persist in encrypted backups for a limited period before being overwritten."
- Section 10: "We protect your information using measures including encryption in transit, access controls, row-level security on our database, and least-privilege access for our systems and staff."

**Terms of Service**, section 6, "Handicap information and England Golf"
- "clbhouz lets you record scores and track a handicap. If you choose to connect an England Golf account, you authorise us to retrieve your handicap information from England Golf on your behalf. This connection is optional and initiated by you, and you can disconnect it at any time in the app."
- "Handicap figures shown in clbhouz are provided for social and informational purposes. clbhouz is not the official record of your handicap, and we are not affiliated with or endorsed by England Golf or any golf governing body."
- Elsewhere: "…we do not guarantee that the Service will be uninterrupted, error-free, or that content (including handicap figures, course information, and tour data) will always be accurate or up to date."

**Handicap and Third-Party Data Policy** (Last updated 13 July 2026), in full as it concerns the connection
- "clbhouz lets you record scores, track a handicap, and, if you choose, connect your official England Golf account so your World Handicap System (WHS) handicap information appears in the app. This policy explains how that works."
- "The England Golf connection"
- "Connecting is optional and always initiated by you. When you connect, you authorise clbhouz to retrieve your handicap information from England Golf on your behalf."
- "You can disconnect at any time in the app. Disconnecting stops further retrieval."
- "Your handicap information is handled as described in our Privacy Policy: it is used to show your handicap and related features in clbhouz, and it is not sold or shared with advertisers."
- "Support for further national federations may be added over time; this policy will be updated when it is."
- "Accuracy and status"
- "Handicap figures shown in clbhouz are for social and informational purposes. clbhouz is not the official record of your handicap. Your official handicap is maintained by your golf federation and home club."
- "Figures may occasionally lag or differ from the official record, for example between synchronisations."
- "clbhouz is an independent product. We are not affiliated with, or endorsed by, England Golf, the R&A, the USGA, or any golf governing body. WHS and federation names belong to their respective owners."

**Delete your clbhouz account** (public page)
- "What is deleted" — "Your profile, posts, photos and videos, reviews and ratings, comments and likes, follows, your connected handicap and its rounds, and your notification settings."

---

## Part 2 — What is in the vault

**The member's England Golf password, as typed.** Not an access token, not a refresh token. No member token is stored anywhere; the one England Golf issues is used for a single sync and thrown away.

Read from the code today (no value printed): connecting stores `body.password` in the vault and saves the vault id on the connection; every sync reads it back into a variable named `password` and sends it, with the membership number, to England Golf's sign-in. Line references are in `findings.md`, "Urgent answer".

The password is sent to England Golf on every sync: every six hours, on "Sync now", and when hole-by-hole detail is being filled in.

The membership number is stored unencrypted beside the connection.

So the three places the app already tells members this are accurate on the main point: "Yours is held in an encrypted vault", "Your MyEG password sits encrypted in a vault", "Vault / Password encrypted".

---

## Part 3 — What disconnecting does today

Read from the disconnect function and the screens around it.

| Question | Answer today |
|---|---|
| Is the stored password destroyed? | Yes. The link to it is removed from the connection first, then the vault entry is deleted. If that delete fails it is logged and the disconnect still reports success, so a leftover entry is possible; nothing would point to it. |
| Is the connection removed or marked? | Marked. It is given a disconnected date and kept, so reconnecting revives the same connection with its history attached. |
| Are previously synced rounds kept, hidden or deleted? | Kept. Nothing is deleted: rounds, hole-by-hole detail and handicap history all stay. |
| Are they hidden? | Partly. The member's own Handicap tab and Manage screen go back to the "Connect your handicap" invitation, because those read the live connection. The handicap index is cleared from the member's profile, so it falls back to a handicap they typed themselves, or none. Rounds read directly (posts, round pages) are not filtered on whether the connection is live. Leaderboards and course boards are worked out on the server by functions that are not in the project, so I cannot say from here whether a disconnected member's rounds still count there; the note in the connect function says rounds are kept "for leaderboard preservation". |
| Does syncing stop? | Yes. The scheduled sync and the queue skip a disconnected connection. The function behind "Sync now" and the hole-detail fill do not check the disconnected date themselves; they stop because there is no longer a password to read, and no screen offers "Sync now" to a disconnected member. |
| Does anything still reference the England Golf golfer id? | Yes. The disconnected connection keeps the golfer id and the membership number. The member's own stored friends list is kept. Other members' friends lists keep their entry for this golfer. Rounds and handicap history stay attached to the connection. |
| What does reconnecting do? | The same connection is revived, a new password is stored, and a full first sync runs again. |

The other route, "Remove everything from clbhouz", deletes the hole-by-hole detail, rounds, handicap history, the member's stored friends list, their invitations, the connection itself and the stored password, and clears the index from their profile. It does not touch other members' friends-list entries about them.

**One thing the non-member ruling has not yet reached.** After a disconnect or a delete, the member is no longer a connected member, so under Ben's ruling other members should hold nothing about them. Today those entries stay. New syncs will stop refreshing them, but nothing removes them. That needs building before the copy can say it; it is on the open list.

---

## Part 4 — Where the words and the behaviour part company

1. **The friends list is never mentioned before connecting.** "We only ever read" says "Your scores and your handicap record." clbhouz also requests the member's friends list on every sync. The only place the list is named at all is the delete confirmation.
2. **"decrypted only to fetch your scores"** — it is also used to fetch the friends list.
3. **"at your request"** (Privacy Policy, twice). The first retrieval is at the member's request; after that it runs every six hours without one.
4. **"your handicap information"** (Privacy Policy, Terms, Handicap policy). What is retrieved is the handicap index, the full score history (up to 300 rounds at first), hole-by-hole cards and the friends list. None of the three documents mentions the password being stored.
5. **"every 6 hours" and "daily syncing"** disagree with each other. Six hours is what the code comments and Ben's recorded schedule say.
6. **"Disconnect and it is gone"** is true of the password. It says nothing of the membership number, the England Golf id, the rounds or the stored friends list, all of which stay.
7. **"Friends on clbhouz keep seeing your last known figures, with no new updates."** True of the code today; contrary to the ruling that nothing is held about someone who is not a connected member.
8. **Words that imply an arrangement with England Golf.** "We read your record straight from the body that holds it." / "Your federation hasn’t opened to us yet." / "{body} hasn’t opened its records to us yet." / the group label "Partnership agreed". The Terms say clbhouz is "not affiliated with or endorsed by England Golf".
9. **"Sign in again"**, on the screen shown when England Golf rejects the saved password, opens the Disconnect confirmation rather than a sign-in. The member has to disconnect and then connect again.
10. **"MyEG"** is used twice on the Manage screen; every other screen says "England Golf".
11. **The "Friends" figure** on the Manage screen will be close to zero for most members once non-members are discarded.
12. **No consent text and no link to the policies** anywhere in the flow.
13. **England Golf privacy settings are not mentioned anywhere**, and neither is the fact that clbhouz visibility is governed by clbhouz settings.
