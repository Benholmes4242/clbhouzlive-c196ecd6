# Business invite journey (Ben, 21 Dec 2026)

## What happened to the token
The email linked to www.clbhouz.co.uk/business/invite/accept?token=…. On the web the app never mounts, and that path was not one the web homepage recognises, so the visitor got the public homepage. The homepage reads only the path, never the query, and stores only member invite codes (/i/…, /join). The team invite token was neither shown nor stored: closing the tab lost it. The invite row itself was untouched and still pending, but nothing in the app looked for it after sign-up, so a new member had no way back except the same email link.

## What changed
- Web: the invite link now opens a page naming the inviter, the business and the role, with three steps and both store badges. Used, expired or unknown invites say so.
- New member: after sign-in and setup the app asks the server for pending invites sent to the member's own confirmed address and opens the accept screen. The invite therefore survives a change of device.
- App with nobody signed in, or a new member still in setup: the token from the link is kept on the device and the accept screen opens once setup is done.
- Signed-in member: the link opens the accept screen as before.
- Nothing is accepted automatically. "Not now" is respected: an invite is opened once per device.
- Email: the sentence promising the button accepts the invite is replaced, and the button reads "See your invite". Layout untouched.
- Invite screen: a part-typed address shows "Keep typing the full email address".

## Server
- business-invite-context: public, token only, returns business, inviter, role, state. No address, no id, no write.
- business-invite-pending: acts for the member in the verified session only; reads no request body. Guests get an empty list.
- Deployed 09:46 UTC with send-business-invite. Unsigned probes: context 400 on an empty body, {"found":false} on an unknown token; pending 401; send 401.

## Suite
`bunx vitest run --shard=N/4 --maxWorkers=2`. Before 16,126 / 1,216 / 0. After 16,145 / 1,217 / 0. +19: 18 in businessInviteJourney.test.tsx (new), 1 in weightCanonSweep.test.ts (its per-folder case, now also covering src/features/business-invite). No test changed, renamed or removed. Parts committed in turn: a741511450, 2fcc915149, 35487581fa, e76915593d.

## Not checked
The signed-in paths (resume after setup, accept) were not exercised live: they need a real invite and a real sign-in. Whether the email link opens the app directly on a phone depends on the mail provider's link tracking, which rewrites links and stops the phone handing them to the app.
