/** Brief 266 — the profile's Top 100 courses row: one tile per list, each
 *  opening that list's passport. Own profile: every list the titles read sends,
 *  in its order. Someone else's (or own before the titles read has lists):
 *  only the lists earned, because a visitor can only open an earned list's passport. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from '@/features/honours/HonourMedal';
import type { HonourRow, HonourTier } from '@/features/honours/honourTypes';
import type { Top100Progress } from '@/features/honours/titleTypes';
import '@/features/honours/honours.css';
import './top100Courses.css';

export interface Top100CourseTile { scope: string; label: string; value: number; tier: HonourTier | null }

const SHORT: Record<string, string> = { 'gb-i': 'GB&I', global: 'Worldwide', europe: 'Europe', usa: 'USA' };
const ORDER = ['gb-i', 'global', 'europe', 'usa'];
export const top100ShortLabel = (scope: string, label: string): string => SHORT[scope] ?? label;

export function top100CourseTiles(honours: HonourRow[], progress: Top100Progress[] | null, own: boolean): Top100CourseTile[] {
  if (own && progress && progress.length > 0) {
    return progress.map((p) => ({ scope: p.scope_key, label: top100ShortLabel(p.scope_key, p.label), value: Number(p.value) || 0, tier: (p.tier as HonourTier | null) ?? null }));
  }
  const rank = (scope: string) => { const i = ORDER.indexOf(scope); return i < 0 ? ORDER.length : i; };
  return honours.filter((row) => row.kind === 'top100' && row.tier != null)
    .sort((a, b) => rank(a.scope_key ?? '') - rank(b.scope_key ?? ''))
    .map((row) => ({ scope: row.scope_key ?? '', label: top100ShortLabel(row.scope_key ?? '', row.label), value: Number(row.value) || 0, tier: row.tier }));
}

export const Top100Courses: React.FC<{ tiles: Top100CourseTile[]; own: boolean; onOpen: (scope: string) => void }> = ({ tiles, own, onOpen }) => {
  if (tiles.length === 0) return null;
  return (
    <Section86 testId="top100-courses">
      <div data-top100-courses={own ? 'own' : 'visitor'}>
        <Head86 kicker="Top 100 courses" title="" />
        <div className="hon-sec">
          <div className="hon-grid" data-top100-courses-grid>
            {tiles.map((tile) => (
              <Pressable as="button" key={tile.scope} className="hon-tile" innerClassName="hon-tile-in" innerStyle={{ display: 'flex' }}
                data-honour-tile={`top100:${tile.scope}`} data-top100-course-tile={tile.scope} aria-label={`${tile.label}, ${tile.value} of 100`}
                onPress={() => { void analyticsEvents.track('honour_tile_tap', { kind: 'top100', scope: tile.scope, own }); onOpen(tile.scope); }}>
                <HonourMedal kind="top100" tier={tile.tier ?? 'bronze'} size={60} locked={tile.tier == null} />
                <b className="hon-fig t100c-fig">{tile.value}<em>/100</em></b>
                <span className="hon-lab">{tile.label}</span>
              </Pressable>
            ))}
          </div>
          {own && <p className="t100c-note" data-top100-courses-note>Tap a list to open its passport.</p>}
        </div>
      </div>
    </Section86>
  );
};

export const Top100CoursesShell: React.FC = () => (
  <Section86 testId="top100-courses">
    <div data-top100-courses="loading" aria-hidden="true">
      <Head86 kicker="Top 100 courses" title="" />
      <div className="hon-sec"><div className="hon-grid">{[0, 1, 2, 3].map((i) => (
        <div className="hon-shell" key={i} data-top100-course-shell><span className="hon-sk sq" /><span className="hon-sk ln" /><span className="hon-sk ln2" /></div>
      ))}</div></div>
    </div>
  </Section86>
);

export default Top100Courses;
