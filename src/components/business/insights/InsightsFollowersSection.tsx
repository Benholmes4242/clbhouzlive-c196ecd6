/**
 * CB86 / Brief 194 §5 — "Your followers". Draws nothing until the followers
 * read settles and nothing if it fails; period switches keep the previous
 * card. Every figure is the server's. The one follower total is
 * `followers` (the team left out). The card also holds Who they are (what was
 * the Your golfers card); the followers who saw a post moved to Your posts.
 * The today/yesterday rule is the visits card's UTC day rule.
 */
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { useBusinessFollowers, type BusinessFollowers } from '@/hooks/useBusinessFollowers';
import { InsightsAudienceSection } from './InsightsAudienceSection';
import { ChangeMark, Kicker, bolded } from './insightsUi';
import { utcDay, previousDay } from './visitBuckets';
import { postDate } from './InsightsPostsSection';

type K = (key: string, o?: Record<string, unknown>) => string;

export const REACH_MIN_PCT = 2;
export function reachPct(reached: number, followers: number): number {
  if (followers <= 0 || reached <= 0) return 0;
  return Math.min(100, Math.max(REACH_MIN_PCT, (reached / followers) * 100));
}

export type LastFollowKind = 'today' | 'yesterday' | 'date';
export function lastFollowKind(iso: string, today = utcDay(new Date())): LastFollowKind {
  const day = utcDay(iso);
  return day === today ? 'today' : day === previousDay(today) ? 'yesterday' : 'date';
}

const Card = ({ d, days, businessName, businessId, k }: { d: BusinessFollowers; days: number; businessName: string; businessId: string; k: K }) => {
  if (d.followers === 0) {
    return (
      <section className="ins-card" data-card="followers" data-state="none">
        <Kicker left={k('kicker')} />
        <h3 className="ins-title" data-title="none">{k('noneTitle', { business: businessName })}</h3>
        <p className="ins-line2" data-line="none">{k('noneLine')}</p>
      </section>
    );
  }
  const title = d.new === 0 ? k(`titleZero_${days}`) : k(`title_${days}`, { count: d.new, n: formatNumber(d.new) });
  const lastKind = d.last_new_at ? lastFollowKind(d.last_new_at) : null;
  return (
    <section className="ins-card" data-card="followers" data-state="ready">
      <Kicker left={k('kicker')} right={<span data-total={d.followers}>{k('inTotal', { n: formatNumber(d.followers) })}</span>} />
      <h3 className="ins-title" data-title={d.new === 0 ? 'zero' : 'new'} data-new={d.new}>
        {title}
        <ChangeMark value={d.new} prev={d.prev} />
      </h3>
      {d.last_new_at && lastKind && (
        <p className="ins-line2" data-last={lastKind}>
          {bolded(lastKind === 'date' ? k('lastDate', { date: postDate(d.last_new_at) }) : k(lastKind === 'today' ? 'lastToday' : 'lastYesterday'))}
        </p>
      )}
      {d.merge_in_period && <p className="ins-fine" data-fine="merge">{k('mergeFine')}</p>}
      <InsightsAudienceSection businessId={businessId} />
    </section>
  );
};

export function InsightsFollowersSection({ businessId, businessName, days }: { businessId: string; businessName: string; days: number }) {
  const { t } = useTranslation('common');
  const q = useBusinessFollowers(businessId, days);
  if (q.isError || !q.data) return null;
  const k: K = (key, options = {}) => t(`business.insights.followersCard.${key}`, { ...options, defaultValue: '' });
  return <Card d={q.data} days={days} businessName={businessName} businessId={businessId} k={k} />;
}
