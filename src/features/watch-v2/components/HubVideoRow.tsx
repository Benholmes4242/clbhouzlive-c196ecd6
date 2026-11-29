import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReactionGlyph } from '@/lib/reactionKind';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useHubLongFormVideos } from '../hooks/useHubLongFormVideos';
import { GlassDurationBadge } from '@/components/media/GlassDurationBadge';
import { formatCountShort as formatCount } from '@/i18n/format';
import { FormatBadge } from './FormatBadge';
import { stripMentionMarkup } from '@/lib/mentions/format';
import { toFeedPosts } from '../utils/toFeedPost';
import Pressable from '@/components/ui/Pressable';
import { useWatchAutoplay } from '@/video/useWatchAutoplay';
import { useRailLane } from '@/video/useRailLane';
import { usePreroutePrefetch } from '@/video/usePreroutePrefetch';
import { openWithOrigin } from '@/lib/openWithOrigin';
import type { FeedPost } from '@/components/media-system/types/media';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { VideoCardMoreButton } from './VideoCardMoreButton';
import type { HubRpcRow } from '../utils/toFeedPost';
import { MEMBER_CELL } from '@/lib/tokens/surfaces';
import { postAuthor } from '@/lib/postAuthor';
import { getInitialsFromName } from '@/lib/avatarFallback';

/* Like glyph comes from reactionGlyph('like') — the one place that decides it. */

const FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

function Card({
  row,
  post,
  index,
  posts,
  isAutoplayActive,
}: {
  row: HubRpcRow;
  post: FeedPost;
  index: number;
  posts: FeedPost[];
  isAutoplayActive: boolean;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const stripped = row.post_content
    ? stripMentionMarkup(String(row.post_content)).trim()
    : '';
  const title = stripped || row.course_name || 'Untitled video';
  // ONE RULE (postAuthor): a business post shows the business, never the uploader.
  const author = postAuthor(row);
  const initial = getInitialsFromName(author.name) || '?';

  const hlsUrl = post.mediaItems[0]?.hlsUrl ?? null;
  const isVideo = post.mediaItems[0]?.type === 'video';
  const ownerKey = isVideo ? `${post.id}:0` : null;
  const posterUrl = row.poster_url ?? post.mediaItems[0]?.thumbnailUrl ?? null;

  const { hostRef, ready } = useRailLane({
    ownerKey,
    active: isAutoplayActive && isVideo,
    hlsUrl,
    posterUrl,
    postId: post.id,
  });

  const { onPrerouteArm, onPreroute, onPrerouteCancel } = usePreroutePrefetch({
    ownerKey,
    hlsUrl,
    enabled: isVideo && !isAutoplayActive,
  });

  const handlePress = () => {
    openWithOrigin({
      openedFrom: 'watch',
      posts,
      index,
      originEl: rootRef.current as HTMLElement | null,
      posterUrl,
      railOwnerKey: ownerKey,
    });
  };

  return (
    <Pressable
      ref={rootRef}
      as="div"
      variant="media"
      onPress={handlePress}
      onPrerouteArm={onPrerouteArm}
      onPreroute={onPreroute}
      onPrerouteCancel={onPrerouteCancel}
      data-watch-tile-index={index}
      data-post-id={post.id}
      style={{ width: 'min(374px, calc(100vw - 32px))', flexShrink: 0, cursor: 'pointer', fontFamily: FONT_FAMILY }}
    >
      <div
        style={{
          aspectRatio: '16 / 9',
          borderRadius: 4,
          background: '#e5e9ef',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            loading="lazy"
          />
        ) : null}
        {isVideo ? (
          <div
            ref={hostRef}
            aria-hidden
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 1,
              opacity: ready ? 1 : 0,
              transition: 'opacity 140ms linear',
              pointerEvents: 'none',
            }}
          />
        ) : null}
        <FormatBadge format="video" />
        <GlassDurationBadge seconds={row.duration_seconds} bottom={7} right={7} fontSize={10} />

      </div>

      <div style={{ display: 'flex', gap: 9, marginTop: 8, alignItems: 'flex-start' }}>
        {author.avatarUrl ? (
          <img
            src={author.avatarUrl}
            alt=""
            style={{
              width: 30,
              height: 30,
              borderRadius: '34%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '34%',
              background: 'linear-gradient(135deg,#F7931E,#d97a10)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {initial}
          </div>
        )}
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: 13.5,
              lineHeight: 1.28,
              color: '#0F172A',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {title}
          </div>
          {(author.name || Number(row.like_count ?? 0) > 0) ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 500,
                fontSize: 11.5,
                color: '#64748B',
                marginTop: 3,
                minWidth: 0,
              }}
            >
              {author.name ? (
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                  <InlineProMemberName businessId={author.kind === 'business' ? author.id : null} userId={author.kind === 'personal' ? author.id : undefined}>{author.name}</InlineProMemberName>
                </span>
              ) : null}

              {Number(row.like_count ?? 0) > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
                  <ReactionGlyph reacted={false} size={12} />
                  {formatCount(Number(row.like_count ?? 0))}
                </span>
              )}
            </div>
          ) : null}
        </div>
        <VideoCardMoreButton post={post} />
      </div>
    </Pressable>
  );
}

function SkeletonCard() {
  return (
    <div style={{ width: 'min(374px, calc(100vw - 32px))', flexShrink: 0 }}>
      <div
        className="clb-shimmer-dark"
        style={{
          aspectRatio: '16 / 9',
          borderRadius: 4,
          backgroundColor: MEMBER_CELL,
        }}
      />
      <div style={{ display: 'flex', gap: 9, marginTop: 8, alignItems: 'flex-start' }}>
        <div
          className="clb-shimmer-dark"
          style={{
            width: 30,
            height: 30,
            borderRadius: '34%',
            backgroundColor: MEMBER_CELL,
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            className="clb-shimmer-dark"
            style={{ height: 13.5, borderRadius: 4, backgroundColor: MEMBER_CELL }}
          />
          <div
            className="clb-shimmer-dark"
            style={{
              marginTop: 6,
              height: 11.5,
              width: '55%',
              borderRadius: 4,
              backgroundColor: MEMBER_CELL,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function HubVideoRow() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useSupabaseSession();
  // SETTLED IS NOT "NOT LOADING": useHubLongFormVideos is gated on user?.id.
  const { data, isLoading: fetching, isFetched, isError, refetch } = useHubLongFormVideos(user?.id);
  const isLoading = !isFetched || fetching;

  const rows = (data ?? []) as HubRpcRow[];
  const feedPosts = useMemo(() => toFeedPosts(rows), [rows]);
  const { activeIndices, railRef } = useWatchAutoplay({
    railId: 'hub-video-row',
    posts: feedPosts,
    maxActive: 1,
  });

  /* ERRORED IS NOT EMPTY (BRIEF_EXPLORE_MAGAZINE PHASE D §5b). The read used to
     return [] on failure, so a broken rail rendered as a correct empty one and
     stayed broken silently. A failure now says so and offers the read again;
     SETTLED-EMPTY still renders nothing. */
  if (isError) {
    return (
      <section style={{ fontFamily: FONT_FAMILY }}>
        <SectionHeader role="section" accent="#F7931E" kicker="LONG FORM" title="New videos" paddingX={16} />
        <div style={{ padding: '0 16px', display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'rgba(15,23,42,0.62)' }}>This did not load.</span>
          <button
            type="button"
            onClick={() => void refetch()}
            style={{
              background: 'none',
              border: 0,
              padding: 0,
              font: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              color: '#0F172A',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  // eslint-disable-next-line settled/no-not-loading-empty-check -- isLoading is derived as !isFetched || fetching above.
  if (!isLoading && !authLoading && rows.length === 0) return null;

  return (
    <section style={{ fontFamily: FONT_FAMILY }}>
      <SectionHeader
        role="section"
        accent="#F7931E"
        kicker="LONG FORM"
        title="New videos"
        paddingX={16}
        action={{ label: 'See all', onClick: () => navigate('/watch/videos?sort=latest') }}
      />

      <div
        ref={railRef}
        style={{
          display: 'flex',
          gap: 12,
          overflowX: 'auto',
          padding: '0 4px',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
        }}
        className="hide-scrollbar"
      >
        {(isLoading || authLoading) && rows.length === 0 ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            {rows.map((r, i) => (
              <Card
                key={r.post_id}
                row={r}
                post={feedPosts[i]}
                index={i}
                posts={feedPosts}
                isAutoplayActive={activeIndices.has(i)}
              />
            ))}
            <div
              role="button"
              tabIndex={0}
              onClick={() => navigate('/watch/videos')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/watch/videos');
                }
              }}
              style={{
                width: 120,
                flexShrink: 0,
                aspectRatio: '16 / 11',
                borderRadius: 4,
                border: '1.5px dashed rgba(0,0,0,0.14)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontFamily: FONT_FAMILY,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 16, color: '#c97a10' }}>
                {'\u203A'}
              </div>
              <div style={{ fontWeight: 600, fontSize: 11, color: '#64748B' }}>
                All videos
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default HubVideoRow;
