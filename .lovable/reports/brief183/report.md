# Brief 183 — Your businesses (Manage business) page fixes, phase one

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json` (related: `bunx vitest related --run <changed files> …`; shards `--shard=N/4`).

## Built
- §1 New `src/lib/business/clbhouzAccount.ts` (`CLBHOUZ_BUSINESS_ID`, `isProtectedBusiness`). `BusinessHomeHeader` Delete item: `role === 'owner' && !isProtectedBusiness(business.id)`; Share unchanged. `BusinessCommandCard` `canDelete` also requires `!isProtectedBusiness(business.id)`. `BusinessEditSettings` Delete business row and its dialog render only for owners of an unprotected business. `useDeleteBusiness` throws before `soft_delete_business` for the protected id.
- §2 `BusinessHomeHeader` badge wrapper `self-start` → `self-center`; size, gap, colour untouched.
- §3 `Step2Club.tsx` draft address: `countryCode` = `getCountryCodeFromClub(club) || ''`; `country` = the `COUNTRIES` name for that code, else `''`; `city` = `''`; `region` unchanged; `label` = `[club.region, country].filter(Boolean).join(', ')`; lat, lng, precision unchanged.
- Nothing else touched: This week, Do next, Manage list, every other screen. No SQL, no migration.

## Readings
- The backstop's error text is "This business can't be deleted"; it reaches the existing "Couldn't delete business" toast, which no screen can now trigger for that account.
- With neither a region nor a resolvable code the label is `''`.
- The club card place line and search result line (`step2Rules.ts`) still read region and nation from the club row; §3 names only the draft address, so they are unchanged.
- `BusinessCommandCard` is changed as written but has no case in §4's list and none was added.

## Tests
No existing test edited, renamed or deleted. New `src/test/brief183.test.tsx` (cb66BusinessHomeHeader's setup copied whole, plus backend/toast/leaf mocks), 14 cases: §4's five, split out, with controls (other id still calls the rpc; admin settings; a continental group). 8 of 14 fail with the five source files restored.

| Run | Passed | Files | Commit |
|---|---|---|---|
| Focused (183, cb66, be1) | 74 / 74 | 3 | 9a3d418de3 |
| Related | 746 / 746 | 31 | 3dfb07fcbc |
| Shard 1 | 3,299 / 3,299 | 285 | e5fcf64b20 |
| Shard 2 | 3,378 / 3,378 | 285 | 997fe274fd |
| Shard 3 | 3,629 / 3,629 | 285 | 40974607cf |
| Shard 4 | 3,692 / 3,692 | 285 | see git log |

Suite: 13,984 / 1,139 → 13,998 / 1,140 (+14, +1 file). By name (reconciliation.json): `src/test/brief183.test.tsx` 0 → 14; every other file identical. Typecheck (`oj typecheck -b --noEmit`) exit 0.

## Not checked
Nothing was checked signed in or on a phone: the tick's position by eye, the menus as a real owner of the clbhouz account, and a real Golf Club creation against the live backend.
