/** Brief 263: collection chrome survives reassertions and releases on close. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import { reassertRouteChrome } from '@/lib/routeChrome';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));

function mount() {
  rpc.mockImplementation((name: string) => Promise.resolve({ data: name === 'get_top100_collection' ? {
    visible: true, own: true, list: { slug: 'gb-i', name: 'GB&I Top 100' },
    holder: { name: 'Owner', avatar_url: null }, total: 100, collected: 0,
    since: null, latest: null, tier: null, bronze: 25, silver: 50, gold: 75,
    nations: [], courses: [], intro_seen: true, new_course_ids: [],
  } : {}, error: null }));
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Top100CollectionPage userId="owner" own onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
}
function shield() {
  const node = document.createElement('div');
  node.id = 'safe-area-shield'; node.style.backgroundColor = '#445566';
  document.body.appendChild(node);
  return node;
}
function paper() {
  expect(document.documentElement.style.backgroundColor).toBe('rgb(236, 230, 216)');
  expect(document.body.style.backgroundColor).toBe('rgb(236, 230, 216)');
}
afterEach(() => {
  cleanup();
  document.getElementById('safe-area-shield')?.remove();
  vi.clearAllMocks(); vi.useRealTimers();
});

describe('Brief 263', () => {
  // Run the cold-launch case first so the real first-apply failsafes are armed.
  it('T2 keeps the second page paper past the cold-launch failsafes', async () => {
    vi.useFakeTimers();
    const first = mount();
    first.unmount();
    const second = mount();
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    paper();
    second.unmount();
  });
  it('T1 keeps paper, transparent shield and fullscreen class on resume', async () => {
    const node = shield(); mount();
    await screen.findByText('GB&I Top 100');
    act(() => reassertRouteChrome('resume'));
    paper();
    expect(node.style.backgroundColor).toBe('transparent');
    expect(document.body).toHaveClass('route-fullscreen-overlay');
  });
  it('T3 restores prior backgrounds and shield and releases its claim', async () => {
    const node = shield();
    document.body.classList.remove('route-fullscreen-overlay');
    document.documentElement.style.backgroundColor = '#112233';
    document.body.style.backgroundColor = '#223344';
    const previous = { html: document.documentElement.style.backgroundColor, body: document.body.style.backgroundColor, shield: node.style.backgroundColor };
    const view = mount(); await screen.findByText('GB&I Top 100');
    view.unmount();
    expect(document.body).not.toHaveClass('route-fullscreen-overlay');
    expect(document.documentElement.style.backgroundColor).toBe(previous.html);
    expect(document.body.style.backgroundColor).toBe(previous.body);
    expect(node.style.backgroundColor).toBe(previous.shield);
    act(() => reassertRouteChrome('resume'));
    expect(document.documentElement.style.backgroundColor).not.toBe('rgb(236, 230, 216)');
  });
});