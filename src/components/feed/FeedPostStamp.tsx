/** Brief 277 — the Top 100 stamp on the review post that earned it (feed_stamp_options.html, option C, signed off).
 *  The tile: the club's own logo on a cream passport-page tile pressed onto the photo, top left (Brief 278), with the month
 *  it was earned. Rarity belongs to the passport, not the feed (Brief 280). The line: whose stamp, which number on which list, and the way to
 *  the passport. Brief 280: the tile hangs from a red map pin and swings onto it once, the first time the post
 *  comes into view in a session, then the line eases up; reduced motion shows both still. */
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Pressable from '@/components/ui/Pressable';
import { CoverCrest } from '@/features/top100-collection/Top100Courses';
import {
  STAMP_COPY, STAMP_LIST_LABEL, markStampPressed, stampCaption, stampPressed, stampSub, stampTitle,
  type FeedPostStamp,
} from './feedPostStampRules';
import './feedPostStamp.css';
import { getScrollAncestor } from '@/lib/getScrollParent';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';

const StampPassport = React.lazy(() => import('@/features/top100-collection/Top100CollectionPage'));

/** Brief 278: both stamp entrypoints open the existing passport over their caller.
 * The passport owns its sheet marker and chrome; no profile navigation is involved.
 * Preserve the actual originating scroller as well as the shared page scroll lock. */
function useStampPassport(stamp: FeedPostStamp, authorId: string, own: boolean) {
  const location = useLocation();
  const route = `${location.pathname}${location.search}`;
  const currentRoute = React.useRef(route);
  currentRoute.current = route;
  const [origin, setOrigin] = useState<{ scroller?: HTMLElement; top: number; left: number; route: string } | null>(null);
  useEffect(() => {
    if (!origin) return;
    lockBodyScroll();
    return () => {
      unlockBodyScroll();
      afterSheetHistorySettled(() => {
        if (origin.scroller?.isConnected && currentRoute.current === origin.route) {
          origin.scroller.scrollTop = origin.top;
          origin.scroller.scrollLeft = origin.left;
        }
      });
    };
  }, [origin]);
  const open = (el: HTMLElement) => {
    const scroller = getScrollAncestor(el);
    setOrigin({ scroller, top: scroller?.scrollTop ?? 0, left: scroller?.scrollLeft ?? 0, route });
  };
  const passport = origin ? <React.Suspense fallback={null}>
    <StampPassport userId={authorId} own={own} slug={stamp.list_slug} onClose={() => setOrigin(null)} />
  </React.Suspense> : null;
  return { open, passport };
}

export type StampPhase = 'wait' | 'go' | 'still';

/** One phase for the tile and the line: 'wait' until the post is in view, then 'go' once; 'still' after that, on a
 *  remount, without IntersectionObserver, or when the stamp already pressed earlier in the session. */
export function useStampPress(postId: string, active: boolean): { phase: StampPhase; observe: (el: Element | null) => void } {
  /* The stamp usually arrives after the card mounts, so the phase is settled from the first render it is active. */
  const [pressedNow, setPressedNow] = useState(false);
  const [el, setEl] = useState<Element | null>(null);
  const observe = useCallback((node: Element | null) => setEl(node), []);
  const canPress = typeof IntersectionObserver !== 'undefined';
  const [settled] = useState(() => new Map<string, StampPhase>());
  if (active && !settled.has(postId)) settled.set(postId, canPress && !stampPressed(postId) ? 'wait' : 'still');
  const start = active ? settled.get(postId) ?? 'still' : 'still';
  const phase: StampPhase = start === 'wait' && pressedNow ? 'go' : start;
  useEffect(() => {
    if (phase !== 'wait' || !el || !canPress) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      markStampPressed(postId);
      setPressedNow(true);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [phase, el, postId, canPress]);
  return { phase, observe };
}

/** Brief 280 (pinned_stamp_mock.html, signed off): a small red map pin in the tile's top-left corner; the tile
 *  hangs from it. "I've been here", the same as the dots on the passport's map. */
function StampPin() {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg className="fs280-pin" data-feed-stamp-pin viewBox="0 0 30 30" aria-hidden focusable="false">
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#FF8A80" /><stop offset="0.45" stopColor="#E0322A" /><stop offset="1" stopColor="#7E1410" /></radialGradient>
        <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" /></filter>
      </defs>
      <line x1="13" y1="13" x2="22" y2="22" stroke="rgba(0,0,0,0.4)" strokeWidth="1.6" strokeLinecap="round" filter={`url(#${id}s)`} />
      <ellipse cx="18" cy="19" rx="6.5" ry="5.5" fill="rgba(0,0,0,0.45)" filter={`url(#${id}s)`} />
      <circle cx="13" cy="13" r="6.5" fill={`url(#${id}g)`} />
      <ellipse cx="11" cy="10.6" rx="2.3" ry="1.6" fill="rgba(255,255,255,0.75)" transform="rotate(-30 11 10.6)" />
    </svg>
  );
}

function StampLogo({ src, size }: { src: string | null; size: 'tile' | 'mini' }) {
  /* Held against the src it failed for (Brief 279), never reset by an effect that can run after the event. */
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return <span className="fs277-crest" aria-hidden><CoverCrest size={size === 'tile' ? 44 : 22} /></span>;
  return <img className={size === 'tile' ? 'fs277-tile-logo' : 'fs277-mini-logo'} src={src} alt="" draggable={false} onError={() => setFailedSrc(src)} />;
}

export function FeedStampTile({ stamp, own, authorId, phase, observe, video }: {
  stamp: FeedPostStamp; own: boolean; authorId: string; phase: StampPhase; observe?: (el: Element | null) => void; video?: boolean;
}) {
  const { open, passport } = useStampPassport(stamp, authorId, own);
  const caption = stampCaption(stamp.date);
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return (
    <><div className={`fs277-tile-wrap${video ? ' fs277-video' : ''}`} data-feed-stamp-tile={stamp.list_slug} data-stamp-phase={phase} ref={observe}>
      <Pressable as="button" type="button" className={`fs277-tile-btn fs277-${phase}`} innerClassName="fs277-tile" innerStyle={{ display: 'flex' }}
        aria-label={STAMP_COPY.openLabel(label)}
        onPress={(e) => { e.stopPropagation(); open(e.currentTarget); }}>
        <StampPin />
        <StampLogo src={stamp.logo_url} size="tile" />
        {caption ? <span className="fs277-cap">{caption}</span> : null}
      </Pressable>
    </div>{passport}</>
  );
}

export function FeedStampLine({ stamp, own, authorId, displayName, phase, observe }: {
  stamp: FeedPostStamp; own: boolean; authorId: string; displayName: string | null | undefined; phase: StampPhase; observe?: (el: Element | null) => void;
}) {
  const { open, passport } = useStampPassport(stamp, authorId, own);
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return (
    <><div ref={observe} data-feed-stamp-line={stamp.list_slug}>
      <Pressable as="button" type="button" className={`fs277-line-btn fs277-${phase}`} innerClassName="fs277-line" innerStyle={{ display: 'flex' }}
        aria-label={`${stampTitle(displayName, own)}. ${stampSub(stamp, own)}. ${STAMP_COPY.openLabel(label)}`}
        onPress={(e) => { e.stopPropagation(); open(e.currentTarget); }}>
        <span className="fs277-mini" aria-hidden><StampLogo src={stamp.logo_url} size="mini" /></span>
        <span className="fs277-txt"><b>{stampTitle(displayName, own)}</b><span>{stampSub(stamp, own)}</span></span>
        <span className="fs277-go">{STAMP_COPY.open}</span>
      </Pressable>
    </div>{passport}</>
  );
}
