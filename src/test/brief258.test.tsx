import { describe, expect, it } from 'vitest';
import { selectBigOnes, type BigOnesEvent } from '@/features/tourhub/overview/sections/bigOnesRules';

function event(name: string, date: string, year = 2027, tour = 'EURO'): BigOnesEvent {
  return {
    id: `${name}-${date}-${year}`,
    name,
    start_date: date,
    end_date: date,
    status: 'scheduled',
    golf_course_id: `course-${date}`,
    venue_name: null,
    season: { tour_name: tour, year },
  };
}
const photos = (rows: BigOnesEvent[]) => new Map(rows.map(row => [row.id, '/photo.jpg']));

describe('Brief 258 whole-season big ones', () => {
  it('shows all ten big ones in one season, in date order', () => {
    const rows = Array.from({ length: 10 }, (_, i) => event('Masters Tournament', `2027-${String(i + 1).padStart(2, '0')}-08`));
    const result = selectBigOnes([...rows].reverse(), 'all', '2027-01-01', photos(rows));
    expect(result.state).toBe('big');
    expect(result.cards).toHaveLength(10);
    expect(result.cards.map(row => row.id)).toEqual(rows.map(row => row.id));
  });

  it('excludes a 2028-season big one while 2027 big ones remain', () => {
    const current = [event('Masters Tournament', '2027-04-08'), event('U.S. Open', '2027-06-17'), event('Ryder Cup', '2027-09-24')];
    const next = event('Masters Tournament', '2028-04-06', 2028);
    const rows = [next, ...current];
    const result = selectBigOnes(rows, 'all', '2027-01-01', photos(rows));
    expect(result.state).toBe('big');
    expect(result.cards.map(row => row.id)).toEqual(current.map(row => row.id));
    expect(result.cards.map(row => row.season?.year)).toEqual([2027, 2027, 2027]);
  });

  it('shows the 2028 season when every 2027 big one has passed', () => {
    const past = [event('Masters Tournament', '2027-04-08'), event('Ryder Cup', '2027-09-24')];
    const next = [event('Masters Tournament', '2028-04-06', 2028), event('U.S. Open', '2028-06-15', 2028), event('The Open Championship', '2028-07-20', 2028)];
    const rows = [...next].reverse().concat(past);
    const result = selectBigOnes(rows, 'all', '2027-10-01', photos(rows));
    expect(result.state).toBe('big');
    expect(result.cards.map(row => row.id)).toEqual(next.map(row => row.id));
    expect(result.cards.every(row => row.season?.year === 2028)).toBe(true);
  });

  it('All tours shows the nine named 2027 events ending with the Ryder Cup', () => {
    const names = ['Masters Tournament', 'The Chevron Championship', "U.S. Women's Open presented by Ally", 'U.S. Open', "KPMG Women's PGA Championship", 'The Amundi Evian Championship', 'The Open Championship', "AIG Women's Open", 'Ryder Cup'];
    const dates = ['2027-04-08', '2027-04-22', '2027-06-03', '2027-06-17', '2027-06-24', '2027-07-08', '2027-07-15', '2027-08-05', '2027-09-24'];
    const rows = names.map((name, i) => event(name, dates[i]));
    const result = selectBigOnes([...rows].reverse(), 'all', '2027-01-01', photos(rows));
    expect(result.state).toBe('big');
    expect(result.cards).toHaveLength(9);
    expect(result.cards.map(row => row.name)).toEqual(names);
    expect(result.cards[result.cards.length - 1].name).toBe('Ryder Cup');
  });

  it('road-ahead still tops up to six cards in date order', () => {
    const rows = [event('Korn Ferry Tour Championship', '2027-10-08', 2027, 'PGAD'), ...Array.from({ length: 7 }, (_, i) => event(`Next ${i}`, `2027-0${i + 1}-08`, 2027, 'PGAD'))];
    const result = selectBigOnes(rows, 'pgad', '2027-01-01', photos(rows));
    expect(result.state).toBe('road');
    expect(result.cards).toHaveLength(6);
    expect(result.cards.map(row => row.name)).toEqual(['Next 0', 'Next 1', 'Next 2', 'Next 3', 'Next 4', 'Korn Ferry Tour Championship']);
  });
});