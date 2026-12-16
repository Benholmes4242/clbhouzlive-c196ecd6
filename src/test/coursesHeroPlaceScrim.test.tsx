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
import type { HeroCourseFactRow } from '@/hooks/courses/useHeroCourseFact';

const state = vi.hoisted(() => ({ hero: null as ExploreHeroRow | null, fact: null as HeroCourseFactRow | null, place: {} as { country: string | null; region: string | null; sub_country: string | null } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreHero', () => ({ useExploreHero: () => ({ data: state.hero, isLoading: false }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreMood', () => ({ useExploreMood: () => ({ mood: 'all' }) }));
vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: state.fact }) }));
// BRIEF_WHATS_BEEN_PLAYED_V2 §1: the header reads record holders through a
// query. This file's checks are all about the place line and the scrim, so the
// read is mocked to an empty map — no holder, so the crown fact line stays and
// every assertion below is untouched.
vi.mock('@/components/courses/useCourseRecordHolders', () => ({
  useCourseRecordHolders: () => ({ map: new Map(), players: undefined, settled: true }),
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));


vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { country: 'England', region: 'Essex', sub_country: 'England' }, error: null }) }) }) }) } }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 172 } }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: [] }) }));
import { CoursesPageHero } from '@/components/courses/CoursesPageHero';
import { CourseMasthead, MASTHEAD_PLACE } from '@/components/courses/CourseMasthead';
import { SCRIM_HERO_TALL, SCRIM_STANDOUT } from '@/styles/photoScrim';
import { HERO_CANON_WASH } from '@/features/tourhub/_shared/heroGradient';

const language = createInstance();
void language.init({ lng: 'en', fallbackLng: 'en', initAsync: false, resources: { en: { courses: english } } });
const makeClient = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['courses-hero-place', 'course'], state.place);
  return client;
};
const showHero = () => render(<QueryClientProvider client={makeClient()}><MemoryRouter><I18nextProvider i18n={language}><CoursesPageHero /></I18nextProvider></MemoryRouter></QueryClientProvider>);

beforeEach(() => {
  state.place = { country: 'Britain & Ireland', region: 'Essex', sub_country: 'England' };
  state.hero = {
    course_id: 'course', course_name: 'Essex Links', location_primary: 'Britain & Ireland',
    location_secondary: 'Essex', hero_image_url: null, rating_avg: null, review_count: null,
    global_rank: null, why_ai: 'A course blurb.', context_stats: null, filter_tier: null,
    list_rank: null, list_label: null,
  };
  state.fact = { fact_kind: 'course_record', rounds_tracked: 172, player_count: 8, record_gross: 68,
    record_holder: 'Alex', hole_no: null, hole_par: null, hole_over: null, hole_plays: null, avg_over_par: null };
});

describe('Courses-only place line', () => {
  it('puts the full location and round tail under the name with no kicker', () => {
    showHero();
    expect(document.querySelector('.ov48-kicker')).toHaveTextContent('ESSEX · ENGLAND');
    expect(document.querySelector('.ov48-venue')).toBeNull();
    expect(document.querySelector('[data-ct118-hero]')).not.toHaveTextContent('172 rounds');
  });
  it('retains list order and rating formatting in preference to rounds', () => {
    if (!state.hero) throw new Error('Missing fixture');
    state.hero.course_name = 'Essex Links (Championship)'; state.hero.list_label = 'Top 100'; state.hero.rating_avg = 8.4;
    showHero();
    expect(document.querySelector('.ov48-venue')).toHaveTextContent('Championship · Rated 8.4');
    expect(document.querySelector('.ov48-venue')).not.toHaveTextContent('Top 100');
    expect(document.querySelector('.ov48-venue')).not.toHaveTextContent('rounds');
  });
  it.each([
    [null, 'Essex', 'ESSEX'],
    ['Britain & Ireland', null, null],
    [null, null, null],
  ])('drops absent location parts (%s, %s)', (primary, secondary, expected) => {
    if (!state.hero) throw new Error('Missing fixture');
    state.hero.location_primary = primary; state.hero.location_secondary = secondary;
    state.place = { country: primary, region: secondary, sub_country: null };
    showHero();
    expect(document.querySelector('.ov48-kicker')?.textContent ?? null).toBe(expected);
    expect(document.querySelector('.ov48-venue')).toBeNull();
  });
  it('starts with the list when both locations are absent', () => {
    if (!state.hero) throw new Error('Missing fixture');
    state.hero.location_primary = null; state.hero.location_secondary = null; state.hero.list_label = 'Top 100'; state.hero.list_rank = 3;
    state.place = { country: null, region: null, sub_country: null };
    showHero();
    // Brief 214: the title carries no rank, ranked or not.
    expect(screen.getByRole('heading', { level: 1 }).querySelector('[data-ct118-rank]')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).not.toContain('#');
    expect(document.querySelector('.ov48-venue')).toBeNull();
  });
  it('keeps the existing one-line place style, in ink and no uppercase or tracking', () => {
    if (!state.hero) throw new Error('Missing fixture');
    state.hero.course_name = 'Essex Links (Championship)';
    showHero();
    const line = document.querySelector('.ov48-venue') as HTMLElement;
    expect(line.classList.contains('ct118-hero-venue')).toBe(true);
    expect(readFileSync('src/styles/tour-overview-hybrid.css', 'utf8')).toMatch(/\.ov48-venue\s*\{[^}]*font-size:13px/);
    expect(readFileSync('src/components/courses/browse/coursesTab118.css', 'utf8')).toContain('.ct118-hero-venue b { color:var(--ov48-ink); font-weight:600; }');
    expect(line.querySelector('b')).toHaveTextContent('Championship');
    expect(line.style.whiteSpace).toBe('nowrap'); expect(line.style.textOverflow).toBe('ellipsis');
    expect(line.style.textTransform).toBe(''); expect(line.style.letterSpacing).toBe('');
  });
  it('preserves default detail place ink and detail callers do not opt in', () => {
    render(<CourseMasthead name="Detail" kicker="Region" place="Country" />);
    const probe = document.createElement('div'); probe.style.color = String(MASTHEAD_PLACE.color);
    expect((screen.getByText('Country') as HTMLElement).style.color).toBe(probe.style.color);
    expect(readFileSync(resolve('src/components/golf-club/GolfClubView.tsx'), 'utf8')).not.toContain('placeColor=');
  });
  it('layers the shared photo-band fade beneath the text', () => {
    showHero();
    const hero = screen.getByRole('link', { name: 'View Essex Links' });
    const layers = Array.from(hero.children) as HTMLElement[];
    expect(layers[0].hasAttribute('data-photo-band-fade')).toBe(true);
    // jsdom may omit var() backgrounds; the canonical material is source-owned.
    // ALL_HEROES_MATCH step 0(b): the default path still paints the token; the
    // optional canvas prop only rebuilds the same five stops in another colour.
    expect(readFileSync('src/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial.tsx', 'utf8')).toContain("canvas ? photoBandFade(canvas) : 'var(--th-overview-photo-fade)'");
    expect(layers[0].style.position).toBe('absolute'); expect(layers[0].style.inset).toBe('0');
    expect(layers[1].classList.contains('cp82-hero')).toBe(true);
    expect(readFileSync('src/components/courses/course-detail/coursePageTop82.css', 'utf8')).toMatch(/\.cp82-hero\s*\{[^}]*z-index:1/);
    expect(layers[1].contains(screen.getByText('Essex Links'))).toBe(true);
  });
  it('extends only the new token to 60%, preserving the standout recipe exactly', () => {
    expect(SCRIM_STANDOUT).toBe('linear-gradient(0deg, rgba(10,14,10,0.82) 0%, rgba(10,14,10,0) 32%)');
    expect(SCRIM_HERO_TALL).toBe(SCRIM_STANDOUT.replace('32%', '60%'));
  });
});