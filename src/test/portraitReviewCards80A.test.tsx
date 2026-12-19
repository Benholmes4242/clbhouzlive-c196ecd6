/** Brief 80A: portrait review cards carry the rating on its own line; one shared US rule for pills and location. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const f = vi.hoisted(() => ({ near: false, media: [] as Record<string, unknown>[] }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map([['thomas', { userId: 'thomas' }]]), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-face="" /> }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: 0, videos: 0 } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'me' } }) }));
vi.mock('@/components/courses/browse/useNewestCourseMedia', async (original) => ({ ...await original<typeof import('@/components/courses/browse/useNewestCourseMedia')>(), useNearViewport: () => [null, f.near] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async () => ({ data: f.media, error: null }), from: () => { const b: any = { select: () => b, eq: () => b, in: () => b }; b.then = (r: any) => Promise.resolve({ data: [], error: null }).then(r); return b; } } }));
import { PlayedCard } from '@/components/courses/browse/RegionRails';
import { groupActivity } from '@/components/courses/browse/WhoPlayingSection';
import { buildAreaTabs, nationOf, playedCardLocation, type PlacedCourse } from '@/components/courses/browse/playedRings';
import type { PlayedCourse } from '@/components/courses/browse/usePlayedRounds';

const course: PlayedCourse = { id: 'c', name: 'Etchinghill Golf Club', imageUrl: null, region: 'Kent', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null };
const review = { id: 'v', course_id: 'c', user_id: 'thomas', rating: 8.5, review: 'Text', created_at: '2026-12-01T12:00:00Z' };
const faces = new Map([['thomas', { displayName: 'Thomas Holmes', username: null, photoUrl: null }]]);
const group = () => groupActivity([], [], [review], faces)[0];
const image = (w: number, h: number) => ({ media_type: 'image', media_url: '/m.jpg', post_user_id: 'thomas', post_actor_type: 'personal', post_created_at: new Date().toISOString(), width: w, height: h });
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><PlayedCard group={group()} course={course} homeCountry="England" autoplayGroup="80a" onOpen={() => {}} /></MemoryRouter></QueryClientProvider>);
beforeEach(() => { f.near = false; f.media = []; Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: 430 }); });
afterEach(cleanup);

describe('80A portrait review cards', () => {
  // Brief 206 §2.8e: one layout on both shapes — the golfer on the left, 8.5 /10 over RATED on the right.
  const rated = (container: HTMLElement) => {
    const row = container.querySelector('[data-card-golfer]');
    expect(row?.querySelector('[data-card-rating]')).toBeNull();
    expect(row?.lastElementChild?.classList.contains('played206-member')).toBe(true);
    expect(container.querySelector('[data-card-rated-line]')).toBeNull();
    const figure = container.querySelector('[data-card-rating] [data-card-figure="Rated"]');
    expect(figure?.closest('[data-card-rating]')?.previousElementSibling).toBe(row);
    expect(figure?.querySelector('b')?.childNodes[0].textContent).toBe('8.5');
    expect(figure?.querySelector('b i')?.textContent).toBe('/10');
    expect(figure?.querySelector('small')?.textContent).toBe('Rated');
  };
  it('portrait card: the rating is the Rated figure beside the golfer', () => {
    const { container } = mount();
    expect(container.querySelector('[data-rail-card]')).toHaveStyle({ width: '220px', height: '293px' });
    rated(container);
  });
  it('landscape card: a square card with the same Rated figure', async () => {
    f.near = true; f.media = [image(300, 200)];
    const { container } = mount();
    await waitFor(() => expect(container.querySelector('[data-rail-card]')).toHaveStyle({ width: '293px', height: '293px' }));
    rated(container);
  });
  it('Thomas Holmes with PRO keeps the full row on a portrait card', () => {
    const { container } = mount();
    const member = container.querySelector('[data-card-golfer] .played206-member');
    expect(member?.querySelector('.pro-inline-text')?.textContent).toBe('Thomas Holmes');
    expect(member?.querySelector('.pro-inline-name')?.children.length).toBe(2);
    expect(member?.nextElementSibling).toBeNull();
  });
});

describe('80A shared US rule', () => {
  const us = (id: string, state: string, country: string): PlacedCourse => ({ id, region: null, subCountry: state, country, continent: 'North America', lat: null, lng: null });
  const spellings = ['USA', 'usa', ' USA ', 'Usa'];
  it.each(spellings)('country %j maps to the USA pill and the ", USA" location line', (country) => {
    const c = us('r', 'Arkansas', country);
    expect(nationOf(c)).toBe('USA');
    expect(playedCardLocation(c, 'England')).toBe('Arkansas, USA');
    expect(buildAreaTabs([c], null).find((t) => t.id === 'usa')?.courseIds).toEqual(['r']);
  });
  it('a US course never appears under Rest of world', () => {
    const tabs = buildAreaTabs([us('ridge', 'Arkansas', 'USA'), us('plum', 'Texas', 'USA'), { id: 'nz', region: null, subCountry: 'New Zealand', country: 'Oceania', continent: 'Oceania', lat: null, lng: null }], null);
    expect(tabs.find((t) => t.id === 'world')?.courseIds).toEqual(['nz']);
    expect(tabs.find((t) => t.id === 'usa')?.courseIds).toEqual(['ridge', 'plum']);
  });
  it('a US viewer sees the state only', () => {
    expect(playedCardLocation(us('a', 'Mississippi', 'USA'), 'USA')).toBe('Mississippi');
  });
});
