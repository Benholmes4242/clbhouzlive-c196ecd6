/** 57–57E rulings: concrete sample floors and locale-owned lead/position rules. */
import { describe, it, expect, afterEach } from 'vitest';
import { createElement } from 'react';
import { render, cleanup } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { OverviewHybridPhoto } from '@/features/tourhub/components/overview-v3/OverviewHybridPhoto';
import { deriveHeroState } from '@/features/tourhub/components/overview-v3/HybridHero.utils';
import i18next from 'i18next';
import en from '@/locales/en/tourhub.json';
import xa from '@/locales/en-XA/tourhub.json';
import de from '@/locales/de/tourhub.json';
import es from '@/locales/es/tourhub.json';
import ja from '@/locales/ja/tourhub.json';
import ko from '@/locales/ko/tourhub.json';
import { holeAverages } from '@/features/tourhub/components/overview-v3/liveStateRules';
import { leadPhrase, numberWord, positionWord, positionNumber } from '@/features/tourhub/_shared/numberLanguage';
import { wonTitle } from '@/features/tourhub/components/overview-v3/heroHeadRules';
import { raceNarrative } from '@/features/tourhub/tournament-v2/data/tournamentRules';
const translator = (locale: string, data: unknown) => {
  const i = i18next.createInstance();
  void i.init({ lng: locale, resources: { [locale]: { tourhub: data } }, defaultNS: 'tourhub', initAsync: false });
  return (key: string, options?: Record<string, unknown>) => String(i.t(key, options));
};
const t = translator('en', en);
afterEach(cleanup);
describe('Briefs 57–57E rulings', () => {
  it.each(['playoff', 'in_playoff'])('pending %s photo uses PLAYOFF, not Final or a champion', (status) => {
    const i = i18next.createInstance();
    void i.init({ lng: 'en', resources: { en: { tourhub: en } }, defaultNS: 'tourhub', initAsync: false });
    const tournament = { id: 'p', name: 'Pending event', tourSlug: 'pga', tourName: 'PGA Tour', status, startDate: '2026-11-26', endDate: '2026-11-29' };
    const state = deriveHeroState(tournament as never);
    expect(state).toMatchObject({ kind: 'results', variant: 'awaiting-playoff' });
    const { container } = render(createElement(I18nextProvider, { i18n: i }, createElement(OverviewHybridPhoto, {
      tournament: tournament as never, state, rows: [{ id: 'a', position: 1, position_tied: true, score: -10, player: { id: 'a', full_name: 'First Player' } }, { id: 'b', position: 1, position_tied: true, score: -10, player: { id: 'b', full_name: 'Second Player' } }], image: null, dates: null, startDay: null, roundState: null, first: null, zone: null, fieldSize: 2, countdown: [],
    })));
    expect(container.querySelector('[data-overview-photo-kicker-row]')?.textContent).toContain('PLAYOFF');
    expect(container.textContent?.toUpperCase()).not.toContain('FINAL');
    expect(container.textContent?.toUpperCase()).not.toContain('CHAMPION');
  });
  it('non-skins averages still require ten scores, never four or nine', () => {
    expect(holeAverages([{ hole_no: 1, avg_to_par: .5, rounds: 4 }, { hole_no: 2, avg_to_par: .5, rounds: 9 }, { hole_no: 3, avg_to_par: .5, rounds: 10 }]).holes.slice(0, 3).map(h => h.value)).toEqual([null, null, .5]);
  });
  it('four-player skins averages appear only when all four have scored', () => {
    expect(holeAverages([{ hole_no: 1, avg_to_par: .5, rounds: 3 }, { hole_no: 2, avg_to_par: -.5, rounds: 4 }], 4).holes.slice(0, 2).map(h => h.value)).toEqual([null, -.5]);
  });
  it.each([[-3, 'to lead by three'], [-1, 'to lead by one'], [0, 'tied for the lead'], [10, 'to lead by ten'], [11, 'to lead by 11']])('lead %s has positive, worded grammar', (margin, expected) => {
    expect(leadPhrase(Number(margin), t)).toBe(expected);
  });
  it.each([
    ['en', en, 'fourth', '14th', 'ten'], ['en-XA', xa, '[~~fourth~~]', '[~~14th~~]', '[~~ten~~]'],
    ['de', de, 'vierter', '14.', 'zehn'], ['es', es, 'cuarto', '14.º', 'diez'],
    ['ja', ja, '4位', '14位', '十'], ['ko', ko, '4위', '14위', '열'],
  ] as const)('%s owns position and one-through-ten words', (locale, data, fourth, fourteenth, ten) => {
    const tr = translator(locale, data);
    expect(positionWord(4, tr)).toBe(fourth);
    expect(positionNumber(14, tr)).toBe(fourteenth);
    expect(numberWord(10, tr)).toBe(ten);
    for (let n = 1; n <= 10; n++) expect(numberWord(n, tr)).toBe(data.numberLanguage.words[String(n) as keyof typeof data.numberLanguage.words]);
    expect(wonTitle(tr, { positions: [4, 1], playoff: false, weekday: () => 'Sunday' })).toContain(fourth);
  });
  it('the unfolding builder cannot print a negative historical lead', () => {
    const rows = [
      { id: 'a', position: 1, score: -12, round_1: -4, round_2: -8, player: { id: 'a', full_name: 'Current Leader' } },
      { id: 'b', position: 2, score: -10, round_1: -7, round_2: -3, player: { id: 'b', full_name: 'Previous Leader' } },
    ];
    const result = raceNarrative({ venue_par: 72, tour_code: 'pga', start_date: '2026-11-26', winner_id: null } as never, 'live', rows as never).map(p => p.text).join('');
    expect(result).toContain('to lead by three');
    expect(result).not.toMatch(/lead by [-−]/);
  });
});
