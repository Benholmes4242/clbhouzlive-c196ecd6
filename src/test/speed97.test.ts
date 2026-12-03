// Brief 97 · Upload stack out of launch — useUploadJobs loads the pipeline only on retry.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

const h = vi.hoisted(() => ({ loaded: 0, retryJob: vi.fn(async () => true), jobs: [{ jobId: 'up', status: 'uploading_media' }, { jobId: 'bad', status: 'failed' }] }));
// The hook snapshots uploadManager.getAllJobs() at module load, so the store is seeded here.
vi.mock('@/uploads/uploadPipeline', () => { h.loaded += 1; return { retryJob: h.retryJob }; });
vi.mock('@/uploads/UploadManager', () => ({ uploadManager: { getAllJobs: () => h.jobs, dismiss: vi.fn() } }));

import { useUploadJobs } from '@/uploads/useUploadJobs';

afterEach(() => { h.retryJob.mockClear(); });

describe('Brief 97 · useUploadJobs keeps the upload pipeline out of launch', () => {
  it('1 has no static non-type import of uploadPipeline', () => {
    const code = readFileSync('src/uploads/useUploadJobs.ts', 'utf8');
    expect(/^import\s+(?!type\s)[^;]*?from\s+['"][^'"]*uploadPipeline['"]/m.test(code)).toBe(false);
  });

  it('3 hasPending and hasFailed reflect one uploading and one failed job without loading the pipeline', () => {
    const { result } = renderHook(() => useUploadJobs());
    expect(result.current.hasPending).toBe(true);
    expect(result.current.hasFailed).toBe(true);
    expect(h.loaded).toBe(0);
  });

  it('2 retry loads the pipeline and calls retryJob once with the job id', async () => {
    const { result } = renderHook(() => useUploadJobs());
    await act(async () => { await expect(result.current.retry('j1')).resolves.toBe(true); });
    expect(h.loaded).toBe(1);
    expect(h.retryJob).toHaveBeenCalledTimes(1);
    expect(h.retryJob).toHaveBeenCalledWith('j1');
  });
});
