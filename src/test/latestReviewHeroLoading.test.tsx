import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const state = vi.hoisted(() => ({ settled: false }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreHero', () => ({ useExploreHero: () => ({ data: { course_id: 'c', course_name: 'Course' }, isLoading: false }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreMood', () => ({ useExploreMood: () => ({ mood: 'all' }) }));
vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: { fact_kind: 'course_record', record_gross: 69, record_holder: 'Member' } }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/courses/useCourseRecordHolders', () => ({ useCourseRecordHolders: () => ({ map: new Map([['c', { holderId: 'm', holderName: 'Member', recordGross: 69, photoUrl: null }]]), settled: state.settled }) }));

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Essex', sub_country: 'England' }, error: null }) }) }) }) } }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 172 } }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: state.settled ? [{ user_id: 'm', user_display_name: 'Member', user_photo_url: null, value: 69 }] : [] }) }));
import { CoursesPageHero } from '@/components/courses/CoursesPageHero';
const makeClient = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['courses-hero-place', 'c'], { country: 'England', region: 'Essex', sub_country: 'England' });
  return client;
};
afterEach(cleanup);
describe('Latest reviews hero record waiting', () => {
  it('shows only the record-shaped placeholder until settled, even with cached matching data', () => {
    state.settled = false;
    const client = makeClient();
    const { container, rerender } = render(<QueryClientProvider client={client}><MemoryRouter><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
    expect(container.querySelector('.ov48-glass')).toBeNull();
    expect(container.querySelector('[data-hero-course-record]')).toBeNull();
    expect(container.querySelector('.lucide-crown')).toBeNull();
    state.settled = true;
    rerender(<QueryClientProvider client={client}><MemoryRouter key="settled"><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
    expect(container.querySelector('[data-hero-record-loading]')).toBeNull();
    expect(container.querySelector('[data-hero-course-record]')).not.toBeNull();
  });
});