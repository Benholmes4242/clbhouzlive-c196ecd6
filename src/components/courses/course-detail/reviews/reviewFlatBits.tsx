import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * Brief 91: FlatReviewRow is the one review card on the Reviews tab (every
 * state, your own included). Rater context per card, read more at 60 words,
 * replies inside the card, like and report on every other person's card.
 *
 * (History below.)
 * BRIEF_REVIEWS_TAB_REBUILD §4 — THE REVIEW ROW.
 *
 * No Panel, no card, no border, no background. The prose is the content (87% of
 * reviews carry it), so nothing else on the row is allowed to shout over it:
 * the four outlined amber category pills become ONE quiet mid-dot line, and a
 * figure of 9.0+ takes the analytical GREEN — the one place that colour earns
 * its keep, marking the standout score in a line of eights.
 *
 * PHOTO STRIP: the shared `ReviewMediaStrip` IS used here, extended ADDITIVELY
 * with optional tile props (equal-width mode, height, radius, gap, cap). Every
 * existing consumer keeps its fixed 70/96px squares because the new props
 * default to today's values. One strip in the codebase. The fullscreen viewer
 * is entered through the SAME `onMediaClick(index, el)` contract.

 *
 * LIKE (was "Helpful", merged into content_reactions): a single affirmative. All 99 votes ever cast are `helpful` — there
 * has never been an unhelpful vote — so the thumbs-down is gone and the
 * mutation is called only with 'helpful' | 'clear'.
 */
import { useTranslation } from 'react-i18next';
import { getInitialsFromName } from '@/lib/avatarFallback';
import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, MoreHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { ReviewScoreRow } from '@/components/shared/ReviewScoreRow';
import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { MentionText } from '@/components/mentions/MentionText';
import { ReviewMediaStrip } from '@/components/courses/review/ReviewMediaStrip';

import type { CourseReview } from '@/hooks/useCourseReviews';
import { useSingleReviewContext } from '@/hooks/useSingleReviewContext';
import { reviewPlayedMonth, type RaterContext } from '@/lib/reviews/singleReview';
import { collapseProse, metaParts } from '@/lib/reviews/reviews91Rules';
import { SC_BOGEY_DARK } from '@/features/courses/components/holes/_constants';
import { inkWithAlpha } from '@/lib/tokens/surfaces';
import { useReviewComments } from './reviewComments';
import './reviews91.css';

const getInitials = (name: string) => getInitialsFromName(name);

export const formatReviewDate = (dateString?: string | null) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const diffInDays = Math.floor((Date.now() - date.getTime()) / 86400000);
  if (diffInDays <= 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  if (diffInDays < 365) {
    const months = Math.floor(diffInDays / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }
  const years = Math.floor(diffInDays / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
};

/** §4b — the review's overall and four categories as the shared score row
 *  (signed-off review-score-row mock), under the reviewer line. */
export const CategoryLine: React.FC<{ review: CourseReview; overallColor?: string }> = ({ review, overallColor }) => (
  <ReviewScoreRow
    style={{ marginTop: 14 }}
    overall={review.rating ?? null}
    overallColor={overallColor}
    breakdown={{
      design: review.design_score ?? null,
      condition: review.condition_score ?? null,
      clubhouse: review.clubhouse_score ?? null,
      facilities: review.facilities_score ?? null,
    }}
  />
);

export interface FlatReviewRowProps {
  review: CourseReview;
  /** Own review: name reads "You", name, overall and border in AMBER. */
  isMine?: boolean;
  displayName: string;
  avatarUrl: string | null;
  /** Viewer has liked this review. */
  isHelpful?: boolean;
  votingDisabled?: boolean;
  onToggleHelpful?: (id: string, action: 'helpful' | 'clear') => void;
  /** BRIEF 208 §2 — the reactions count once it has settled; absent, the
   *  stored helpful_count stands. */
  likeCount?: number;
  /** BRIEF 208 §2 — the review's reaction state has not settled: the button
   *  looks the same and does nothing until it has. */
  likeInert?: boolean;
  onMediaClick: (index: number, el: HTMLElement | null) => void;
  onUserClick?: () => void;
  onOverflow?: () => void;
  onReadMore?: (expanded: boolean) => void;
  isHighlighted?: boolean;
  /** undefined → the card reads the rater context itself; null → no rater facts. */
  context?: RaterContext | null;
  playedMonth?: number | null;
  /** Club reply block, rendered inside the card. */
  reply?: React.ReactNode;
}

export const FlatReviewRow: React.FC<FlatReviewRowProps> = ({
  review,
  isMine,
  displayName,
  avatarUrl,
  isHelpful,
  votingDisabled,
  onToggleHelpful,
  likeCount,
  likeInert,
  onMediaClick,
  onUserClick,
  onOverflow,
  onReadMore,
  isHighlighted,
  context,
  playedMonth,
  reply,
}) => {
  const { t: tCommon } = useTranslation('common');
  const [expanded, setExpanded] = useState(false);
  const { data: fetchedContext } = useSingleReviewContext(context === undefined ? review.user_id : undefined, review.course_id);
  const facts = context === undefined ? fetchedContext : context;
  const meta = metaParts(facts);
  const month = reviewPlayedMonth(playedMonth);
  const name = isMine ? 'You' : displayName;
  const helpfulCount = likeCount ?? review.helpful_count ?? 0;
  /* Brief 181 — present only under the Reviews tab's provider. */
  const comments = useReviewComments();
  const commentCount = comments ? comments.countFor(review.id) : 0;
  const showLike = !isMine && !!onToggleHelpful;
  const hasProse = !!review.review && review.review.trim().length > 0;
  const collapsed = hasProse ? collapseProse(review.review) : null;
  const isLong = collapsed !== null;
  const media = review.media ?? [];
  const avatar = <SquircleAvatar src={avatarUrl} alt={name} userId={review.user_id} fallback={getInitials(displayName)} size={36} hairlineRing />;
  const date = formatReviewDate(review.review_date);

  return (
    <article
      className={'rv91-card' + (isMine ? ' rv91-me' : '') + (isHighlighted ? ' animate-soft-pulse' : '')}
      data-review-id={review.id}
      data-testid={isMine ? 'own-review' : 'review-row'}
      data-review-own={isMine || undefined}
      style={{ fontFamily: SANS }}
    >
      <div data-rater-row className="rv91-rh">
        {onUserClick && !isMine ? (
          <button type="button" className="rv91-av" onClick={onUserClick}>{avatar}</button>
        ) : avatar}
        <div className="rv91-nm">
          <div className="rv91-name" style={{ color: isMine ? A.AMBER : A.INK }}>
            <InlineProMemberName userId={review.user_id}>{name}</InlineProMemberName>
          </div>
          {(meta.items.length > 0 || (meta.showDate && date)) && (
            <div className="rv91-meta">
              {meta.items.length > 0 && (
                <span data-rater-context>
                  {meta.items.map((item, index) => (
                    <React.Fragment key={index}>
                      {index > 0 && ' · '}
                      {item.kind === 'played' ? <em data-tracked-play>{item.text}</em> : item.text}
                    </React.Fragment>
                  ))}
                </span>
              )}
              {meta.showDate && date && <span data-review-date>{meta.items.length > 0 ? ' · ' : ''}{date}</span>}
            </div>
          )}
        </div>
      </div>

      {isMine ? <CategoryLine review={review} overallColor={A.AMBER} /> : <CategoryLine review={review} />}

      {hasProse && (
        <>
          {isLong && !expanded ? (
            <p className="rv91-prose">{collapsed}</p>
          ) : (
            <MentionText as="p" className="rv91-prose" text={review.review!} />
          )}
          {isLong && (
            <button
              type="button"
              className="rv91-more"
              onClick={() => {
                const next = !expanded;
                setExpanded(next);
                onReadMore?.(next);
              }}
            >
              {expanded ? 'Show less' : 'Read more'}
              {expanded ? <ChevronUp size={13} strokeWidth={2} /> : <ChevronDown size={13} strokeWidth={2} />}
            </button>
          )}
        </>
      )}

      {month && <span data-played-season style={{ display: 'inline-block', marginTop: 9, padding: '3px 9px', borderRadius: 999, color: SC_BOGEY_DARK, background: inkWithAlpha(SC_BOGEY_DARK, 0.10), border: `1px solid ${inkWithAlpha(SC_BOGEY_DARK, 0.22)}`, fontSize: 10, fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase' }}>Played {month}</span>}

      {media.length > 0 && (
        <div className="rv91-media">
          <ReviewMediaStrip media={media as any} onMediaClick={onMediaClick} tileMode="equal" tileHeight={72} tileRadius={10} tileGap={6} maxItems={4} />
        </div>
      )}

      {reply ? <div className="rv91-reply">{reply}</div> : null}

      {(comments || showLike) && (
        <div className="rv91-ft">
          {showLike && (
            <button
              type="button"
              className="rv91-like"
              disabled={votingDisabled}
              aria-disabled={likeInert || undefined}
              onClick={() => !votingDisabled && !likeInert && onToggleHelpful!(review.id, isHelpful ? 'clear' : 'helpful')}
              aria-pressed={!!isHelpful}
              aria-label={isHelpful ? tCommon('comments.unlike') : tCommon('comments.like')}
            >
              <ThumbsUp size={14} strokeWidth={2} fill={isHelpful ? A.INK : 'none'} />
              {helpfulCount > 0 && <span>{helpfulCount}</span>}
            </button>
          )}
          {comments && (
            <button
              type="button"
              className="rv91-like rv91-comment"
              data-review-comment
              /* Ben's ruling: the 18px gap follows a like; alone (own card) it is flush left. */
              style={showLike ? undefined : { marginLeft: 0 }}
              onClick={() => comments.open(review.id)}
              aria-label={tCommon('courses:scorecard.commentReview', 'Comment on this review')}
            >
              <MessageCircle size={14} strokeWidth={2} aria-hidden />
              {commentCount > 0 && <span>{commentCount}</span>}
            </button>
          )}
          {showLike && onOverflow && (
            <button type="button" className="rv91-ov" onClick={onOverflow} aria-label="More">
              <MoreHorizontal size={16} />
            </button>
          )}
        </div>
      )}
    </article>
  );
};

/** A flat text action with a right chevron — navigation only. */
export const FlatAction: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      background: 'none',
      border: 'none',
      padding: '14px 0 0',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.19em',
      textTransform: 'uppercase',
      color: A.INK,
      fontFamily: SANS,
      cursor: 'pointer',
    }}
  >
    {label} <span aria-hidden="true">›</span>
  </button>
);
