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
