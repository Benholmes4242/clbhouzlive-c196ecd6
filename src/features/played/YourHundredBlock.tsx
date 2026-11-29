/** Brief 54 — "Your hundred" above The list. The first arrived progress
 * decides visibility for this page mount; figures and the bar then update in
 * place. Below five played on arrival, the whole block stays absent. */
import React, { useRef } from 'react';
import './played.css';

export const YOUR_HUNDRED_MIN = 5;

const LIST_SHORT_LABELS: Record<string, string> = {
  global: 'Global',
  'gb-i': 'GB&I',
  europe: 'Europe',
  usa: 'USA',
};
const listShortLabel = (slug: string) => LIST_SHORT_LABELS[slug] ?? slug;

export function YourHundredBlock({ memberId, listSlug, played, rated, total, ready = true }: {
  memberId: string | undefined;
  listSlug: string;
  played: number;
  rated: number;
  total: number;
  ready?: boolean;
}) {
  const frozenShow = useRef<boolean | null>(null);
  if (memberId && ready && frozenShow.current === null) frozenShow.current = played >= YOUR_HUNDRED_MIN;
  if (!memberId || frozenShow.current !== true) return null;

  const pct = (n: number) => `${total > 0 ? Math.min(100, (n / total) * 100) : 0}%`;
  return (
    <section data-your-hundred>
      <div className="pl-yh">
        <div className="pl-yh-l">
          <div className="pl-eb">YOUR HUNDRED · {listShortLabel(listSlug).toUpperCase()}</div>
          <div className="pl-yhn"><b>{played}</b> played <span className="pl-dot">·</span> <b>{rated}</b> rated</div>
        </div>
      </div>
      <div className="pl-bar" data-your-hundred-bar aria-hidden>
        <i data-p style={{ width: pct(played) }} />
        <i data-r style={{ width: pct(rated) }} />
      </div>
    </section>
  );
}
