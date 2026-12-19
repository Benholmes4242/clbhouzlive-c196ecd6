/**
 * THE Who to follow card (wf2-feed-rail.html, signed off): 186 × 300, radius 18, the
 * picture under the shared photo fade, the small or large avatar, name with its mark,
 * reason, one stat line and the Follow button. follow-tiles.css owns its type.
 *
 * Brief 222 lifted the markup out of WhoToFollowRail UNCHANGED so the Courses page's
 * Pros & coaches and Clubs & businesses rails draw this same card instead of a copy.
 * The feed rail passes `dismiss` and keeps its closing animation; a caller that leaves
 * `dismiss` out gets no ✕. `following: 'glass'` is the Courses rails' resting
 * Following button; the feed keeps its own ('ink'). Data, follow calls, routing and
 * session state stay with each caller.
 *
 * Brief 223: a caller that leaves `follow` out gets no button and the bottom block 14 from
 * the bottom (the Courses rails' showcase card, which passes its + through `corner`).
 * With `follow` passed, as the feed does, nothing here differs.
 */
import type { MouseEvent, ReactNode } from 'react';
import { X, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhotoBandFade } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import type { FollowTileMedia } from './useFollowTileMedia';
import './follow-tiles.css';

/** Mock: ✕ closes a card over 200ms; the rail closes over the same 200ms. */
export const FOLLOW_TILE_CLOSE_MS = 200;
export const FOLLOW_TILE_W = 186;
export const FOLLOW_TILE_H = 300;

export interface FollowTileSource { url: string; media: FollowTileMedia | null }

const FOLLOWING_STYLE = {
  ink: { background: A.INK, color: A.CANVAS, border: `1px solid ${A.INK}` },
  glass: { background: 'rgba(255,255,255,.12)', color: A.INK },
} as const;

export function FollowTile({ name, mark, reason, stat, avatar, source, sourcesSettled, onImageError, onOpen, closing = false, dismiss, follow, corner }: {
  name: ReactNode;
  /** The PRO label or verified tick, straight after the name. */
  mark: ReactNode;
  reason: ReactNode;
  stat: ReactNode;
  /** Drawn at 34 over a picture and at 84 without one. */
  avatar: (size: number) => ReactNode;
  source: FollowTileSource | null;
  sourcesSettled: boolean;
  onImageError: () => void;
  onOpen: () => void;
  closing?: boolean;
  /** Omitted: the card has no ✕. */
  dismiss?: { label: string; onDismiss: () => void };
  /** Omitted: no Follow button (Brief 223 showcase card). */
  follow?: { label: string; followed: boolean; pending: boolean; onClick: (event: MouseEvent) => void; following?: keyof typeof FOLLOWING_STYLE };
  /** Drawn top-right over the picture, in the ✕'s spot. */
  corner?: ReactNode;
}) {
  return (
    <div role="button" tabIndex={0} className="follow-tile" data-follow-tile-showcase={follow ? undefined : ''} data-follow-tile-source={!sourcesSettled ? 'pending' : source?.media ? 'media' : source ? 'cover' : 'none'}
      onClick={onOpen} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpen(); }}
      style={{ flex: 'none', width: closing ? 0 : FOLLOW_TILE_W, height: FOLLOW_TILE_H, boxSizing: 'border-box', borderRadius: 18,
        marginRight: closing ? -10 : 0, opacity: closing ? 0 : 1, overflow: 'hidden', position: 'relative',
        cursor: 'pointer', scrollSnapAlign: 'start',
        transition: `width ${FOLLOW_TILE_CLOSE_MS}ms ease, opacity ${FOLLOW_TILE_CLOSE_MS}ms ease, margin ${FOLLOW_TILE_CLOSE_MS}ms ease` }}>
      {source && <><img className="follow-tile-image" src={source.url} alt="" loading="lazy" decoding="async" onError={onImageError} /><PhotoBandFade canvas={PAGE_CANVAS} /></>}
      {dismiss && <Button variant={null} size={null} className="follow-tile-dismiss" type="button"
        aria-label={dismiss.label}
        onClick={(e) => { e.stopPropagation(); dismiss.onDismiss(); }}><X size={14} strokeWidth={2.6} /></Button>}
      {corner}
      {source?.media?.media_type === 'video' && <span data-follow-tile-play className="follow-tile-play" aria-hidden><Play size={13} fill="currentColor" strokeWidth={0} /></span>}
      {!source && <div data-follow-tile-avatar="large" className="follow-tile-avatar follow-tile-avatar-large">{avatar(84)}</div>}
      <div className="follow-tile-bottom">
        {source && <div data-follow-tile-avatar="small" className="follow-tile-avatar follow-tile-avatar-small">{avatar(34)}</div>}
        <div className="follow-tile-name"><span>{name}</span>{mark}</div>
        <div className="follow-tile-reason">{reason}</div>
        <div data-testid="rail-slot" className="follow-tile-stat">{stat}</div>
        {follow && <Button type="button" variant={null} size={null} onClick={follow.onClick} disabled={follow.pending} className="follow-tile-follow"
          style={{ opacity: follow.pending ? 0.7 : 1, ...(follow.followed ? FOLLOWING_STYLE[follow.following ?? 'ink'] : {}) }}>
          {follow.label}
        </Button>}
      </div>
    </div>
  );
}
