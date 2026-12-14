/**
 * Brief 191 §1–§4 — the four cards above the Reviews list. Each is drawn from
 * what the page hands it: the server's summary (team reviews already left out)
 * and the counted reviews of the analysis read. None reads anything itself, so
 * a chip switch can never mix scopes.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import type { BusinessReview, BusinessReviewsSummary } from '@/hooks/useBusinessReviews';
import {
  CAT_ORDER, agoParts, biggestGap, categorySummary, one, ratingDots, scalePct, writtenDate,
  type CatKey, type CourseColumn,
} from './reviewsMath';
import { CARD, CARD_LINE, KICKER, KICKER_RIGHT, NUM, R } from './tokens';

const P = 'business.reviews';
const SK = { display: 'block', background: R.hair, borderRadius: 8 } as const;

/* ─────────────── loading (mock state 11) ─────────────── */

export function ReviewsLoadingCards() {
  return (
    <>
      <section style={CARD} data-reviews-loading="summary">
        <i style={{ ...SK, width: 90, height: 40 }} />
        <i style={{ ...SK, width: '100%', height: 40, marginTop: 16 }} />
        <i style={{ ...SK, width: '100%', height: 46, marginTop: 14 }} />
      </section>
      <section style={CARD} data-reviews-loading="rated">
        {[0, 1, 2, 3].map((i) => <i key={i} style={{ ...SK, width: '100%', height: 10, marginTop: 12 }} />)}
      </section>
    </>
  );
}

/* ─────────────── §1 summary ─────────────── */

const TICKS = [6, 7, 8, 9, 10];

export function ReviewsSummaryCard({ summary, counted, scopeName }: {
  summary: BusinessReviewsSummary;
  /** Analysis-read reviews not written by the team: one dot each. */
  counted: BusinessReview[];
  /** The selected course, or the business. */
  scopeName: string | null | undefined;
}) {
  const { t } = useTranslation();
  const avg = summary.avg == null || Number.isNaN(summary.avg) ? null : summary.avg;
  const count = t(`${P}.count`, { count: summary.count });
  const stats: Array<[string, string]> = [
    [String(summary.awaiting_reply), t(`${P}.stats.waiting`)],
    [`${Math.round(summary.reply_rate)}%`, t(`${P}.stats.replyRate`)],
    [String(summary.this_period), t(`${P}.stats.last30`)],
  ];
  return (
    <section style={CARD} data-reviews-summary="">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        <div data-reviews-avg="" style={{ fontSize: 44, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 0.9, color: R.ink, ...NUM }}>
          {avg == null ? '-' : one(avg)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 2, minWidth: 0 }}>
          <b style={{ fontSize: 13, fontWeight: 700, color: R.ink }}>{t(`${P}.outOf`)}</b>
          <span data-reviews-count-line="" style={{ fontSize: 12, color: R.mute, marginTop: 1 }}>
            {scopeName ? `${count} · ${scopeName}` : count}
          </span>
        </div>
      </div>
      {(summary.team_count ?? 0) > 0 && (
        <p data-reviews-team-line="" style={{ margin: '8px 0 0', fontSize: 12, color: R.dim }}>
          {t(`${P}.teamNotCounted`, { count: summary.team_count })}
        </p>
      )}
      <div data-reviews-strip="" style={{ position: 'relative', height: 66, marginTop: 14 }}>
        <div data-reviews-axis="" style={{ position: 'absolute', left: 0, right: 0, bottom: 18, height: 1, background: R.axis }} />
        {ratingDots(counted).map((d) => (
          <i
            key={d.id}
            data-reviews-dot=""
            style={{
              position: 'absolute', width: 10, height: 10, borderRadius: '50%', background: R.ink,
              transform: 'translateX(-50%)', marginBottom: 18, left: d.left, bottom: d.bottom,
            }}
          />
        ))}
        {avg != null && (
          <i
            data-reviews-avg-marker=""
            style={{ position: 'absolute', bottom: 18, top: 2, width: 0, borderLeft: `1.5px dashed ${R.avgLine}`, left: `${scalePct(avg).toFixed(1)}%` }}
          >
            <em style={{ position: 'absolute', top: -2, left: 4, fontStyle: 'normal', fontSize: 10, fontWeight: 700, color: R.mute }}>
              {t(`${P}.avg`)}
            </em>
          </i>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14 }}>
          {TICKS.map((n, i) => (
            <span
              key={n}
              data-reviews-tick=""
              style={{
                position: 'absolute', left: `${i * 25}%`, fontSize: 10.5, fontWeight: 600, color: R.dim, ...NUM,
                transform: i === 0 ? 'none' : i === TICKS.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)',
              }}
            >
              {n}
            </span>
          ))}
        </div>
      </div>
      <div
        data-reviews-stats=""
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginTop: 14, background: R.wash, borderRadius: 12, padding: '10px 0' }}
      >
        {stats.map(([value, label], i) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', borderLeft: i === 0 ? 0 : `1px solid ${R.edge}` }}>
            <b style={{ fontSize: 18, fontWeight: 700, color: R.ink, ...NUM }}>{value}</b>
            <span style={{ fontSize: 11, fontWeight: 600, color: R.mute, marginTop: 2 }}>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────── §2 what golfers rate you on ─────────────── */

export function ReviewsRatedCard({ counted, courseShort }: {
  counted: BusinessReview[];
  /** The selected course's short name; null on All courses. */
  courseShort: string | null;
}) {
  const { t } = useTranslation();
  const s = categorySummary(counted);
  if (!s.highest || !s.lowest) return null;
  const lower = (k: CatKey) => t(`${P}.cats.${k}`).toLowerCase();
  const vars = { highest: lower(s.highest.key), x: one(s.highest.avg), lowest: lower(s.lowest.key), y: one(s.lowest.avg), course: courseShort ?? '' };
  const line = s.allSame ? t(`${P}.rated.same`, vars)
    : counted.length === 1 ? t(`${P}.rated.one`, vars)
    : courseShort ? t(`${P}.rated.course`, vars)
    : t(`${P}.rated.all`, vars);
  return (
    <section style={CARD} data-reviews-rated="">
      <div style={KICKER}>
        <span>{t(`${P}.rated.kicker`)}</span>
        <span style={KICKER_RIGHT} data-rated-count="">{t(`${P}.count`, { count: s.reviewCount })}</span>
      </div>
      {s.rows.map((row, i) => (
        <div key={row.key} data-rated-row={row.key} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: i === 0 ? 14 : 12 }}>
          <span style={{ width: 78, fontSize: 13, fontWeight: 600, color: R.ink }}>{t(`${P}.cats.${row.key}`)}</span>
          <div style={{ flex: 1, height: 6, borderRadius: 3, background: R.edge, overflow: 'hidden' }}>
            <i data-rated-fill="" style={{ display: 'block', height: '100%', background: R.ink, borderRadius: 3, width: `${Math.round(scalePct(row.avg))}%` }} />
          </div>
          <span style={{ width: 28, textAlign: 'right', fontSize: 13, fontWeight: 700, color: R.ink, ...NUM }}>{one(row.avg)}</span>
        </div>
      ))}
      <p data-rated-line="" style={CARD_LINE}>{line}</p>
    </section>
  );
}

/* ─────────────── §3 course against course ─────────────── */

const VS_GRID = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 64px 64px', alignItems: 'center', ...NUM } as const;

export function ReviewsCoursesCard({ columns }: { columns: [CourseColumn, CourseColumn] }) {
  const { t } = useTranslation();
  const [a, b] = columns;
  const gap = biggestGap(a, b);
  const hi = gap && gap !== 'same' ? gap.key : null;
  const val = (v: number | undefined) => (v == null ? '\u2013' : one(v));
  const rows: Array<{ id: string; label: string; cells: [string, string]; kind?: 'strong' | 'count' }> = [
    { id: 'overall', label: t(`${P}.vs.overall`), cells: [one(a.overall), one(b.overall)], kind: 'strong' },
    ...CAT_ORDER.map((k) => ({ id: k, label: t(`${P}.cats.${k}`), cells: [val(a.cats[k]), val(b.cats[k])] as [string, string] })),
    { id: 'reviews', label: t(`${P}.vs.reviews`), cells: [String(a.count), String(b.count)], kind: 'count' },
  ];
  const head = { textAlign: 'right', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;
  return (
    <section style={CARD} data-reviews-vs="">
      <div style={KICKER}><span>{t(`${P}.vs.kicker`)}</span></div>
      <div data-vs-head="" style={{ ...VS_GRID, marginTop: 14, fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: R.mute }}>
        <span />
        <b style={head}>{a.short}</b>
        <b style={head}>{b.short}</b>
      </div>
      {rows.map((row, i) => {
        const on = row.id === hi;
        const cell = { textAlign: 'right', color: row.kind === 'count' ? R.mute : R.ink, fontWeight: row.kind === 'count' ? 600 : 700 } as const;
        return (
          <div
            key={row.id}
            data-vs-row={row.id}
            data-vs-hi={on ? '' : undefined}
            style={{
              ...VS_GRID, fontSize: 13, color: R.mute, marginTop: i === 0 ? 6 : 0,
              ...(on
                ? { background: R.wash, margin: i === 0 ? '6px -8px 0' : '0 -8px', padding: 8, borderRadius: 8, borderTop: '1px solid transparent' }
                : { padding: '8px 0', borderTop: `1px solid ${R.hair}` }),
            }}
          >
            <span style={row.kind === 'strong' ? { color: R.ink, fontWeight: 700 } : on ? { color: R.ink } : undefined}>{row.label}</span>
            <b style={cell}>{row.cells[0]}</b>
            <b style={cell}>{row.cells[1]}</b>
          </div>
        );
      })}
      {gap && (
        <p data-vs-line="" style={CARD_LINE}>
          {gap === 'same'
            ? t(`${P}.vs.same`)
            : t(`${P}.vs.gap`, { category: t(`${P}.cats.${gap.key}`).toLowerCase(), course: gap.leader.short, d: gap.d.toFixed(1) })}
        </p>
      )}
    </section>
  );
}

/* ─────────────── §4 waiting for a reply ─────────────── */

export function ReviewsWaitingCard({ waiting, canReply, businessId, businessName, multiCourse, onReply, now }: {
  /** Counted reviews with no reply, oldest first. */
  waiting: BusinessReview[];
  /** Owners and admins of a verified business. Unverified shows the unlock line. */
  canReply: boolean;
  businessId: string;
  businessName: string | null | undefined;
  /** The course is named only when the club has 2+ courses. */
  multiCourse: boolean;
  onReply: (r: BusinessReview) => void;
  now?: Date;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const oldest = waiting[0];
  const line = { marginTop: 10, fontSize: 13, lineHeight: 1.45, color: R.body } as const;
  const when = (iso: string) => {
    const a = agoParts(iso, now);
    return t(`${P}.when.${a.unit}`, { count: a.count });
  };
  return (
    <section style={CARD} data-reviews-waiting="">
      <div style={KICKER}>
        <span>{t(`${P}.waiting.kicker`)}</span>
        <span style={{ ...KICKER_RIGHT, ...NUM }} data-waiting-count="">{waiting.length}</span>
      </div>
      {!canReply ? (
        <>
          <div data-waiting-line="unverified" style={line}>{t(`${P}.waiting.unlock`, { business: businessName ?? '' })}</div>
          <button
            type="button"
            data-waiting-verify=""
            onClick={() => navigate(`/business/${businessId}/verification`)}
            className="active:opacity-70"
            style={{
              marginTop: 12, display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between',
              fontSize: 13.5, fontWeight: 600, color: R.ink, background: 'none', border: 'none', padding: 0, textAlign: 'left',
            }}
          >
            {t(`${P}.waiting.getVerified`)}
            <span aria-hidden style={{ color: R.mute }}>›</span>
          </button>
        </>
      ) : !oldest ? (
        <div data-waiting-line="none" style={line}>{t(`${P}.waiting.none`)}</div>
      ) : (
        <>
          <div data-waiting-line="some" style={line}>{t(`${P}.waiting.line`, { count: waiting.length, when: when(oldest.review_date) })}</div>
          <div data-waiting-row={oldest.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${R.hair}` }}>
            <SquircleAvatar
              src={oldest.reviewer.profile_photo_url || undefined}
              alt={oldest.reviewer.display_name || 'Reviewer'}
              userId={oldest.reviewer.id}
              size={30}
              hairlineRing
              ringColor={DARK_HAIRLINE}
            />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <b style={{ fontSize: 14, fontWeight: 700, color: R.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...NUM }}>
                <InlineProMemberName userId={oldest.reviewer.id}>{oldest.reviewer.display_name || oldest.reviewer.username || 'Golfer'}</InlineProMemberName>
                {` · ${one(oldest.rating)}`}
              </b>
              <span data-waiting-meta="" style={{ marginTop: 2, fontSize: 11.5, color: R.half, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {multiCourse
                  ? t(`${P}.waiting.courseWritten`, { course: courseNameWithinClub(oldest.course_name), date: writtenDate(oldest.review_date, now) })
                  : t(`${P}.waiting.written`, { date: writtenDate(oldest.review_date, now) })}
              </span>
            </div>
            <button
              type="button"
              data-waiting-reply=""
              onClick={() => onReply(oldest)}
              className="active:opacity-80"
              style={{ flex: 'none', height: 30, padding: '0 13px', borderRadius: 15, border: `1px solid ${R.ink}`, background: R.ink, color: R.onInk, fontSize: 12.5, fontWeight: 700 }}
            >
              {t(`${P}.waiting.reply`)}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
