/** Brief 137 — every member-facing sheet paints the pure-black sheet canon. Structure only. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
import { BottomSheet } from '@/components/ui/BottomSheet';
import ComposerSheet from '@/features/post-v2/components/BottomSheet';
import { SHEET_CANVAS, SHEET_CARD, SHEET_EDGE, PAGE_CANVAS, SHEET_SURFACE, MEMBER_PANEL } from '@/lib/tokens/surfaces';

const src = (p: string) => readFileSync(p, 'utf8');
const rgb = (c: string) => { const d = document.createElement('div'); d.style.background = c; document.body.appendChild(d); const v = getComputedStyle(d).backgroundColor; d.remove(); return v; };

describe('Brief 137 tokens', () => {
  it('SHEET_CANVAS is the page canvas and the card is #1B1B20', () => {
    expect(SHEET_CANVAS).toBe(PAGE_CANVAS);
    expect(SHEET_CANVAS).toBe('#0A0A0C');
    expect(SHEET_CARD).toBe('#1B1B20');
  });
  it('the old shared tokens keep their values for non-sheet users', () => {
    expect(SHEET_SURFACE).toBe('#16161A');
    expect(MEMBER_PANEL).toBe('#16161A');
  });
});

describe('Brief 137 primitives paint SHEET_CANVAS with the top edge', () => {
  it.each(['canon', 'panel'] as const)('shared BottomSheet, %s variant', (surface) => {
    render(<BottomSheet open onClose={vi.fn()} surface={surface}><p>body</p></BottomSheet>);
    const sheet = document.querySelector<HTMLElement>('[data-sheet-canon]');
    expect(sheet).not.toBeNull();
    expect(sheet!.style.background).toBe(rgb(SHEET_CANVAS));
    expect(sheet!.style.borderTop).toContain('1px solid');
    cleanup();
  });
  it('composer BottomSheet', () => {
    render(<ComposerSheet open onClose={vi.fn()}><p>body</p></ComposerSheet>);
    const sheet = document.querySelector<HTMLElement>('[data-sheet-canon]');
    expect(sheet).not.toBeNull();
    expect(sheet!.style.background).toBe(rgb(SHEET_CANVAS));
    expect(sheet!.style.borderTop).toContain('1px solid');
    cleanup();
  });
  it('Radix Sheet, Vaul Drawer, GamSheet and the business-create sheet', () => {
    const radix = src('src/components/ui/sheet.tsx');
    expect(radix).toContain('bg-[#0A0A0C]');
    expect(radix).toContain('border-white/[.08]');
    expect(radix).not.toMatch(/sheetVariants = cva\(\s*"[^"]*bg-card/);
    expect(src('src/components/ui/drawer.tsx')).toMatch(/background: '#0A0A0C',\s*borderTop: '1px solid rgba\(255,255,255,\.08\)'/);
    expect(src('src/components/profile/handicap/gam/_shared/GamSheet.tsx')).toContain('surface = SHEET_CANVAS,');
    expect(src('src/features/business-create/business-create.css')).toContain('.bizc-sheet{position:fixed;left:0;right:0;bottom:0;z-index:61;background:#0A0A0C;border-top:1px solid rgba(255,255,255,.08);');
    expect(SHEET_EDGE).toBe('rgba(255,255,255,.08)');
  });
});

describe('Brief 137 hand-built sheets paint SHEET_CANVAS', () => {
  const handBuilt: Array<[string, string]> = [
    ['src/features/comments-v2/CommentsSheetV2.tsx', 'const CANVAS = SHEET_CANVAS;'],
    ['src/features/comments-v2/components/CommentComposer.tsx', 'background: SHEET_CANVAS,'],
    ['src/features/comments-v2/components/CommentActionSheetV2.tsx', 'background: SHEET_CANVAS,'],
    ['src/features/comments-v2/components/ReportCommentSheetV2.tsx', 'background: SHEET_CANVAS,'],
    ['src/components/courses/CourseSearchSheet.tsx', 'backgroundColor: SHEET_CANVAS,'],
    ['src/components/clubhouse/MoreOptionsDrawer.tsx', 'background: SHEET_CANVAS,'],
    ['src/components/profile/GenderPromptSheet.tsx', "background: '#0A0A0C',"],
    ['src/components/profile/edit-v2/VisibilityDropdown.tsx', 'bg-[#0A0A0C] border-t border-white/[.08] rounded-t-2xl'],
    ['src/features/tourhub/components/TourSideMenu.tsx', 'background: SHEET_CANVAS,'],
    ['src/features/pro-verification/pro-verification.css', '.pds-sheet{position:relative;background:#0A0A0C;'],
    ['src/styles/review-wizard130.css', 'background:#0A0A0C'],
    ['src/components/courses/course-detail/CourseWebsiteSheet.tsx', 'const BG = SHEET_CANVAS;'],
  ];
  it.each(handBuilt)('%s', (file, marker) => { expect(src(file)).toContain(marker); });
  it('the three ruled odd surfaces paint the canvas without !important overrides', () => {
    expect(src('src/styles/tour-holes-hybrid.css')).not.toContain('--tour-holes-surface');
    expect(src('src/styles/tour-holes-hybrid.css')).toMatch(/\.tv57e-sheet \{ overflow:hidden; \}/);
    expect(src('src/features/video-details/video-viewer.css')).toContain('.video-about-surface{background:#0A0A0C!important;');
    expect(src('src/index.css')).toContain('--pro-controls-sheet: #0A0A0C;');
  });
});

describe('Brief 137 no old sheet surface inside an approved sheet file', () => {
  const files = [
    'src/components/ui/BottomSheet.tsx', 'src/features/post-v2/components/BottomSheet.tsx',
    'src/features/comments-v2/CommentsSheetV2.tsx', 'src/features/comments-v2/components/CommentActionSheetV2.tsx', 'src/features/comments-v2/components/ReportCommentSheetV2.tsx',
    'src/components/courses/CourseSearchSheet.tsx', 'src/components/clubhouse/MoreOptionsDrawer.tsx', 'src/components/profile/GenderPromptSheet.tsx',
    'src/features/tourhub/components/TourSideMenu.tsx', 'src/components/courses/course-detail/CourseWebsiteSheet.tsx',
    'src/components/courses/course-detail/ClaimCourseSheet.tsx', 'src/features/tourhub/tournament-v2/sections/FullBoardSheet.tsx',
    'src/pages/messaging-v2/NewConversationSheet.tsx', 'src/features/profile-sheet-v2/components/YourCourseAnalyticsSheet.tsx',
    'src/components/post/scheduled/ScheduledPostsList.tsx', 'src/features/post-v2/components/ScheduledPostsSheetV2.tsx',
    'src/components/feed/CourseStatsSheet.tsx', 'src/components/profile/courses/BreakdownsPickerSheet.tsx',
    'src/components/shared/ExternalLinkSheet.tsx', 'src/components/manage/overlays/DeleteAccountConfirmSheet.tsx',
    'src/features/activity-v2/components/ActivityActionsSheet.tsx', 'src/components/settings/sheets/DisconnectConfirmSheet.tsx',
    'src/features/home-club/HomeClubPickerSheet.tsx', 'src/components/business/BusinessTeamTab.tsx', 'src/components/friend-sheet/parts/_shared/tokens.ts',
  ];
  /** Listed with a reason: the shared BottomSheet re-exports SHEET_SURFACE for existing importers only. */
  const allowed: Record<string, string[]> = { 'src/components/ui/BottomSheet.tsx': ['SHEET_SURFACE'] };
  it.each(files)('%s', (file) => {
    const code = src(file).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    for (const token of ['#16161A', 'SHEET_SURFACE', 'MEMBER_PANEL', 'bg-card']) {
      if (allowed[file]?.includes(token)) continue;
      expect(code.toUpperCase().includes(token.toUpperCase()), `${file} contains ${token}`).toBe(false);
    }
  });
});
