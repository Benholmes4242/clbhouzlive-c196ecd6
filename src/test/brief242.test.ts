/**
 * Brief 242: nothing in the app may replace window.fetch to block private
 * storage. Message photos, verification documents and comment photo links
 * all use "/storage/v1/object/" and must reach the network.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const STORAGE_URL = 'https://stub.invalid/storage/v1/object/sign/message-media/a/b.jpg';
let stub: ReturnType<typeof vi.fn>;
let saved: typeof window.fetch;

beforeEach(() => {
  saved = window.fetch;
  stub = vi.fn(async () => new Response('ok', { status: 200 }));
  window.fetch = stub as unknown as typeof window.fetch;
});
afterEach(() => { window.fetch = saved; });

describe('Brief 242: no app-wide storage block', () => {
  it('importing r2OnlyUpload leaves window.fetch untouched and exports no enforcer', async () => {
    const mod = await import('@/utils/r2OnlyUpload');
    expect(window.fetch).toBe(stub);
    expect('enforceR2OnlyPolicy' in mod).toBe(false);
    expect(typeof mod.uploadToR2Only).toBe('function');
    expect(typeof mod.deleteFromR2Only).toBe('function');
  });

  it('importing App leaves window.fetch untouched', async () => {
    await import('@/App');
    expect(window.fetch).toBe(stub);
  }, 120_000);

  it('a storage object request is passed through, not thrown', async () => {
    await import('@/utils/r2OnlyUpload');
    await import('@/App');
    const res = await window.fetch(STORAGE_URL, { method: 'POST' });
    expect(res.status).toBe(200);
    expect(stub).toHaveBeenCalledTimes(1);
    expect(stub.mock.calls[0][0]).toBe(STORAGE_URL);
  }, 120_000);

  it('the safeguard hook is gone and App no longer names it', () => {
    expect(existsSync('src/hooks/useImageUploadSafeguard.ts')).toBe(false);
    expect(readFileSync('src/App.tsx', 'utf8')).not.toMatch(/useImageUploadSafeguard|enforceR2OnlyPolicy/);
    const src = readFileSync('src/utils/r2OnlyUpload.ts', 'utf8');
    expect(src).not.toMatch(/window\.fetch|enforceR2OnlyPolicy|storage\/v1/);
  });
});
