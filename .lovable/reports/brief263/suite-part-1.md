# Brief 263 — Full-suite restart part 1

Command: bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/brief263-suite/part-1.json

4,086 tests / 314 files / zero failures. Started 11:15:26 UTC, duration 201.13 seconds. DB guard refused 348 database requests and one realtime connection across 39 files. Nothing reached the database.

This result is saved and committed before part 2 starts. Expected combined inventory remains 16,943 tests / 1,255 files; last full pass 16,936 / 1,253 plus four image cases/one file and three Brief 263 cases/one file. No existing tests changed.
