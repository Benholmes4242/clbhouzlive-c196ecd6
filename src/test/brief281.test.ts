/** Brief 281: same-day stamps sort in the order they were really collected (Max Ranson's ten on 11 Dec 2026). */
import { describe, expect, it } from 'vitest';
import { groupCollectionByYear, sortCollectionCourses, type CollectionCourse } from '@/features/top100-collection/collectionRules';

const course = (short_name: string, rank: number, date: string | null, at?: string | null): CollectionCourse => ({
  course_id: short_name, rank, name: short_name, short_name, logo_url: null, lat: null, lng: null, nation: 'England', collected: true, date, how: 'rated', at,
});

const max = [
  course("Royal St George's", 7, '2026-12-11', '2026-12-11T10:51:04Z'),
  course('Sunningdale Old', 8, '2026-12-11', '2026-12-11T11:04:50Z'),
  course('Royal Birkdale', 10, '2026-12-11', '2026-12-11T10:43:02Z'),
  course('Cabot Highlands', 20, '2026-12-11', '2026-12-11T10:46:43Z'),
  course('Royal Liverpool', 22, '2026-12-11', '2026-12-11T11:02:42Z'),
  course('Royal Cinque Ports', 30, '2026-12-11', '2026-12-11T10:55:20Z'),
  course('Formby', 41, '2026-12-11', '2026-12-11T10:49:07Z'),
  course('Hillside', 51, '2026-12-11', '2026-12-11T10:53:53Z'),
  course('West Lancashire', 74, '2026-12-11', '2026-12-11T10:59:55Z'),
  course('Wallasey', 94, '2026-12-11', '2026-12-11T10:58:11Z'),
];

describe('Brief 281 Recent follows the clock within a day', () => {
  it('T1 Max\'s ten from 11 Dec run latest first by time, not by list rank', () => {
    expect(sortCollectionCourses(max, 'recent').map(c => c.short_name)).toEqual([
      'Sunningdale Old', 'Royal Liverpool', 'West Lancashire', 'Wallasey', 'Royal Cinque Ports', 'Hillside',
      "Royal St George's", 'Formby', 'Cabot Highlands', 'Royal Birkdale',
    ]);
    expect(groupCollectionByYear(max)[0].courses[0].short_name).toBe('Sunningdale Old');
  });
  it('T2 the day still comes first; without a time, list rank breaks the tie as before', () => {
    const rows = [course('A', 5, '2026-12-10', '2026-12-10T23:59:00Z'), course('B', 9, '2026-12-11', '2026-12-11T00:00:00Z'), course('C', 3, '2026-11-01'), course('D', 2, '2026-11-01'), course('E', 1, null)];
    expect(sortCollectionCourses(rows, 'recent').map(c => c.short_name)).toEqual(['B', 'A', 'D', 'C', 'E']);
  });
  it('T3 on the same day a course with a time sorts ahead of one without; a bad time counts as none', () => {
    const rows = [course('NoTime', 1, '2026-12-11'), course('Timed', 50, '2026-12-11', '2026-12-11T09:00:00Z'), course('Junk', 2, '2026-12-11', 'not a time')];
    expect(sortCollectionCourses(rows, 'recent').map(c => c.short_name)).toEqual(['Timed', 'NoTime', 'Junk']);
  });
});
