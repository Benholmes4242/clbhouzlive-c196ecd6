/** Brief 250: every badge in the liquid glass (A1, clear pill). The markup,
 *  the words and the sizes are unchanged; only the material moved. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { createInstance } from 'i18next';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import common from '@/locales/en/common.json';
import courses from '@/locales/en/courses.json';
import type { FeedPost } from '@/components/media-system/types/media';
import { STATUS_TIERS, isStatusTier } from '@/features/status/statusRules';

vi.mock('@/integrations/supabase/client', () => {
  const chain = () => {
    const c: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'order', 'limit', 'maybeSingle']) c[m] = () => c;
    c.in = () => Promise.resolve({ data: [{ course_id: 'c1', top100_lists: { slug: 'global', is_active: true } }], error: null });
    c.then = (f: (v: unknown) => unknown, r?: (e: unknown) => unknown) =>
      Promise.resolve({ data: [{ course_id: 'c1', top100_lists: { slug: 'global', is_active: true } }], error: null }).then(f, r);
    return c;
  };
  return { supabase: { from: () => chain(), rpc: () => Promise.resolve({ data: [], error: null }), auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } } };
});
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span /> }));
vi.mock('@/components/mentions/MentionText', () => ({ MentionText: ({ text }: { text: string }) => <>{text}</> }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: { coursesRated: 14, averageRating: 8.1, memberSince: null } }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: undefined }) }));
vi.mock('@/components/posts/useReviewMedia', () => ({ useReviewMedia: () => ({ data: [] }) }));
vi.mock('@/components/posts/useReviewPost', () => ({ useReviewPost: () => ({ data: undefined }) }));
vi.mock('@/hooks/useReviewFallback', () => ({ useReviewFallback: () => ({ data: null }) }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => ({ CommentsSheetV2: () => null }));
vi.mock('@/components/likes/LikesSheet', () => ({ LikesSheet: () => null }));

import { ProLabel } from '@/features/pro-verification/ProLabel';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { TopCoachPlate, TopCoachSquare } from '@/features/top-coach/TopCoachPlate';
import { ReviewPostCard } from '@/components/feed/ReviewPostCard';
import { FeedReviewTop100Provider } from '@/hooks/feed/useTop100CourseIds';
import { ReviewBottomSheet } from '@/components/posts/ReviewBottomSheet';

const read = (p: string) => readFileSync(p, 'utf8');
const GLASS = ['src/features/pro-verification/pro-label.css', 'src/features/honours/statusPlate.css', 'src/features/top-coach/topCoach.css', 'src/components/shared/glassTag.css'];

/* The app's own English wording, through the real provider. */
const i18n = createInstance();
void i18n.init({ lng: 'en', fallbackLng: 'en', ns: ['common', 'courses'], defaultNS: 'common', resources: { en: { common, courses } }, interpolation: { escapeValue: false }, initAsync: false });
function app(children: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider></I18nextProvider>;
}
const post = {
  id: 'p1', userId: 'u1', displayName: 'Member', createdAt: '2026-11-19T12:00:00Z', isReview: true,
  review: { reviewId: 'r1', courseId: 'c1', courseName: 'Camiral', courseRegion: 'Catalonia', courseSubCountry: 'Girona', courseCountry: 'Spain', rating: 8.5, reviewText: 'Review body', breakdown: { design: 8, conditions: 9, clubhouse: 8, facilities: 9 } },
} as FeedPost;

afterEach(() => cleanup());

describe('Brief 250: the badges keep their markup', () => {
  it('PRO: class names, data attributes and text are unchanged', () => {
    const { container, rerender } = render(<ProLabel />);
    const badge = container.firstElementChild!;
    expect(badge.tagName).toBe('SPAN');
    expect(badge.className).toBe('pro-label');
    expect(badge.getAttribute('data-kind')).toBe('pro');
    expect(badge.children).toHaveLength(1);
    expect(badge.firstElementChild!.className).toBe('pro-label-text');
    expect(badge.textContent).toBe('PRO');
    rerender(<ProLabel size="small" />);
    expect(container.firstElementChild!.getAttribute('data-size')).toBe('small');
    expect(container.firstElementChild!.textContent).toBe('PRO');
  });

  const tiers = [['top1', 'gold', '1%'], ['top5', 'silver', '5%']] as const;
  it('Top 10% is gone: it is not a status tier, so no plate is drawn for it', () => {
    expect(isStatusTier('top10')).toBe(false);
    expect(tiers.map((t) => t[0])).toEqual(STATUS_TIERS);
  });
  const sizes = ['small', 'large', 'big'] as const;
  it.each(tiers.flatMap((t) => sizes.map((s) => [...t, s] as const)))('status plate %s (%s, %s) at %s', (tier, kind, pct, size) => {
    const { container } = render(<StatusPlate tier={tier} size={size} />);
    const plate = container.firstElementChild!;
    expect(plate.className).toBe('st-plate');
    expect(plate.getAttribute('data-status-plate')).toBe(tier);
    expect(plate.getAttribute('data-kind')).toBe(kind);
    expect(plate.getAttribute('data-size')).toBe(size);
    expect(plate.hasAttribute('data-dim')).toBe(false);
    expect(plate.getAttribute('aria-hidden')).toBe('true');
    expect(plate.children).toHaveLength(1);
    expect(plate.firstElementChild!.className).toBe('st-foil');
    expect(plate.textContent).toBe(pct);
  });
  it('a tier not held keeps its dim marker', () => {
    const { container } = render(<StatusPlate tier="top5" size="large" dim />);
    expect(container.firstElementChild!.getAttribute('data-dim')).toBe('true');
  });

  it.each(['small', 'large'] as const)('Top coach plate at %s', (size) => {
    const { container } = render(<TopCoachPlate size={size} />);
    const plate = container.firstElementChild!;
    expect(plate.className).toBe('tc-plate');
    expect(plate.getAttribute('data-top-coach-plate')).toBe(size);
    expect(plate.getAttribute('data-size')).toBe(size);
    expect(plate.firstElementChild!.className).toBe('tc-foil');
    expect(plate.textContent).toBe('TOP COACH');
  });
  it('the squared Top coach mark', () => {
    const { container } = render(<TopCoachSquare />);
    const plate = container.firstElementChild!;
    expect(plate.className).toBe('tc-plate tc-sq');
    expect(plate.hasAttribute('data-top-coach-square')).toBe(true);
    expect(plate.firstElementChild!.className).toBe('tc-foil');
    expect(plate.firstElementChild!.innerHTML).toBe('TOP<br>COACH');
  });
});

describe('Brief 250: the review tags are glass tags', () => {
  it('a Top 100 review post shows REVIEW and TOP 100, each a glass tag with no inline style', async () => {
    const { container } = render(app(
      <FeedReviewTop100Provider posts={[post]}>
        <ReviewPostCard post={post} layout="mediaFirst" articleRef={() => {}} onProfile={vi.fn()} onReadReview={vi.fn()} onPrefetch={vi.fn()} onOpenCourse={vi.fn()}
          media={<img alt="media" />} footer={null} mediaFirstFooter={(block) => <div>{block}</div>} />
      </FeedReviewTop100Provider>,
    ));
    await waitFor(() => expect(container.querySelectorAll('[data-review-pill]')).toHaveLength(2));
    const tags = [...container.querySelectorAll('[data-review-pill]')];
    expect(tags.map((n) => n.getAttribute('data-review-pill'))).toEqual(['review', 'top100']);
    expect(tags.map((n) => n.textContent)).toEqual(['REVIEW', 'TOP 100']);
    for (const tag of tags) {
      expect(tag.className).toBe('glass-tag');
      expect(tag.hasAttribute('style')).toBe(false);
    }
    /* The wrapper keeps its own inline layout. */
    expect((container.querySelector('[data-review-header-pills]') as HTMLElement).style.gap).toBe('6px');
  });

  it('the review sheet\'s TOP 100 tag is a glass tag with no inline style', async () => {
    render(app(
      <ReviewBottomSheet isOpen onClose={() => {}} user={{ id: 'member', name: 'James Carter', username: 'james' }} courseId="c1" courseName="Swinley Forest Golf Club" courseCountry="England" rating={9.2} reviewId="review" resolvedReviewText="Text" resolvedMedia={[]} resolvedAggregate={{ avg_overall_score: 8.8, review_count: 23 }} onToggleReaction={() => {}} reactionCount={0} commentCount={0} />,
    ));
    await waitFor(() => expect(document.body.querySelector('[data-review-top100]')).not.toBeNull());
    const tag = document.body.querySelector('[data-review-top100]')!;
    expect(tag.className).toBe('glass-tag');
    expect(tag.hasAttribute('style')).toBe(false);
    expect(tag.textContent).toBe('TOP 100');
  });
});

describe('Brief 250: the glass stylesheets', () => {
  it.each(GLASS)('%s never moves or resizes: no transform, scale, transition or animation', (file) => {
    const css = read(file).replace(/text-transform/g, '');
    expect(css).not.toMatch(/transform/);
    expect(css).not.toContain('scale(');
    expect(css).not.toMatch(/transition|animation/);
    expect(css).not.toMatch(/:active/);
  });
  it('pro-label.css leaves ::after to the tap card\'s hit area', () => {
    expect(read(GLASS[0])).not.toContain('.pro-label::after');
    expect(read('src/features/member-badge/member-badge.css')).toContain('.pro-label[data-tappable]::after');
  });
  it('statusPlate.css still names neither the PRO label nor the member badge', () => {
    expect(read(GLASS[1])).not.toMatch(/pro-label|member-badge/);
  });
  it('every badge shares one material', () => {
    const material = '-webkit-backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06); backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06);';
    for (const [file, selector] of [[GLASS[0], '.pro-label {'], [GLASS[1], '.st-plate {'], [GLASS[2], '.tc-plate {'], [GLASS[3], '.glass-tag {']] as const) {
      const line = read(file).split('\n').find((l) => l.startsWith(selector))!;
      expect(line, file).toContain(material);
      expect(line, file).toMatch(/border-radius:(5\.4|6\.1)px; border:0;/);
      expect(line, file).toContain('--lg-t:255,255,255; --lg-tx:255,255,255; --lg-a:.03;');
    }
    expect(read(GLASS[2])).toContain('.tc-sq { width:40px; height:40px; border-radius:13px; padding:0; text-align:center; display:inline-grid; place-items:center; --lg-h:20px; }');
  });
  it('no file outside the tests and the honour medals keeps the old plate', () => {
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (path === join('src', 'test')) continue;
        if (statSync(path).isDirectory()) { walk(path); continue; }
        if (name === 'honours.css' || !/\.(tsx?|css|json|html|md)$/.test(name)) continue;
        const text = read(path);
        if (/#26272B/i.test(text) || text.includes('--member-badge')) hits.push(path);
      }
    };
    walk('src');
    expect(hits).toEqual([]);
  });
});
