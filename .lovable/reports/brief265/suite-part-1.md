# Brief 265 — Full suite part 1

Command: bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/brief265-suite/part-1.json

4,093 tests / 315 files / zero failures, 149.31s from 14:55:26 UTC. DB guard refused 348 database requests and 1 realtime connection across 39 test files. No database request reached its destination.

Result committed before part 2 starts. Expected combined 16,965 / 1,258 = last full pass 16,950 / 1,256 plus eight header-only cron tests / one file plus seven Brief 265 tests / one file. Individual shard allocation changed with the new files; final sum is authoritative.
