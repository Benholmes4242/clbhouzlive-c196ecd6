/**
 * ROUND OF THE WEEK — "THE AWARD" (Brief 289, signed off 1 Jan 2027, mock A).
 *
 * The week's pick no longer reads as an ordinary score post. One centred card
 * on a warm gold glow: a laurel, the kicker, then WHY IT WON as the headline
 * ("45 points", "Hole in one", "Lowest gross", "9 better than handicap"), the
 * golfer under it like a winner, net / gross / handicap centred with no
 * dividers, and the 18 holes on two rows of nine in the award's bright marks
 * with the net to par for each nine.
 *
 * Only the week's pick wears this (Home rail and the Explore slot, both via
 * ConnectedFeaturedRoundCard). The Home feed's inline "Featured" heroes keep
 * FeaturedRoundCard, so there is one award a week.
 *
 * Net authority is unchanged: ONE useFeaturedRoundNet read. No row = no NET
 * cell and the nine totals fall back to gross, labelled GROSS — never gross
 * passed off as net. No hole data = no hole rows; the card closes up under
 * the figures. Pressing changes nothing: no scale, no colour.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import { ReactionAction } from '@/components/explore-tab-new/courseled/ReactionAction';
import { celebrateFigureSize } from '@/lib/reactionKind';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { TOPAR_UNDER_DARK } from '@/features/tourhub/_shared/tokens';
import { CompetitionMark } from '@/components/explore-tab-new/courseled/CompetitionMark';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { Skeleton } from '@/components/ui/skeleton';
import { r as rad } from '@/lib/radius';
import { formatDisplayedHcp } from '@/lib/whs/format';
import { FeedFollowPill } from '@/components/feed/FeedFollowPill';
import { feedStrokesReceived, feedNetSeries } from '@/components/feed/roundTilePlot';
import { holeMarkGrade, type HoleMarkGrade } from '@/features/tourhub/leaderboard/BoardRound';
import { AwardCluster } from './AwardCluster';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { railCaptionDate, toParLabel } from './exploreCopy';
import { useFeaturedRoundNet } from './useFeaturedRound';
import { awardHeadline, type K } from './roundOfTheWeekAwardRules';
import type { FeaturedRoundCard, FeaturedRoundEngagement } from './FeaturedRoundCard';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';

const GOLD = 'var(--featured-round-gold)';
const SURFACE = 'var(--featured-award-surface)';
const FIGS: React.CSSProperties = { fontVariantNumeric: 'tabular-nums lining-nums', fontFeatureSettings: '"kern" 1, "liga" 1' };

/** The laurel over the kicker, drawn as in the signed-off mock. */
function Laurel() {
  return (
    <svg data-featured-laurel aria-hidden width={46} height={26} viewBox="0 0 46 26" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" style={{ display: 'block', margin: '0 auto 10px', color: GOLD }}>
      <path d="M18 23C9 21 4 14 5 5" />
      <path d="M6 9c-3 0-4-2-4-4 2 0 4 1 4 4zM7 14c-3 1-5-1-5-3 2-1 4 0 5 3zM10 18c-2 2-5 1-6-1 2-1 5-1 6 1z" />
      <path d="M28 23c9-2 14-9 13-18" />
      <path d="M40 9c3 0 4-2 4-4-2 0-4 1-4 4zM39 14c3 1 5-1 5-3-2-1-4 0-5 3zM36 18c2 2 5 1 6-1-2-1-5-1-6 1z" />
      <circle cx={23} cy={21} r={2.2} fill="currentColor" stroke="none" />
    </svg>
  );
}

/** One hole: the gross figure inside the award's bright scorecard mark. */
function markStyle(grade: HoleMarkGrade): React.CSSProperties {
  const box: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', width: 24, height: 24, boxSizing: 'border-box' };
  switch (grade) {
    case 'birdie': return { ...box, border: '1.5px solid var(--featured-award-birdie)', borderRadius: '50%' };
    case 'eagle': return { ...box, border: '1.5px solid var(--featured-award-birdie)', borderRadius: '50%', boxShadow: `0 0 0 2.5px ${SURFACE}, 0 0 0 4px var(--featured-award-birdie)` };
    case 'bogey': return { ...box, border: '1.5px solid var(--featured-award-bogey)', borderRadius: 3 };
    case 'double': return { ...box, border: '1.5px solid var(--featured-award-double)', borderRadius: 3, background: 'var(--featured-award-double-fill)' };
    case 'triple': return { ...box, border: '1.5px solid var(--featured-award-double)', borderRadius: 3, background: 'var(--featured-award-triple-fill)' };
    default: return box;
  }
}

function HoleRow({ holes }: { holes: HoleShape['holes'] }) {
  return (
    <div data-award-holes-row style={{ display: 'grid', gridTemplateColumns: `repeat(${holes.length}, minmax(0, 1fr))` }}>
      {holes.map(h => {
        const grade = holeMarkGrade(h.strokes, h.par);
        return (
          <div key={h.holeNo} data-award-hole={h.holeNo} data-grade={grade} style={{ height: 30, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', fontSize: 15, fontWeight: 600, lineHeight: 1, color: A.INK, ...FIGS }}>
            {grade === 'empty'
              ? <span aria-hidden style={{ width: 3, height: 3, borderRadius: '50%', background: 'rgba(255,255,255,.16)' }} />
              : <span style={markStyle(grade)}>{h.strokes}</span>}
          </div>
        );
      })}
    </div>
  );
}

const footLabel: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', margin: '2px 2px 0', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: A.DIM, ...FIGS };

/** Two rows of nine with each nine's net to par; gross (labelled) if the
 *  round cannot be netted. A nine-hole round draws one row and no foot. */
function Holes({ shape, received }: { shape: HoleShape; received: readonly number[] | null }) {
  const { t } = useTranslation();
  const holes = shape.holes;
  if (holes.length !== 18) {
    return <div data-award-holes style={{ marginTop: 18 }}><HoleRow holes={holes} /></div>;
  }
  const nineToPar = (from: number) => {
    if (received) {
      const series = feedNetSeries(shape, received);
      return series[from + 9] - series[from];
    }
    let sum = 0;
    for (const h of holes.slice(from, from + 9)) if (h.strokes != null && h.par != null) sum += h.strokes - h.par;
    return sum;
  };
  const word = received ? t('amateur.stream.stat.net', 'Net') : t('amateur.stream.stat.gross', 'Gross');
  const foot = (side: string, from: number, last: boolean) => (
    <div data-award-nine-foot={side.toLowerCase()} style={{ ...footLabel, marginBottom: last ? 0 : 6 }}>
      <span>{side}</span>
      <span><b style={{ color: A.INK, fontWeight: 700 }}>{toParLabel(nineToPar(from))}</b> {word}</span>
    </div>
  );
  return (
    <div data-award-holes style={{ marginTop: 18 }}>
      <HoleRow holes={holes.slice(0, 9)} />
      {foot('OUT', 0, false)}
      <HoleRow holes={holes.slice(9, 18)} />
      {foot('IN', 9, true)}
    </div>
  );
}

function Stat({ value, toPar, label, data }: { value: React.ReactNode; toPar?: number | null; label: string; data: string }) {
  const text = toParLabel(toPar ?? null);
  return (
    <div data-award-stat={data} style={{ textAlign: 'center', minWidth: 0 }}>
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1, color: A.INK, whiteSpace: 'nowrap', ...FIGS }}>
        {value}
        {text ? <small data-award-topar style={{ fontSize: 15, fontWeight: 600, marginLeft: 3, color: (toPar ?? 0) < 0 ? TOPAR_UNDER_DARK : A.MUTE }}>{text}</small> : null}
      </div>
      <div style={{ marginTop: 4, fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: A.DIM }}>{label}</div>
    </div>
  );
}

function Actions({ engagement, mine }: { engagement: FeaturedRoundEngagement; mine: boolean }) {
  const { t } = useTranslation('courses');
  const open = (ev: React.SyntheticEvent) => {
    ev.stopPropagation();
    ev.preventDefault();
    engagement.onOpenComments();
  };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 26, textShadow: 'none' }}>
      <ReactionAction
        kind="celebrate"
        tone="ink"
        size={22}
        figureSize={celebrateFigureSize(22)}
        count={engagement.likeCount}
        reacted={engagement.liked}
        readOnly={mine}
        hidden={!engagement.likeAvailable || !engagement.onToggleLike}
        onToggle={() => engagement.onToggleLike?.()}
        label={engagement.liked ? t('amateur.round.celebrated', 'Celebrated') : t('amateur.round.celebrate', 'Celebrate this round')}
      />
      <span
        role="button"
        tabIndex={0}
        aria-label={`Comments, ${engagement.commentCount}`}
        onClick={open}
        onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') open(ev); }}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: A.INK, cursor: 'pointer', padding: '13px 12px', margin: '-13px -12px', WebkitTapHighlightColor: 'transparent' }}
      >
        <MessageCircle size={22} strokeWidth={1.9} color={A.INK} aria-hidden />
        {engagement.commentCount > 0 ? (
          <span className="tabular-nums" style={{ ...FIGS, fontSize: celebrateFigureSize(22), fontWeight: 600, lineHeight: 1, color: A.INK }}>
            {engagement.commentCount}
          </span>
        ) : null}
      </span>
    </span>
  );
}

const frame = (square: boolean): React.CSSProperties => ({
  position: 'relative',
  borderRadius: square ? 0 : rad.lg,
  overflow: 'hidden',
  background: `var(--featured-award-glow), ${SURFACE}`,
  borderTop: '1px solid var(--featured-award-edge-top)',
  borderBottom: '1px solid var(--featured-award-edge-bottom)',
  padding: '24px 16px 18px',
  textAlign: 'center',
});

export const RoundOfTheWeekAward: React.FC<React.ComponentProps<typeof FeaturedRoundCard>> = ({
  round: r,
  viewerId,
  isFollowed,
  onFollow,
  shape = null,
  onOpen,
  engagement = null,
  medals,
  isCompetition,
  square = false,
  pillLabel,
  playedWithFaces,
  renderPlayedWithByline,
  onWhoTap,
}) => {
  const { t, i18n } = useTranslation('courses');
  const { t: tc } = useTranslation();
  const k: K = (key, opts) => t(`courseDetail.featured.${key}`, opts);
  const mine = !!viewerId && r.user_id === viewerId;
  const netRow = useFeaturedRoundNet(r.whs_score_id).data;
  const netScore = netRow?.netScore ?? null;
  const courseHcp = netRow?.courseHandicap ?? null;
  const received = feedStrokesReceived(shape, courseHcp);
  const nettable = courseHcp != null && (shape ? received != null : true);
  const netShown = nettable && netScore != null;
  const { headline, sub } = awardHeadline(r, shape, netShown ? netScore : null, k, i18n.language ?? 'en');
  const dateLine = railCaptionDate(r.play_date);
  const hasAwards = !!medals && (medals.gold > 0 || medals.silver > 0 || medals.bronze > 0);
  const who = (event: React.SyntheticEvent) => { if (onWhoTap) { event.stopPropagation(); event.preventDefault(); onWhoTap(); } };
  const whoKey = (event: React.KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') who(event); };
  const statCount = (netShown ? 1 : 0) + (r.gross != null ? 1 : 0) + (courseHcp != null ? 1 : 0) + (hasAwards ? 1 : 0);

  return (
    <button type="button" onClick={onOpen} style={{ all: 'unset', display: 'block', width: '100%', boxSizing: 'border-box', cursor: 'pointer' }}>
      <div data-featured-card="true" data-featured-award="true" style={frame(square)}>
        <Laurel />
        <div data-featured-kicker style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: GOLD }}>
          {pillLabel ?? k('label')}
        </div>
        <div data-featured-feat-name style={{ margin: '16px 0 0', fontSize: 'clamp(44px, 13.8vw, 54px)', fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 0.95, color: A.INK, textWrap: 'balance', overflowWrap: 'anywhere' } as React.CSSProperties}>
          {headline}
        </div>
        {sub ? (
          <div data-featured-feat-sub style={{ marginTop: 8, padding: '0 8px', fontSize: 15, fontWeight: 500, lineHeight: 1.3, color: A.MUTE, textWrap: 'balance' } as React.CSSProperties}>
            {sub}
          </div>
        ) : null}

        <div data-round-author-row="true" style={{ margin: '20px auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
          <span data-round-author-avatar="true" role={onWhoTap ? 'button' : undefined} tabIndex={onWhoTap ? 0 : undefined} onClick={who} onKeyDown={whoKey} style={{ display: 'inline-flex' }}>
            <SquircleAvatar size={64} src={r.photo_url} alt={r.display_name ?? ''} userId={r.user_id} ringColor={GOLD} ringWidth={2} />
          </span>
          <span style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', maxWidth: '100%', minWidth: 0 }}>
            <span data-featured-name role={onWhoTap ? 'button' : undefined} tabIndex={onWhoTap ? 0 : undefined} onClick={who} onKeyDown={whoKey}
              style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, fontSize: 19, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.25, color: mine ? A.AMBER : A.INK, cursor: onWhoTap ? 'pointer' : 'default' }}>
              <InlineProMemberName userId={r.user_id}>{mine ? t('courseDetail.records.you') : r.display_name}</InlineProMemberName>
            </span>
            {isCompetition === true ? <CompetitionMark data-featured-competition="true" style={{ marginLeft: 9 }} /> : null}
          </span>
          {dateLine || renderPlayedWithByline || (onFollow && !mine) ? (
            <span data-featured-byline style={{ marginTop: 4, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, maxWidth: '100%', minWidth: 0, fontSize: 13.5, lineHeight: 1.3, color: A.MUTE, whiteSpace: 'nowrap' }}>
              {dateLine ? <span data-round-identity-date="true">{dateLine}</span> : null}
              {renderPlayedWithByline ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', minWidth: 0, overflow: 'hidden' }}>
                  {dateLine ? <span aria-hidden style={{ marginRight: 6 }}>·</span> : null}
                  {playedWithFaces ? <span style={{ display: 'inline-flex', marginRight: 6 }}>{playedWithFaces}</span> : null}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{renderPlayedWithByline(null)}</span>
                </span>
              ) : null}
              {onFollow && !mine ? (
                <>
                  {dateLine || renderPlayedWithByline ? <span aria-hidden>·</span> : null}
                  <span data-round-follow="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 44, minHeight: 44, padding: '0 12px', margin: '-13px -12px', boxSizing: 'border-box' }} onClickCapture={event => event.preventDefault()} onClick={event => { event.stopPropagation(); event.preventDefault(); }}>
                    <FeedFollowPill isFollowed={!!isFollowed} onFollow={onFollow} />
                  </span>
                </>
              ) : null}
            </span>
          ) : null}
        </div>

        {statCount > 0 ? (
          <>
            <div data-award-rule aria-hidden style={{ height: 1, margin: '20px 24px 18px', background: 'var(--featured-award-rule)' }} />
            <div data-award-stats style={{ display: 'flex', justifyContent: 'center', gap: statCount > 3 ? 'clamp(12px, 5vw, 24px)' : 'clamp(18px, 8.7vw, 34px)' }}>
              {netShown ? <Stat data="net" value={netScore} toPar={r.course_par != null ? netScore - r.course_par : null} label={tc('amateur.stream.stat.net', 'Net')} /> : null}
              {r.gross != null ? <Stat data="gross" value={r.gross} toPar={r.to_par} label={tc('amateur.stream.stat.gross', 'Gross')} /> : null}
              {courseHcp != null ? <Stat data="handicap" value={formatDisplayedHcp(Math.round(courseHcp))} label={tc('amateur.stream.stat.handicap', 'Handicap')} /> : null}
              {hasAwards && medals ? (
                <div data-award-stat="awards" style={{ textAlign: 'center' }}>
                  <div style={{ height: 26, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center' }}>
                    <AwardCluster gold={medals.gold} silver={medals.silver} bronze={medals.bronze} surfaceColor={SURFACE} figureSize={17} />
                  </div>
                  <div style={{ marginTop: 4, fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: A.DIM }}>{tc('amateur.stream.stat.awards', 'Awards')}</div>
                </div>
              ) : null}
            </div>
          </>
        ) : null}

        {shape && shape.holes.length > 0 ? <Holes shape={shape} received={received} /> : null}

        {engagement ? (
          <div data-featured-engagement style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
            <Actions engagement={engagement} mine={mine} />
          </div>
        ) : null}
      </div>
    </button>
  );
};

/** Loading silhouette in the award's own shape, so the card landing does not
 *  jump: laurel, kicker, headline, line, avatar, name, rule, figures, holes. */
export const RoundOfTheWeekAwardSkeleton: React.FC<{ square?: boolean }> = ({ square = false }) => {
  const bar = (w: number | string, h: number, extra?: React.CSSProperties) => (
    <Skeleton style={{ width: w, height: h, borderRadius: 6, margin: '0 auto', ...extra }} />
  );
  return (
    <div aria-hidden="true" data-featured-award-skeleton style={frame(square)}>
      {bar(46, 26, { marginBottom: 10 })}
      {bar(150, 11)}
      {bar('62%', 51, { marginTop: 16 })}
      {bar('48%', 18, { marginTop: 9 })}
      {bar(64, 64, { marginTop: 20, borderRadius: '32%' })}
      {bar(120, 22, { marginTop: 11 })}
      {bar(90, 16, { marginTop: 6 })}
      <div style={{ height: 1, margin: '20px 24px 18px' }} />
      <div style={{ display: 'flex', justifyContent: 'center', gap: 34 }}>
        {bar(56, 42, { margin: 0 })}{bar(56, 42, { margin: 0 })}{bar(56, 42, { margin: 0 })}
      </div>
      {bar('100%', 30, { marginTop: 18 })}
      <div style={{ height: 21 }} />
      {bar('100%', 30)}
      <div style={{ height: 15 }} />
      {bar(90, 26, { marginTop: 18, marginBottom: 18 })}
    </div>
  );
};

export default RoundOfTheWeekAward;

