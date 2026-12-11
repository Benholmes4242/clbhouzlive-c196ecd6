import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { r } from '@/lib/radius';

import { WatchDurationBadge } from './WatchDurationBadge';
import { autoplayBlocked } from '@/components/explore-tab-new/courseled/reviewVideoAutoplay';
import { registerRailVideo } from '@/components/explore-tab-new/courseled/mediaRailAutoplay';
import { attachTileHls } from '@/components/explore-tab-new/courseled/tileHlsPlayer';
import { generateStreamHlsUrl } from '@/config/cloudflareStream';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import type { HubRpcRow } from '@/features/watch-v2/utils/toFeedPost';
import { formatRelativeAgo } from '@/i18n/format';
import { stripMentionMarkup } from '@/lib/mentions/format';
import { getThumbnailUrl } from '@/utils/thumbnail';
import { MapPin, MessageCircle } from 'lucide-react';
import { ReactionAction } from '@/components/explore-tab-new/courseled/ReactionAction';
import { FIGS } from '@/components/explore-tab-new/courseled/tokens';
import { reactionKindFor } from '@/lib/reactionKind';
import { type ReasonLine } from './watchRules';
import { clampFeedMediaRatio, mediaMaxHeight } from '@/components/feed/feedMediaSizing';
import { attachPosterPreview } from './posterPreview';
import { postAuthor } from '@/lib/postAuthor';
import { getInitialsFromName } from '@/lib/avatarFallback';

/**
 * THE LONG-FORM VIDEO UNIT — ONE UNIT, TWO SIZES (BRIEF_EXPLORE_ALL_VIDEO).
 *
 * MOVED HERE VERBATIM FROM WatchFeed.tsx, WHICH NOW IMPORTS IT. Nothing about
 * the Watch surface changed: the full-width card is the same component with the
 * same defaults. All's videos rail asks the SAME unit for its `rail` size rather
 * than getting a third video tile written for it, so the two surfaces cannot
 * drift.
 *
 * THE SHAPE IS THE TYPE. Landscape 16:9 is a video, 9:16 is a clip, a square is
 * a moment. There are NO type labels and no "VIDEO" badge in this file: a badge
 * would be the layout apologising for itself.
 */
const INSET = 16;

export function videoTitle(row: HubRpcRow, fallback: string, detailsTitle?: string | null): string {
  if (detailsTitle?.trim() || row.video_details_title?.trim()) return (detailsTitle || row.video_details_title || '').trim();
  const stripped = row.post_content ? stripMentionMarkup(String(row.post_content)).trim() : '';
  return stripped || row.course_name || datedTitle(row.post_created_at) || fallback;
}

/** Brief 155 §7 — an untitled, courseless video names its posted date: "Video from 2 Dec" (year when not this year). */
export function datedTitle(iso: string | null | undefined, now = new Date()): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime()) || d.getTime() <= 0) return null;
  const opts: Intl.DateTimeFormatOptions = d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' };
  return `Video from ${d.toLocaleDateString('en-GB', opts)}`;
}

export function creatorName(row: HubRpcRow): string {
  // ONE RULE (postAuthor): a business post is by the business, never the
  // uploader — name, logo and tick all come from the business fields.
  return postAuthor(row).name;
}

/**
 * THE POSTER IS DERIVED, NOT ASSUMED.
 *
 * MEASURED: both Watch RPCs DO return `poster_url` under that exact name, so
 * the field is not misnamed - but a real share of rows carry NULL in it, all of
 * them older `stream:<uid>` uploads whose poster was never written back. Every
 * one of those rows still carries `stream_id`, and Cloudflare Stream will serve
 * a frame for any uid, so the poster is derived from the stream rather than
 * left blank. Reading `poster_url` alone is what made those tiles black.
 */
export function posterFor(row: HubRpcRow, height: number): string | null {
  if (row.poster_url) return row.poster_url;
  if (row.stream_id) return getThumbnailUrl({ streamId: row.stream_id, height });
  return null;
}

/** NEVER AN EMPTY BLACK RECTANGLE. When there is no poster and when a poster
 *  404s, the tile still reads as content: a soft gradient carrying the
 *  creator's initial, at the tile's own size. */
export function PosterFallback({ initial, size }: { initial: string; size: number }) {
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${A.PANEL} 0%, rgba(255,255,255,0.12) 100%)`,
        color: A.MUTE,
        fontFamily: SANS,
        fontSize: size,
        fontWeight: 700,
        letterSpacing: '0.02em',
      }}
    >
      {initial}
    </span>
  );
}

/**
 * AUTOPLAY ON SCROLL — ONE STREAM ON THE PAGE, AND IT IS AN ENHANCEMENT
 * (BRIEF_EXPLORE_DEVICE_PASS §4).
 *
 * NOTHING NEW WAS WRITTEN TO COORDINATE THIS. The page already owns a
 * coordinator that does exactly what the brief asks: `mediaRailAutoplay`
 * registers every tile in ONE registry, elects the tile NEAREST THE CENTRE OF
 * THE VIEWPORT that is at least 60% visible, and gives it the only stream — so
 * two items can never play at once, and on a rail only the tile in the centre
 * plays. `reviewVideoAutoplay`'s coordinator was NOT reused here: its cap is two
 * per group, which is right for the mosaic and wrong for a scroll page.
 * `autoplayBlocked` (reduced motion, Save-Data) and `attachTileHls` are reused
 * verbatim.
 *
 * ONE REGISTRY ACROSS ALL AND WATCH. An All video card and a Watch video card
 * register with the SAME `registerRailVideo`, so a member can never have two
 * long-form frames playing at once anywhere on the page.
 *
 * THE POSTER IS THE RESTING STATE. The video fades in over it once it actually
 * plays and is removed on the way out, so a blocked, failed or losing tile is a
 * poster and never a black rectangle. Muted always, no controls: the tap still
 * opens the post, where the real player and its mute affordance live.
 */
export function AutoplayLayer({ hlsUrl, poster }: { hlsUrl: string | null; poster: string | null }) {
  const reducedMotion = usePrefersReducedMotion();
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const mount = !!hlsUrl && !failed && !autoplayBlocked(reducedMotion);

  useEffect(() => {
    const el = hostRef.current;
    if (!mount || !el) return;
    return registerRailVideo(el, setActive);
  }, [mount]);

  useEffect(() => {
    const video = videoRef.current;
    if (!active || !video || !hlsUrl) return;
    video.muted = true;
    const disposePreview = attachPosterPreview(video, poster, setPlaying);
    const attachment = attachTileHls(video, hlsUrl, () => setFailed(true));
    return () => {
      disposePreview();
      video.pause();
      attachment.detach();
    };
  }, [active, hlsUrl, poster]);

  if (!mount) return null;

  return (
    <span ref={hostRef} aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
      <video
        ref={videoRef}
        poster={poster ?? undefined}
        muted
        playsInline
        preload="none"
        disableRemotePlayback
        tabIndex={-1}
        onError={(event) => {
          if (event.currentTarget.getAttribute('src')) setFailed(true);
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: playing ? 1 : 0,
          transition: 'opacity 140ms linear',
          pointerEvents: 'none',
        }}
      />
    </span>
  );
}

/** The HLS source for a row, or null where the row carries no stream. */
export function hlsFor(row: HubRpcRow): string | null {
  if (row.hls_url) return String(row.hls_url);
  if (row.stream_id) return generateStreamHlsUrl(String(row.stream_id));
  return null;
}

/** THE VIDEO — full-bleed width, 16:9, YouTube-shaped: a CIRCULAR 30px avatar.
 *  This is the one deliberate departure from the platform squircle standard,
 *  because a long-form video row is read as a video row and not as a member
 *  card. The brief rules it; every other avatar on Explore stays a squircle.
 *
 *  `size="rail"` IS THE SAME UNIT AT RAIL WIDTH: still 16:9, still the duration
 *  chip, still title-then-creator. It drops the avatar and the page inset, which
 *  are the two things a 200px tile has no room for, and it does NOT autoplay
 *  (see `autoplay`). */
export function VideoCard({
  row,
  onPress,
  size = 'full',
  context = 'watch',
  autoplay = size === 'full',
  engagement,
  reason = null,
  progress = null,
  courseChip = null,
}: {
  row: HubRpcRow;
  /** WS3 §4 — the course chip under the meta line, only when the row carries a course. */
  courseChip?: { name: string; onPress: () => void } | null;
  onPress: () => void;
  size?: 'full' | 'rail';
  /** Watch stays full-bleed; All wears the inset magazine-card geometry. */
  context?: 'all' | 'watch';
  /** AUTOPLAY IS OPT-OUT ON THE CARD, OFF ON THE RAIL. A rail tile that played
   *  would compete with the full-width card for the page's one stream, and win
   *  it whenever the rail happened to be nearer the viewport centre. */
  autoplay?: boolean;
  /** ROW REACTIONS (BRIEF_WATCH_VIDEO_ROW_REACTIONS). Optional and only passed
   *  by the Watch feed's full-width rows; the All rail never passes it. */
  engagement?: VideoRowEngagement;
  /** K.4 line two; null renders no line at all. */
  reason?: ReasonLine | null;
  /** K.1 — part-watched fraction; pass only when the bar should draw. */
  progress?: number | null;
}) {
  const { t } = useTranslation('courses');
  const rail = size === 'rail';
  const magazine = context === 'all';
  const title = videoTitle(row, t('amateur.watch.untitled', 'Untitled video'));
  const author = postAuthor(row);
  const who = author.name;
  const when = formatRelativeAgo(row.post_created_at ?? null);
  /* K.4 LINE ONE: {creator} · {age}. View counts are not shown on Watch (BRIEF_WATCH_NO_VIEWS). */
  const meta = [who, when].filter(Boolean).join(' \u00B7 ');
  const initial = getInitialsFromName(who) || '?';
  const poster = posterFor(row, rail ? 480 : 720);
  const [posterFailed, setPosterFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onPress}
      data-watch-card="long"
      style={{
        /* K.7: a <button> centres its own contents. Every card is a top-aligned
           column and the poster cannot shrink. */
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        width: '100%',
        padding: 0,
        border: 0,
        background: 'transparent',
        textAlign: 'left',
        cursor: 'pointer',
        fontFamily: SANS,
        color: A.INK,
      }}
    >
      <div
        data-watch-frame
        style={{
          position: 'relative',
          flex: 'none',
          /* NO LETTERBOXING (Ben's standing rule): the full-width unit uses the
             same feed rule as Clubhouse — full width, the source ratio clamped
             to 4:5…1.91:1, capped at the feed's max height, cover-filled, so a
             portrait video is cropped top and bottom instead of sitting in a
             centred 9:16 frame with bars either side. The rail tile keeps its
             fixed 16:9 frame. */
          ...(rail
            ? { width: '100%', aspectRatio: '16 / 9' }
            : {
                width: '100%',
                aspectRatio: String(clampFeedMediaRatio({ width: row.width, height: row.height })),
                maxHeight: mediaMaxHeight(),
              }),
          overflow: 'hidden',
          borderRadius: magazine ? r.md : rail ? r.sm : undefined,
          background: A.PANEL,
        }}
      >
        {poster && !posterFailed ? (
          <img
            src={poster}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setPosterFailed(true)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <PosterFallback initial={initial} size={rail ? 24 : 34} />
        )}
        {autoplay ? <AutoplayLayer hlsUrl={hlsFor(row)} poster={poster} /> : null}
        {/* The duration chip stays ABOVE the playing frame. */}
        <span style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
          <WatchDurationBadge seconds={row.duration_seconds ?? null} />
        </span>
        {!rail && progress != null ? <WatchProgressBar fraction={progress} /> : null}
      </div>

      {rail ? (
        <span style={{ display: 'block', padding: magazine ? '8px 4px 0' : '7px 0 0', minWidth: 0 }}>
          <span
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: 12.5,
              fontWeight: 600,
              lineHeight: 1.3,
              color: A.INK,
            }}
          >
            {title}
          </span>
          {/* THE RAIL TILE NAMES THE CREATOR AND NOTHING ELSE. */}
          {who ? (
            <span
              style={{
                display: 'block',
                marginTop: 3,
                fontSize: 11,
                fontWeight: 500,
                color: A.MUTE,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {who}
            </span>
          ) : null}
        </span>
      ) : (
        <span style={{ display: 'flex', gap: 11, padding: magazine ? '8px 4px 0' : '11px 14px 15px', alignItems: 'flex-start' }}>
          {author.avatarUrl ? (
            <img
              src={author.avatarUrl}
              alt=""
              loading="lazy"
              style={{ width: 36, height: 36, borderRadius: 11, objectFit: 'cover', flex: 'none' }}
            />
          ) : (
            <span
              aria-hidden
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                background: A.PANEL,
                color: A.MUTE,
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 'none',
              }}
            >
              {initial}
            </span>
          )}
          <span style={{ minWidth: 0, flex: 1 }}>
            <span
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                fontSize: 15.5,
                fontWeight: 700,
                lineHeight: 1.3,
                color: A.INK,
              }}
            >
              {title}
            </span>
            {meta ? (
              <span
                data-watch-by
                style={{ display: 'block', marginTop: 4, fontSize: 13, color: A.MUTE, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                {meta}
              </span>
            ) : null}
            {/* K.4 LINE TWO: the reason it is in front of you, or nothing. */}
            {reason ? (
              <span
                data-watch-reason={reason.hot ? 'hot' : 'plain'}
                style={{
                  display: 'block',
                  marginTop: 5,
                  fontSize: 12.5,
                  fontWeight: reason.hot ? 700 : 400,
                  color: reason.hot ? A.AMBER : A.DIM,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {reason.text}
              </span>
            ) : null}
            {courseChip ? (
              <span
                role="link"
                tabIndex={0}
                data-watch-course-chip
                onClick={(e) => { e.stopPropagation(); courseChip.onPress(); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); courseChip.onPress(); } }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 8, height: 26, padding: '0 10px', borderRadius: 999, background: '#1E1E23', fontSize: 12, fontWeight: 600, color: A.MUTE, maxWidth: '100%', cursor: 'pointer' }}
              >
                <MapPin size={12} strokeWidth={2.2} aria-hidden style={{ flex: 'none' }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{courseChip.name}</span>
              </span>
            ) : null}
          </span>
          {engagement ? (
            <span style={{ flex: 'none', paddingTop: 1, marginRight: -8, display: 'inline-flex', alignItems: 'center' }}>
              <ReactionAction
                kind={reactionKindFor({ isRound: false, isReview: !!(row.source_review_id || row.review_id) })}
                count={engagement.likeCount}
                reacted={engagement.liked}
                onToggle={engagement.onToggleLike}
                readOnly={engagement.own}
                hidden={!engagement.likeAvailable}
                tone="ink"
                hitBias="down"
                label={engagement.liked ? t('amateur.watch.liked', 'Liked') : t('amateur.watch.likeVideo', 'Like this video')}
              />
              <VideoCommentAction
                count={engagement.commentCount}
                onOpen={engagement.onOpenComments}
                label={t('amateur.watch.comments', 'Comments, {{count}}', { count: engagement.commentCount })}
              />
            </span>
          ) : null}
        </span>
      )}
    </button>
  );
}

/** K.1 — 3px, full bleed to the poster edges, no radius. Track is the same
 *  0.26 white the fullscreen progress strip uses; fill is the member's amber. */
export function WatchProgressBar({ fraction }: { fraction: number }) {
  return (
    <span
      data-watch-progress
      aria-hidden
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, zIndex: 3, background: 'rgba(255,255,255,0.26)', pointerEvents: 'none' }}
    >
      <span style={{ display: 'block', height: '100%', width: `${(Math.max(0, Math.min(1, fraction)) * 100).toFixed(1)}%`, background: A.AMBER }} />
    </span>
  );
}

/** The like control and its count stay on the card (L.2). */
export interface VideoRowEngagement {
  likeAvailable: boolean;
  liked: boolean;
  likeCount: number;
  own: boolean;
  onToggleLike: () => void;
  commentCount: number;
  onOpenComments: () => void;
}

/** Comment control for the meta line: same downward-biased 44px-tall hit area
 *  as the like (hitBias 'down'), glyph alone at zero, never amber. */
function VideoCommentAction({ count, onOpen, label }: { count: number; onOpen: () => void; label: string }) {
  const stop = (ev: React.SyntheticEvent) => {
    ev.stopPropagation();
    ev.preventDefault();
  };
  const size = 15;
  const padTop = 8;
  const padBottom = Math.max(44 - size - padTop, 13);
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(ev) => {
        stop(ev);
        onOpen();
      }}
      onKeyDown={(ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        stop(ev);
        onOpen();
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: count > 0 ? 5 : 0,
        cursor: 'pointer',
        padding: `${padTop}px 8px ${padBottom}px`,
        margin: `-${padTop}px 0 -${padBottom}px`,
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <MessageCircle size={size} strokeWidth={2} color={A.MUTE} fill="none" aria-hidden />
      {count > 0 ? (
        <span className="tabular-nums" style={{ ...FIGS, fontSize: 11.5, fontWeight: 700, color: A.MUTE, lineHeight: 1 }}>
          {count}
        </span>
      ) : null}
    </span>
  );
}

export default VideoCard;
