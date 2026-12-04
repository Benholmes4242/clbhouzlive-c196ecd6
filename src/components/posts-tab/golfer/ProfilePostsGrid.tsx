/**
 * Brief 99 — the golfer Posts grid. Three across, 2px gutters, 4/5 tiles,
 * newest first with no month breaks. Reads only what the tab already loaded:
 * the visible post list and the batched round/course maps. No per-tile reads.
 */
import React, { useEffect, useRef } from 'react';
import type { FeedPost } from '@/components/media-system/types/media';
import { sizedImageSrc, fullViewportWidth } from '@/utils/imageSrc';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { formatRatingValue } from '@/utils/formatters';
import { dateLabel, toParLabel, type PostKind } from './postsTabRules';
import './profilePosts99.css';

export interface GridRound { gross: number | null; toPar: number | null; courseName: string | null; imageUrl: string | null }

const StackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden data-pp99-stack>
    <rect x="7" y="7" width="14" height="14" rx="3" /><path d="M17 3H6a3 3 0 0 0-3 3v11" />
  </svg>
);
const PlayIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="#fff" aria-hidden data-pp99-play><path d="M3 1.6v9.8a.6.6 0 0 0 .9.5l7.9-4.9a.6.6 0 0 0 0-1L3.9 1.1A.6.6 0 0 0 3 1.6z" /></svg>
);

const KIND_WORD: Record<PostKind, string> = { round: 'Round', review: 'Review', top10: 'Top 10', video: 'Video', photo: 'Photo', text: 'Post' };

function tileImage(post: FeedPost, kind: PostKind, round: GridRound | null): string | null {
  const m = post.mediaItems?.[0];
  const first = m ? (m.type === 'video' ? m.thumbnailUrl ?? null : m.imageUrl || m.thumbnailUrl || null) : null;
  if (kind === 'review') return first ?? post.review?.courseImageUrl ?? null;
  if (kind === 'round') return round?.imageUrl ?? first ?? null;
  return first;
}

export const ProfilePostsGrid: React.FC<{
  posts: FeedPost[];
  kindOf: (post: FeedPost) => PostKind;
  roundOf: (post: FeedPost) => GridRound | null;
  loadingMore: boolean;
  onNearEnd: () => void;
  onOpenMedia: (post: FeedPost, index: number, el: HTMLElement, posterUrl: string | null) => void;
  onRound: (post: FeedPost) => void;
  onShowInFeed: (post: FeedPost) => void;
}> = ({ posts, kindOf, roundOf, loadingMore, onNearEnd, onOpenMedia, onRound, onShowInFeed }) => {
  const sentinelIdx = Math.max(0, posts.length - 6);
  const sentinelRef = useRef<HTMLElement | null>(null);
  const nearEndRef = useRef(onNearEnd);
  nearEndRef.current = onNearEnd;
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) nearEndRef.current(); });
    io.observe(el);
    return () => io.disconnect();
  }, [sentinelIdx, posts.length]);

  const tileWidth = Math.round(fullViewportWidth() / 3);
  const rem = posts.length % 3;
  const bones = loadingMore ? (rem === 0 ? 3 : 3 - rem) : 0;

  return (
    <div className="pp99-grid" data-pp99-grid>
      {posts.map((post, index) => {
        const kind = kindOf(post);
        const round = kind === 'round' ? roundOf(post) : null;
        const img = kind === 'text' ? null : tileImage(post, kind, round);
        const items = post.mediaItems ?? [];
        const hasMedia = items.length > 0;
        const isVideo = items.some((m) => m.type === 'video');
        const icon = isVideo ? <PlayIcon /> : items.length >= 2 ? <StackIcon /> : null;
        const courseFull = kind === 'review' ? post.review?.courseName ?? post.courseName ?? null : kind === 'round' ? round?.courseName ?? post.courseName ?? null : null;
        const course = courseFull ? shortCourseName(courseFull) : null;
        const overall = kind === 'review' && post.review?.rating != null && Number.isFinite(Number(post.review.rating)) ? formatRatingValue(Number(post.review.rating)) : null;
        const label = [KIND_WORD[kind], course ?? dateLabel(post.createdAt), overall].filter(Boolean).join(', ');
        const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
          if (kind === 'round') { onRound(post); return; }
          if (hasMedia) {
            const imgEl = e.currentTarget.querySelector('img');
            onOpenMedia(post, index, e.currentTarget, imgEl?.getAttribute('src') ?? img);
            return;
          }
          onShowInFeed(post);
        };
        return (
          <button
            key={post.id}
            type="button"
            className={`pp99-tile${kind === 'text' ? ' pp99-text' : ''}`}
            data-pp99-tile={kind}
            aria-label={label}
            ref={index === sentinelIdx ? (el) => { sentinelRef.current = el; } : undefined}
            onClick={onClick}
          >
            {kind === 'text' ? <p>{post.caption}</p> : null}
            {img ? <img src={sizedImageSrc(img, tileWidth)} alt="" loading="lazy" decoding="async" /> : null}
            {kind === 'review' || kind === 'round' || kind === 'top10' ? <span className="pp99-kchip" data-pp99-kchip>{kind === 'review' ? 'REVIEW' : kind === 'round' ? 'ROUND' : 'TOP 10'}</span> : null}
            {icon ? <span className="pp99-icon">{icon}</span> : null}
            {kind === 'review' || kind === 'round' ? (
              <>
                <span className="pp99-scrim" aria-hidden />
                <span className="pp99-sv" data-pp99-sv>
                  {kind === 'review' && overall ? <span><span className="pp99-fig" data-pp99-fig>{overall}</span><span className="pp99-sub">/10</span></span> : null}
                  {kind === 'round' && round?.gross != null ? (
                    <span>
                      <span className="pp99-fig" data-pp99-fig>{round.gross}</span>
                      {round.toPar != null ? <span className="pp99-sub" data-pp99-topar {...(round.toPar < 0 ? { 'data-under': '' } : {})}>{toParLabel(round.toPar)}</span> : null}
                    </span>
                  ) : null}
                  {course ? <span className="pp99-name" data-pp99-course>{course}</span> : null}
                </span>
              </>
            ) : null}
          </button>
        );
      })}
      {Array.from({ length: bones }, (_, i) => <div key={`bone-${i}`} className="pp99-tile-bone" data-pp99-bone aria-hidden />)}
    </div>
  );
};
