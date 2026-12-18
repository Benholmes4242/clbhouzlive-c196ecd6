import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  stories: [] as any[],
  tournament: null as Record<string, unknown> | null,
  board: [] as any[],
  search: { active: false, settled: false, debounced: '', results: [] as any[] },
}));

vi.mock('@/features/tourhub/news/useTourStories', async original => ({
  ...await original<typeof import('@/features/tourhub/news/useTourStories')>(),
  useTourStories: () => ({ stories: h.stories, isLoading: false }),
}));
vi.mock('@/features/stories/useStoryEngagement', () => ({
  useStoryEngagement: () => ({ engagementFor: () => ({ likeCount: 0, commentCount: 0 }) }),
}));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set<string>() }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => false }));
vi.mock('@/features/tourhub/hooks/useTourLensFromPicker', () => ({ useTourLensFromPicker: () => {} }));
vi.mock('@/features/tourhub/hooks/useTourSelection', () => ({ readStoredTour: () => null }));
vi.mock('@/features/tourhub/overview/sections/useOverviewNewsData', () => ({ useOverviewNewsData: () => new Map() }));
vi.mock('@/features/tourhub/news/newsPageData', () => ({
  useNewsEventNames: () => ({ data: new Map() }),
  useNewsSearch: () => h.search,
  useNewsEventBoard: () => ({ data: h.board, isPending: false }),
}));
vi.mock('@/features/tourhub/hooks/useTourHubData', async original => ({
  ...await original<typeof import('@/features/tourhub/hooks/useTourHubData')>(),
  useTourTournament: () => ({ data: h.tournament, isPending: false }),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));

import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { NewsTab } from '@/features/tourhub/news/NewsTab';
import { StoryArticle } from '@/features/tourhub/news/StoryPage';
import type { TourStory } from '@/features/tourhub/news/useTourStories';

const source = (path: string) => readFileSync(resolve(__dirname, '..', path), 'utf8');
const frameSource = () => source('features/tourhub/components/overview-v3/HybridPhotoFrame.tsx');
const cssSource = () => source('styles/tour-overview-hybrid.css').replace(/\s+/g, ' ');
const props = { title: 'Story', kicker: 'Kicker', image: 'https://x.test/photo.jpg', stateKey: 'news-lead' };

function story(extra: Partial<TourStory> = {}): TourStory {
  return {
    id: 'story', slug: 'story', headline: 'Headline', kicker: 'Kicker', standfirst: 'Standfirst',
    body_blocks: [], image_url: '/photo.jpg', image_credit: null, tour_slug: 'pga',
    tournament_id: null, published_at: '2026-11-30T12:00:00', ...extra,
  };
}

const completedEvent = () => ({
  id: 'event', name: 'Event', status: 'closed', current_round: 4,
  start_date: '2026-11-26', end_date: '2026-11-29', tour_code: 'pga',
  winner_id: 'sr-winner', event_type: 'stroke', venue_par: 72,
});
const completedBoard = () => [{
  id: 'winner', position: 1, position_tied: false, score: -16, today: 0,
  today_round: 4, thru: 18, round_4: 0,
  player: { id: 'winner', sr_id: 'sr-winner', full_name: 'Player One', country: 'GB' },
}];

function mountStory(value: TourStory) {
  return render(<MemoryRouter><StoryArticle story={value} hybrid /></MemoryRouter>);
}

beforeEach(() => {
  cleanup();
  localStorage.clear();
  h.stories = [story()];
  h.tournament = null;
  h.board = [];
  h.search = { active: false, settled: false, debounced: '', results: [] };
});

describe('Brief 68 Tour News stacked photography', () => {
  it('stacked renders one in-flow photo before its content, without a fade over it', () => {
    const view = render(<HybridPhotoFrame {...props} layout="stacked" />);
    const band = view.container.querySelector('[data-overview-photo-band]') as HTMLElement;
    const image = band.querySelector('[data-photo-stacked]') as HTMLImageElement;
    const content = band.querySelector('[data-overview-photo-text]');
    expect(band.classList.contains('ov48-photo--stacked')).toBe(true);
    expect(band.querySelectorAll('[data-photo-stacked]')).toHaveLength(1);
    expect(band.querySelector('[data-photo-band-fade]')).toBeNull();
    expect(image.parentElement).toBe(band);
    expect(image.nextElementSibling).toBe(content);
    expect(cssSource()).toContain('.ov48-photo-stacked { display:block; width:100%; aspect-ratio:16 / 10; height:auto; object-fit:cover; object-position:50% 30%; }');
    expect(frameSource()).toContain('style={stacked ? { paddingTop: CHROME_CLEARANCE, paddingBottom: HERO_CONTENT_BOTTOM } : heroBandSpacing()}');
  });

  it('an image error unmounts the stacked photo and keeps the story text', () => {
    const view = render(<HybridPhotoFrame {...props} layout="stacked" />);
    const image = view.container.querySelector('[data-photo-stacked]');
    expect(image).not.toBeNull();
    if (image) fireEvent.error(image);
    expect(view.container.querySelector('[data-photo-stacked]')).toBeNull();
    expect(view.container.querySelector('h1')).not.toBeNull();
  });

  it('no image renders no img and keeps the h1', () => {
    const view = render(<HybridPhotoFrame {...props} image={null} layout="stacked" />);
    expect(view.container.querySelector('img')).toBeNull();
    expect(view.container.querySelector('h1')).not.toBeNull();
  });

  it('stacked ignores a backdrop', () => {
    const view = render(<HybridPhotoFrame {...props} image={null} layout="stacked" backdrop={<div data-stacked-backdrop />} />);
    expect(view.container.querySelector('[data-stacked-backdrop], [data-photo-backdrop-slot]')).toBeNull();
    expect(view.container.querySelector('[data-photo-band-fade]')).not.toBeNull();
  });

  it('the default overlay output is unchanged', () => {
    const view = render(<HybridPhotoFrame {...props} />);
    const band = view.container.querySelector('[data-overview-photo-band]') as HTMLElement;
    expect(band.className).toBe('ov48-photo');
    expect(band.querySelectorAll('img')).toHaveLength(1);
    expect(band.querySelector('img')?.className).toBe('ov48-photo-image');
    expect(band.querySelector('img')?.getAttribute('style')).toBeNull();
    expect(band.querySelector('[data-photo-band-fade]')).not.toBeNull();
    expect(band.querySelector('[data-photo-stacked]')).toBeNull();
  });

  it('the NewsTab lead uses stacked photography with no clear-photo layers', () => {
    const view = render(<MemoryRouter><NewsTab islands immersiveHero={false} /></MemoryRouter>);
    const band = view.container.querySelector('[data-overview-photo-state="news-lead"]');
    expect(band?.querySelector('[data-photo-stacked]')).not.toBeNull();
    expect(band?.querySelector('[data-photo-clear], [data-photo-backdrop]')).toBeNull();
  });

  it('an event story orders photo, kicker, h1, facts and event glass, with an inert band', () => {
    h.tournament = completedEvent();
    h.board = completedBoard();
    const view = mountStory(story({ tournament_id: 'event' }));
    const band = view.container.querySelector('[data-overview-photo-state="story"]') as HTMLElement;
    const ordered = [
      band.querySelector('[data-photo-stacked]'),
      band.querySelector('[data-overview-photo-kicker-row]'),
      band.querySelector('h1'),
      band.querySelector('[data-hybrid-photo-facts]'),
      band.querySelector('[data-news-event-glass="story"]'),
    ];
    expect(ordered.every(Boolean)).toBe(true);
    for (let index = 0; index < ordered.length - 1; index += 1) {
      expect(ordered[index]!.compareDocumentPosition(ordered[index + 1]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(band.getAttribute('role')).toBeNull();
  });

  it('a no-event story has three content children ending in two-part facts', () => {
    const view = mountStory(story({ image_credit: null }));
    const content = view.container.querySelector('.ov48-photo-content');
    expect(content?.children).toHaveLength(3);
    expect(content?.lastElementChild?.hasAttribute('data-hybrid-photo-facts')).toBe(true);
    expect(content?.lastElementChild?.textContent?.split(' · ')).toHaveLength(2);
    expect(view.container.querySelector('[data-news-event-glass]')).toBeNull();
  });

  it('clearIslands is gone from the shared frame and stylesheet', () => {
    expect(frameSource()).not.toContain('clearIslands');
    expect(cssSource()).not.toContain('clearIslands');
  });
});
