# Brief 97 — Upload stack out of launch

## Change
`src/uploads/useUploadJobs.ts` only. The static `import { retryJob } from './uploadPipeline'` is removed, and `retry` becomes `useCallback((jobId: string): Promise<boolean> => import('./uploadPipeline').then((m) => m.retryJob(jobId)), [])`. Everything else the hook returns is unchanged. The only caller is `UploadCenterPanel.tsx:77` (`onRetry={() => retry(job.jobId)}`), and it ignores the return value. A source search found no other callers of `useUploadJobs().retry`. New test file: `src/test/speed97.test.ts`.

## Tests
Command: `bunx vitest run --shard=<n>/4 --reporter=json`, one shard per call, sequential and foreground.

| | S1 | S2 | S3 | S4 | Total | Files | Failures |
|---|---:|---:|---:|---:|---:|---:|---:|
| Before (code = `f9b2aea15c`) | 2,884 | 2,818 | 2,902 | 3,135 | 11,739 | 1,044 | 0 |
| After | 2,897 | 2,811 | 2,904 | 3,130 | 11,742 | 1,045 | 0 |

Per file: one file added, `src/test/speed97.test.ts` (+3). No other file changed its count, and no existing test was edited.

Fixture correction in the new file, before the full run: `useUploadJobs` reads its job list once, when the module loads. Test 3 originally set its jobs after that point and failed at `speed97.test.ts:23` (`expected false to be true`). The jobs are now set in the hoisted mock state, so they exist before the module loads. No app code changed for this.

## MEASURE (gzip bytes, same `measure.py` as Briefs 95 and 96)
| Row | Before (`f9b2aea15c`) | After | Change |
|---|---:|---:|---:|
| (a) Launch JS | 947,670 | **893,285** | −54,385 |
| (b) Own-code launch JS | 570,088 | **515,703** | −54,385 |
| (c) CSS | 165,536 | **165,536** | 0 |
| (d) Source modules at launch | 835 | **821** | −14 |

This also brings both Brief 96 aims within reach: (a) is below 900,000 and (b) is below 520,000.

## Launch check
The chain tool reports `uploadPipeline.ts`, `tus-js-client` and `browser-image-compression` as **not at launch**. Neither package appears in the launch package list.

## Not run on a device
- Retrying a failed upload from the upload centre.
- An upload resumed after relaunch.
