# Brief 163c — App-served opt-out confirmation

Status: implementation complete; verification pending.

## Scope
Added the exact public /stop-invites route with no chrome, session or profile reads, and all six deletion-route exemption sites without altering existing entries. The page uses the specified dark card, white action, opacity-only press feedback, English states, UUID validation and deliberate JSON-accepting POST. No request on load or for invalid/missing UUIDs. Failure keeps confirmation and permits retry without displaying server text.

GET now redirects using a null-body 302 and no-store/CORS; POST retains exactly one existing invite_optout RPC and ignores its body. JSON is returned only when Accept includes application/json; HTML, OPTIONS and unsupported-method responses are otherwise unchanged. optoutPage.ts is unchanged. Visible email links use the public page while both mail one-click headers retain their prior contract.

## Test disclosure
Only authorised existing edit: src/test/brief163b.test.tsx, case “source invokes invite_optout only inside the POST branch, never reachable from GET”: `expect(getBranch).toContain('return new Response(optoutPage(');` → `expect(getBranch).toContain('status: 302');`. Reason: §5 explicitly replaces the HTML GET assertion with the redirect assertion. No case renamed, removed or rewritten; file remains five cases.
New src/test/brief163c.test.tsx has seven cases: inert confirmation, deliberate POST/stopping/done, refusal and invalid/missing tokens, network/non-200 failure and retry, exact public access/chrome/session isolation, split email URLs, GET redirect/POST-only source boundary.
Baseline: Brief 163b 13,554 tests / 1,118 files. Expected after: 13,561 / 1,119, solely brief163c +7/+1.

No SQL, migrations, feed_config, round_pool_cap or get_suggested_feed_v3 changes. No publishing. Real email, real unsubscribe and mail-app one-click completion remain unverified.
