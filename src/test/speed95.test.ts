// Brief 95 · App-wide speed pass part 1b — source guards and behaviour checks.
import { readFileSync } from 'node:fs';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { format } from 'date-fns';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: h.from, rpc: h.rpc, auth: { getUser: vi.fn(async () => ({ data: { user: null } })) } } }));

import { useFollowState } from '@/hooks/useFollowState';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { formatDayMonth, formatHourMinute } from '@/uploads/UploadToastsBridge';

const src = (p: string) => readFileSync(p, 'utf8');
/** A static, non-type import of `spec` (path fragment or package). */
const staticImportOf = (code: string, spec: string) =>
  code.split('\n').some((l) => /^import\s/.test(l) && !/^import\s+type\s/.test(l) && l.includes(`'${spec}`) ) ||
  new RegExp(`^import\\s+(?!type\\s)[^;]*?from\\s+['"][^'"]*${spec.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}[^'"]*['"]`, 'ms').test(code);
const wrapper = (qc: QueryClient) => ({ children }: { children: React.ReactNode }) => React.createElement(QueryClientProvider, { client: qc }, children);

afterEach(() => { cleanup(); h.from.mockReset(); });

describe('1-6 · launch source guards', () => {
  it('1 vite.config.ts defines the four vendor chunks', () => {
    const cfg = src('vite.config.ts');
    expect(cfg).toContain('manualChunks(id: string)');
    for (const name of ['vendor-react', 'vendor-data', 'vendor-ui', 'vendor-hls']) expect(cfg, name).toContain(`'${name}':`);
  });
  it('2 the upload banner and toasts bridge hold no static pipeline, tus, compression or date-fns import', () => {
    for (const file of ['src/components/uploads/UploadProgressBanner.tsx', 'src/uploads/UploadToastsBridge.tsx']) {
      const code = src(file);
      for (const spec of ['uploadPipeline', 'tus-js-client', 'browser-image-compression', 'date-fns']) expect(staticImportOf(code, spec), `${file} ${spec}`).toBe(false);
    }
  });
  it('3 Clubhouse.tsx has no static import of CommentsSheetV2', () => {
    expect(staticImportOf(src('src/pages/Clubhouse.tsx'), 'comments-v2/CommentsSheetV2')).toBe(false);
  });
  it('4 holePhotoData.ts has no static import of holePhotoExif or exifr', () => {
    const code = src('src/lib/courseMedia/holePhotoData.ts');
    expect(staticImportOf(code, 'holePhotoExif')).toBe(false);
    expect(staticImportOf(code, 'exifr')).toBe(false);
  });
  it('5 GuestGateHost.tsx has no static import of GuestJoinCard', () => {
    expect(staticImportOf(src('src/features/guest/GuestGateHost.tsx'), 'GuestJoinCard')).toBe(false);
  });
  it('6 ConnectGlance never imports EmptyStateScreen, statically or dynamically', () => {
    expect(src('src/features/chrome-v2/ConnectGlance.tsx')).not.toContain('EmptyStateScreen');
  });
});

describe('7 · seeded follow rows', () => {
  it('a seeded row with a 40 s old key does not refetch; an unseeded row does', async () => {
    const chain: Record<string, unknown> = {};
    for (const m of ['select', 'eq']) chain[m] = vi.fn(() => chain);
    chain.maybeSingle = vi.fn(() => Promise.resolve({ data: null, error: null }));
    h.from.mockReturnValue(chain);
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const old = Date.now() - 40_000;
    qc.setQueryData(['follow-status', 'personal', 'viewer', 'personal', 'seeded'], true, { updatedAt: old });
    qc.setQueryData(['follow-status', 'personal', 'viewer', 'personal', 'plain'], true, { updatedAt: old });
    const target = (id: string) => ({ targetActorType: 'personal' as const, targetActorId: id, viewerActorType: 'personal' as const, viewerActorId: 'viewer' });
    renderHook(() => useFollowState(target('seeded'), { seeded: true }), { wrapper: wrapper(qc) });
    await Promise.resolve();
    expect(h.from).not.toHaveBeenCalled();
    renderHook(() => useFollowState(target('plain')), { wrapper: wrapper(qc) });
    await vi.waitFor(() => expect(h.from).toHaveBeenCalledTimes(1));
  });
});

describe('8 · course photo sizing', () => {
  it('cssWidth 156 at DPR 2 renders the 360 bucket cdn-cgi URL', () => {
    const prev = window.devicePixelRatio;
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
    try {
      const { container } = render(React.createElement(CourseImageFallback, { courseId: 'c1', courseName: 'Royal Dornoch', imageUrl: 'https://media.clbhouz.co.uk/a/b.jpg', cssWidth: 156 }));
      expect(container.querySelector('img')?.getAttribute('src')).toContain('/cdn-cgi/image/width=360,');
    } finally {
      Object.defineProperty(window, 'devicePixelRatio', { value: prev, configurable: true });
    }
  });
});

describe('9 · toast dates match date-fns', () => {
  it("'EEE d MMM' and 'HH:mm' equal date-fns format()", () => {
    const dates = [
      new Date(2026, 0, 1, 0, 0), new Date(2026, 2, 5, 23, 59), new Date(2026, 0, 31, 12, 7),
      new Date(2026, 1, 1, 9, 5), new Date(2026, 11, 3, 18, 30), new Date(2027, 5, 9, 0, 1),
    ];
    for (const d of dates) {
      expect(formatDayMonth(d)).toBe(format(d, 'EEE d MMM'));
      expect(formatHourMinute(d)).toBe(format(d, 'HH:mm'));
    }
  });
});
