import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';

const f = vi.hoisted(() => ({ tables: {} as Record<string, unknown[]>, from: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: f.from } }));

import { confirmedStreamDuration, pickConfirmedDuration } from '@/lib/courseMedia/confirmedStreamDuration';
import { PreparingVideoTile, isOwnPreparingTile } from '@/components/course-media-tab/ReadyShotCover';

beforeEach(() => {
  f.tables = {};
  f.from.mockImplementation((table: string) => { const chain: any = { select: () => chain, eq: () => chain, limit: async () => ({ data: f.tables[table] ?? [], error: null }) }; return chain; });
});

describe('Brief 62 rulings §4 confirmed Stream duration', () => {
  it('copies a confirmed post_media duration', async () => {
    f.tables.post_media = [{ duration_seconds: 42, processing_status: 'complete', processing_error: null }];
    expect(await confirmedStreamDuration('s')).toBe(42);
  });
  it('copies an existing tag row duration', async () => {
    f.tables.course_place_media = [{ duration_seconds: 30 }];
    expect(await confirmedStreamDuration('s')).toBe(30);
  });
  it('unconfirmed post rows and null tag durations give null', () => {
    expect(pickConfirmedDuration([
      { duration_seconds: 10, processing_status: 'processing', processing_error: null },
      { duration_seconds: 11, processing_status: 'complete', processing_error: 'boom' },
      { duration_seconds: null, processing_status: 'complete', processing_error: null },
    ], [{ duration_seconds: null }])).toBeNull();
  });
  it('nothing found or no stream id gives null', async () => {
    expect(await confirmedStreamDuration('s')).toBeNull();
    expect(await confirmedStreamDuration(null)).toBeNull();
  });
});

describe('Brief 62 rulings §3 Everything preparing tile', () => {
  it('only tag-only unfinished videos qualify and render the preparing tile', () => {
    expect(isOwnPreparingTile({ id: 'library:x', mediaItems: [{ type: 'video', isProcessing: true }] })).toBe(true);
    expect(isOwnPreparingTile({ id: 'post-1', mediaItems: [{ type: 'video', isProcessing: true }] })).toBe(false);
    expect(isOwnPreparingTile({ id: 'library:x', mediaItems: [{ type: 'video', isProcessing: false }] })).toBe(false);
    const view = render(<PreparingVideoTile />);
    expect(view.container.querySelector('[data-media-preparing]')).not.toBeNull();
  });
});
