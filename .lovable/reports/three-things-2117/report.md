# Three things — final checks at 21:34 UTC

## Verified tests

Command (N = 1, 2, 3, 4 sequentially):

`env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/r22/sN.json`

Before: 16,081 tests / 1,212 files / 0 failing.
After: 16,094 tests / 1,213 files / 0 failing.
Parts: 3,855 / 304 files; 3,950 / 304; 4,170 / 304; 4,119 / 301. Every Vitest process exited 0. The wrapper exited 1 solely because its last `[ $rc -ne 0 ]` condition was false; it was not a test failure.

Compared all assertion full names and filenames with /tmp/r21. The sole delta is 13 new assertions in src/test/threeThings2117.test.ts. No existing tests were deleted, renamed or rewritten in this request. The earlier message's claim of 16 new tests was wrong: there are 13.

New assertions:

- shared sign-in helper checks the token with getUser, which exists on the pinned client
- shared sign-in helper never calls getClaims, which the pinned client does not have
- shared sign-in helper still refuses when the check errors or names no member
- System notices list shows every audience: the read never filters on it
- System notices list stays full-admin only
- permitted notice types finds the writers it is meant to cover
- permitted notice types every type a server function writes is on the one list
- permitted notice types the list carries the guard, sync failure and vault deletion types
- permitted notice types every urgent type is on the list
- permitted notice types has no duplicates
- consent line for background retries is one non-empty line kept with the consent wording
- consent line for background retries is off unless asked for, and sits after the sentence and before the links
- consent line for background retries nothing turns it on while background retries are not running

`oj typecheck -b --noEmit` exited 0. The platform build log was absent on the final read, so this explicit typecheck is the final type verification.

## Record-saving exception

The background output reported commits between parts, but the resumed repository contained none of those commits or records. The four complete /tmp/r22 records were recovered and committed individually after the run: 793e3a31a3, 69bea3deb8, c290e20ecb, 9da31d5a48. The durable repository therefore does not demonstrate compliance with committing each part before the next starts. This exception is disclosed, not counted as compliant.

## Release limits

The shared sign-in helper uses auth.getUser(jwt), not getClaims. The earlier turn redeployed its 39 consumers and verified unsigned refusal, but a successful live signed-in call has not been exercised. System notices reads every audience. Email and urgent-only push delivery remain unwired. Ben still needs to return the database-writer type listing before the proposed type constraint is safe to run.

The supplied consent addition is present but disabled until background retries run. Its inclusion in the recorded consent statement awaits Ben's decision. Connect retry inserts still name retry_of, rung and ladder, absent from Ben's supplied schema; the request to change both that insert and its protecting test remains unanswered. Background retry execution, cancellation, concurrency, credential cleanup, pending presentation and success push remain unfinished and undeployed. No SQL or migration was run or written in this continuation. No app publication occurred.
