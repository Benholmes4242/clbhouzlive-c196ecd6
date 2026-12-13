/**
 * Brief 184 §3 — Business home: Reviews. Exact match of the signed-off
 * your_businesses_mock (states 1, 8, 9, 10).
 *
 * Shown for every role when the business has a club link. Reads only
 * useBusinessReviews(all, recent, 1): the summary, the per-course counts
 * (server order, busiest first) and the newest review. A failed read is the
 * error state, never zeros. Reply is offered only to owner/admin of a verified
 * business on an unanswered review, and hands off to the reviews page
 * (`?reply=`), which owns the reply sheet. Copy: common:business.home.reviews.*.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import { useBusinessReviews } from '@/hooks/useBusinessReviews';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { formatNumber, formatRelativeAgoLong } from '@/i18n/format';
import {
  W, cardStyle, kickerStyle, paraStyle, skStyle, linkRowStyle, pillStyle, panelHeadStyle,
} from './BusinessWeekCard';

const SOFT = 'rgba(248,250,252,0.5)';

/** One decimal, as BusinessReviewsPage's fmtRating. */
export function reviewsRating(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '-';
  return (Math.round(v * 10) / 10).toFixed(1);
}

export function BusinessReviewsPanel({ membership }: { membership: BusinessMembership }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { business, role } = membership;
  const hasCourse = !!business.club_id;
  const { data, isPending, isError, refetch } = useBusinessReviews(hasCourse ? business.id : undefined, {
    filter: 'all', sort: 'recent', limit: 1,
  });
  if (!hasCourse) return null;

  const kicker = (right?: string, month?: number) => (
    <div data-reviews-kicker="" style={kickerStyle}>
      <span>{t('business.home.reviews.kicker', { defaultValue: 'Reviews' })}</span>
      {right !== undefined && <span data-reviews-month={month} style={{ color: W.dim, letterSpacing: '0.12em' }}>{right}</span>}
    </div>
  );

  if (isError) {
    return (
      <section data-business-reviews="error" style={cardStyle}>
        {kicker()}
        <div style={panelHeadStyle}>{t('business.home.reviews.error.title', { defaultValue: "Reviews didn't load." })}</div>
        <div style={paraStyle}>{t('business.home.reviews.error.body', { defaultValue: 'Check your connection and try again.' })}</div>
        <div style={{ marginTop: 12 }}>
          <button type="button" data-reviews-retry="" onClick={() => { void refetch(); }} style={pillStyle}>
            {t('business.home.reviews.error.retry', { defaultValue: 'Try again' })}
          </button>
        </div>
      </section>
    );
  }

  if (isPending || !data) {
    return (
      <section data-business-reviews="loading" aria-busy="true" style={cardStyle}>
        {kicker()}
        <div data-sk="average" style={{ ...skStyle, borderRadius: 8, width: '40%', height: 34, marginTop: 12 }} />
        <div data-sk="bar" style={{ ...skStyle, borderRadius: 8, width: '100%', height: 6, marginTop: 14 }} />
      </section>
    );
  }

  const { summary, courses, reviews } = data;

  if (summary.count === 0) {
    return (
      <section data-business-reviews="empty" style={cardStyle}>
        {kicker()}
        <div style={panelHeadStyle}>{t('business.home.reviews.empty.title', { defaultValue: 'No reviews yet.' })}</div>
        <div style={paraStyle}>{t('business.home.reviews.empty.body', { defaultValue: 'When golfers rate your course, their reviews land here.' })}</div>
      </section>
    );
  }

  const several = courses.length > 1;
  const reviewsWord = (count: number) =>
    t('business.home.reviews.count', { defaultValue: count === 1 ? '{{value}} review' : '{{value}} reviews', count, value: formatNumber(count) });
  const rate = Math.min(100, Math.max(0, summary.reply_rate));
  const waiting = summary.awaiting_reply;
  const latest = reviews[0];
  const canReply = (role === 'owner' || role === 'admin') && business.is_verified === true && !!latest && !latest.response;
  const who = latest ? (latest.reviewer?.display_name || latest.reviewer?.username || t('business.home.reviews.golfer', { defaultValue: 'Golfer' })) : '';
  const when = latest ? formatRelativeAgoLong(latest.review_date) : '';
  const text = latest ? (latest.review || latest.title || '') : '';

  return (
    <section data-business-reviews="ready" style={cardStyle}>
      {kicker(t('business.home.reviews.thisMonth', { defaultValue: '{{value}} this month', value: formatNumber(summary.this_period) }), summary.this_period)}

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <b data-reviews-average="" style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: W.ink }}>
            {reviewsRating(summary.avg)}
          </b>
          <span style={{ fontSize: 13, fontWeight: 600, color: W.dim }}>{t('business.home.reviews.outOf', { defaultValue: '/ 10' })}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 3 }}>
          <b data-reviews-count={summary.count} style={{ fontSize: 14, fontWeight: 700, color: W.ink }}>{reviewsWord(summary.count)}</b>
          <span data-reviews-scope="" style={{ fontSize: 12, color: W.mute, marginTop: 1 }}>
            {several
              ? t('business.home.reviews.acrossCourses', { defaultValue: 'across your courses' })
              : t('business.home.reviews.onCourse', { defaultValue: 'on your course' })}
          </span>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.10)', overflow: 'hidden' }}>
          <i data-reviews-bar="" style={{ display: 'block', height: '100%', width: `${rate}%`, background: W.ink, borderRadius: 3 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 7, fontSize: 12, fontWeight: 600, color: W.mute }}>
          <span data-reviews-replied={Math.round(summary.reply_rate)}>{t('business.home.reviews.replied', { defaultValue: '{{value}}% replied', value: Math.round(summary.reply_rate) })}</span>
          {waiting > 0
            ? <span data-reviews-waiting={waiting} style={{ color: W.ink }}>{t('business.home.reviews.waiting', { defaultValue: '{{value}} waiting for a reply', count: waiting, value: formatNumber(waiting) })}</span>
            : <span data-reviews-waiting="none">{t('business.home.reviews.nothingWaiting', { defaultValue: 'Nothing waiting' })}</span>}
        </div>
      </div>

      {several && (
        <div data-reviews-courses="" style={{ marginTop: 12, borderTop: `1px solid ${W.hair}` }}>
          {courses.map((c) => (
            <div
              key={c.course_id}
              data-reviews-course={c.course_id}
              data-count={c.count}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderBottom: `1px solid ${W.hair}` }}
            >
              <span style={{ minWidth: 0, fontSize: 13.5, fontWeight: 600, color: W.ink }}>{courseNameWithinClub(c.course_name)}</span>
              <span style={{ flex: 'none', fontSize: 12, fontWeight: 500, color: SOFT }}>{reviewsWord(c.count)}</span>
            </div>
          ))}
        </div>
      )}

      {latest && (
        <div
          data-reviews-latest={latest.id}
          style={{ marginTop: 12, padding: 12, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: `1px solid ${W.hair}` }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: W.ink }}>{who}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: W.ink }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
              </svg>
              {reviewsRating(latest.rating)}
            </span>
            <span data-reviews-latest-meta="" style={{ fontSize: 12, fontWeight: 500, color: SOFT }}>
              {several ? `${courseNameWithinClub(latest.course_name)} · ${when}` : when}
            </span>
          </div>
          {text && (
            <p
              style={{
                margin: '6px 0 0', fontSize: 13, lineHeight: 1.45, color: 'rgba(248,250,252,0.72)',
                display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }}
            >
              {text}
            </p>
          )}
          {canReply && (
            <button
              type="button"
              data-reviews-reply=""
              onClick={() => navigate(`/business/${business.id}/reviews?reply=${latest.id}`)}
              style={{ ...pillStyle, height: 28, marginTop: 10 }}
            >
              {t('business.home.reviews.reply', { defaultValue: 'Reply' })}
            </button>
          )}
        </div>
      )}

      <button type="button" data-reviews-link="" onClick={() => navigate(`/business/${business.id}/reviews`)} style={linkRowStyle}>
        {t('business.home.reviews.all', { defaultValue: 'All reviews' })}
        <span aria-hidden style={{ color: W.mute }}>›</span>
      </button>
    </section>
  );
}
