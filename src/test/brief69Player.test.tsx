/** Brief 69: player page hybrid top — opt-ins, hero, next start, live, tiles and Form. */
import React from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/components/profile/CollegeStamp', () => ({ default: () => <span data-college-stamp /> }));
import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { HeroSection } from '@/features/tourhub/player-v2/sections/HeroSection';
import { LiveNowStrip } from '@/features/tourhub/player-v2/sections/LiveNowStrip';
import { PlayerCutout } from '@/features/tourhub/player-v2/sections/PlayerCutout';
import { PlayerForm } from '@/features/tourhub/player-v2/sections/PlayerForm';
import { formTitle, nextStartLabel } from '@/features/tourhub/player-v2/playerRules';
import type { TourPlayer } from '@/features/tourhub/hooks/useTourHubData';
import type { PlayerHeader, PlayerResult } from '@/features/tourhub/player-v2/data/usePlayerData';
afterEach(cleanup);
const player = { id: 'p1', full_name: 'Scottie Scheffler', country: 'USA', country_code: 'US', college: null, photo_url: 'https://x/a.png', tour_codes: ['pga'] } as unknown as TourPlayer;
const header = { season_year: 2026, main_tour: 'pga', world_rank: 1, next_tournament_id: 'n1', next_name: 'Hero World Challenge' } as PlayerHeader;
const row = (i: number, pos: string, win = false): PlayerResult => ({ tournament_id: `t${i}`, name: `Event ${i}`, end_date: `2026-0${(i % 9) + 1}-10`, display_position: pos, is_winner: win, beat_percent: 80 }) as PlayerResult;
const rows = [row(1, '1', true), row(2, 'T4'), row(3, '12')];
const props = () => ({ player, header, results: rows, tour: 'pga', race: 2, following: false, busy: false, onFollow: vi.fn() });
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);
describe('HybridPhotoFrame opt-ins', () => {
  it('default frame has no extra kicker dot and draws the venue string', () => {
    const { container } = render(<HybridPhotoFrame title="T" kicker="K" venue="V" image={null} stateKey="s" />);
    expect(container.querySelector('[data-kicker-extra-dot]')).toBeNull();
    expect(container.querySelector('.ov48-venue')?.textContent).toBe('V');
  });
  it('kickerExtra and venueNode render only when set', () => {
    const { container } = render(<HybridPhotoFrame title="T" kicker="K" venue="V" image={null} stateKey="s" kickerExtra={<span data-x />} venueNode={<span data-v />} />);
    expect(container.querySelector('[data-overview-photo-kicker-row] [data-kicker-extra-dot] + [data-x]')).not.toBeNull();
    expect(container.querySelectorAll('.ov48-venue')).toHaveLength(1);
    expect(container.querySelector('.ov48-venue [data-v]')).not.toBeNull();
  });
});
describe('player hero', () => {
  it('kicker carries the country clause only when present', () => {
    const a = wrap(<HeroSection {...props()} />).container.querySelector('[data-overview-photo-kicker-row]')?.textContent ?? '';
    cleanup();
    const b = wrap(<HeroSection {...props()} player={{ ...player, country: null } as TourPlayer} />).container.querySelector('[data-overview-photo-kicker-row]')?.textContent ?? '';
    expect(a.split('·')).toHaveLength(2); expect(a.split('·')[1].trim().length).toBeGreaterThan(0);
    expect(b).not.toContain('·');
  });
  it('the cutout walks candidates and renders nothing when all fail', () => {
    const { container } = render(<PlayerCutout name="Nobody Atall" photoUrl="https://x/a.png" tour="pga" />);
    const seen = new Set<string>();
    for (let i = 0; i < 50; i++) { const img = container.querySelector('[data-player-cutout]'); if (!img) break; seen.add(img.getAttribute('src') ?? ''); fireEvent.error(img); }
    expect(seen.size).toBeGreaterThan(0);
    expect(container.querySelector('[data-player-cutout]')).toBeNull();
    expect(container.innerHTML).toBe('');
  });
  it('next start names our picks only when he is in them, with no amber', () => {
    const plain = wrap(<HeroSection {...props()} />).container.querySelector('[data-next-start]');
    expect(plain?.tagName).toBe('A');
    expect(plain?.querySelector('.pv9-next-label')?.textContent).toBe(nextStartLabel(false));
    cleanup();
    const picked = wrap(<HeroSection {...props()} inPicks />).container.querySelector('[data-next-start]');
    expect(picked?.querySelector('.pv9-next-label')?.textContent).toBe(nextStartLabel(true));
    expect(nextStartLabel(true)).toBe('Next start · In our picks'); expect(nextStartLabel(false)).toBe('Next start');
    expect(picked?.className).not.toMatch(/mine|amber|pv-next\b/);
  });
  it('live replaces next start inside the hero', () => {
    const live = <LiveNowStrip liveData={{ tournamentId: 'l', tournamentName: 'Live Open', currentRound: 2, scoreText: '-8', score: -8, thru: 12, position: 5, positionTied: true }} playerName="Scottie Scheffler" />;
    const { container } = wrap(<HeroSection {...props()} liveCard={live} />);
    const hero = container.querySelector('[data-player-hero]');
    expect(hero?.querySelector('[data-live-strip]')).not.toBeNull();
    expect(container.querySelector('[data-next-start]')).toBeNull();
  });
  it('tiles carry data-player-figure alongside data-hybrid-tile', () => {
    const { container } = wrap(<HeroSection {...props()} />);
    const tiles = [...container.querySelectorAll('[data-hybrid-tile]')];
    expect(tiles.length).toBeGreaterThan(0);
    for (const t of tiles) expect(t.getAttribute('data-player-figure')).toBe(t.getAttribute('data-hybrid-tile'));
  });
});
describe('Form', () => {
  it('formTitle for wins, top 10s and neither', () => {
    expect(formTitle([row(1, '1', true), row(2, '1', true), row(3, 'T4')], 'pga')).toBe('Two wins in his last three starts');
    expect(formTitle([row(1, 'T4'), row(2, '30'), row(3, 'MC')], 'lpga')).toBe('Top 10 in one of her last three');
    expect(formTitle([row(1, 'T22'), row(2, '30'), row(3, 'MC')], 'pga')).toBe('Best finish T22 in his last three');
  });
  it('form tiles carry their tones', () => {
    const { container } = wrap(<PlayerForm results={[row(1, '1', true), row(2, 'T4'), row(3, '30'), row(4, 'MC')]} year={2026} name="S" tour="pga" />);
    const tones = [...container.querySelectorAll('[data-player-section=form] .pv9-form i')].map(n => n.getAttribute('data-tone')).sort();
    expect(tones).toEqual(['other', 'out', 'top10', 'win']);
  });
});
