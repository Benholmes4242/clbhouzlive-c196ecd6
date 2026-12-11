# Brief 163b — Opt-out link must not act on a plain open

Status: **Tests passed and both functions deployed; STOP on live GET confirmation rendering.**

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
Baseline from Brief 163 s1–s4: **13,549 / 1,117**. Verified final: **13,554 / 1,118**, solely brief163b.test.tsx +5/+1; every other filename/count is unchanged. No missing or duplicate files; reconciliation.json.

## Boundaries
No real unsubscribe, invitation email or mail-app one-click has been exercised. No SQL, migrations, feed_config, get_suggested_feed_v3, or round_pool_cap changes. No existing tests changed.

## Full suite and separate commits
Command per shard: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163b-sN.json`.

| Shard | Passed/total | Files | Separate commit |
| --- | --- | --- | --- |
| s1 | 3,249/3,249 | 280 | a1bacf5eac |
| s2 | 3,311/3,311 | 280 | eb83a47848 |
| s3 | 3,421/3,421 | 280 | c0eedf6f82 |
| s4 | 3,573/3,573 | 278 | b64f3f8278 |

Each shard JSON was committed in its own commit before the next shard started. All four were committed before deployment. Sum: **13,554 / 1,118**, five new tests and one new file only. No test or handler changes for the OPTIONS ruling. App build log reports build OK.


## Deployment record — 11 December 2026 UTC
`supabase--deploy_edge_functions` returned **Successfully deployed edge functions: invite-optout, send-member-invite** after all four shard commits and successful reconciliation.
- invite-optout submitted source SHA-256: `40536aa0b882d10fa42c9896e578e579ed73bbde3a30b02fad1f62118e27e64c`.
- send-member-invite submitted source SHA-256: `7c4c5f532f20b1ea3ec7b181039e9f00541b89f9931677b99faa379f64f22f90`.
These confirm deployment, not a successful real mail delivery or unsubscribe.

## Live checks and STOP — confirmation served as plain text
Safe checks used a fabricated syntactically valid UUID for GET only, and an invalid token for POST; no real contact was opted out.
- GET with valid UUID: 200, confirmation HTML body, no-store. **Actual live Content-Type is text/plain**, with **Content-Security-Policy: default-src 'none'; sandbox**.
- Chromium 1280×1800 shows the literal HTML text and **no actionable Stop invites button**. Browser ARIA snapshot contains one text node with the complete document source. Source `supabase/functions/invite-optout/index.ts` sets `Content-Type: text/html; charset=utf-8` in its shared response headers (line 11) and returns the confirm HTML on GET (line 14), but the live response is plain text. This blocks §1a’s usable form.
- GET with missing token: 200 expired body, no-store; also served as text/plain.
- POST with invalid token and body List-Unsubscribe=One-Click: 200 expired HTML, no-store; no RPC occurs for the invalid token.
- PUT: 405 expired body.
- OPTIONS: the curl-edge-function tool refused this method with `invalid_http_method`; a direct Playwright request verified **200**, body **ok**, CORS *****, no-store.

`live-checks.json` records actual browser/response evidence. No test failure occurred; no tests edited or rerun. Stop is scoped to the usable GET confirmation page. Both requested deployments are complete. No workaround or additional route was added without Ben’s approval. A confirmation page served by the app, posting only after a deliberate tap to the existing function, is a proposed scope change; live successful opt-out and real mail-app one-click remain unverified.
