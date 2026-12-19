# Brief 223 — stop awaiting approval

No existing test file has been changed. The 18 failures below are all in `src/test/brief222.test.tsx` and pin presentation or inputs changed by this brief. Exact proposed edits remain unapplied in `brief223/proposed-test-edits.diff`. Three names would change; no check would be deleted.

## Full-suite results

`env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=dot --reporter=json`

| Quarter | Passed | Checks | Files | Failed | Uncaught errors |
|---|---:|---:|---:|---:|---:|
| 1 | 3774 | 3774 | 300 | 0 | 0 |
| 2 | 3822 | 3822 | 300 | 0 | 0 |
| 3 | 4001 | 4019 | 300 | 18 | 0 |
| 4 | 4032 | 4032 | 300 | 0 | 0 |
| Total | 15,629 | 15,647 | 1,200 | 18 | 0 |

Baseline 15,592 / 1,199: +55 checks and +1 file, all from brief223.test.tsx. No existing check rewritten, renamed or deleted. Each quarter committed separately before the next. All failures match the focused list below. Latest build check: build OK.

## Focused results

`bunx vitest run` over the covering files: 674 passed / 692 checks / 36 files / 18 failed. The new Brief 223 file passes all 55 checks. The scratch-copy proposal passes all 115 Brief 222 checks, but is not an approved or applied change.

## Runner failures

### 7.3 Latest shots place clubhouse renders its own icon and the label CLUBHOUSE

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place food_drink renders its own icon and the label FOOD & DRINK

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place practice renders its own icon and the label PRACTICE

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place pro_shop renders its own icon and the label PRO SHOP

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place views renders its own icon and the label VIEWS

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place golfers renders its own icon and the label GOLFERS

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place conditions renders its own icon and the label CONDITIONS

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place stay renders its own icon and the label STAY

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots place other renders its own icon and the label AROUND THE CLUB

```text
TypeError: Cannot read properties of null (reading 'getAttribute')
    at /dev-server/src/test/brief222.test.tsx:403:19
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots an unknown place (car_park) renders AROUND THE CLUB with the "other" icon

```text
AssertionError: expected 'PAR 3 · 182 YDS' to be 'AROUND THE CLUB' // Object.is equality
    at /dev-server/src/test/brief222.test.tsx:420:69
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots an unknown place () renders AROUND THE CLUB with the "other" icon

```text
AssertionError: expected 'PAR 3 · 182 YDS' to be 'AROUND THE CLUB' // Object.is equality
    at /dev-server/src/test/brief222.test.tsx:420:69
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.3 Latest shots an unknown place (null) renders AROUND THE CLUB with the "other" icon

```text
AssertionError: expected 'PAR 3 · 182 YDS' to be 'AROUND THE CLUB' // Object.is equality
    at /dev-server/src/test/brief222.test.tsx:420:69
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.4 Pros & coaches and Clubs & businesses each kind calls get_courses_people_rail with its kind and a limit of 30

```text
AssertionError: expected [ { p_kind: 'pros', …(3) } ] to deeply equal [ { p_kind: 'pros', p_limit: 30 } ]
    at /dev-server/src/test/brief222.test.tsx:489:48
    at runNextTicks (node:internal/process/task_queues:65:5)
    at listOnTimeout (node:internal/timers:644:9)
    at processTimers (node:internal/timers:618:7)
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.4 Pros & coaches and Clubs & businesses Follow becomes Following and back, and the card neither moves nor leaves

```text
TypeError: Cannot read properties of null (reading 'textContent')
    at /dev-server/src/test/brief222.test.tsx:596:12
    at runNextTicks (node:internal/process/task_queues:65:5)
    at listOnTimeout (node:internal/timers:644:9)
    at processTimers (node:internal/timers:618:7)
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.4 Pros & coaches and Clubs & businesses a follow that fails puts the button back

```text
Error: Unable to fire a "click" event - please provide a DOM element.
    at createEvent (/persist/node_modules/@testing-library/dom/dist/events.js:27:11)
    at createEvent.<computed> [as click] (/persist/node_modules/@testing-library/dom/dist/events.js:106:38)
    at fireEvent.<computed> [as click] (/persist/node_modules/@testing-library/dom/dist/events.js:110:68)
    at fireEvent.click (/persist/node_modules/@testing-library/react/dist/fire-event.js:15:52)
    at /dev-server/src/test/brief222.test.tsx:614:39
    at /persist/node_modules/@testing-library/react/dist/act-compat.js:47:24
    at act (/persist/node_modules/react/cjs/react.development.js:2512:16)
    at Proxy.act (/persist/node_modules/@testing-library/react/dist/act-compat.js:46:25)
    at /dev-server/src/test/brief222.test.tsx:614:11
    at runNextTicks (node:internal/process/task_queues:65:5)
```

### 7.4 Pros & coaches and Clubs & businesses a row with is_following true starts as Following

```text
TypeError: Cannot read properties of null (reading 'textContent')
    at map (/dev-server/src/test/brief222.test.tsx:619:56)
    at Array.map (<anonymous>)
    at /dev-server/src/test/brief222.test.tsx:619:29
    at runNextTicks (node:internal/process/task_queues:65:5)
    at listOnTimeout (node:internal/timers:644:9)
    at processTimers (node:internal/timers:618:7)
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

### 7.4 Pros & coaches and Clubs & businesses a business follow names the business as the target

```text
Error: Unable to fire a "click" event - please provide a DOM element.
    at createEvent (/persist/node_modules/@testing-library/dom/dist/events.js:27:11)
    at createEvent.<computed> [as click] (/persist/node_modules/@testing-library/dom/dist/events.js:106:38)
    at fireEvent.<computed> [as click] (/persist/node_modules/@testing-library/dom/dist/events.js:110:68)
    at fireEvent.click (/persist/node_modules/@testing-library/react/dist/fire-event.js:15:52)
    at /dev-server/src/test/brief222.test.tsx:623:39
    at /persist/node_modules/@testing-library/react/dist/act-compat.js:47:24
    at act (/persist/node_modules/react/cjs/react.development.js:2512:16)
    at Proxy.act (/persist/node_modules/@testing-library/react/dist/act-compat.js:46:25)
    at /dev-server/src/test/brief222.test.tsx:623:11
    at runNextTicks (node:internal/process/task_queues:65:5)
```

### 7.4 Pros & coaches and Clubs & businesses signed out, Follow opens the guest follow card and makes no follow call

```text
Error: Unable to fire a "click" event - please provide a DOM element.
    at createEvent (/persist/node_modules/@testing-library/dom/dist/events.js:27:11)
    at createEvent.<computed> [as click] (/persist/node_modules/@testing-library/dom/dist/events.js:106:38)
    at fireEvent.<computed> [as click] (/persist/node_modules/@testing-library/dom/dist/events.js:110:68)
    at fireEvent.click (/persist/node_modules/@testing-library/react/dist/fire-event.js:15:52)
    at /dev-server/src/test/brief222.test.tsx:629:39
    at /persist/node_modules/@testing-library/react/dist/act-compat.js:47:24
    at act (/persist/node_modules/react/cjs/react.development.js:2512:16)
    at Proxy.act (/persist/node_modules/@testing-library/react/dist/act-compat.js:46:25)
    at /dev-server/src/test/brief222.test.tsx:629:11
    at file:///persist/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## Proposed edit reasons

- Nine place checks: inspect the compact chip, its 12px icon and 2.4 stroke instead of the retired 26px block.
- Three unknown-place checks: inspect the chip label rather than the hole figure under it.
- One read-input check: include the signed-in acting account.
- Five follow checks: inspect the plus; preserve one-way follow, failed-follow recovery, already-followed absence and guest target kind.
- The shared followButton helper changes to the plus selector for those checks.

## Pending rulings and limits

- Approve the exact proposed diff, including its three renames.
- The mock starts the 350ms fade 1.5s after the tap; the brief says the button widens over 250ms then “holds for 1.5s”. The implementation follows the mock; this interpretation awaits confirmation.
- FollowTile and its stylesheet gained an opt-in no-button showcase mode; feed callers retain the original button and are checked. This is wider than the brief’s “CoursesPeopleRail only” wording.
- A long place chip can overlap the left video chip at narrow widths. No chip shortening has been introduced without a ruling.
- Canon glass material and feed-card identity typography win over the mock.
- Signed-in animation, failed follow, actor switching and place-video layout have check coverage but were not exercised in the signed-in running app. Automated browsers do not mint guest sessions, so the guest card opening was not exercised.
- New checks stub the data client. The whole suite cannot be certified free of live requests: the pre-existing suite-isolation audit is deferred by Brief 222 ruling 4. No guard, setup or config change is made here.
