import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
import { FieldChampions, type FieldChampionsProps } from '@/components/profile/handicap/whs/sections/course-legends/flat/FieldChampions';
import { PostedChampions, DefencePanel } from '@/components/profile/handicap/whs/sections/course-legends/flat/PostedChampions';
import { ProjectedChampions } from '@/components/profile/handicap/whs/sections/course-legends/flat/ProjectedChampions';
import { NobodyHasPlayed } from '@/components/profile/handicap/whs/sections/course-legends/flat/NobodyHasPlayed';
import { ChampionsLoading90, ChampionsError90, type FlatRow } from '@/components/profile/handicap/whs/sections/course-legends/flat/championsFlatBits';
import { championsBranch90, noProjectionReason90, postedTitle90, rivalFirst90, scale90 } from '@/components/profile/handicap/whs/sections/course-legends/flat/champions90Rules';
import { CHAMPIONS_ORDER_ALL_TIME, championsBoardTitle, orderWithWomensRecord } from '@/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder';
import { ghostInsertionIndex } from '@/components/profile/handicap/whs/sections/course-legends/flat/ProjectionGhostRow';
import type { LegendCategory } from '@/lib/gam/types';
afterEach(cleanup);
const inputs = { index: 4, cr: 72, slope: 113, par: 72 };
const projection = { typicalGross: 78, lowGross: 75, highGross: 81, courseHcp: 4, sampleSize: 8 };
const row = (value: number, rank = 1, self = false): FlatRow => ({ value, valueDisplay: String(value), rank, isSelf: self, name: self ? 'Ben Hill' : `Member ${rank}`, userId: String(rank), photoUrl: null, attained_at: '2026-06-01' });
function props(): FieldChampionsProps {
  return { categories: CHAMPIONS_ORDER_ALL_TIME.map(key => ({ key, label: key, short: key })), grouped: new Map([['lowest_gross_all_time', { rows: [row(91)], total: 1 }]]), courseName: 'Tralee', activeKey: 'lowest_gross_all_time', legendWindow: 'all_time', onWindowChange: vi.fn(), canSwitchWindow: true, onSelect: vi.fn(), onConnect: vi.fn(), onSignIn: vi.fn(), onOpenFull: vi.fn(), par: 72, fieldOverPar: 22, rounds: 3 };
}
function state(kind: string, p: FieldChampionsProps) {
  return kind === 'posted' ? <PostedChampions {...p} /> : kind === 'projected' ? <ProjectedChampions {...p} projection={projection} inputs={inputs} /> : <FieldChampions {...p} />;
}
const branch = { loading: false, actorId: 'me', userId: 'me', whsFetched: true, error: false, rows: 3, connected: true, yourRounds: 0, projection: true };
describe('Brief 90 Champions', () => {
  it.each(['field', 'projected', 'posted'])('%s window is first and disappears without 90-day rows', kind => {
    const p = props(); const view = render(state(kind, p));
    expect(view.container.firstElementChild?.firstElementChild?.hasAttribute('data-ch90-window')).toBe(true);
    const controls = view.container.querySelectorAll('[data-ch90-window] button');
    expect(controls.length).toBe(2); fireEvent.click(controls[1]); expect(p.onWindowChange).toHaveBeenCalledWith('90d');
    view.rerender(state(kind, { ...p, canSwitchWindow: false }));
    expect(view.container.querySelector('[data-ch90-window]')).toBeNull();
    expect(view.container.querySelectorAll('section').length).toBeGreaterThan(0);
  });
  it('Nobody, Loading and Error have no window controls', () => {
    const p = props(); const view = render(<NobodyHasPlayed categories={CHAMPIONS_ORDER_ALL_TIME} courseName="Course" showConnect={false} onConnect={p.onConnect} />);
    expect(view.container.querySelector('[data-ch90-window]')).toBeNull();
    view.rerender(<ChampionsLoading90 />); expect(view.container.querySelectorAll('.ch90-bone')).toHaveLength(9); expect(view.container.querySelector('[data-shell87-card]')).not.toBeNull(); expect(view.container.querySelector('[data-ch90-window]')).toBeNull();
    view.rerender(<ChampionsError90 onRetry={p.onConnect} />); expect(view.container.querySelector('[data-ch90-window]')).toBeNull(); fireEvent.click(view.container.querySelector('button') as HTMLButtonElement); expect(p.onConnect).toHaveBeenCalledOnce();
  });
  it.each([[0, 'None of the nine is yours yet'], [1, 'One of the nine is yours'], [2, 'Two of the nine are yours']] as const)('posted grammar for %i held boards', (n, expected) => expect(postedTitle90(n, 9)).toBe(expected));
  it('business never enters projected or posted branches', () => expect(championsBranch90({ ...branch, actorId: 'business', yourRounds: 12 })).toBe('field'));
  it('signed-out members select field', () => expect(championsBranch90({ ...branch, actorId: undefined })).toBe('field'));
  it('pending WHS read selects loading before populated or error branches', () => expect(championsBranch90({ ...branch, whsFetched: false, error: true })).toBe('loading'));
  it('settled error wins over empty, and empty wins over business', () => { expect(championsBranch90({ ...branch, error: true, rows: 0 })).toBe('error'); expect(championsBranch90({ ...branch, rows: 0, actorId: 'business' })).toBe('nobody'); });
  it('only played connected members select posted', () => { expect(championsBranch90({ ...branch, yourRounds: 1 })).toBe('posted'); expect(championsBranch90({ ...branch, connected: false, yourRounds: 1 })).toBe('field'); expect(championsBranch90({ ...branch, yourRounds: null })).toBe('field'); });
  it('projection requires inputs and a computed projection', () => { expect(championsBranch90(branch)).toBe('projected'); expect(championsBranch90({ ...branch, projection: false })).toBe('field'); });
  it('business field has no invitation and signed-out field has a sign-in action', () => {
    const p = props(), view = render(<FieldChampions {...p} connectCard="none" />);
    expect(view.container.querySelector('[data-ch90-cta]')).toBeNull();
    view.rerender(<FieldChampions {...p} connectCard="signIn" />); expect(view.container.querySelector('[data-ch90-cta="signIn"]')).not.toBeNull();
    fireEvent.click(view.container.querySelector('[data-ch90-cta] button') as HTMLButtonElement); expect(p.onSignIn).toHaveBeenCalledOnce(); expect(p.onConnect).not.toHaveBeenCalled();
  });
  it.each(['rating', 'index', 'rounds'] as const)('connected %s fallback never offers connect', reason => {
    const view = render(<FieldChampions {...props()} connectCard="none" noProjection={reason} differentialCount={7} />);
    expect(view.container.querySelector('[data-no-projection]')?.getAttribute('data-no-projection')).toBe(reason); expect(view.container.querySelector('[data-ch90-cta]')).toBeNull(); expect(view.container.querySelector('[data-projection-ghost]')).toBeNull();
  });
  it('reason precedence is missing rating, then index, then finite-round availability', () => { expect(noProjectionReason90(false, null, null)).toBe('rating'); expect(noProjectionReason90(true, null, null)).toBe('index'); expect(noProjectionReason90(true, 4, inputs)).toBe('rounds'); });
  it('Projected internal fallback is connected field without a card', () => { const view = render(<ProjectedChampions {...props()} projection={null} inputs={inputs} differentialCount={7} />); expect(view.container.querySelector('[data-no-projection="rounds"]')).not.toBeNull(); expect(view.container.querySelector('[data-ch90-cta]')).toBeNull(); });
  it.each(['field', 'posted'])('%s never-claimed selection has a message and no All-N link', kind => {
    const p = { ...props(), activeKey: 'most_aces_all_time' as LegendCategory }; const view = render(state(kind, p));
    expect(view.container.querySelector('[data-ch90-unclaimed]')).not.toBeNull(); expect(view.container.querySelector('.ch90-link')).toBeNull(); expect(view.container.querySelector('[data-cp86-meta]')).toBeNull();
  });
  it('in-list self row has the same band as a pinned self row', () => { const p = props(); p.grouped.set(p.activeKey, { rows: [row(65), row(66, 2, true), row(67, 3)], total: 3 }); const view = render(<PostedChampions {...p} />); expect(view.container.querySelectorAll('[data-self-band]')).toHaveLength(1); expect(view.container.querySelector('[data-self-band]')?.getAttribute('data-self')).toBe('1'); });
  it('ghost uses the existing insertion index and the following row has no top rule', () => {
    const p = props(), rows = [row(70), row(78, 2), row(78, 2), row(91, 4)]; p.grouped.set(p.activeKey, { rows, total: 4 });
    const view = render(<ProjectedChampions {...p} projection={projection} inputs={inputs} />); const displayed = Array.from(view.container.querySelectorAll('.ch90-row'));
    expect(displayed.findIndex(el => el.hasAttribute('data-projection-ghost'))).toBe(ghostInsertionIndex(rows, 78));
    expect(displayed[4].hasAttribute('data-ch90-rule')).toBe(false); expect(displayed[3].querySelector('[data-ghost-rank]')?.textContent).toBe('');
  });
  it('board titles cover all ten canonical bases without changing category identity', () => {
    const keys = orderWithWomensRecord(CHAMPIONS_ORDER_ALL_TIME, ['lowest_gross_women_all_time']);
    expect(keys.map(championsBoardTitle)).toEqual(['Lowest gross', "Women's lowest gross", 'Lowest net', 'Best stableford', 'Most aces', 'Most albatrosses', 'Most eagles', 'Most birdies', 'Most rounds', 'Best differential']);
  });
  it('defence tiles use the rival’s first name, never He or She', () => {
    const view = render(<DefencePanel category="most_birdies_all_time" rival={{ ...row(135), name: 'Danny Holmes' }} defence={{ margin: 6, gain90: 8, date: new Date('2027-02-01'), trend: 'closing' }} own90={7} rival90={15} attainedAt="2024-03-01" viewerTotal="141" />);
    const labels = Array.from(view.container.querySelectorAll('[data-ch90-defence-label]')).map(el => el.textContent);
    expect(labels).toEqual(['Danny gains a quarter', 'Danny passes you', 'You have held it']); expect(labels.some(label => /\b(He|She)\b/.test(label ?? ''))).toBe(false); expect(rivalFirst90('Danny Holmes')).toBe('Danny');
  });
  it('women’s board adds the tenth tile with the short Women’s label', () => {
    const p = props(); p.categories = orderWithWomensRecord(CHAMPIONS_ORDER_ALL_TIME, ['lowest_gross_women_all_time']).map(key => ({ key, label: key, short: key }));
    const view = render(<FieldChampions {...p} />); expect(view.container.querySelectorAll('.ch90-cab > [data-category]')).toHaveLength(10); expect(view.container.querySelector('[data-category="lowest_gross_women_all_time"] .ch90-name')?.textContent).toBe("Women's");
  });
  it('scale domain includes all marks with three strokes at either end', () => { const axis = scale90([72, 91, 94]); expect([axis.lo, axis.hi]).toEqual([69, 97]); expect(axis.pos(69)).toBe(0); expect(axis.pos(97)).toBe(100); });
  it('retired kicker and side-rule presentation and rank crown are absent', () => {
    const base = 'src/components/profile/handicap/whs/sections/course-legends/flat/';
    for (const name of ['PostedChampions.tsx', 'ProjectedChampions.tsx']) { const source = readFileSync(base + name, 'utf8'); expect(source).not.toContain('VERDICT_KICKER'); expect(source).not.toContain('champions-empty-said'); }
    expect(readFileSync(base + 'champions90.css', 'utf8')).not.toContain('champions-empty-said');
    const source = readFileSync(base + 'championsFlatBits.tsx', 'utf8'); expect(source.slice(source.indexOf('export const FlatBoardRow'), source.indexOf('export function deficitFor'))).not.toContain('Crown');
  });
});
