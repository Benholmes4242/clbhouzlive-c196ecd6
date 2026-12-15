# How clbhouz uses the England Golf service

A plain statement of the arrangement as it will stand once the current work is complete. Written for England Golf. Dated 15 December 2026.

## In one paragraph

A clbhouz member who chooses to connect their England Golf account types their England Golf membership number and password into clbhouz. clbhouz signs in to England Golf as that member, reads that member's own handicap index and score history, and reads that member's friends list for one purpose only: to find which of those friends are also connected clbhouz members. Everything about a friend who is not a connected clbhouz member is discarded as it arrives. clbhouz writes nothing to England Golf.

## What clbhouz holds in order to sign in

| Item | Held | Where | Until |
|---|---|---|---|
| The member's England Golf password | Yes, as the member typed it | Encrypted secret store, readable only by clbhouz's own server | The member disconnects, deletes their England Golf data, or deletes their clbhouz account. Removed at that moment. |
| The member's England Golf membership number | Yes | clbhouz's database | Same, except that disconnecting alone keeps it with the member's history so they can reconnect; deleting the data or the account removes it. |
| The member's England Golf golfer id | Yes | clbhouz's database | Same as the membership number. |
| The member sign-in token England Golf issues | No | Held in memory for the length of one sync and never written down | End of that sync |

clbhouz does not hold a long-lived token for any member. Each sync signs in again with the stored membership number and password, because the token England Golf issues cannot be reused.

## Every request clbhouz makes

All requests go to `api.whsplatform.englandgolf.org` over HTTPS. There are five. A sixth, the counted-period scores list, exists in clbhouz's code and is never called.

| # | Request | Method | Authorised by | What is asked for | What is kept | What is discarded on receipt |
|---|---|---|---|---|---|---|
| 1 | Sign in — `/api/v1/auth/credentials-token` | POST | An application-level token, see "How clbhouz identifies itself" | A sign-in for one member, sending their membership number and password | The member's golfer id, read from the token England Golf returns | The token itself, at the end of the sync |
| 2 | The member's own details — `/api/v1/user/user-details` | GET | That member's sign-in token | Nothing beyond the token | The member's handicap index. At first connection the member's name and home club are shown back to them once to confirm the right account. | Everything else in the response, including date of birth, email address, phone number and gender |
| 3 | The member's own scores — `/api/v1/mygolf/whs/list-scores` | POST | That member's sign-in token | The member's own golfer id; the most recent 300 scores at first connection, the most recent 30 afterwards | Each score record as returned | Nothing |
| 4 | One of the member's own scorecards — `/api/v1/mygolf/score/{id}` | GET | That member's sign-in token | A score id taken from that same member's own score list | The hole-by-hole card as returned | Nothing |
| 5 | The member's friends list — `/api/v1/mygolf/list-friends` | POST | That member's sign-in token | The first 100 friends, sorted by name. No golfer id is sent. | Only for friends who are themselves connected clbhouz members: name, home club, handicap index, and the date, course and adjusted gross of their last round | Every friend who is not a connected clbhouz member, in full: not stored, not logged, not shown. For every friend, gender, the photo link and the England Golf privacy setting. |

Request 5 is something clbhouz asks for; it is not sent unprompted. It is made because there is no way to ask England Golf for only the friends who are clbhouz members, so the filtering is done by clbhouz the moment the response arrives. If clbhouz cannot check who is a connected member, it keeps no one.

## When requests are made

- Once when a member connects.
- Every six hours for each connected member (08:00, 14:00, 20:00 and 02:00 UTC), and when a member asks for a refresh.
- Each sync makes request 1 once, requests 2, 3 and 5 once each, and request 4 for a limited number of rounds that do not yet have a hole-by-hole card.

So a member's password is sent to England Golf's sign-in on every sync, not only at connection.

## Whose data a request can reach

Every request after sign-in carries one member's own token, and the ids sent with it come from England Golf's own earlier answers for that same member: the golfer id from their sign-in token, and score ids from their own score list. A clbhouz member cannot supply another golfer's id.

## How clbhouz identifies itself

England Golf should know this plainly. clbhouz has no client id of its own. Its requests carry the client id, platform and user-agent of the England Golf iOS app, and the application-level token used for request 1 is one obtained from that app and renewed by hand. clbhouz would prefer to identify as clbhouz with credentials England Golf issues for the purpose.

## How long anything is kept

- **The member's own scores, scorecards and handicap history:** until the member deletes their England Golf data in clbhouz or deletes their clbhouz account. Disconnecting stops all requests and removes the password, and keeps the history so that reconnecting resumes it.
- **Connected-member friends:** as above, removed with the member's England Golf data.
- **Friends who are not connected clbhouz members:** not kept at all.
- **Photo links and gender:** not kept for anyone. clbhouz shows a member's own clbhouz photo or a plain placeholder, and does not load images from England Golf.
- **England Golf's privacy setting for a golfer:** not kept for anyone. A golfer appears in clbhouz only if they have joined clbhouz and connected their own account, and what other clbhouz members can see of them is governed by their clbhouz privacy settings. Their England Golf settings continue to govern England Golf.
