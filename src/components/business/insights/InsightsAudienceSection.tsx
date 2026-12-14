/**
 * CB84 / Brief 194 §5 — "Who they are", the block inside Your followers that
 * was the Your golfers card. Draws nothing until the audience read settles,
 * nothing if it fails or the server says 'none'. The server owns every privacy
 * merge — bands and regions render exactly as returned, in the returned order,
 * and the block ignores the 7/30/90 picker. followers_total is never shown:
 * the card's one follower total is the followers read's.
 */
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { useBusinessAudience, bandLabel, formatMedian, type BusinessAudience } from '@/hooks/useBusinessAudience';
import { BarRow, Kicker, SubHead, Tile } from './insightsUi';

type K = (key: string, o?: Record<string, unknown>) => string;

/** Brief 192 §4 / 194 §5 — a single band only repeats the tiles. */
export const BANDS_MIN = 2;

const Ready = ({ a, k }: { a: BusinessAudience; k: K }) => {
  const bandMax = Math.max(1, ...a.bands.map(b => b.count));
  const regionRows: { region: string; count: number; elsewhere: boolean }[] = a.elsewhere == null ? [] : [
    ...a.regions.map(r => ({ ...r, elsewhere: false })),
    ...(a.elsewhere > 0 ? [{ region: k('elsewhere'), count: a.elsewhere, elsewhere: true }] : []),
  ];
  const regionMax = Math.max(1, ...regionRows.map(r => r.count));
  return (
    <>
      <div className="ins-tiles2">
        <Tile id="handicap" figure={formatNumber(a.with_handicap)} value={a.with_handicap} label={k('tileHandicap')} />
        <Tile id="median" figure={a.median == null ? '–' : formatMedian(a.median)} value={a.median} label={k('tileMedian', { n: formatNumber(a.with_handicap) })} />
      </div>
      {a.bands.length >= BANDS_MIN && (
        <>
          <SubHead>{k('handicapsKicker')}</SubHead>
          <div data-rows="bands">
            {a.bands.map(b => (
              <BarRow key={`${b.from}-${b.to}`} label={bandLabel(b.from, b.to)} count={b.count} max={bandMax}
                attrs={{ 'data-band': `${b.from}-${b.to}`, 'data-count': b.count }} />
            ))}
          </div>
        </>
      )}
      {regionRows.length > 0 && (
        <>
          <SubHead>{k('regionsKicker')}</SubHead>
          <div data-rows="regions">
            {regionRows.map(r => (
              <BarRow key={r.elsewhere ? 'elsewhere' : r.region} label={r.region} count={r.count} max={regionMax}
                elsewhere={r.elsewhere} attrs={{ 'data-region': r.elsewhere ? 'elsewhere' : r.region, 'data-count': r.count }} />
            ))}
          </div>
        </>
      )}
      <p className="ins-fine" data-fine="who">{k('whoFine')}</p>
    </>
  );
};

export function InsightsAudienceSection({ businessId }: { businessId: string; businessName?: string }) {
  const { t } = useTranslation('common');
  const q = useBusinessAudience(businessId);
  if (!q.isFetched || q.isError || !q.data) return null;
  const a = q.data;
  if (a.state === 'none') return null;
  const k: K = (key, options = {}) => t(`business.insights.golfers.${key}`, { ...options, defaultValue: '' });
  return (
    <div data-block="who" data-state={a.state}>
      <div className="ins-sub2"><Kicker left={k('whoKicker')} /></div>
      {a.state === 'ready' && <Ready a={a} k={k} />}
      {a.state === 'not_enough' && (
        <>
          <div className="ins-wait" data-with-handicap={a.with_handicap}>
            <b>{a.with_handicap === 0 ? k('leadZero') : k('lead', { count: a.with_handicap, n: formatNumber(a.with_handicap) })}</b>{' '}
            {k('notEnoughBody')}
            <div className="ins-ptrack">
              <i data-progress={a.with_handicap} style={{ width: `${Math.min(100, (a.with_handicap / 10) * 100)}%` }} />
            </div>
          </div>
          <p className="ins-fine" data-fine="not-affected">{k('notAffected')}</p>
        </>
      )}
    </div>
  );
}
