# Brief 259 — full-suite stop

## Result

`bunx vitest run --maxWorkers=2` exited **1** after **609.86 seconds** (start `2026-12-27T15:41:38Z`).

- **1,252 test files**: 1,251 passed, 1 failed
- **16,908 tests**: 16,907 passed, 1 failed
- Database guard: **1,861 database requests and 1 realtime connection refused across 139 test files**
- Log: `/tmp/brief259-full.log`

## Exact failure

`src/test/brief237.test.tsx:235`

Suite: `Brief 237 item 2: the Top 100 lists block shows all four lists`

Test: `tapping a row opens that list honour sheet`

Assertion:

```
await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_honour_detail', expect.objectContaining({ p_kind: 'top100', p_scope_key: 'gb-i' })));
```

The spy instead received `get_member_honours`, `get_member_titles`, then:

```
get_top100_collection({ p_list_slug: 'gb-i', p_user_id: 'owner' })
```

This is the new GB&I collection route reaching the legacy Brief 237 list-row assertion. The assertion still describes the old `HonourSheet` destination. No other test failed.

## Inventory reconciliation

The planned inventory was **16,907 tests / 1,252 files**, from the verified **16,887 / 1,250** baseline plus 20 new tests in two new files. The actual total is **16,908 / 1,252**, one test higher. The two authorised `honoursPhase2` edits did not change its 94-test count; `brief259` has 12 and `brief259Entry` has 8. The full log reports `brief237` has 33 tests. The extra one-test difference is **not reconciled** and is reported rather than silently absorbed.

## Proposed next ruling

A separate legacy assertion in `src/test/brief237.test.tsx` needs the same GB&I treatment as the two authorised Brief 225 assertions: supply the collection fixture and assert `get_top100_collection`, with no `get_honour_detail` call. **No such edit has been made.** Ben's approval is required before changing it.

## Completed before the stop

- Focused continuation: **6 files / 156 tests / 0 failed**; no database requests.
- Platform typecheck: **build OK** at `2026-12-27T15:40:38Z`.
- Changed-file ESLint: **0 errors / 27 warnings** (25 literal-string warnings, one hook dependency warning, one Fast Refresh export warning).
- Ten real-component browser captures completed: own A–Z and Recent, collected and uncollected logo sheets, title, spotlight tick and mid-flight, visitor, empty and loading. Screenshots and contact sheet are in the Files collection **Brief 259 collection screenshots**.
- No SQL, migrations, deployments, file deletions or live backend changes occurred. No application or test code was changed after this failure.
