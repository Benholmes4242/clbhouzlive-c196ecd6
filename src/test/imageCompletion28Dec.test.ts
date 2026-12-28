import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StageMediaItem } from '@/features/post-v2/hooks/useStageComposer';

const h = vi.hoisted(() => ({
  insert: vi.fn(async (_row: unknown) => ({ error: null })),
  upload: vi.fn(async () => ({ success: true, publicUrl: 'https://media.clbhouz.co.uk/test/photo.jpeg' })),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert: h.insert }) } }));
vi.mock('@/lib/ownFeedRefresh', () => ({ requestOwnFeedRefresh: vi.fn() }));
vi.mock('@/lib/errorTracking', () => ({ trackError: vi.fn() }));
vi.mock('@/uploads/uploadEventBus', () => ({ uploadEventBus: { emit: vi.fn() } }));
vi.mock('@/uploads/imageCompression', () => ({
  COMPRESSION_PRESETS: { feed: {} },
  compressImage: vi.fn(async (file: File) => ({ file, width: 100, height: 100 })),
}));
vi.mock('@/uploads/resilientVideoUpload', () => ({ uploadVideoResilient: vi.fn() }));
vi.mock('@/utils/cloudflareUpload', () => ({ uploadToCloudflareR2: h.upload }));
vi.mock('@/features/post-v2/lib/bakeFrameCrop', () => ({ bakeFrameCrop: vi.fn() }));
vi.mock('@/features/post-v2/lib/shotTagWrites', () => ({ shotMediaPatch: () => ({}), writeShotTagAfterUpload: vi.fn() }));

import { startPostUpload, subscribeToJob } from '@/features/post-v2/lib/postUploadController';

let sequence = 0;
async function upload(item: StageMediaItem) {
  const jobId = `image-completion-${++sequence}`;
  startPostUpload({ jobId, postId: 'post', userId: 'member', actorType: 'personal', actorId: 'member', isScheduled: false, skipFinalize: true }, [item]);
  return new Promise<string>(resolve => {
    const subscription = { unsubscribe: () => {} };
    let terminal = false;
    subscription.unsubscribe = subscribeToJob(jobId, snapshot => {
      if (snapshot.phase !== 'running') {
        terminal = true;
        subscription.unsubscribe();
        resolve(snapshot.phase);
      }
    });
    if (terminal) subscription.unsubscribe();
  });
}

beforeEach(() => { vi.useFakeTimers(); h.insert.mockClear(); h.upload.mockClear(); });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

describe('approved image completion, 28 December', () => {
  it('writes complete after a successful ordinary image upload', async () => {
    const phase = await upload({ id: 'image', type: 'image', frame: 'original', previewUrl: '/preview', file: new File(['photo'], 'photo.jpeg', { type: 'image/jpeg' }) });
    expect(phase).toBe('complete');
    expect(h.upload).toHaveBeenCalledTimes(1);
    expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ media_type: 'image', upload_status: 'completed', processing_status: 'complete' }));
  });
  it('writes complete for an already-uploaded draft image without uploading it again', async () => {
    expect(await upload({ id: 'draft-image', type: 'image', frame: 'original', previewUrl: '/preview', remoteUrl: 'https://media.clbhouz.co.uk/test/draft.jpeg' })).toBe('complete');
    expect(h.upload).not.toHaveBeenCalled();
    expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ media_type: 'image', processing_status: 'complete' }));
  });
  it('leaves video processing at ready, not complete', async () => {
    expect(await upload({ id: 'video', type: 'video', frame: 'original', previewUrl: '/preview', remoteUrl: 'stream:video', streamId: 'video', duration: 12 })).toBe('complete');
    expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ media_type: 'video', upload_status: 'completed', processing_status: 'ready' }));
    expect(h.upload).not.toHaveBeenCalled();
  });
  it('does not create a complete media row when image upload fails', async () => {
    h.upload.mockResolvedValueOnce({ success: false, publicUrl: '' });
    expect(await upload({ id: 'failed-image', type: 'image', frame: 'original', previewUrl: '/preview', file: new File(['photo'], 'photo.jpeg', { type: 'image/jpeg' }) })).toBe('failed');
    expect(h.insert).not.toHaveBeenCalled();
  });
});