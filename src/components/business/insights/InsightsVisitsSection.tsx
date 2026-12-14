/** CB83 / Brief 194 §3 owns one settled snapshot of insights, funnel totals and UTC post
 * dates. Switches retain all previous figures until all reads settle. Failed
 * post-date reads omit markers/posted clauses. CB82/club analytics stay frozen. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBusinessInsights, type BusinessInsights, type InsightsRange } from '@/hooks/useBusinessInsights';
import { useBusinessInsightsFunnel, type BusinessInsightsFunnel } from '@/hooks/useBusinessInsightsFunnel';
import { useBusinessPostDays } from '@/hooks/useBusinessPostDays';
import { formatNumber } from '@/i18n/format';
import { Kicker, SplitBar } from './insightsUi';
import { axisIndices, busiestPeriod, sourceBuckets, visitBuckets, type VisitBucket } from './visitBuckets';
interface Snapshot { insights: BusinessInsights; funnel: BusinessInsightsFunnel; dates: string[]; days: number; businessId: string }
const dayLabel = (day: string, weekday = false) => new Intl.DateTimeFormat('en-GB', weekday ? { weekday: 'short', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`)).replace('Sept', 'Sep');
/** Brief 194 §3 — 7 days leaves room above each bar for its figure. */
export const BAR_SCALE_7 = 78;
export function VisitsBars({ buckets, days }: { buckets: VisitBucket[]; days: number }) {
  const max = Math.max(1, ...buckets.map(b => b.total));
  return <div className="ins-chart" data-days={days}><div className="ins-cols">
    {buckets.map(b => <div className="ins-col" key={b.day} data-day={b.day} data-total={b.total}>
      {b.posts > 0 && <span className="ins-ring" data-posts={b.posts}>{b.posts >= 2 && <span>{formatNumber(b.posts)}</span>}</span>}
      {days === 7 && b.total > 0 && <span className="ins-bn" data-bar-number>{formatNumber(b.total)}</span>}
      <i data-visits-bar data-zero={b.total === 0} style={{ height: b.total === 0 ? 2 : `${b.total / max * (days === 7 ? BAR_SCALE_7 : 100)}%` }} />
    </div>)}
  </div><div className="ins-axis" data-weekdays={days === 7}>
    {axisIndices(buckets.length, days).map(i => { const b = buckets[i]; return b ? <span key={b.day} data-axis-day={b.day}>{dayLabel(b.day, days === 7)}</span> : null; })}
  </div></div>;
}
/** Brief 194 §3 — one card: the chart, then How they found you folded in. */
export function InsightsVisitsCards({ insights, funnel, dates, days }: Omit<Snapshot, 'businessId'>) {
  const { t } = useTranslation('common');
  const k = (key: string, options: Record<string, unknown> = {}) => t(`business.insights.visits.${key}`, { ...options, defaultValue: '' });
  const buckets = visitBuckets(insights.visits_series, dates, days), best = busiestPeriod(buckets, dates, days);
  const sources = sourceBuckets(insights.sources);
  const date = best ? best.dateKind === 'date' ? dayLabel(best.day) : k(best.dateKind) : '';
  const visits = funnel.opened.visits;
  return <div data-section="insights-visits">
    <section className="ins-card" data-card="visits">
      <Kicker left={k(days === 90 ? 'weeklyKicker' : 'kicker')} right={<span data-visit-total={visits} data-golfer-total={funnel.opened.value}>{k('visitCount', { count: visits, n: formatNumber(visits) })}{visits > 0 && <> · {k('golferCount', { count: funnel.opened.value, n: formatNumber(funnel.opened.value) })}</>}</span>} />
      <VisitsBars buckets={buckets} days={days} />
      <div className="ins-legend"><span data-legend="visits"><i className="ins-sq" />{k('legendVisits')}</span>{buckets.some(b => b.posts > 0) && <span data-legend="posts"><i className="ins-rg" />{k('legendPosts')}</span>}</div>
      <p className="ins-line" data-busiest-day={best?.day} data-date-kind={best?.dateKind} data-post-relation={best?.relation ?? 'none'} data-weekly={days === 90} data-empty={!best}>
        {best ? <><b>{k(days === 90 ? 'busiestWeek' : best.relation ? 'busiestDayPosted' : 'busiestDay', { date, count: best.total, n: formatNumber(best.total) })}</b>{best.relation && <> {k(`${best.relation === 'same' ? 'postedSame' : 'postedAfter'}${best.postCount === 2 ? 'Twice' : best.postCount >= 3 ? 'Times' : ''}`, { n: formatNumber(best.postCount) })}</>}</> : k('empty', { days })}
      </p>
      {visits > 0 && <div data-block="sources">
        <div className="ins-sub2"><Kicker left={k('sourcesKicker')} right={<span>{k('sourcesUnit')}</span>} /></div>
        <SplitBar attr="data-source" items={sources.map(s => ({ id: s.name, label: k(`sources.${s.name}`), count: s.count, last: s.name === 'other' }))} />
        {sources.some(s => s.name === 'other') && <p className="ins-fine" data-source-fine>{k('fine')}</p>}
      </div>}
    </section>
  </div>;
}
export function InsightsVisitsSection({ businessId, range }: { businessId: string; range: InsightsRange }) {
  const insights = useBusinessInsights(businessId, range), funnel = useBusinessInsightsFunnel(businessId, insights.days), posts = useBusinessPostDays(businessId, insights.days);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  useEffect(() => {
    if (!insights.isFetched || insights.isPlaceholderData || insights.error || !funnel.isFetched || funnel.isPlaceholderData || funnel.isError || !funnel.data || !posts.isFetched || posts.isPlaceholderData) return;
    setSnapshot({ insights: insights.data, funnel: funnel.data, dates: posts.isError ? [] : posts.data ?? [], days: insights.days, businessId });
  }, [insights.data, insights.days, insights.isFetched, insights.isPlaceholderData, insights.error, funnel.data, funnel.isFetched, funnel.isPlaceholderData, funnel.isError, posts.data, posts.isFetched, posts.isPlaceholderData, posts.isError, businessId]);
  if (!snapshot || snapshot.businessId !== businessId) return null;
  return <InsightsVisitsCards {...snapshot} />;
}