import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * ReviewPostCard — the Clubhouse feed's review post (BRIEF_REVIEW_POST_V2,
 * spec reviewpost-v2.html). A REVIEW POST IS NOT A CARD: the article takes
 * FeedCard's own frame — edge to edge, no border, no radius, a 1px hairline
 * above unless it is the first post. FeedCard hands in the media and the
 * shared footer as slots, so likes, comments, sharing, the owner menu and
 * the fullscreen viewer keep exactly their existing paths.
 *
 * Scores render through the shared ReviewScoreRow (all white, centred);
 * shared CategoryScores remains unchanged for course surfaces.
 * CB109: feed callers opt into mediaFirst; the review block is handed to
 * FeedCard's footer caption slot, retaining one engagement/comment path.
 * The two-line body clamp is retained by Ben's explicit CB109 ruling.
 * Media-first reviews with media use FeedCard's intrinsic media sizing and
 * natural article height; only words-first/no-media reviews retain the cap.
 * All media-first reviews place course, region and shared card scores below
 * the media without glass; fullscreen and standard layouts stay independent.
 */
import { CourseNameLink } from '@/components/shared/CourseNameLink';
import React, { useState } from 'react';
import { useFeedReviewTop100 } from '@/hooks/feed/useTop100CourseIds';
import { useFeedPostStamp } from '@/hooks/feed/useFeedPostStamps';
import { FeedStampLine, FeedStampTile, useStampPress } from './FeedPostStamp';
import './feedReviewGlass.css';
import { useTranslation } from 'react-i18next';
import type { FeedPost } from '@/components/media-system/types/media';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { MentionText } from '@/components/mentions/MentionText';
import { ReviewScoreRow } from '@/components/shared/ReviewScoreRow';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { formatRelativeWithSeconds as timeAgo } from '@/i18n/format';
import { CARD, LINE, T100, T60, T40 } from './feedTokens';
import { REVIEW_CARD_MAX_HEIGHT, REVIEW_MEDIA_MIN_HEIGHT, REVIEW_BODY_CLAMP, REVIEW_COURSE_CLAMP } from './reviewPostCard';
import { formatRatingValue } from '@/utils/formatters';
import type { PostCourseContext } from '@/hooks/feed/usePostCourseContext';
import { reviewVsAverage } from './reviewVsAverage';
import { formatRegionLine } from '@/lib/courses/regionLine';
import { dateLabel } from '@/components/posts-tab/golfer/postsTabRules';
import { PlayedWithByline, PlayedWithMediaOverlay, PlayedWithNameFaces, PlayedWithSheet, type PlayedWithPerson } from './PostGolfTags';
import '@/components/shared/glassTag.css';

const GUTTER = 14;
const NAME_SIZE = 15;
const NAME_LINE = 1.25;


const COURSE_NAME_STYLE: React.CSSProperties = {
  fontSize: 19, fontWeight: 700, letterSpacing: '-0.028em', lineHeight: 1.16, color: A.INK,
  ...REVIEW_COURSE_CLAMP,
};

export interface ReviewPostCardProps {
  post: FeedPost;
  articleRef: React.Ref<HTMLElement>;
  /** FeedCard's feedIndex: no hairline on the first post, same rule as a round. */
  feedIndex?: number;
  onProfile: () => void;
  onReadReview: (e: React.MouseEvent) => void;
  onPrefetch: () => void;
  onOpenCourse?: () => void;
  /** The same FeedFollowPill a normal post mounts; inline on the meta line after the date. */
  followPill?: React.ReactNode;
  /** The owner menu: inline on the meta line, before the date, as a normal post does. */
  ownerMenu?: React.ReactNode;
  /** F — shared media; intrinsic for mediaFirst, sized to fill for standard. */
  media?: React.ReactNode;
  /** G — the shared footer, unchanged. */
  footer: React.ReactNode;
  layout?: 'standard' | 'mediaFirst';
  /** FeedCard owns actions, liked-by, comments and Add-a-comment in both states. */
  mediaFirstFooter?: (reviewBlock: React.ReactNode) => React.ReactNode;
  playedWith?: ReadonlyArray<PlayedWithPerson>;
  onPlayedWithProfile?: (userId: string, kind?: 'user' | 'business') => void;
  activeMediaIndex?: number;
  /** Brief 99 golfer Posts tab, owner's own post only: date row instead of the
   *  reviewer row; below the header the card is the Clubhouse card (Brief 103).
   *  Default false = today. */
  profileCard?: boolean;
  /** Brief 143: the batched course context (FeedCard's courseContext), for the vs-average label. */
  courseContext?: PostCourseContext | null;
}

export const ReviewPostCard: React.FC<ReviewPostCardProps> = ({
  post, articleRef, feedIndex, onProfile, onReadReview, onPrefetch, onOpenCourse, followPill, ownerMenu, media, footer,
  layout = 'standard', mediaFirstFooter, playedWith, onPlayedWithProfile, activeMediaIndex = 0, profileCard = false, courseContext,
}) => {
  const { t } = useTranslation('common');
  const { t: tCourses } = useTranslation('courses');
  /* ONE HOME: a review whose course did not resolve has no `review` object;
     every part below drops independently. */
  const review = post.review;
  const rating = review?.rating ?? null;

  /* A — the meta line is the date only, exactly like a normal post: the
     handicap-index and courses-reviewed clauses were removed by user decision
     ("just have the date and then following/follow, like the normal post"). */
  const whoLine = timeAgo(post.createdAt, { absoluteAfterDays: 30 });

  /* FEED MEDIA CHROME §7: one shared region formatter for review and post cards. */
  const region = formatRegionLine({
    region: review?.courseRegion || post.courseRegion,
    subCountry: review?.courseSubCountry || post.courseSubCountry,
    country: review?.courseCountry || post.courseCountry,
  });

  const courseName = review?.courseName || post.courseName || null;
  const scores = {
    design: review?.breakdown?.design ?? null,
    condition: review?.breakdown?.conditions ?? null,
    clubhouse: review?.breakdown?.clubhouse ?? null,
    facilities: review?.breakdown?.facilities ?? null,
  };
  const body = review?.reviewText || post.caption || '';

  const isMediaFirst = layout === 'mediaFirst';
  const mediaLeads = isMediaFirst && !!media;
  const hasScoreContents = !!courseName || [rating, ...Object.values(scores)].some(value => value != null && Number.isFinite(Number(value)));
  const showGridScores = mediaLeads && hasScoreContents;
  const people = post.actorType !== 'business' && playedWith?.length ? playedWith : null;
  const [withSheetOpen, setWithSheetOpen] = useState(false);
  const activeVideo = post.mediaItems?.[activeMediaIndex]?.type === 'video';
  const withBottom = mediaLeads
    ? activeVideo ? 'media-video' as const : 'media' as const
    : activeVideo ? 'review-video' as const : 'review' as const;
  const top100Ids = useFeedReviewTop100();
  const isTop100 = top100Ids.has(review?.courseId ?? post.courseId ?? '');
  /* Brief 277: the stamp this post earned (first review post of a Top 100 course only), option C — the tile on
     the photo and the line under the course name; one press-once phase drives both. */
  const { stamp, own: ownStamp } = useFeedPostStamp(post);
  const stampTile = !!stamp && !!media;
  const { phase: stampPhase, observe: observeStamp } = useStampPress(post.id, !!stamp);
  const stampLine = stamp ? (
    <div data-feed-stamp-line-wrap={mediaLeads ? 'media' : 'words'}>
      <FeedStampLine stamp={stamp} own={ownStamp} authorId={post.userId} displayName={post.displayName} phase={stampPhase} observe={stampTile ? undefined : observeStamp} />
    </div>
  ) : null;
  /* FEED MEDIA CHROME §7-8: one row — course name (17px) and region left,
     the golfer's overall against the average right (Brief 143). */
  const verdict = reviewVsAverage(rating, courseContext, review?.courseId ?? post.courseId ?? null);
  const verdictColor = verdict?.kind === 'above' ? '#5EE9A6' : verdict?.kind === 'below' ? '#FF6B6B' : 'rgba(248,250,252,0.55)';
  const verdictText = !verdict ? '' : verdict.kind === 'above'
    ? t('feed.reviewPost.vsAvgAbove', { diff: verdict.diff.toFixed(1), defaultValue: '{{diff}} above avg' })
    : verdict.kind === 'below'
      ? t('feed.reviewPost.vsAvgBelow', { diff: verdict.diff.toFixed(1), defaultValue: '{{diff}} below avg' })
      : verdict.kind === 'level' ? t('feed.reviewPost.vsAvgLevel', { defaultValue: 'Level with avg' })
        : verdict.kind === 'first' ? t('feed.reviewPost.vsAvgFirst', { defaultValue: 'First rating' })
          : t('feed.reviewPost.vsAvgOverall', { defaultValue: 'Overall' });
  const scoreContents = <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
    <div data-review-glass-name style={{ flex: 1, minWidth: 0 }}>
      {courseName ? <CourseNameLink as="div" onNavigate={onOpenCourse} courseId={review?.courseId ?? post.courseId} wrapperStyle={{ pointerEvents: 'auto', minWidth: 0 }} textProps={{ 'data-review-course': '' }} style={{ ...COURSE_NAME_STYLE, fontSize: 17, fontWeight: 700, letterSpacing: undefined, lineHeight: 1.2, display: 'block', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{courseName}</CourseNameLink> : null}
      {region ? <div data-review-region-line style={{ marginTop: 2, fontSize: 12.5, lineHeight: 1.3, color: A.MUTE, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{region}</div> : null}
    </div>
    {verdict && rating != null ? (
      <div data-review-verdict data-review-score-container data-verdict-kind={verdict.kind} style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <span data-verdict-figure style={{ fontSize: 22, fontWeight: 700, lineHeight: 1, color: '#FFFFFF', fontVariantNumeric: 'tabular-nums lining-nums', letterSpacing: '-0.02em' }}>{formatRatingValue(Number(rating))}</span>
        <span data-verdict-label style={{ marginTop: 5, fontSize: 8.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4, color: verdictColor }}>
          {verdict.kind === 'above' || verdict.kind === 'below' ? (
            <svg aria-hidden width={8} height={8} viewBox="0 0 24 24"><path d={verdict.kind === 'above' ? 'M12 5l8 13H4z' : 'M12 19L4 6h16z'} fill={verdictColor} stroke={verdictColor} strokeWidth={2} strokeLinejoin="round" /></svg>
          ) : null}
          {verdictText}
        </span>
      </div>
    ) : null}
  </div>;
  const profileDate = dateLabel(post.createdAt);
  const pills = (
    <div data-review-header-pills style={{ marginLeft: profileCard ? undefined : 'auto', flex: 'none', display: 'flex', gap: 6, alignSelf: 'center' }}>
      {[['review', t('feed.reviewPost.pillReview')], ...(isTop100 ? [['top100', t('feed.reviewPost.pillTop100')]] : [])].map(([key, label]) => (
        <span key={key} data-review-pill={key} className="glass-tag">{label}</span>
      ))}
    </div>
  );
  const reviewBlock = (
    <>
      {!mediaLeads ? <>
      {/* B — the full-width subject; scores live together in D. */}
      <div data-review-subject style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 12, padding: mediaLeads ? `12px ${GUTTER}px 12px` : `8px ${GUTTER}px 14px` }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {!courseName ? null : (
            <CourseNameLink as="div" onNavigate={onOpenCourse} textProps={{ 'data-review-course': '' }} style={COURSE_NAME_STYLE}>
              {courseName}
            </CourseNameLink>
          )}
          {region ? (
            <div style={{ marginTop: 3, fontSize: 12, lineHeight: 1.2, color: A.DIM, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{region}</div>
          ) : null}
        </div>
      </div>
      <ReviewScoreRow overall={rating} breakdown={scores} style={{ flex: 'none', padding: `0 ${GUTTER}px 14px` }} />
      {stampLine}
      </> : stampLine}
      {body ? (
        <div data-review-body-wrap style={{ flex: 'none', display: 'flex', padding: mediaLeads ? '10px 16px 0' : `0 ${GUTTER}px 6px` }}>
          <div data-review-body style={{ fontSize: 15, lineHeight: 1.4, color: A.INK, ...REVIEW_BODY_CLAMP }}>
            {mediaLeads ? <><span data-review-body-lead style={{ fontWeight: 600, color: A.INK }}>{post.displayName}</span>{' '}</> : null}
            <MentionText text={body} />
          </div>
        </div>
      ) : null}
      <button type="button" data-review-cta onClick={(e) => { e.stopPropagation(); onReadReview(e); }}
        style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 4, padding: mediaLeads ? (body ? '6px 16px 0' : '10px 16px 0') : `0 ${GUTTER}px 12px`, background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: 13, fontWeight: 700, lineHeight: 1.3, color: A.INK }}>
        {t('feed.reviewPost.readFullReview')}
        <span aria-hidden style={{ color: T40 }}>{'\u203A'}</span>
      </button>
    </>
  );

  return (
    <article
      ref={articleRef}
      data-review-post-card
      onPointerDown={onPrefetch}
      style={{
        display: 'flex',
        flexDirection: 'column',
        containerType: 'inline-size',
        maxHeight: mediaLeads ? undefined : REVIEW_CARD_MAX_HEIGHT,
        marginInline: 0,
        background: CARD,
        borderTop: feedIndex === 0 ? undefined : `1px solid ${LINE}`,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {profileCard ? (
        <div data-profile-card-row style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '14px 16px 10px' }}>
          <div data-profile-card-date style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, color: 'rgba(248,250,252,0.78)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {people && !media ? <PlayedWithByline people={people} onOpen={() => setWithSheetOpen(true)} tail={profileDate} style={{ fontSize: 13, color: 'rgba(248,250,252,0.78)', maxWidth: '100%' }} /> : profileDate}
          </div>
          {pills}
          {ownerMenu ? <span data-profile-card-menu style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', width: 30, height: 26, marginRight: -6 }}>{ownerMenu}</span> : null}
        </div>
      ) : (
      <div data-review-who style={{ flex: 'none', display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px 2px' }}>
        <button type="button" onClick={onProfile} style={{ display: 'flex', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', flex: 'none' }}>
          <SquircleAvatar
            src={post.avatarUrl}
            alt={post.displayName}
            userId={post.actorId ?? post.userId}
            size={34}
            hairlineRing
          />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
          <button
            type="button"
            onClick={onProfile}
            style={{
              display: 'block', maxWidth: '100%', background: 'transparent', border: 'none', padding: 0, textAlign: 'left',
              fontSize: NAME_SIZE, fontWeight: 700, lineHeight: NAME_LINE, color: T100, cursor: 'pointer',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}
          >
            <InlineProMemberName businessId={post.actorType === 'business' ? post.actorId : null} userId={post.actorType === 'business' || post.actorType === 'system' ? undefined : post.userId}>{post.displayName}</InlineProMemberName>
          </button>
          {people && !media && <PlayedWithNameFaces people={people} onOpen={() => setWithSheetOpen(true)} />}
          </div>
          {/* A.1 — the meta line reads exactly like a normal post: the owner
              menu, then the date, then the follow pill, all inline. The earlier
              deliberate top-right departure was removed by user decision. */}
          <div data-review-who-line style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 1 }}>
            {ownerMenu}
            {people && !media ? <PlayedWithByline people={people} onOpen={() => setWithSheetOpen(true)} tail={whoLine} style={{ fontSize: 12, lineHeight: NAME_LINE, color: T60, flex: '0 1 auto' }} /> : <span style={{ fontSize: 12, lineHeight: NAME_LINE, color: T60, whiteSpace: 'nowrap' }}>{whoLine}</span>}
            {followPill}
          </div>
        </div>
        {pills}
      </div>
      )}

      {!mediaLeads ? reviewBlock : null}

      {/* F — media-first media flows at its own size. Standard retains the
          only flexible child: square cap and remaining-height 120px floor. */}
      {media ? (
        <div
          data-review-media
          style={mediaLeads ? { display: 'block', marginTop: 10, position: 'relative' } : {
            flex: '1 1 auto',
            minHeight: REVIEW_MEDIA_MIN_HEIGHT,
            maxHeight: '100cqw',
            aspectRatio: '1 / 1',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {mediaLeads ? media : <div style={{ position: 'absolute', inset: 0 }}>{media}</div>}
          {stamp && stampTile ? <FeedStampTile stamp={stamp} own={ownStamp} authorId={post.userId} phase={stampPhase} observe={observeStamp} video={activeVideo} /> : null}
          {people && onPlayedWithProfile && <PlayedWithMediaOverlay key={post.id} people={people} onOpenProfile={onPlayedWithProfile} resetKey={activeMediaIndex} offset={withBottom} />}
        </div>
      ) : null}

      {showGridScores ? <div data-review-grid-scores>{scoreContents}</div> : null}
      {/* Brief 147: media-first reviews read first, then the social parts. */}
      {isMediaFirst && mediaFirstFooter && mediaLeads ? reviewBlock : null}

      {/* G — engagement, unchanged objects */}
      <div style={{ flex: 'none' }}>{isMediaFirst && mediaFirstFooter ? mediaFirstFooter(null) : <>{mediaLeads ? reviewBlock : null}{footer}</>}</div>
      {people && onPlayedWithProfile && <PlayedWithSheet open={withSheetOpen} people={people} onClose={() => setWithSheetOpen(false)} onOpenProfile={onPlayedWithProfile} />}
    </article>
  );
};
