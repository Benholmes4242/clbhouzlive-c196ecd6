/**
 * Brief 214: the Courses page hero title is the short course name only. The
 * Top 100 rank no longer sits in front of it ("#84 Moortown" -> "Moortown").
 */
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import english from '../../src/locales/en/courses.json';
import type { ExploreHeroRow } from '@/components/explore-tab-new/hooks/useExploreHero';

const state = vi.hoisted(() => ({ hero: null as ExploreHeroRow | null }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreHero', () => ({ useExploreHero: () => ({ data: state.hero, isLoading: false }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreMood', () => ({ useExploreMood: () => ({ mood: 'all' }) }));
vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: null }) }));
vi.mock('@/components/courses/useCourseRecordHolders', () => ({
  useCourseRecordHolders: () => ({ map: new Map(), players: undefined, settled: true }),
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Yorkshire', sub_country: 'England' }, error: null }) }) }) }) } }));
import { CoursesPageHero } from '@/components/courses/CoursesPageHero';

const language = createInstance();
void language.init({ lng: 'en', fallbackLng: 'en', initAsync: false, resources: { en: { courses: english } } });
const showHero = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['courses-hero-place', 'course'], { country: 'England', region: 'Yorkshire', sub_country: 'England' });
  return render(<QueryClientProvider client={client}><MemoryRouter><I18nextProvider i18n={language}><CoursesPageHero /></I18nextProvider></MemoryRouter></QueryClientProvider>);
};

beforeEach(() => {
  state.hero = {
    course_id: 'course', course_name: 'Moortown Golf Club', location_primary: 'England',
    location_secondary: 'Yorkshire', hero_image_url: null, rating_avg: null, review_count: null,
    global_rank: null, why_ai: 'A course blurb.', context_stats: null, filter_tier: null,
    list_rank: 84, list_label: 'Top 100',
  };
});

describe('Brief 214: the Courses hero title carries no Top 100 rank', () => {
  it('a ranked course shows the short name only: no rank element and no "#"', () => {
    showHero();
    const title = screen.getByRole('heading', { level: 1 });
    expect(title.textContent).toBe('Moortown');
    expect(title.querySelector('[data-ct118-rank]')).toBeNull();
    expect(document.querySelector('[data-ct118-rank]')).toBeNull();
    expect(title.textContent).not.toContain('#');
  });
  it('an unranked course shows the same short name', () => {
    if (!state.hero) throw new Error('Missing fixture');
    state.hero.list_rank = null;
    showHero();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Moortown');
  });
  it('the stylesheet has no rank rule left', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/components/courses/browse/coursesTab118.css'), 'utf8');
    expect(css).not.toContain('.ct118-hero-rank');
  });
});
