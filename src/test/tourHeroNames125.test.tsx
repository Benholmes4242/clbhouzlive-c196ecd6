/** Brief 125: hero glass shows full names and no player photos in every producer. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import type { HeroTournament } from '@/features/tourhub/hooks/useHeroCarouselData';
import { overviewStrokeCard, overviewSkinsCard } from '@/features/tourhub/components/overview-v3/OverviewHybridPhoto';
import { HybridGlassCard } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { skinsFromScorecards } from '@/features/tourhub/skins/skinsRules';

afterEach(cleanup);
const row = (id: string, name: string, extra: Partial<BoardEntry> = {}): BoardEntry => ({ id, position: 1, score: -3, round_1: -1, round_2: -2, thru: 14, player: { id, sr_id: `sr:${id}`, full_name: name, country_code: 'USA' }, ...extra });
const tm = { winnerId: 'sr:A', eventType: 'stroke', tourSlug: 'pga', venuePar: 72, endDate: '2026-11-29' } as HeroTournament;
const leader = row('A', ' Scottie Scheffler ');
const second = row('B', 'Rory McIlroy', { position: 2, score: -1 });
const team = (id: string, a: string, b: string, extra: Partial<BoardEntry> = {}): BoardEntry => ({ id, position: 1, score: -10, thru: 14, player: null, team: { id, name: `${a} / ${b}`, members: [{ position_in_team: 1, player: { id: `${id}1`, full_name: a } }, { position_in_team: 2, player: { id: `${id}2`, full_name: b } }] }, ...extra } as unknown as BoardEntry);
const skins = (finished: boolean, scores: number[]) => skinsFromScorecards([{ id: 'A', name: 'Scottie Scheffler', holes: [{ hole_number: 1, strokes: scores[0] }, { hole_number: 2, strokes: scores[2] ?? 4 }] }, { id: 'B', name: 'Rory McIlroy', holes: [{ hole_number: 1, strokes: scores[1] }, { hole_number: 2, strokes: scores[3] ?? 4 }] }], { finished, championId: null });
const noFaces = (c: object | null) => { expect(c).not.toHaveProperty('faces'); if (!c) return; const { container } = render(<HybridGlassCard card={c as never} />); expect(container.querySelector('[data-overview-card-faces]')).toBeNull(); expect(container.querySelector('img,[data-face]')).toBeNull(); };

describe('Brief 125 full names on the hero glass', () => {
  it('one live leader shows the trimmed full name, no photo', () => { const c = overviewStrokeCard(tm, [leader, second], false, 2); expect(c?.name).toBe('Scottie Scheffler'); expect(c?.sub).toBe('Thru 14 · Leads by 2'); noFaces(c); });
  it('champion shows the full name, no photo', () => { const c = overviewStrokeCard(tm, [leader, second], true, 2); expect(c?.name).toBe('Scottie Scheffler'); expect(c?.champion).toBe(true); noFaces(c); });
  it('tied leaders list full names in the sub', () => { const c = overviewStrokeCard(tm, [leader, row('B', 'Rory McIlroy')], false, 2); expect(c?.name).toBe('2 tied'); expect(c?.sub).toBe('Scottie Scheffler · Rory McIlroy'); noFaces(c); });
  it('final with no champion stays n tied', () => { const c = overviewStrokeCard({ ...tm, winnerId: null }, [leader, row('B', 'Rory McIlroy')], true, 2); expect(c?.name).toBe('2 tied'); noFaces(c); });
  it('a leading team puts each full name on its own line', () => { const c = overviewStrokeCard(tm, [team('T', 'Scottie Scheffler', 'Sam Burns'), team('U', 'Rory McIlroy', 'Shane Lowry', { position: 2, score: -8 })], false, 2); expect(c?.name.split('\n')).toHaveLength(2); expect(c?.name).toContain('Scottie Scheffler'); expect(c?.name).toContain('Sam Burns'); noFaces(c); const { container } = render(<HybridGlassCard card={c!} />); expect(container.querySelector('.ov48-glass-name')?.textContent).toContain('\n'); });
  it('tied teams use full prose names in the sub', () => { const c = overviewStrokeCard(tm, [team('T', 'Scottie Scheffler', 'Sam Burns'), team('U', 'Rory McIlroy', 'Shane Lowry')], false, 2); expect(c?.sub).toContain('Scottie Scheffler'); expect(c?.sub).toContain('Shane Lowry'); expect(c?.sub).toContain(' · '); });
  it('skins single leader shows full name, no photo', () => { const c = overviewSkinsCard(skins(false, [3, 4]), [leader, second], 'pga', false, null); expect(c.name).toBe('Scottie Scheffler'); noFaces(c); });
  it('two tied skins leaders join full names with and', () => { const c = overviewSkinsCard(skins(false, [3, 4, 4, 3]), [leader, second], 'pga', false, null); expect(c.name).toBe('Rory McIlroy and Scottie Scheffler'); noFaces(c); });
  it('finished shared skins uses full names', () => { const c = overviewSkinsCard(skins(true, [3, 4, 4, 3]), [leader, second], 'pga', true, null); expect(c.name).toBe('Rory McIlroy and Scottie Scheffler shared the most'); });
  it('season recap card carries no faces', () => { const src = readFileSync('src/features/tourhub/components/overview-v3/OverviewHybridRecap.tsx', 'utf8'); expect(src).not.toMatch(/faces\s*:/); expect(src).toMatch(/name: winner\.name/); });
  it('glass name wraps with pre-line and never ellipsis; sub has 1.4 line height', () => { const css = readFileSync('src/styles/tour-overview-hybrid.css', 'utf8'); const rule = css.match(/\.ov48-glass-name \{[^}]*\}/)![0]; expect(rule).toMatch(/white-space:pre-line/); expect(rule).toMatch(/overflow:visible/); expect(rule).toMatch(/text-overflow:clip/); expect(rule).toMatch(/overflow-wrap:anywhere/); expect(rule).toMatch(/line-height:1\.2/); expect(rule).not.toMatch(/ellipsis|nowrap/); expect(css).toMatch(/\.ov48-glass-sub \{[^}]*line-height:1\.4/); });
  it('a long name at 320 cannot force horizontal overflow (wraps anywhere, 14px under 360)', () => { const css = readFileSync('src/styles/tour-overview-hybrid.css', 'utf8'); expect(css).toMatch(/max-width:359px\)[^\n]*\.ov48-glass-name \{ font-size:14px; \}/); const c = overviewStrokeCard(tm, [row('A', 'Christiaan Bezuidenhout-Wolstenholme'), second], false, 2); const { container } = render(<div style={{ width: 320 }}><HybridGlassCard card={c!} /></div>); expect(container.querySelector('.ov48-glass-name')?.textContent).toBe('Christiaan Bezuidenhout-Wolstenholme'); });
});
