// Brief 96 · App-wide speed pass part 1c — launch guards and behaviour parity.
import { readFileSync } from 'node:fs';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ sheet: vi.fn() }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => {
  const Sheet = (props: Record<string, unknown>) => { h.sheet(props); return React.createElement('div', { 'data-testid': 'comments-sheet' }); };
  return { CommentsSheetV2: Sheet, default: Sheet };
});

import { hasActiveUploads as guardHasActiveUploads } from '@/hooks/useUploadGuard';
import { hasActiveUploads as pipelineHasActiveUploads } from '@/uploads/uploadPipeline';
import { uploadManager } from '@/uploads/UploadManager';
import { LazyCommentsSheetV2 } from '@/features/comments-v2/LazyCommentsSheetV2';
import { TourHubOverviewSkeleton } from '@/components/skeletons/TourHubOverviewSkeleton';
import { readOverviewShape as readOriginalShape, TourOverviewShell as OriginalTourOverviewShell } from '@/features/tourhub/components/overview-v3/overviewShells';

const src = (p: string) => readFileSync(p, 'utf8');
const staticImportOf = (code: string, spec: string) =>
  new RegExp(`^import\\s+(?!type\\s)[^;]*?from\\s+['"][^'"]*${spec.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}[^'"]*['"]`, 'ms').test(code);

afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); h.sheet.mockClear(); });

describe('Brief 96 · launch weight without visible changes', () => {
  // The light build drops alternate-audio support (no AudioStreamController/AudioTrackController);
  // Cloudflare Stream serves audio as a separate EXT-X-MEDIA rendition, so the full hls.js is required.
  it('1 vite.config.ts does not alias hls.js to any light build', () => {
    const config = src('vite.config.ts');
    expect(config).not.toContain('hls.light');
    expect(config).toContain("'vendor-hls': ['hls.js']");
  });

  it('2 useUploadGuard has no static pipeline import and matches hasActiveUploads for zero and two jobs', () => {
    const guard = src('src/hooks/useUploadGuard.ts');
    expect(staticImportOf(guard, 'uploadPipeline')).toBe(false);
    expect(guard).toContain("void import('@/uploads/uploadPipeline')");
    const pending = vi.spyOn(uploadManager, 'getPendingJobs');
    pending.mockReturnValue([]);
    expect(guardHasActiveUploads()).toBe(false);
    expect(guardHasActiveUploads()).toBe(pipelineHasActiveUploads());
    pending.mockReturnValue([{ jobId: 'one' }, { jobId: 'two' }] as never);
    expect(guardHasActiveUploads()).toBe(true);
    expect(guardHasActiveUploads()).toBe(pipelineHasActiveUploads());
  });

  it('3 every listed caller uses the lazy sheet and it renders with identical props', async () => {
    const callers = [
      'src/components/topTen/TenRail.tsx',
      'src/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet.tsx',
      'src/components/feed/HomeRail.tsx',
      'src/features/tourhub/news/WireFeedSlide.tsx',
    ];
    for (const file of callers) {
      expect(staticImportOf(src(file), 'comments-v2/CommentsSheetV2'), file).toBe(false);
      expect(staticImportOf(src(file), 'comments-v2/LazyCommentsSheetV2'), file).toBe(true);
    }
    const onClose = vi.fn();
    render(React.createElement(LazyCommentsSheetV2, { isOpen: true, onClose, targetType: 'post', targetId: 'post-1', targetSecondaryId: 'secondary-1', initialCommentId: 'comment-1', autoFocusComposer: true, layer: 'stacked' }));
    expect(await screen.findByTestId('comments-sheet')).toBeTruthy();
    expect(h.sheet).toHaveBeenCalledWith(expect.objectContaining({ isOpen: true, onClose, targetType: 'post', targetId: 'post-1', targetSecondaryId: 'secondary-1', initialCommentId: 'comment-1', autoFocusComposer: true, layer: 'stacked' }));
  });

  it('4 the isolated skeleton exactly matches the original renderer for all and europe', () => {
    const original = (lens: string) => renderToStaticMarkup(React.createElement(OriginalTourOverviewShell, { shape: readOriginalShape(lens) }));
    const isolated = (lens: string) => renderToStaticMarkup(React.createElement(TourHubOverviewSkeleton, { lens }));
    expect(isolated('all')).toBe(original('all'));
    localStorage.setItem('tour-overview-shape:v5:europe', JSON.stringify({ at: Date.now(), chips: true, movers: true, boardRows: 2, fullLeaderboard: false, picks: null, leadersRows: 1, storyBand: false, alsoEvents: [], comingNext: null, comingMonths: [], rankingsRows: 1, climb: false, newsLead: false, newsPair: null, newsList: [] }));
    expect(isolated('europe')).toBe(original('europe'));
    const shell = src('src/components/skeletons/tourOverviewSkeletonShell.tsx');
    for (const forbidden of ['components/overview-v3/overviewShells', 'components/overview-v3/HybridOverviewShell', 'PageLoadGate', 'heroRoundPanel.css', 'alsoWeek.css', 'comingUp.css']) expect(shell).not.toContain(forbidden);
  });
});
