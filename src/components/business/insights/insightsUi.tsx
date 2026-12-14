/**
 * Brief 194 — the pieces every Insights card shares (signed-off
 * insights_page_mock.html): kicker row, change mark, bar row, split bar and
 * tile. Geometry lives once in index.css (.ins-*); nothing here reads data.
 * Change marks follow the funnel's changeOf rule: a count below a previous
 * base of 20, a percentage from 20 up, green up, grey "fewer" down, never red.
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { changeOf, changeText } from './InsightsFunnel';

/** Renders `<b>…</b>` spans from a translated string as bold ink spans. */
export const bolded = (s: string): ReactNode[] =>
  s.split(/<b>(.*?)<\/b>/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

export const Kicker = ({ left, right }: { left: ReactNode; right?: ReactNode }) => (
  <div className="insights-visits-kicker"><span>{left}</span>{right !== undefined && right !== null && right}</div>
);

/** `funnel` marks carry the text in data-change; `title` marks the direction. */
export const ChangeMark = ({ value, prev, attrs = 'title' }: { value: number; prev: number; attrs?: 'funnel' | 'title' }) => {
  const { t } = useTranslation('common');
  const c = changeOf(value, prev);
  if (!c) return null;
  const n = c.mode === 'pct' ? `${c.n}%` : String(c.n);
  const data = attrs === 'funnel'
    ? { 'data-change': changeText(c), 'data-dir': c.dir }
    : { 'data-change': c.dir, 'data-change-text': changeText(c) };
  return (
    <em className="ins-chg" data-up={c.dir === 'up' || undefined} {...data}>
      {c.dir === 'up'
        ? t('business.insights.funnel.changeUp', { n, defaultValue: '' })
        : t('business.insights.funnel.changeDown', { n, defaultValue: '' })}
    </em>
  );
};

export const SubHead = ({ children }: { children: ReactNode }) => <div className="ins-mini" data-sub-head>{children}</div>;

export const BarRow = ({ label, count, max, value, pct, tone, elsewhere = false, low = false, attrs = {}, labelAttrs = {} }: {
  label: string; count: number; max: number;
  /** Printed value when it is not the plain count (a review average). */
  value?: string;
  /** Fill width when it is not count ÷ max (the 5–10 review scale). */
  pct?: number;
  /** A rating's own ink (ratingTone owns it); bars of counts take the stylesheet's. */
  tone?: string;
  elsewhere?: boolean; low?: boolean;
  attrs?: Record<string, string | number | undefined>; labelAttrs?: Record<string, string | undefined>;
}) => {
  const width = pct ?? (max > 0 ? (count / max) * 100 : 0);
  return (
    <div className="ins-hb" data-elsewhere={elsewhere || undefined} data-low={low || undefined} {...attrs}>
      <span data-label {...labelAttrs}>{label}</span>
      <div className="ins-hbt"><i data-bar style={{ width: `${Math.min(100, Math.max(0, width))}%`, ...(tone ? { background: tone } : null) }} /></div>
      <b data-value style={tone ? { color: tone } : undefined}>{value ?? formatNumber(count)}</b>
    </div>
  );
};

export interface SplitItem { id: string; label: string; count: number; last?: boolean }
/** Colour by position: 1st, 2nd, 3rd, then the faintest; `last` is always faintest. */
export const splitTone = (index: number, last = false): string => (last || index >= 3 ? 'x' : String(index));
export const sharePct = (count: number, total: number): number => (total > 0 ? Math.round((count / total) * 100) : 0);
/**
 * Brief 195 — the shares of ONE split, worked out together (largest remainder):
 * floor each count ÷ total × 100, then hand the leftover points, one each, to
 * the largest remainders (ties to the earlier row). Always totals exactly 100
 * when total > 0; every row is 0 when total is 0.
 *
 * Brief 196 — `points` and `total` are optional and default to 100 and the sum
 * of the counts, so Insights is unchanged. Your courses passes both when some
 * rows of a split are labelled apart (under 1%) and the rest share what is left.
 */
export const splitShares = (counts: number[], points = 100, total = counts.reduce((n, c) => n + c, 0)): number[] => {
  if (!(total > 0)) return counts.map(() => 0);
  const shares = counts.map(c => Math.floor((c * 100) / total));
  // Integer remainders (count × 100 mod total) keep ties exact.
  const order = counts.map((c, i) => ({ i, rem: (c * 100) % total })).sort((x, y) => y.rem - x.rem || x.i - y.i);
  let left = points - shares.reduce((n, v) => n + v, 0);
  for (let k = 0; left > 0; k += 1, left -= 1) shares[order[k % order.length].i] += 1;
  return shares;
};

export const SplitBar = ({ items, attr, valueAttr = 'data-value' }: { items: SplitItem[]; attr: string; valueAttr?: string }) => {
  const shares = splitShares(items.map(s => s.count));
  return (
    <>
      <div className="ins-seg" data-split>
        {items.map((s, i) => s.count > 0 && <i key={s.id} data-segment={s.id} data-tone={splitTone(i, s.last)} style={{ flexGrow: s.count }} />)}
      </div>
      <div className="ins-srcs">
        {items.map((s, i) => (
          <div className="ins-src" key={s.id} {...{ [attr]: s.id }} data-count={s.count}>
            <i data-tone={splitTone(i, s.last)} />
            <span>{s.label}</span>
            <b {...{ [valueAttr]: s.id }}>{formatNumber(s.count)}</b>
            <em data-share={shares[i]}>{shares[i]}%</em>
          </div>
        ))}
      </div>
    </>
  );
};

export const Tile = ({ id, figure, label, value }: { id: string; figure: string; label: ReactNode; value?: number | null }) => (
  <div className="ins-t" data-tile={id} data-value={value ?? undefined}>
    <b>{figure}</b>
    <span>{label}</span>
  </div>
);
