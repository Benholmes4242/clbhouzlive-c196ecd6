# Brief 233 — report (21 Dec 2026)

## Changes by item
1. Expired admins. All eight now select `role, expires_at` and ask `_shared/adminLive.ts`:
   - approve-course-claim, reject-course-claim, verify-business-approve, message-media-sweep (admin path only; internal-secret path untouched), bypass-second-approval: `liveFullAdmin`.
   - verify-golfer-decision: `membershipLive` and role full or limited.
   - manage-player-headshot, fetch-college-logos: `membershipLive`, any role.
   - bypass-second-approval previously let nobody through (role names that do not exist); a live full admin now passes. No caller added.
2. `isPanelAdmin` deleted from `_shared/callerAuth.ts`; lookup-user-by-email and generate-season-wrap use `isFullAdmin(caller)`. Nothing else imported it.
3. send-domain-verification-code: the code is no longer logged; a missing email key logs one fixed line and answers 503. The pending verification row is still written before that point (the rest of the function was left as instructed).
4. secure-site-access: the visitor address is out of all four log lines; domain, rid and the failure count stay; attempt limits unchanged.
5. generate-course-quote: full admins only, after the member check and before the body is read.

## Tests
- Command: `bunx vitest run --shard=N/4 --maxWorkers=2`, each part committed before the next.
- Before: 16,229 tests / 1,221 files / 0 failing. After: 16,245 / 1,222 / 0.
- +16, all in the new `src/test/brief233.test.ts`. No existing test edited, renamed or removed.
- Parts: 3,881 / 3,982 / 4,235 / 4,147.

## Deploy (12:51 UTC) and status codes (12:52 UTC, empty body)
All thirteen deployed. No sign-in / public key:
- 401 / 401: approve-course-claim, reject-course-claim, verify-business-approve, message-media-sweep, verify-golfer-decision, manage-player-headshot, fetch-college-logos, bypass-second-approval, lookup-user-by-email, secure-site-access, generate-course-quote.
- generate-season-wrap: 400 / 400 on an empty body (it reads the body first); 401 / 401 with a season and member id.
- send-domain-verification-code: 400 / 400 (body validation precedes the sign-in check, as in Brief 230).
- The two secure-site-access calls each counted one failed attempt against the test machine's address.

## Not checked
- The admin screens as Ben: no admin sign-in is available here.
- An expired admin's 403, a member's 403 on the course quote, the 503 with the email key missing.

## Ignores
Applied (4): send-member-invite, send-business-invite, business_invites, business_members.
Held (2), reported to Ben:
- business_domain_verifications: the finding is about the code being made with Math.random, not the items in the brief.
- decline_golfer_verification_invite: the finding is about callers with no sign-in, where the ownership comparison yields no answer and does not refuse.

## Scan
Database scan re-run 13:00 UTC: 10 open, unchanged. Code-level scan not started in this turn: it reads the last saved state, and this work is saved when the turn ends.
