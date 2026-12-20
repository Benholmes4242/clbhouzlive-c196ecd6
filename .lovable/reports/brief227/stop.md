# Brief 227 — quarter 3 stop

The suite is stopped under the unexpected-test-failure rule. No retry, quarter 4, test edit or deployment followed this failure.

Command: `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/q227/shard3.json`.

Quarter 1: 3,785 passed, 302 files. Quarter 2: 3,849 passed, 302 files. Quarter 3: 4,142 passed, 2 failed, 302 files. Completed quarters total 11,776 passed / 11,778 checks / 906 files. This is not a full-suite after total. Previous full-suite baseline: 15,785 checks / 1,204 files / 0 failing (Brief 226). Final count reconciliation waits for all four quarters.

## Exact failures

- `src/test/profile106.test.tsx:99`: "reauth state dims only content below card and reconnects".
- `src/test/profile106.test.tsx:102`: "complete tab has no amber or membership number and all section heads use 20px gutters".

Both report:

```text
Error: No QueryClient set, use QueryClientProvider to set one
    at Module.useMemberStatus (/dev-server/src/features/honours/useStatus.ts:15:10)
    at YourNextLine (/dev-server/src/features/status/YourNextLine.tsx:94:17)
```

The shared test mount at profile106.test.tsx:43 provides MemoryRouter only. The new YourNextLine child calls useMemberStatus, which needs QueryClientProvider. Proposed setup-only correction, awaiting Ben: a real fresh QueryClientProvider per mount and an isolated empty status-read response, without live service calls. Preserve the two assertions above, every other assertion, all test names and all 52 cases. No assertion relaxation is proposed.

Quarter 3 JSON is preserved in its own commit, `69755e9fb6`. No existing test was edited before Ben's authorisation.

## Authorised restart, 20 Dec 15:43 UTC

Ben approved the setup-only correction. profile106.test.tsx now creates a real fresh QueryClientProvider per mount and mocks the client with a null get_member_status response; any other RPC is refused. All 52 cases, their names and their assertions are unchanged. The previous quarters remain historical evidence; verification restarts at quarter 1 into a separate after-setup directory.