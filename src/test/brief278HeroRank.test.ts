/**
 * Brief 278: the course hero's published-rank line.
 * Ranks come from list memberships; labels are the stored list labels.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { heroRankPlacements } from '@/components/courses/course-detail/CourseHeroRank';
import { allListRanks, type MembershipRow } from '@/lib/courses/listRank';

const list = (slug: string, short_label: string, sort_order: number) => ({ slug, short_label, name: `${short_label} Top 100`, is_active: true, sort_order });
const GLOBAL = list('global', 'Global', 1);
const GBI = list('gb-i', 'GB&I', 2);
const USA = list('usa', 'USA', 3);
const EUROPE = list('europe', 'Europe', 4);
const row = (rank: number, l: MembershipRow['top100_lists']): MembershipRow => ({ course_id: 'c', rank, top100_lists: l });
const line = (rows: MembershipRow[]) => {
  const p = heroRankPlacements(allListRanks(['c'], rows).get('c'));
  return p ? p.map((x) => `${x.label} #${x.rank}`).join(' · ') : null;
};

describe('Brief 278 hero rank line', () => {
  it('Global + list reads Global first, then the list, with stored labels', () => {
    expect(line([row(30, GBI), row(67, GLOBAL)])).toBe('Global #67 · GB&I #30');
    expect(line([row(1, USA), row(1, GLOBAL)])).toBe('Global #1 · USA #1');
    expect(line([row(12, EUROPE), row(88, GLOBAL)])).toBe('Global #88 · Europe #12');
  });
  it('list only', () => {
    expect(line([row(30, GBI)])).toBe('GB&I #30');
    expect(line([row(68, EUROPE)])).toBe('Europe #68');
  });
  it('Global only', () => {
    expect(line([row(67, GLOBAL)])).toBe('Global #67');
  });
  it('on no list: the line is absent', () => {
    expect(line([])).toBeNull();
    expect(heroRankPlacements(undefined)).toBeNull();
  });
  it('two regional lists: Global alone when held, otherwise no line, never a chosen one', () => {
    expect(line([row(67, GLOBAL), row(30, GBI), row(12, EUROPE)])).toBe('Global #67');
    expect(line([row(30, GBI), row(12, EUROPE)])).toBeNull();
  });
  it('never reads the course rank columns', () => {
    const src = readFileSync('src/components/courses/course-detail/CourseHeroRank.tsx', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(src).not.toMatch(/global_rank|regional_rank|usa_rank|country/);
  });
});
