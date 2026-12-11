# Brief 163b — Opt-out link must not act on a plain open

Status: scoped changes and focused tests passed; OPTIONS ruling resolved; full-suite shards and deployments pending.

## Changes
- GET validates the query UUID and returns confirmation or expiry without constructing a service-role client or invoking invite_optout.
- POST validates only the query token, never reads its body, and invokes the existing invite_optout RPC. Success/refusal are generic pages with status 200; unsupported methods return the expired page with 405.
- optoutPage.ts is pure, local to the function, URL-encodes and HTML-escapes the token, and preserves the light body style with the specified confirmation/button styles.
- inviteEmail adds only List-Unsubscribe-Post: List-Unsubscribe=One-Click beside the existing header.
- Ben ruled: keep OPTIONS preflight at 200 with CORS headers; every other unsupported method returns the 405 expired page. Existing code already matches this ruling. Every response has CORS headers and no-store.

## Tests
No existing test was edited, renamed, deleted or rewritten. Added src/test/brief163b.test.tsx with five cases: confirm POST form, exact done/expired lines and no forms, escaped markup token, GET-inert/POST-only source boundary with no body reads, and both unsubscribe email headers.

Command: `bunx vitest run src/test/brief163b.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163b-focused.json`.
Result: **5/5**, one file; focused.json. Build log reports build OK.
Baseline from Brief 163 s1–s4: **13,549 / 1,117**. Expected final: **13,554 / 1,118**, solely brief163b.test.tsx +5/+1. Full-suite results not yet claimed.

## Pending
Run and commit each s1–s4 JSON separately before starting the next, then reconcile every filename/count against Brief 163. Deploy invite-optout and send-member-invite only after full-suite checks. No real unsubscribe, invitation email or mail-app one-click has been exercised. No SQL, migrations, feed_config, get_suggested_feed_v3, or round_pool_cap changes.

## Shard progress
Shard 1 passed **3,249/3,249 across 280 files**, committed alone as **a1bacf5eac** before shard 2 started. Shard 2 is running. No test or handler changes for the OPTIONS ruling.
