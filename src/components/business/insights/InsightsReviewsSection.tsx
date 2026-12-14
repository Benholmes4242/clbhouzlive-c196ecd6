/**
 * CB89 — Insights section 7 "Reviews". Replaces "Reviews & reputation" for
 * club-linked businesses. Draws nothing until the first read settles, nothing
 * if it fails or the server says the business is not linked; period switches
 * keep the previous card. Every figure (averages, ranks, unreplied) is the
 * server's, displayed as given. All real rating figures read A.INK, as on the reviews page. Course rows name the course
 * inside the club with courseNameWithinClub, as the reviews page does, so a
 * multi-course club reads "East Course", not the stored full name.
 * Brief 194 §6: the average large beside "out of 10", bars on a 5–10 scale,
 * and one pill — Reply for a manager with unreplied reviews, else See reviews.
 */
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { BarRow, Kicker, SubHead, bolded } from './insightsUi';
import { useBusinessReviewSummary, type BusinessReviewSummary, type ReviewSummaryScore } from '@/hooks/useBusinessReviewSummary';

type K = (key: string, o?: Record<string, unknown>) => string;
type Linked = Extract<BusinessReviewSummary, { linked: true }>;

export const ratingTone = (v: number | null | undefined) => A.INK;
/** Server values arrive at one decimal; this only prints them (9 → "9.0"). */
export const fig = (v: number) => v.toFixed(1);

export function ordinal(n: number): string {
  const m100 = n % 100;
  if (m100 >= 11 && m100 <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

/** Lowest/highest of the shown scores; null on a tie for either or < 2 shown. */
export function lowestOf(scores: ReviewSummaryScore[]): null | { low: ReviewSummaryScore; high: ReviewSummaryScore; gap: string } {
  const shown = scores.filter(s => s.avg != null) as (ReviewSummaryScore & { avg: number })[];
  if (shown.length < 2) return null;
  const min = Math.min(...shown.map(s => s.avg));
  const max = Math.max(...shown.map(s => s.avg));
  const lows = shown.filter(s => s.avg === min);
  const highs = shown.filter(s => s.avg === max);
  if (lows.length !== 1 || highs.length !== 1) return null;
  return { low: lows[0], high: highs[0], gap: (Math.round((max - min) * 10) / 10).toFixed(1) };
}

/** Brief 194 §6 — the score bars run on a 5–10 scale: 0 below 5, full at 10. */
export function scoreFillPct(avg: number): number {
  return Math.min(100, Math.max(0, ((avg - 5) / 5) * 100));
}

const Card = ({ d, days, businessName, businessId, canManage, onNavigate, k }: {
  d: Linked; days: number; businessName: string; businessId: string; canManage: boolean; onNavigate: (p: string) => void; k: K;
}) => {
  if (d.total === 0) {
    return (
      <section className="ins-card" data-card="reviews" data-state="empty">
        <Kicker left={k('kicker')} />
        <h3 className="ins-title" data-title="empty">{k('emptyTitle', { business: businessName })}</h3>
        <p className="ins-line2" data-line="empty">{k('emptyLine')}</p>
      </section>
    );
  }
  const one = d.courses.length === 1 ? d.courses[0] : null;
  const ranked = !!one && one.rank != null && one.rank_of != null;
  const newKind = d.new_count === 0 ? 'none' : d.new_count === 1 ? 'one' : 'many';
  const newText = k(newKind === 'none' ? 'scoreNewNone' : newKind === 'one' ? 'scoreNewOne' : 'scoreNewMany', {
    n: formatNumber(d.new_count), days, avg: d.new_avg != null ? fig(d.new_avg) : '',
  });
  const shown = d.scores.filter(s => s.avg != null) as (ReviewSummaryScore & { avg: number })[];
  const lowest = lowestOf(d.scores);
  const label = (key: string) => k(`score_${key}`);
  const reply = d.unreplied > 0 && canManage;
  const replyTarget = reply ? `/business/${businessId}/reviews?filter=unreplied` : `/business/${businessId}/reviews`;
  return (
    <section className="ins-card" data-card="reviews" data-state="ready">
      <Kicker left={k('kicker')} right={<span data-total={d.total}>{k('count', { count: d.total, n: formatNumber(d.total) })}</span>} />
      <div className="ins-score" data-score-row>
        <b data-avg style={{ color: ratingTone(d.avg) }}>{d.avg != null ? fig(d.avg) : ''}</b>
        <div>
          <span>{k('outOf')}</span>
          <em data-new={newKind}>{newText}</em>
        </div>
      </div>
      {ranked && one && (
        <p className="ins-rankl" data-rank-line>
          {bolded(k('rankLead', { rank: ordinal(one.rank as number), of: formatNumber(one.rank_of as number), county: one.county ?? '' }).trim())}
        </p>
      )}
      {d.courses.length >= 2 && (
        <div className="ins-clist" data-courses>
          {d.courses.map(c => (
            <div key={c.course_id} className="ins-crow" data-course={c.course_id}>
              <div>
                <b>{courseNameWithinClub(c.name)}</b>
                <span data-course-rank={c.rank != null && c.rank_of != null ? 'yes' : 'no'}>
                  {k('courseReviews', { count: c.reviews, n: formatNumber(c.reviews) })}
                  {c.rank != null && c.rank_of != null && k('courseRank', { rank: ordinal(c.rank), of: formatNumber(c.rank_of), county: c.county ?? '' })}
                </span>
              </div>
              <strong data-course-avg style={{ color: ratingTone(c.avg) }}>{fig(c.avg)}</strong>
            </div>
          ))}
        </div>
      )}
      {shown.length > 0 && (
        <>
          <SubHead>{k('scoresKicker')}</SubHead>
          <div data-scores>
            {shown.map(s => (
              <BarRow key={s.key} label={label(s.key)} count={s.avg} max={10} value={fig(s.avg)} pct={scoreFillPct(s.avg)}
                tone={ratingTone(s.avg)} low={lowest?.low.key === s.key} attrs={{ 'data-score': s.key }}
                labelAttrs={{ 'data-lowest': lowest?.low.key === s.key ? 'yes' : undefined }} />
            ))}
          </div>
          {lowest && (
            <p className="ins-line" data-lowest-sentence={lowest.low.key}>
              {bolded(k('lowest', { score: label(lowest.low.key), gap: lowest.gap, highest: label(lowest.high.key).toLowerCase() }))}
            </p>
          )}
        </>
      )}
      <div className="ins-act" data-reply={d.unreplied > 0 ? 'unreplied' : 'all'}>
        <span>{bolded(d.unreplied > 0 ? k('unreplied', { count: d.unreplied, n: formatNumber(d.unreplied) }) : k('allReplied'))}</span>
        <button type="button" className="ins-pill" data-solid={reply || undefined} data-reply-action={reply ? 'reply' : 'see'} onClick={() => onNavigate(replyTarget)}>
          {k(reply ? 'reply' : 'seeReviews')}
        </button>
      </div>
      <p className="ins-fine">{k('fine')}</p>
    </section>
  );
};

export function InsightsReviewsSection({ businessId, businessName, days, canManage, onNavigate }: {
  businessId: string; businessName: string; days: number; canManage: boolean; onNavigate: (p: string) => void;
}) {
  const { t } = useTranslation('common');
  const q = useBusinessReviewSummary(businessId, days);
  if (q.isError || !q.data || !q.data.linked) return null;
  const k: K = (key, options = {}) => t(`business.insights.reviewsCard.${key}`, { ...options, defaultValue: '' });
  return <Card d={q.data} days={days} businessName={businessName} businessId={businessId} canManage={canManage} onNavigate={onNavigate} k={k} />;
}
