/** Brief 266 — the profile's Top 100 courses row, one per list, each opening
 *  that list's collection. Brief 267 — each list is a small leather cover (H1,
 *  from profile_passports_mock.html): crest, the list, the count out of 100,
 *  and a "New" label on your own row until you have opened any collection.
 *  Own profile: every list the titles read sends, in its order. Someone else's
 *  (or own before the titles read has lists): only the lists earned, because a
 *  visitor can only open an earned list's collection. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { analyticsEvents } from '@/utils/analyticsEvents';
import type { HonourRow, HonourTier } from '@/features/honours/honourTypes';
import type { Top100Progress } from '@/features/honours/titleTypes';
import { useTop100CollectionsOpened, useTop100NewCounts } from './useTop100Card';
import './top100Courses.css';

export interface Top100CourseTile { scope: string; label: string; value: number; tier: HonourTier | null }

const SHORT: Record<string, string> = { 'gb-i': 'GB&I', global: 'Worldwide', europe: 'Europe', usa: 'USA' };
const ORDER = ['gb-i', 'global', 'europe', 'usa'];
/** The leather each list is bound in. Anything new falls back to graphite. */
export const COVER_LEATHER: Record<string, string> = { 'gb-i': '#4A1E27', global: '#1B2740', europe: '#1D3427', usa: '#2A2E3A' };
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

/** Brief 275: the cover's finish follows the stamp count - 1-9 as it was, 10 gilt crest, 25 page block, 50 gilt rule, 100 complete. */
export function coverStage(value: number): 1 | 2 | 3 | 4 | 5 {
  const n = Number.isFinite(value) ? value : 0;
  return n >= 100 ? 5 : n >= 50 ? 4 : n >= 25 ? 3 : n >= 10 ? 2 : 1;
}

export const CoverCrest: React.FC<{ size?: number; foil?: boolean }> = ({ size = 22, foil = false }) => {
  const id = `t100c-gilt${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const stroke = foil ? `url(#${id})` : 'currentColor';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className={foil ? 't100c-crest t100c-crest-foil' : 't100c-crest'}>
      {foil && <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBEFCB" /><stop offset=".45" stopColor="#D9B86A" /><stop offset=".7" stopColor="#F3DFAA" /><stop offset="1" stopColor="#B8954C" /></linearGradient></defs>}
      <circle cx="50" cy="50" r="46" fill="none" stroke={stroke} strokeWidth="3" />
      <circle cx="50" cy="50" r="38" fill="none" stroke={stroke} strokeWidth="1.4" />
      <path d="M44 72 V27 l20 7 -20 7" fill="none" stroke={stroke} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M32 73 q18 -7 36 0" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export const Top100Courses: React.FC<{ tiles: Top100CourseTile[]; own: boolean; isNew?: boolean; waiting?: Record<string, number> | null; onOpen: (scope: string) => void }> = ({ tiles, own, isNew = false, waiting = null, onOpen }) => {
  if (tiles.length === 0) return null;
  return (
    <Section86 testId="top100-courses">
      <div data-top100-courses={own ? 'own' : 'visitor'}>
        <div className="cp86-head t100c-head" data-ov48-head>
          <div><span className="ov48-kicker">Top 100 courses{own && isNew && <span className="t100c-new" data-top100-courses-new>New</span>}</span></div>
        </div>
        <div className="hon-sec">
          <div className="t100c-row" data-top100-courses-grid>
            {tiles.map((tile) => { const stage = coverStage(tile.value); const foil = stage === 5 ? ' t100c-foil' : ''; return (
              <Pressable as="button" key={tile.scope} className="t100c-cover" innerClassName={`t100c-cover-in t100c-s${stage}`} innerStyle={{ display: 'flex' }} data-cover-stage={stage}
                style={{ ['--t100c-leather' as string]: COVER_LEATHER[tile.scope] ?? '#2A2E3A' }}
                data-honour-tile={`top100:${tile.scope}`} data-top100-course-tile={tile.scope} data-tier={tile.tier ?? 'none'} aria-label={`${tile.label} Top 100, ${tile.value} of 100`}
                onPress={() => { void analyticsEvents.track('honour_tile_tap', { kind: 'top100', scope: tile.scope, own }); onOpen(tile.scope); }}>
                {own && (waiting?.[tile.scope] ?? 0) > 0 && <span className="t100c-waiting" data-top100-waiting={waiting![tile.scope]}>+{waiting![tile.scope]}</span>}
                {stage >= 4 && <i className="t100c-rule" aria-hidden="true" data-cover-rule />}
                <CoverCrest foil={stage >= 2} />
                <span className={`t100c-name${foil}`}>{tile.label}</span>
                <span className={`t100c-sub${foil}`}>{stage === 5 ? 'Complete' : 'Top 100'}</span>
                <b className={`t100c-n${foil}`}>{tile.value}{stage < 5 && <em>/100</em>}</b>
              </Pressable>
            ); })}
          </div>
          {own && <p className="t100c-note" data-top100-courses-note>A stamp for every Top 100 course you play, review or tick. Tap a passport to open it.</p>}
        </div>
      </div>
    </Section86>
  );
};

/** Brief 267 — your own row, reading whether you have opened a collection yet.
 *  Only mounted when there are covers to show, so it never reads for nothing. */
export const Top100CoursesLive: React.FC<{ userId: string; tiles: Top100CourseTile[]; own: boolean; onOpen: (scope: string) => void }> = ({ userId, ...props }) => {
  const opened = useTop100CollectionsOpened(userId, props.own && props.tiles.length > 0);
  /* Brief 271: "+3" on a cover when stamps are waiting on a list you have opened before. */
  const waiting = useTop100NewCounts(userId, props.own && props.tiles.length > 0);
  return <Top100Courses {...props} isNew={opened.data === false} waiting={waiting.data ?? null} />;
};

export const Top100CoursesShell: React.FC = () => (
  <Section86 testId="top100-courses">
    <div data-top100-courses="loading" aria-hidden="true">
      <Head86 kicker="Top 100 courses" title="" />
      <div className="hon-sec"><div className="t100c-row">{[0, 1, 2, 3].map((i) => (
        <span className="t100c-shell" key={i} data-top100-course-shell />
      ))}</div></div>
    </div>
  </Section86>
);

export default Top100Courses;
