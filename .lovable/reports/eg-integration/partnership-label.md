# "Partnership agreed" and "hasn't opened its records to us yet"

Reported, not changed. One question is with Ben: which agreements are real.

## Where each line is shown

| Words | Screen | Shown for |
|---|---|---|
| **"Partnership agreed"** (group label) | First sign-in, the handicap step (`WelcomeHandicap.tsx:36`), between "Connect now" and "N more countries" | **France** (Fédération Française de Golf) and **United States** (USGA / GHIN). No other country |
| *(no label, but the same two listed first)* | The country list in the main connect flow (`CountryScreen.tsx:75`) | France and United States, ahead of the other fourteen |
| **"{body} hasn't opened its records to us yet. The day it does, {country} moves to Open now and we'll let you know."** | The waiting-list screen after picking a country (`ComingSoonScreen.tsx:40`) | **All sixteen** countries that are not England, including Scotland, Wales and Ireland |
| "We read your record straight from the body that holds it." | Country list, under the title | Everyone |

The label is driven by one flag, `comingSoon`, set on France and the United
States in `whsCountries.ts`. The code's own comment on that flag reads
"Partnership agreed". Nothing else in the project records an agreement with
either federation, and England, the only one that works, has none: the Terms
say clbhouz is not affiliated with England Golf.

## What is wrong with each

- **"Partnership agreed"** is a statement of fact about a contract. It is true
  or false per federation and the project cannot tell me which.
- **"hasn't opened its records to us yet"** says the federation is the one
  holding things up and that opening is expected. For most of the sixteen there
  has presumably been no conversation. It also implies that England Golf *has*
  opened its records to clbhouz, which the Terms deny.
- **"straight from the body that holds it"** implies a direct arrangement. What
  happens is that clbhouz signs in as the member.

## Proposed wording, by case

Group label on the first sign-in screen:

| The truth for that federation | Label |
|---|---|
| A signed agreement exists | **Agreed, coming soon** |
| Talks are under way, nothing signed | **In discussion** |
| Nothing yet (my working assumption for both until Ben answers) | No label: the country joins "N more countries" and is no longer listed first |

Waiting-list screen, one sentence per case:

| Case | Sentence |
|---|---|
| Agreement signed | "We've agreed to connect with {body}. {country} moves to Open now when it's ready, and we'll let you know." |
| In discussion | "We're talking to {body}. If it opens, {country} moves to Open now and we'll let you know." |
| Nothing yet | "clbhouz can't read handicaps held by {body} yet. If that changes, {country} moves to Open now and we'll let you know." |

Country list subtitle, all cases: "Pick the body that holds your handicap. You
sign in with your own account there, and we read your record for you."

## To build once Ben answers

Replace the one yes/no flag with a three-way status per country
(agreed / in discussion / none) so the label and the sentence cannot disagree,
and so a real agreement can be switched on for one federation without touching
the others. About half a day including checks. Existing checks that quote the
current label would be listed for approval first, not edited.

## Ben's ruling, 15 Dec 2026: neither federation has an agreement

The change is two flags (`partnership-label-proposed.diff`): France and the
United States lose `comingSoon`, so the "Partnership agreed" group disappears
from first sign-in, both join "N more countries", and neither is listed first.
It is **not applied**, because two existing checks fail with it and I do not
edit a check without approval. Tried, recorded, reverted:

| Check | Failure, in the tool's words | Why | Proposed correction |
|---|---|---|---|
| `src/test/brief77bWaitlist.test.tsx:76` "(f) onboarding: a second tap on a joined row never calls leave()" | `TypeError: Cannot read properties of undefined (reading 'name')` | It looks up the first flagged country to find a waiting-list row on the first sign-in screen. With no flagged country that screen has no such row; they are inside the "more countries" sheet | Delete it. The same rule is already covered for the country list by the checks beside it in that file |
| `src/test/ob1Welcome.test.tsx:78` "partnership rows toggle the existing waitlist" | `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "France"` | France is no longer a row on that screen | Delete it, for the same reason |

`ob1Welcome.test.tsx:77` ("country groups come from the live country catalogue")
still passes: it reads the flags, so it now checks England alone.

The waiting-list sentence and the country-list subtitle are also unchanged;
the wording above is a proposal.

## Applied, 15 Dec 2026 (Ben: "Neither yet", and the same test for every line in the area)

A country now has one status: available now, or not available yet.

| Where | Was | Now |
|---|---|---|
| First sign-in, handicap step | "Partnership agreed" group with France and United States, each badged "Coming soon" | Group and badge removed. Only "Connect now" (England) and "16 more countries" |
| Country list order | France and United States first | Alphabetical, as the catalogue |
| Country list, under the title | "We read your record straight from the body that holds it. Pick the one that issued yours." | "Pick the body that issued yours. Where it's available, you sign in with your own account there and we read your record." |
| Country list group labels | "Open now" / "Not open yet" | "Available now" / "Not available yet" |
| Country list note | "Held anywhere else? Your federation hasn't opened to us yet. Join its list and we'll tell you the day it does." | "Held anywhere else? It isn't available on clbhouz yet. Join its list and we'll tell you if that changes." |
| Waiting-list screen | "{body} hasn't opened its records to us yet. The day it does, {country} moves to Open now and we'll let you know." | "{body} handicaps aren't available on clbhouz yet. If that changes, {country} moves to Available now and we'll let you know." |
| Connect intro, under the tiles | "England is live now, with 16 more countries on the way." | "England is available now. 16 more countries are not available yet." |

Unchanged, as ruled: "You're on the list.", "Join list", "On the list ✓", "Notified · In-app and email", "Leave the {country} list", the toast.

### Checks changed (all three encode the old grouping)

| Check | Change | Assertion | Why |
|---|---|---|---|
| `brief77bWaitlist.test.tsx` "(f) onboarding: a second tap on a joined row never calls leave()" | Deleted | `expect(st.del).not.toHaveBeenCalled(); expect(st.upsert).toHaveBeenCalledTimes(1);` | First sign-in no longer has a waiting-list row; the same rule is held for the country list by (a) |
| `ob1Welcome.test.tsx` "partnership rows toggle the existing waitlist" | Deleted | `expect(f.join).toHaveBeenCalledWith(WHS_COUNTRIES.find(c => c.id === 'fr'))` | France is not a row on that screen |
| `ob1Welcome.test.tsx` "country groups come from the live country catalogue" | Rewritten | filter `c.supported \|\| c.comingSoon` became `c.supported` | The flag no longer exists |

Added: `egNoArrangementWording.test.tsx` (9).

### Same wording outside the flow: reported, not changed

1. **Public homepage FAQ** (`HomeSections.tsx:36`, clbhouz.co.uk): "Today you can connect an England Golf handicap, the one you use in MyEG, iPlay or iGolf. **France and the United States are coming next, with more countries to follow.**" A check quotes this answer (`webHome2.test.tsx:97`).
2. **Waiting-list notification and email** (`notify-handicap-waitlist/selection.ts`): title "{country} is open", subject "{country} is open on clbhouz". Sent only when a country goes live.
3. **Admin command centre** (`cc3Rules.ts:24`, staff only): chips "IN TALKS" on Scottish Golf, Golf Ireland, Wales Golf; "IN PLAY" on USGA and FFGolf. A check asserts both.
4. **Unused stored line** in every language file: "We connect to your governing body directly." Nothing displays it.
5. **Not found** in: the join landing page, sign-in gate, share previews, Privacy, Terms, the Handicap and Third-Party Data Policy, the England Golf statement (v1, v2) or the legal drafts.
