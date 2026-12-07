/** BRIEF_WHATS_BEEN_PLAYED_V2 §1 — the hero's course_record fact uses the
 *  course list card's record row when the holder's gross matches. */
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const s = vi.hoisted(() => ({ fact: null as any, holders: new Map<string, any>() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreHero', () => ({ useExploreHero: () => ({ data: { course_id: 'course', course_name: 'Essex Links', location_primary: 'Britain & Ireland', location_secondary: 'Essex', hero_image_url: null, rating_avg: null, review_count: null, global_rank: null, why_ai: null, context_stats: null, filter_tier: null, list_rank: null, list_label: null }, isLoading: false }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreMood', () => ({ useExploreMood: () => ({ mood: 'all' }) }));
vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: s.fact }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/courses/useCourseRecordHolders', () => ({ useCourseRecordHolders: () => ({ map: s.holders, players: undefined, settled: true }) }));

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Essex', sub_country: 'England' }, error: null }) }) }) }) } }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 172 } }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: [...s.holders.values()].map(h => ({ user_id: h.holderId, user_display_name: h.holderName, user_photo_url: h.photoUrl, value: h.recordGross })) }) }));
import { CoursesPageHero } from '@/components/courses/CoursesPageHero';

const fact = (kind: string, gross: number | null) => ({ fact_kind: kind, rounds_tracked: 172, player_count: 8, record_gross: gross, record_holder: 'Alex', hole_no: 7, hole_par: 4, hole_over: 0.8, hole_plays: 40, avg_over_par: 6 });
const makeClient = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['courses-hero-place', 'course'], { country: 'England', region: 'Essex', sub_country: 'England' });
  return client;
};
const show = () => render(<QueryClientProvider client={makeClient()}><MemoryRouter><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
beforeEach(() => { s.holders = new Map([['course', { courseId: 'course', recordGross: 68, holderId: 'u1', holderName: 'Alex Turner', photoUrl: null }]]); });

describe('hero record row', () => {
  it('shows the list card row: face, COURSE RECORD, name and gross', () => {
    s.fact = fact('course_record', 68);
    const { container } = show();
    const row = container.querySelector('[data-hero-course-record]') as HTMLElement;
    expect(row.classList.contains('ov48-glass')).toBe(true);
    expect(row.querySelector('.ov48-glass-label')?.textContent).toBe('Course record');
    expect(row.querySelector('[data-record-names]')?.textContent).toBe('Alex Turner');
    expect(row.querySelector('[data-record-figure]')?.textContent).toBe('68Gross');
    expect(row.querySelector('.ov48-glass-sub')?.textContent).toBe('Lowest gross of 172 rounds');
  });
  it('hides the record glass when gross differs or holders are missing', () => {
    s.fact = fact('course_record', 70);
    const view = show();
    expect(view.container.querySelector('[data-hero-course-record]')).toBeNull();
    expect(view.container.querySelector('.lucide-crown')).toBeNull();
    expect(view.container.querySelector('[data-ct118-fact]')).toBeNull();
    s.fact = fact('course_record', 68); s.holders = new Map();
    const missing = show();
    expect(missing.container.querySelector('[data-hero-course-record]')).toBeNull();
    expect(missing.container.querySelector('.lucide-crown')).toBeNull();
    expect(missing.container.querySelector('[data-ct118-fact]')).toBeNull();
  });
  it('hardest hole uses HeroFactGlass, not the record glass', () => {
    s.fact = fact('hardest_hole', null);
    const view = show();
    expect(view.container.querySelector('[data-hero-course-record]')).toBeNull();
    expect(view.container.querySelector('.lucide-crown')).toBeNull();
    expect(view.container.querySelector('[data-ct118-fact="hardest_hole"]')).not.toBeNull();
  });
});
