/**
 * CATEGORY BARS 2×2 (signed-off mock category-bars-2x2-signed-off.html) — the
 * ONE shared category breakdown: word and score above a 6px white bar filled
 * to the average on a 0–10 scale, in a 2×2 grid. Replaces the range bands on
 * the Course tab (WhatPeopleSay), the Reviews tab (FewReviews, WhatTheyScored)
 * and the business profile's "What golfers say" (ClubWhatGolfersSay).
 *
 * ALL WHITE: the fill is the same A.INK as the figure — no green, no grey and
 * no score-tone or fill-percent helper anywhere in this component. Null values
 * are left out; when nothing is left, nothing renders. The
 * four known categories always print design, condition, clubhouse, facilities
 * whatever order they arrive in; any other key follows in arrival order.
 */
import React from 'react';
import { A, SANS, FIGS } from '@/features/courses/components/holes/analytical/tokens';

export interface CategoryBarItem {
  key: string;
  label: string;
  value: number | null;
  /** Brief 86 (opt-in, `viewerTicks`): the viewer's own score for this category. */
  you?: number | null;
}

const ORDER = ['design', 'condition', 'clubhouse', 'facilities'];

/** Brief 86 B3 — opt-in Course-tab appearance: 5px track, 0.85 fill, gaps 16/18,
 *  and an amber tick + "You {score}" only where the viewer scored. Default
 *  callers (Reviews tab, club profile) are unchanged. */
const VIEWER_AMBER = '#F7931E';

export const CategoryBarGrid: React.FC<{ items: readonly CategoryBarItem[]; viewerTicks?: boolean }> = ({ items, viewerTicks = false }) => {
  const present = items.filter((item) => item.value != null);
  if (present.length === 0) return null;
  // Stable sort: the four known categories first in the fixed order, extras after in arrival order.
  const ordered = [...present].sort((a, b) => {
    const ia = ORDER.indexOf(a.key);
    const ib = ORDER.indexOf(b.key);
    return (ia === -1 ? ORDER.length : ia) - (ib === -1 ? ORDER.length : ib);
  });
  if (viewerTicks) {
    return (
      <div
        data-category-bar-grid
        data-viewer-ticks
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 18, rowGap: 16, fontFamily: SANS }}
      >
        {ordered.map((item) => {
          const value = item.value as number;
          const you = item.you != null && Number.isFinite(item.you) ? item.you : null;
          const pct = (n: number) => `${Math.max(0, Math.min(10, n)) * 10}%`;
          return (
            <div key={item.key} data-category-bar={item.key} style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 13, color: 'rgba(248,250,252,0.7)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.label}
                </span>
                <span data-category-figure style={{ fontSize: 15, fontWeight: 700, color: A.INK, flexShrink: 0, ...FIGS }}>
                  {value.toFixed(1)}
                </span>
              </div>
              <div style={{ position: 'relative', height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.12)', marginTop: 8 }}>
                <div data-category-fill style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 3, background: 'rgba(248,250,252,0.85)', width: pct(value) }} />
                {you != null ? (
                  <span data-category-you-tick aria-hidden="true" style={{ position: 'absolute', top: -4, width: 2, height: 13, marginLeft: -1, borderRadius: 1, background: VIEWER_AMBER, left: pct(you) }} />
                ) : null}
              </div>
              {you != null ? (
                <div data-category-you style={{ marginTop: 5, fontSize: 10.5, fontWeight: 600, color: VIEWER_AMBER, ...FIGS }}>
                  You {you.toFixed(1)}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div
      data-category-bar-grid
      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 22, rowGap: 20, fontFamily: SANS }}
    >
      {ordered.map((item) => {
        const value = item.value as number;
        return (
          <div key={item.key} data-category-bar={item.key} style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: A.MUTE, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </span>
              <span data-category-figure style={{ fontSize: 15, fontWeight: 700, color: A.INK, flexShrink: 0, ...FIGS }}>
                {value.toFixed(1)}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 4, background: A.TRACK, marginTop: 9, overflow: 'hidden' }}>
              <div data-category-fill style={{ height: '100%', borderRadius: 4, background: A.INK, width: `${Math.max(0, Math.min(10, value)) * 10}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryBarGrid;
