# Brief 163c — App-served opt-out confirmation

Status: all tests pass, both functions deployed, required live redirect/JSON checks pass. App page is verified in preview; Ben must publish it to make the primary-domain destination available.

## Scope
Added the exact public /stop-invites route with no chrome, session or profile reads, and all six deletion-route exemption sites without altering existing entries. The page uses the specified dark card, white action, opacity-only press feedback, English states, UUID validation and deliberate JSON-accepting POST. No request on load or for invalid/missing UUIDs. Failure keeps confirmation and permits retry without displaying server text.

GET now redirects using a null-body 302 and no-store/CORS; POST retains exactly one existing invite_optout RPC and ignores its body. JSON is returned only when Accept includes application/json; HTML, OPTIONS and unsupported-method responses are otherwise unchanged. optoutPage.ts is unchanged. Visible email links use the public page while both mail one-click headers retain their prior contract.

## Test disclosure
Only authorised existing edit: src/test/brief163b.test.tsx, case “source invokes invite_optout only inside the POST branch, never reachable from GET”: `expect(getBranch).toContain('return new Response(optoutPage(');` → `expect(getBranch).toContain('status: 302');`. Reason: §5 explicitly replaces the HTML GET assertion with the redirect assertion. No case renamed, removed or rewritten; file remains five cases.
New src/test/brief163c.test.tsx has seven cases: inert confirmation, deliberate POST/stopping/done, refusal and invalid/missing tokens, network/non-200 failure and retry, exact public access/chrome/session isolation, split email URLs, GET redirect/POST-only source boundary.
Baseline: Brief 163b 13,554 tests / 1,118 files. Expected after: 13,561 / 1,119, solely brief163c +7/+1.

No SQL, migrations, feed_config, round_pool_cap or get_suggested_feed_v3 changes. No publishing. Real email, real unsubscribe and mail-app one-click completion remain unverified.

## Focused stop and corrections
Initial focused run: 11/12, brief163b 5/5 and brief163c 6/7. The public-access source assertion sliced to an earlier marker and received an empty string. Ben authorised searching for the ending marker after AppShellOnly; the asserted text and seven-case count are unchanged.
The preview reported TS2769 at new-test lines 27, 35, 36, 42, 49, 66, 68, 73, 74 because Testing Library ByRoleOptions does not support `exact`. Removed those nine unsupported options only; string names already match exactly, assertions and case counts unchanged. Latest preview entry after that correction: build OK.

Ben also authorised the nine unsupported exact-option removals. Corrected focused command: `bunx vitest run src/test/brief163c.test.tsx src/test/brief163b.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163c-focused-corrected.json`; **12/12**, brief163c 7/7 and brief163b 5/5. focused.json records the passing run; focused-stop.json preserves the initial failure.

Chromium at 1280×1800 and 320×854 verified public confirmation without navigation/session, no opt-out request on load, exact deliberate POST headers/body and Done, 320px containment, red network-failure retry, refusal expiry and invalid/missing-token no-request states. Requests were intercepted, not real unsubscribes. The 503 console entry is the deliberately injected failure. Screenshots: browser-desktop.png and browser-mobile-failure.png. Latest build entry: build OK.

## Full-suite verification
Command per shard: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163c-sN.json`.

| Shard | Passed/total | Files | Separate JSON commit |
| --- | --- | --- | --- |
| s1 | 3,249/3,249 | 280 | 5ae740df89 |
| s2 | 3,311/3,311 | 280 | 61e17ac0b0 |
| s3 | 3,427/3,427 | 280 | 598e396566 |
| s4 | 3,574/3,574 | 279 | 249f310327 |

Each JSON was committed alone before the next shard started. All four precede deployment. Filename-by-filename reconciliation against Brief 163b: **13,554 / 1,118 → 13,561 / 1,119**; sole delta `src/test/brief163c.test.tsx` **0 → 7**, no missing/duplicate files or existing-file case-count changes. The previously named §5 assertion edit is the only existing-test edit. All fix6SetupGuard, guestBrowsing and publicDeleteAccountAccess tests are included unchanged in the passing suite. `reconciliation.json` verifies each JSON against its commit.

## Deployment — 11 December 2026 UTC
`supabase--deploy_edge_functions` returned **Successfully deployed edge functions: invite-optout, send-member-invite** after all four shard commits and successful reconciliation.
- invite-optout submitted source SHA-256: `797f4b3c75e4dbb0ef44925fbdb3b9e3d839e2b6630955c4511d1e25287df0d8`.
- send-member-invite submitted source SHA-256: `f1af40312e7db42ed64d40e9bd379a9d540c0993e09a7dbe010b6dc7fc27b235`.

## Required live checks
Only a fabricated valid UUID was used for GET; only an invalid token was used for POST. No real contact was unsubscribed.
- Direct GET without following redirects: **302**, zero body bytes, Location `https://clbhouz.co.uk/stop-invites?t=123e4567-e89b-42d3-a456-426614174000`, no-store and CORS `*`.
- GET without token: **302**, Location `https://clbhouz.co.uk/stop-invites`.
- POST with `Accept: application/json`, content type form-urlencoded and body `List-Unsubscribe=One-Click`, invalid token: **200**, `Content-Type: application/json`, no-store, body **{"ok":false}**.
- The first function-tool probe accidentally put the query in the path and returned NOT_FOUND; the corrected query_params call produced the required 200 JSON result. No handler changes or redeployment were needed.

`live-checks.json` records these observations. The app page was not published: live redirects now target the primary domain, so Ben must publish the app source before recipients can use that destination. Real email delivery, successful opt-out and mail-app one-click completion remain unverified and require Ben's device checks. No SQL or migrations were run.
