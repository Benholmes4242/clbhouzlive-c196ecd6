import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import type { BigOnesEvent } from '@/features/tourhub/overview/sections/bigOnesRules';

const row: BigOnesEvent = { id: 'masters', name: 'Masters Tournament', start_date: '2099-04-08', end_date: '2099-04-12', status: 'scheduled', golf_course_id: 'augusta', venue_name: null, season: { tour_name: 'EURO', year: 2099 } };
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map([['masters', '/photo.jpg']]), isFetched: true, status: 'success', isError: false }) }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ selectedTourSlug: 'euro' }) }));
vi.mock('@/components/courses/browse/PageLoadGate', async original => ({ ...(await original<typeof import('@/components/courses/browse/PageLoadGate')>()), useSectionReady: vi.fn() }));

import { OverviewBigOnes } from '@/features/tourhub/overview/sections/OverviewBigOnes';

function Location() { return <output data-testid="location">{useLocation().pathname}</output>; }
function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { enabled: false, retry: false } } });
  client.setQueryDefaults(['overview', 'big-ones'], { initialData: [row] });
  return render(<QueryClientProvider client={client}><MemoryRouter><OverviewBigOnes /><Location /></MemoryRouter></QueryClientProvider>);
}
afterEach(cleanup);

describe('Brief 257 unchanged tiles on touch', () => {
  it('has no press layer or pressed attribute after pointerdown', () => {
    const { container } = mount();
    fireEvent.pointerDown(screen.getByRole('button', { name: /^Masters Tournament$/ }));
    expect(container.querySelector('.big-ones-press')).toBeNull();
    expect(container.querySelector('[data-card-pressed]')).toBeNull();
  });
  it('cancels shared active opacity and tap highlight without a press-layer rule', () => {
    const css = readFileSync('src/features/tourhub/overview/sections/bigOnes.css', 'utf8');
    expect(css).not.toContain('.big-ones-press');
    expect(css).toContain('.big-ones-card.big-ones-card, .big-ones-card.big-ones-card:active { opacity: 1; -webkit-tap-highlight-color: transparent; }');
  });
  it('Ten active selectors exclude tiles and rows while Full chart keeps its fade', () => {
    const css = readFileSync('src/components/courses/browse/clbhouzTenBand.css', 'utf8');
    const activeSelectors = [...css.matchAll(/([^{}]+):active\s*\{/g)].map(match => match[1]);
    expect(activeSelectors.length).toBeGreaterThan(0);
    for (const selector of activeSelectors) expect(selector).not.toMatch(/\.ten222-(?:one|row)\b/);
    expect(css).toContain('.ten222-full:active { opacity:.7; }');
    expect(css).toContain('.ten222-one, .ten222-row { -webkit-tap-highlight-color:transparent; }');
  });
  it('a horizontal rail swipe does not open a course', () => {
    const { container } = mount();
    const card = screen.getByRole('button', { name: /^Masters Tournament$/ });
    fireEvent.pointerDown(card);
    const rail = container.querySelector('.big-ones-rail') as HTMLDivElement;
    rail.scrollLeft = 278;
    fireEvent.scroll(rail);
    fireEvent.pointerUp(card);
    fireEvent.click(card, { detail: 1 });
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });
  it('a plain pointer tap opens the linked course', () => {
    mount();
    const card = screen.getByRole('button', { name: /^Masters Tournament$/ });
    fireEvent.pointerDown(card);
    fireEvent.pointerUp(card);
    fireEvent.click(card, { detail: 1 });
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/courses\/augusta$/);
  });
});