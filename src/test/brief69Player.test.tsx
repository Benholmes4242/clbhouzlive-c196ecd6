/** Brief 69: player page hybrid top — opt-ins, hero, next start, live, tiles and Form. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, fireEvent, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerPage } from '@/features/tourhub/player-v2/PlayerPage';
import { MemoryRouter } from 'react-router-dom';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/components/profile/CollegeStamp', () => ({ default: () => <span data-college-stamp /> }));
const pm = vi.hoisted(() => ({ rpc: vi.fn(), player: null as unknown }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: pm.rpc, from: () => { const q: Record<string, unknown> = {}; for (const n of ['select', 'eq', 'ilike', 'order', 'limit']) q[n] = () => q; q.maybeSingle = async () => ({ data: null, error: null }); return q; } } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => true }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ useGuestActionGate: () => () => true, assertNotGuestWrite: () => {} }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set(), busy: false, toggle: () => {} }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourPlayer: () => ({ data: pm.player, isLoading: false }) }));
vi.mock('@/features/tourhub/hooks/usePlayerState', () => ({ usePlayerState: () => ({ state: 'idle', liveData: null }) }));
vi.mock('@/features/tourhub/components/TourHubShell', () => ({ TourHubShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/TourPageShell', () => ({ TourPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/lib/getScrollParent', async (orig) => ({ ...(await orig<Record<string, unknown>>()), scrollPageToTop: vi.fn() }));
import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { HeroSection } from '@/features/tourhub/player-v2/sections/HeroSection';
import { LiveNowStrip } from '@/features/tourhub/player-v2/sections/LiveNowStrip';
import { PlayerCutout } from '@/features/tourhub/player-v2/sections/PlayerCutout';
import { PlayerForm } from '@/features/tourhub/player-v2/sections/PlayerForm';
import { formTitle, nextStartLabel, seasonTitle, gameTitle } from '@/features/tourhub/player-v2/playerRules';
import { PlayerGame } from '@/features/tourhub/player-v2/sections/PlayerGame';
import { AboutSection } from '@/features/tourhub/player-v2/sections/AboutSection';
import { PlayerResultRow } from '@/features/tourhub/player-v2/sections/TournamentsSection';
import { PlayerShots, calloutLede, youFootValues, boldRuns } from '@/features/tourhub/player-v2/sections/PlayerShots';
import { holeCallout, youAgainst, roundLead, roundAnalysis, resultsTitle, aboutTitle } from '@/features/tourhub/player-v2/playerRules';
import { PlayerPicks, PlayerRoundByRound, PlayerMajors, roundsLede, majorsHead } from '@/features/tourhub/player-v2/sections/PlayerSeasonDetails';
import { createInstance } from 'i18next';
import enTour from '@/locales/en/tourhub.json';
import type { TourPlayer } from '@/features/tourhub/hooks/useTourHubData';
import type { PlayerHeader, PlayerResult, PlayerStat } from '@/features/tourhub/player-v2/data/usePlayerData';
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
const statRow = (stat: string, percentile: number): PlayerStat => ({ stat, percentile, value: 68.62, players: 225, tour: 'pga' });
const gameRows = [statRow('driving_distance', 85), statRow('driving_accuracy', 57), statRow('greens_in_reg', 96), statRow('strokes_gained_tee_green', 99), statRow('strokes_gained_putting', 96), statRow('scoring_average', 100)];
const hybridCSS = readFileSync('src/features/tourhub/player-v2/playerHybrid.css', 'utf8');
function withHybridStyle(ui: React.ReactElement) {
  return wrap(<><style>{hybridCSS}</style><div className="pv9">{ui}</div></>);
}
describe('Brief 69A season and game', () => {
  it('seasonTitle counts top tens and all starts in digits', () => {
    expect(seasonTitle([...Array.from({length:13}, (_,i)=>row(i, 'T10')), ...Array.from({length:7}, (_,i)=>row(i+13, 'MC'))])).toBe('Top 10 in 13 of 20 starts');
  });
  it('seasonTitle without top tens uses the best displayed finish', () => {
    expect(seasonTitle([row(1, 'MC'), row(2, 'T22'), row(3, '12')])).toBe('Best finish 12 from 3 starts');
  });
  it('gameTitle at two or more 95th percentiles counts canonical stats', () => {
    expect(gameTitle([...gameRows, statRow('unsupported', 100)])).toBe('Top 5% in four of six');
    expect(gameTitle([statRow('putting_unknown',100), statRow('driving_distance',95), statRow('driving_accuracy',95)])).toBe('Top 5% in two of two');
  });
  it('gameTitle with one 100th percentile names the tour best', () => {
    expect(gameTitle([statRow('driving_distance',84), statRow('scoring_average',100)])).toBe('Best on tour at scoring average');
  });
  it('gameTitle with one below 100 uses its percentile label', () => {
    expect(gameTitle([statRow('driving_distance',84), statRow('greens_in_reg',96)])).toBe('Top 4% at greens hit');
  });
  it('gameTitle with no top-five stat uses the best percentile', () => {
    expect(gameTitle([statRow('driving_accuracy',57), statRow('driving_distance',85)])).toBe('Top 15% at driving distance');
    expect(gameTitle([statRow('driving_accuracy',49), statRow('driving_distance',10)])).toBe('Bottom 49% at fairways hit');
  });
  it('season dots retain tones, radii, major rings and tournament doors', () => {
    const rs = [row(1,'1',true), {...row(2,'T4'),name:'Masters Tournament'},row(3,'30'),row(4,'MC'),row(5,'WD')];
    const {container} = withHybridStyle(<PlayerForm results={rs} year={2026} name="S" tour="pga" />);
    const dots = [...container.querySelectorAll('.pv-chart circle[data-tone]')];
    expect(dots).toHaveLength(5);
    expect(dots.map(d=>[d.getAttribute('data-tone'),d.getAttribute('r')]).sort()).toEqual([['other','4'],['out','4'],['out','4'],['top10','4'],['win','5.5']]);
    for (const d of dots) expect(d.closest('a')?.getAttribute('href')).toMatch(/^\/tourhub\/tournament\/t\d/);
    const ring = container.querySelector('.pv-chart .pv-major-ring');
    expect(ring).not.toBeNull(); expect(ring?.getAttribute('r')).toBe('8');
    expect(getComputedStyle(ring as Element).strokeDasharray).toBe('2 2');
    expect(getComputedStyle(ring as Element).fill).toBe('none');
    expect(container.querySelector('.pv-chart')?.parentElement?.classList.contains('ov48-card')).toBe(true);
    expect(getComputedStyle(container.querySelector('.pv-chart') as Element).height).toBe('160px');
    expect(hybridCSS).toContain('circle[data-tone=win] { fill:var(--pick-ink); }');
    expect(hybridCSS).toContain('circle[data-tone=top10] { fill:var(--player-fallback); stroke:var(--pick-ink); stroke-width:1.5; }');
    expect(hybridCSS).toContain('circle[data-tone=other] { fill:var(--player-chart-other); }');
    expect(hybridCSS).toContain('circle[data-tone=out] { fill:var(--player-chart-out); }');
  });
  it('every percentile cell stays nowrap with content-sized column', () => {
    const {container} = withHybridStyle(<PlayerGame stats={gameRows} tour="pga" label="PGA Tour" />);
    const cells = [...container.querySelectorAll('.pv-percentile')];
    expect(cells).toHaveLength(6);
    for(const cell of cells) expect(getComputedStyle(cell).whiteSpace).toBe('nowrap');
    expect(getComputedStyle(cells[0].parentElement as Element).gridTemplateColumns).toBe('minmax(0,1fr) auto');
  });
  it('the stat caption is the card foot and duo tiles are outside it', () => {
    const {container} = wrap(<PlayerGame stats={gameRows} tour="pga" label="PGA Tour" />);
    const card = container.querySelector('.pv9-game-card');
    expect(card).not.toBeNull();
    expect(card?.querySelectorAll('[data-player-stat]')).toHaveLength(6);
    expect(card?.lastElementChild?.classList.contains('pl-foot')).toBe(true);
    expect(card?.nextElementSibling?.classList.contains('pv-duo')).toBe(true);
    expect(card?.querySelector('.pv-duo')).toBeNull();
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

describe('Brief 69B — his shots and you against him', () => {
  const him = { rounds: 62, holes_par3: 248, holes_par4: 682, holes_par5: 186, par3: -0.03, par4: -0.14, par5: -0.56, bogey_rate: 0.102 } as never;
  const tourAvg = { players: 150, par3: -0.02, par4: -0.07, par5: -0.52, bogey_rate: 0.141 } as never;
  const mine = { rounds: 20, holes_par3: 4, holes_par4: 11, holes_par5: 3, par3: 0.35, par4: 0.40, par5: -0.2, bogey_rate: 0.4 } as never;
  it('the shots head takes the callout bold and the lede its rest, with no callout card', () => {
    const line = holeCallout(him, tourAvg, 'pga');
    const { container } = render(<PlayerShots him={him} tour={tourAvg} mine={null} code="pga" />);
    const sec = container.querySelector('[data-player-section=shots]')!;
    expect(sec.querySelector('[data-hero-head-title]')?.textContent).toBe(line.bold);
    expect(sec.querySelector('.ov-lede')?.textContent).toBe(calloutLede(line.rest));
    expect(calloutLede(line.rest).startsWith(',')).toBe(false);
    expect(calloutLede(line.rest)[0]).toBe(calloutLede(line.rest)[0].toUpperCase());
    expect(container.querySelector('.pv-callout')).toBeNull();
  });
  it('the you section has the you-tone eyebrow, no amber border, three tiles and a foot', () => {
    const { container } = render(<PlayerShots him={him} tour={tourAvg} mine={mine} code="pga" />);
    const sec = container.querySelector('[data-player-section=you][data-you-against]') as HTMLElement;
    expect(sec).not.toBeNull();
    expect((sec.querySelector('[data-hero-head-eyebrow]') as HTMLElement).innerHTML).toContain('color: rgb(247, 147, 30)');
    expect(sec.querySelector('.pv-you')).toBeNull();
    expect(sec.querySelectorAll('[data-you-tile]')).toHaveLength(3);
    expect(sec.querySelector('[data-you-foot]')).not.toBeNull();
  });
  it('the new foot names the mix and the widest gap, with two bold runs', () => {
    const i18n = createInstance(); void i18n.init({ lng: 'en', resources: { en: { tourhub: enTour } }, interpolation: { escapeValue: false }, initAsync: false });
    const you = youAgainst(mine, him);
    const text = i18n.t('player.v3.hybrid.youFoot', { ns: 'tourhub', ...youFootValues(you, him, mine, 'pga') });
    expect(text).toBe('Over his round of 4 par 3s, 11 par 4s and 3 par 5s. The gap is widest on par 4s: he plays them <b>−0.14</b>, you play them <b>+0.40</b>.');
    const { container } = render(<p>{boldRuns(text)}</p>);
    expect([...container.querySelectorAll('b')].map(b => b.textContent)).toEqual(['−0.14', '+0.40']);
  });
  it('a guest renders no you section', () => {
    const { container } = render(<PlayerShots him={him} tour={tourAvg} mine={null} code="pga" />);
    expect(container.querySelector('[data-player-section=you]')).toBeNull();
    expect(container.querySelector('[data-you-against]')).toBeNull();
  });
});

describe('Brief 69C — round by round and majors', () => {
  const ev = (i: number, name: string, r: [number, number, number, number], extra: Record<string, unknown> = {}) => ({ tournament_id: `e${i}`, name, end_date: `2026-0${i}-10`, display_position: 'T4', is_winner: false, beat_percent: 80, round_1: r[0], round_2: r[1], round_3: r[2], round_4: r[3], ...extra }) as unknown as PlayerResult;
  const results = [ev(1, 'Event A', [-2, -3, -4, -5]), ev(2, 'Event B', [-1, -10, -3, -4]), ev(3, 'Event C', [-3, -2, -3, -6])];
  it('rounds head and lede come from roundLead', () => {
    const lead = roundLead(roundAnalysis(results).averages, 'pga')!;
    const { container } = render(<PlayerRoundByRound results={results} tour="pga" />);
    const sec = container.querySelector('[data-player-section=rounds]')!;
    expect(sec.querySelector('[data-hero-head-title]')?.textContent).toBe(lead.bold);
    expect(sec.querySelector('.ov-lede')?.textContent).toBe(roundsLede(lead.rest));
    expect(roundsLede(lead.rest).startsWith(':')).toBe(false);
  });
  it('only the lowest round bar is marked best', () => {
    const { container } = render(<PlayerRoundByRound results={results} tour="pga" />);
    const bars = [...container.querySelectorAll('.pv-rounds > div')];
    expect(bars).toHaveLength(4);
    expect(bars.filter(b => b.getAttribute('data-best') === 'true')).toHaveLength(1);
    expect(bars[roundAnalysis(results).lowest!].getAttribute('data-best')).toBe('true');
  });
  it('best rounds sit inside the card under a group label with the short round label', () => {
    const { container } = render(<PlayerRoundByRound results={results} tour="pga" />);
    const card = container.querySelector('[data-player-section=rounds] .pv9-rounds-card')!;
    expect(card.querySelector('[data-best-rounds]')).not.toBeNull();
    expect(card.querySelectorAll('.pv-best-row')).toHaveLength(3);
    expect(container.querySelector('.pv-best')).toBeNull();
    expect(readFileSync('src/locales/en/tourhub.json', 'utf8')).toContain('"roundMonth": "R{{n}} · {{month}}"');
  });
  it('majors split at ", and " and keep the whole line otherwise', () => {
    expect(majorsHead('Three top 5s from four majors, and second at the Masters.')).toEqual({ title: 'Three top 5s from four majors', lede: 'Second at the Masters.' });
    expect(majorsHead('Best finish T30 at the Open.')).toEqual({ title: 'Best finish T30 at the Open', lede: null });
  });
  it('a won major is the white tile', () => {
    const m = [ev(4, 'Masters Tournament', [-1, -1, -1, -1], { display_position: '1', is_winner: true, score: -11 }), ev(5, 'PGA Championship', [0, 0, 0, 0], { display_position: 'MC' })];
    const { container } = render(<PlayerMajors results={m} year={2026} />);
    const won = container.querySelectorAll('[data-player-section=majors] b[data-won]');
    expect(won).toHaveLength(1);
    expect(won[0].textContent).toBe('1');
  });
});

describe('Brief 69D — in our picks and results', () => {
  const res = (pos: string, win = false, i = 1) => ({ tournament_id: `r${i}`, name: `Event ${i}`, end_date: '2026-08-10', display_position: pos, is_winner: win, beat_percent: 50 }) as PlayerResult;
  it('picks head comes from pickHistoryLine and a won pick is the white tile', () => {
    const history = { picks: [{ won: false, name: 'BMW Championship', position: 'T12', end_date: '2026-08-23', tournament_id: 'a' }, { won: true, name: 'FedEx St. Jude', position: '1', end_date: '2026-08-16', tournament_id: 'b' }], member_picks: 3 } as never;
    const { container } = wrap(<PlayerPicks history={history} tour="pga" onRecord={vi.fn()} />);
    const sec = container.querySelector('[data-player-section=picks]')!;
    expect(sec.querySelector('[data-hero-head-title]')).not.toBeNull();
    expect(sec.querySelector('.pv-ours')).toBeNull();
    expect(sec.querySelectorAll('[data-pick-tile]')).toHaveLength(2);
    const won = sec.querySelectorAll('b[data-won]');
    expect(won).toHaveLength(1);
    expect(won[0].textContent).toBe('1');
  });
  it('resultsTitle covers wins, all missed cuts, top 10s and neither', () => {
    expect(resultsTitle([res('1', true, 1), res('T12', false, 2), res('1', true, 3)])).toBe('Two wins from three starts');
    expect(resultsTitle([res('MC', false, 1), res('MC', false, 2)])).toBe('Two starts, two missed cuts');
    expect(resultsTitle([res('T4', false, 1), res('T30', false, 2), res('9', false, 3)])).toBe('Two top 10s from three starts');
    expect(resultsTitle([res('T30', false, 1), res('MC', false, 2), res('T22', false, 3)])).toBe('Best finish T22 from three starts');
  });
  const css = readFileSync('src/features/tourhub/player-v2/playerPage.css', 'utf8') + readFileSync('src/features/tourhub/player-v2/playerHybrid.css', 'utf8');
  const withCss = (ui: React.ReactElement) => { const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style); const r = wrap(ui); return { ...r, done: () => style.remove() }; };
  it('under .pv9 a win row has no wash and a white position tile', () => {
    const { container, done } = withCss(<div className="pv9"><PlayerResultRow result={res('1', true)} playerId="p" playerName="P" isLive={false} from="section" /></div>);
    const row = container.querySelector('.pv-result[data-win=true]') as HTMLElement;
    expect(getComputedStyle(row).background).toBe('none');
    expect(getComputedStyle(row).marginLeft).toBe('0px');
    expect(row.querySelector('.pv-position b.pv-win')?.textContent).toBe('1');
    done();
  });
  it("ProfileTourTab's row has no .pv9 ancestor and keeps the wash", () => {
    const src = readFileSync('src/features/pro-verification/ProfileTourTab.tsx', 'utf8');
    expect(src).not.toContain('pv9');
    const { container, done } = withCss(<div className="pt"><PlayerResultRow result={res('1', true)} playerId="p" playerName="P" isLive={false} from="section" /></div>);
    const row = container.querySelector('.pv-result[data-win=true]') as HTMLElement;
    expect(row.closest('.pv9')).toBeNull();
    expect(getComputedStyle(row).marginLeft).toBe('-20px');
    expect(getComputedStyle(row).background).not.toBe('none');
    done();
  });
});

describe('Brief 69E — about', () => {
  const base = { full_name: 'Scottie Scheffler', country: 'USA', college: null, turned_pro: null, birth_place: null, residence: null };
  it('aboutTitle covers same city, different cities, born only, lives only, college and pro, and nothing', () => {
    expect(aboutTitle({ ...base, birth_place: 'Dallas, TX, USA', residence: 'Dallas, TX, USA' })).toBe('Born and lives in Dallas');
    expect(aboutTitle({ ...base, birth_place: 'Ridgewood, NJ, USA', residence: 'Dallas, TX, USA' })).toBe('Born in Ridgewood, lives in Dallas');
    expect(aboutTitle({ ...base, birth_place: 'Ridgewood, NJ, USA' })).toBe('Born in Ridgewood');
    expect(aboutTitle({ ...base, residence: 'Dallas, TX, USA' })).toBe('Lives in Dallas');
    expect(aboutTitle({ ...base, college: 'Texas', turned_pro: 2018 })).toBe('Texas, pro since 2018');
    expect(aboutTitle(base)).toBe('Scottie Scheffler');
  });
  it('place rows span both columns inside the card', () => {
    const css = readFileSync('src/features/tourhub/player-v2/playerPage.css', 'utf8') + readFileSync('src/features/tourhub/player-v2/playerHybrid.css', 'utf8');
    const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
    const p = { ...player, birth_place: 'Ridgewood, NJ, USA', residence: 'Dallas, TX, USA', turned_pro: 2018 } as unknown as TourPlayer;
    const { container } = render(<div className="pv9"><AboutSection player={p} /></div>);
    const places = [...container.querySelectorAll('[data-player-section=about] .pv9-about-card [data-place=true]')];
    expect(places).toHaveLength(2);
    for (const el of places) expect(getComputedStyle(el).gridColumn).toBe('1/-1');
    expect(container.querySelector('[data-player-section=about] [data-hero-head-title]')?.textContent).toBe('Born in Ridgewood, lives in Dallas');
    style.remove();
  });
});

describe('Brief 69F — no photo and few starts', () => {
  const cheng = { id: 'cj', full_name: 'Cheng Jin', country: 'China', country_code: 'CN', college: 'USC', birth_place: 'Beijing, China', residence: 'Beijing, China', photo_url: 'https://x/missing.png', tour_codes: ['dpwt'] } as unknown as TourPlayer;
  const mc = (i: number, name: string, date: string) => ({ tournament_id: `c${i}`, name, start_date: date, end_date: date, tour: 'dpwt', display_position: 'MC', is_winner: false, score: 3, round_1: 1, round_2: 2, round_3: null, round_4: null, beat_percent: 20 }) as unknown as PlayerResult;
  const twoStarts = [mc(1, 'Hainan Classic', '2026-04-27'), mc(2, 'Volvo China Open', '2026-04-20')];
  const noNext = { season_year: 2026, main_tour: 'dpwt', world_rank: null, next_tournament_id: null, next_name: null, next_tee_time: null } as unknown as PlayerHeader;
  it('every failing candidate leaves no img and no avatar fallback in the hero', () => {
    const { container } = wrap(<HeroSection player={cheng} header={noNext} results={twoStarts} tour="dpwt" race={null} following={false} busy={false} onFollow={vi.fn()} />);
    const hero = container.querySelector('[data-player-hero]')!;
    for (let i = 0; i < 20 && hero.querySelector('img'); i++) fireEvent.error(hero.querySelector('img')!);
    expect(hero.querySelector('img')).toBeNull();
    expect(hero.querySelector('[data-avatar-fallback]')).toBeNull();
    expect(hero.querySelector('[data-player-backdrop]')).not.toBeNull();
  });
  it('no card in the hero without a next start or a live round', () => {
    const { container } = wrap(<HeroSection player={cheng} header={noNext} results={twoStarts} tour="dpwt" race={null} following={false} busy={false} onFollow={vi.fn()} />);
    const hero = container.querySelector('[data-player-hero]')!;
    expect(hero.querySelector('[data-next-start]')).toBeNull();
    expect(hero.querySelector('.ov48-glass')).toBeNull();
  });
  it('a two-start player renders only the results and about sections', async () => {
    pm.player = cheng;
    pm.rpc.mockReset().mockImplementation(async (name: string) => ({ data: name === 'get_player_header' ? [noNext] : name === 'get_player_season_results' ? twoStarts : name === 'get_player_pick_history' ? { picks: [], member_picks: 0 } : [], error: null }));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    const { container } = render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/tourhub/player/cj']}><Routes><Route path="/tourhub/player/:playerId" element={<PlayerPage />} /></Routes></MemoryRouter></QueryClientProvider>);
    await waitFor(() => expect(container.querySelector('[data-player-section=results]')).not.toBeNull());
    expect([...container.querySelectorAll('[data-player-section]')].map(n => n.getAttribute('data-player-section'))).toEqual(['results', 'about']);
    expect(container.querySelector('[data-player-section=results] [data-hero-head-title]')?.textContent).toBe('Two starts, two missed cuts');
    expect(container.querySelector('[data-player-section=results] .pv-more')).toBeNull();
    expect(container.querySelector('[data-player-section=results] [data-hero-head-action]')).toBeNull();
    expect(container.querySelector('[data-player-section=about] [data-hero-head-title]')?.textContent).toBe('Born and lives in Beijing');
  });
});
