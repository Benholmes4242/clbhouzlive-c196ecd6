/** Brief 142 — signed-off plain media-first review scores. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { FeedPost } from '@/components/media-system/types/media';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span /> }));
vi.mock('@/components/mentions/MentionText', () => ({ MentionText: ({ text }: { text: string }) => <>{text}</> }));

import { ReviewScoreRow, type ReviewScoreBreakdown } from '@/components/shared/ReviewScoreRow';
import { ReviewPostCard } from '@/components/feed/ReviewPostCard';

const full = { design: 9, condition: 8.5, clubhouse: 7.8, facilities: 9.5 };
const empty = { design: null, condition: null, clubhouse: null, facilities: null };
function row(overall: number | null = 8.7, breakdown: ReviewScoreBreakdown = full) {
  return render(<ReviewScoreRow variant="feed" overall={overall} breakdown={breakdown} />);
}
function element(container: HTMLElement, selector: string) {
  const el = container.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}
afterEach(cleanup);

describe('Brief 142 feed score row', () => {
  it('(a) orders overall, divider and the four breakdowns', () => {
    const { container } = row();
    expect([...element(container, '[data-review-score-row]').children].map(el => el.getAttribute('data-score-cell') ?? (el.hasAttribute('data-score-divider') ? 'divider' : null))).toEqual(['overall', 'divider', 'design', 'condition', 'clubhouse', 'facilities']);
  });
  it('(b) has the container marker and no box material or padding', () => {
    const { container } = row();
    const el = element(container, '[data-review-score-container][data-variant="feed"]');
    expect([el.style.background, el.style.border, el.style.borderRadius, el.style.padding, el.style.getPropertyValue('backdrop-filter')]).toEqual(['', '', '', '', '']);
    expect([el.style.display, el.style.alignItems, el.style.justifyContent, el.style.flexWrap, el.style.minWidth, el.style.columnGap]).toEqual(['flex', 'stretch', 'flex-start', 'nowrap', '0', '']);
  });
  it('(c) uses equal 17px white figures and the signed-off labels', () => {
    const { container } = row();
    const figures = container.querySelectorAll<HTMLElement>('[data-score-figure]');
    const labels = container.querySelectorAll<HTMLElement>('[data-score-label]');
    expect(figures).toHaveLength(5); expect(labels).toHaveLength(5);
    for (const el of figures) expect([el.style.fontSize, el.style.fontWeight, el.style.lineHeight, el.style.color, el.style.fontVariantNumeric]).toEqual(['17px', '700', '1', 'rgb(255, 255, 255)', 'tabular-nums lining-nums']);
    for (const el of labels) expect([el.style.marginTop, el.style.fontSize, el.style.fontWeight, el.style.letterSpacing, el.style.textTransform, el.style.color, el.style.whiteSpace]).toEqual(['5px', '8.5px', '700', '0.08em', 'uppercase', 'rgba(248, 250, 252, 0.55)', 'nowrap']);
  });
  it('(d) centres every cell without stretching', () => {
    const { container } = row();
    const cells = container.querySelectorAll<HTMLElement>('[data-score-cell]');
    expect(cells).toHaveLength(5);
    for (const el of cells) expect([el.style.display, el.style.flexDirection, el.style.alignItems, el.style.textAlign, el.style.flex]).toEqual(['flex', 'column', 'center', 'center', '0 0 auto']);
  });
  it('(e) has a 1px divider only with both overall and breakdowns', () => {
    for (const [overall, breakdown, count] of [[8.7, empty, 0], [null, full, 0], [8.7, { ...empty, design: 9 }, 1]] as const) {
      const { container, unmount } = row(overall, breakdown);
      expect(container.querySelectorAll('[data-score-divider]')).toHaveLength(count);
      if (count) {
        const divider = element(container, '[data-score-divider]');
        expect([divider.tagName, divider.style.width, divider.style.alignSelf, divider.style.background]).toEqual(['I', '1px', 'stretch', 'rgba(255, 255, 255, 0.12)']);
        expect(divider).toHaveAttribute('aria-hidden', 'true');
      }
      unmount();
    }
  });
  it('(f) drops null breakdowns and renders nothing when all values are null', () => {
    const { container, rerender } = row(8.7, { ...empty, design: 9 });
    expect([...container.querySelectorAll('[data-score-cell]')].map(el => el.getAttribute('data-score-cell'))).toEqual(['overall', 'design']);
    rerender(<ReviewScoreRow variant="feed" overall={null} breakdown={empty} />);
    expect(container.firstChild).toBeNull();
  });
  it('(g) media-first review cards use the feed row below media, without any tile', () => {
    const post = { id: 'p142', userId: 'u142', displayName: 'Member', createdAt: '2026-12-10T08:00:00Z', isReview: true, review: { reviewId: 'r142', courseId: 'c142', courseName: 'Monte Rei', rating: 8.7, breakdown: { design: 9, conditions: 8.5, clubhouse: 7.8, facilities: 9.5 } } } as FeedPost;
    const { container } = render(<MemoryRouter><ReviewPostCard post={post} layout="mediaFirst" articleRef={() => {}} onProfile={vi.fn()} onReadReview={vi.fn()} onPrefetch={vi.fn()} media={<img alt="Course" />} footer={null} /></MemoryRouter>);
    const el = element(container, '[data-review-grid-scores] [data-review-score-row][data-variant="feed"]');
    expect(el.style.marginTop).toBe('10px');
    expect(container.querySelector('[data-score-tile]')).toBeNull();
    expect(container.querySelector('[data-review-media] [data-review-score-row]')).toBeNull();
  });
  it('(h) has all three responsive gap rules and no tile rules', () => {
    const css = readFileSync('src/components/feed/feed-media-chrome.css', 'utf8');
    expect(css).toContain('[data-review-score-row][data-variant="feed"]{column-gap:16px}');
    expect(css).toContain('@media (max-width:389.98px){[data-review-score-row][data-variant="feed"]{column-gap:10px}}');
    expect(css).toContain('@media (max-width:339.98px){[data-review-score-row][data-variant="feed"]{column-gap:6px}}');
    expect(css).not.toContain('[data-score-tile]');
  });
});