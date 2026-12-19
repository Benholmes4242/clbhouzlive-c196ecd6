/** Brief 70: Top 10 cards fill the photo slot with the owner's own media when TenRail opts in. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { TenBlockData, TenCourse } from '@/components/topTen/topTenModel';
const h = vi.hoisted(() => ({ autoplay: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/features/explore-magazine/watch/videoUnit', () => ({ AutoplayLayer: (p: { hlsUrl: string | null; poster: string | null }) => { h.autoplay(p); return <span data-autoplay={p.hlsUrl ?? ''} data-poster={p.poster ?? ''} />; } }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => ({ CommentsSheetV2: () => null }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' }, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(() => Promise.resolve({ data: null, error: null })) } }));
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProMemberName: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
import { TenRailCard } from '@/components/topTen/TenRailCard';
import { TenRail } from '@/components/topTen/TenRail';
import { generateStreamHlsUrl, generateStreamThumbnailUrl } from '@/config/cloudflareStream';

afterEach(() => { cleanup(); h.autoplay.mockClear(); });
const STOCK = 'https://stock.example/course.jpg';
const base = { rank: 1, courseId: 'c1', name: 'Course 1', imageUrl: STOCK, place: 'Kent', figures: [{ label: 'Golfers', value: '8.8' }], ariaLabel: '#1 Course 1', onClick: () => {} };
const imgs = (c: HTMLElement) => Array.from(c.querySelectorAll('img')).map(i => i.getAttribute('src'));
const Loc = () => <i data-path={useLocation().pathname} />;
const mount = (node: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={['/profile/ben']}>{node}<Loc /></MemoryRouter></QueryClientProvider>);
const course = (i: number, owner_media: TenCourse['owner_media']): TenCourse => ({ position: i, course_id: `c${i}`, name: `Course ${i}`, region: 'Kent', sub_country: 'England', country: 'GB', thumbnail_image: `${STOCK}?${i}`, is_pinned: false, member_score: 9, golfers_score: 8.8, golfers_count: 20, viewer_score: null, chart_rank: null, in_tens: 1, comment_count: 0, owner_media });
const block = (courses: TenCourse[]): TenBlockData => ({ owner: { user_id: 'owner', display_name: 'Ben', first_name: 'Ben', username: 'ben', avatar_url: null, is_pro: false, pronoun: 'his' }, count: courses.length, is_owner: true, played_count: null, shared_line: null, on_chart_count: 0, courses } as unknown as TenBlockData);

describe('Brief 70 owner media on Top 10 cards', () => {
  it('without media the card is unchanged', () => {
    const a = render(<TenRailCard {...base} />).container.innerHTML; cleanup();
    const b = render(<TenRailCard {...base} media={null} />).container.innerHTML;
    expect(b).toBe(a);
    expect(a).toContain(STOCK);
    expect(a).not.toContain('data-autoplay');
  });
  it('an image draws its url and falls back to stock on error', () => {
    const { container } = render(<TenRailCard {...base} media={{ type: 'image', url: 'https://own.example/p.jpg', poster: null, stream_id: null }} />);
    expect(imgs(container)).toEqual(['https://own.example/p.jpg']);
    fireEvent.error(container.querySelector('img')!);
    expect(imgs(container)).toEqual([STOCK]);
  });
  it('a video draws its poster with AutoplayLayer on the stream HLS url', () => {
    const { container } = render(<TenRailCard {...base} media={{ type: 'video', url: 'x', poster: 'https://own.example/poster.jpg', stream_id: 'abc' }} />);
    expect(imgs(container)).toEqual(['https://own.example/poster.jpg']);
    expect(h.autoplay).toHaveBeenLastCalledWith({ hlsUrl: generateStreamHlsUrl('abc'), poster: 'https://own.example/poster.jpg' });
    const layer = container.querySelector('[data-ten-owner-video]') as HTMLElement;
    expect(layer.style.pointerEvents).toBe('none');
    expect(layer.compareDocumentPosition(container.querySelector('.clb-ten-fade')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('a video without a poster draws the stream thumbnail', () => {
    const { container } = render(<TenRailCard {...base} media={{ type: 'video', url: 'x', poster: null, stream_id: 'abc' }} />);
    expect(imgs(container)).toEqual([generateStreamThumbnailUrl('abc')]);
    expect(h.autoplay).toHaveBeenLastCalledWith({ hlsUrl: generateStreamHlsUrl('abc'), poster: generateStreamThumbnailUrl('abc') });
  });
  it('a tap on a video card opens the band and does not navigate', () => {
    const { container } = mount(<TenRail block={block([course(1, { type: 'video', url: 'x', poster: 'p.jpg', stream_id: 'abc' }), course(2, null)])} signedIn hintText="Swipe" />);
    const card = container.querySelector('[data-ten-rail-rank="1"]')!;
    fireEvent.click(card);
    expect(card.getAttribute('data-selected')).toBe('true');
    expect(container.querySelector('[data-path]')!.getAttribute('data-path')).toBe('/profile/ben');
  });
  it('TenRail passes owner_media through and null keeps stock', () => {
    const { container } = mount(<TenRail block={block([course(1, { type: 'image', url: 'https://own.example/1.jpg', poster: null, stream_id: null }), course(2, null)])} signedIn hintText="Swipe" />);
    expect(imgs(container.querySelector('[data-ten-rail-rank="1"]') as HTMLElement)).toEqual(['https://own.example/1.jpg']);
    expect(imgs(container.querySelector('[data-ten-rail-rank="2"]') as HTMLElement)).toEqual([`${STOCK}?2`]);
  });
  it('the Courses chart card passes no media', () => {
    const src = readFileSync('src/components/courses/browse/ClbhouzTenSection.tsx', 'utf8');
    expect(src).not.toContain('<TenRailCard');
    expect(src).not.toMatch(/media=/);
  });
});
