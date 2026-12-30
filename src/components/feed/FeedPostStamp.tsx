/** Brief 277 — the Top 100 stamp on the review post that earned it (feed_stamp_options.html, option C, signed off).
 *  The tile: the club's own logo on a cream passport-page tile pressed onto the photo, top left (Brief 278), with the month
 *  it was earned (and a RARE band when rare). The line: whose stamp, which number on which list, and the way to
 *  the passport. The stamp presses down once, the first time the post comes into view in a session, then the
 *  line eases up; reduced motion shows both still. */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Pressable from '@/components/ui/Pressable';
import { CoverCrest } from '@/features/top100-collection/Top100Courses';
import {
  STAMP_COPY, STAMP_LIST_LABEL, markStampPressed, stampCaption, stampPassportHref, stampPressed, stampSub, stampTitle,
  type FeedPostStamp,
} from './feedPostStampRules';
import './feedPostStamp.css';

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

function StampLogo({ src, size }: { src: string | null; size: 'tile' | 'mini' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (!src || failed) return <span className="fs277-crest" aria-hidden><CoverCrest size={size === 'tile' ? 44 : 22} /></span>;
  return <img className={size === 'tile' ? 'fs277-tile-logo' : 'fs277-mini-logo'} src={src} alt="" draggable={false} onError={() => setFailed(true)} />;
}

export function FeedStampTile({ stamp, own, authorId, phase, observe, video }: {
  stamp: FeedPostStamp; own: boolean; authorId: string; phase: StampPhase; observe?: (el: Element | null) => void; video?: boolean;
}) {
  const navigate = useNavigate();
  const caption = stampCaption(stamp.date);
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return (
    <div className={`fs277-tile-wrap${video ? ' fs277-video' : ''}`} data-feed-stamp-tile={stamp.list_slug} data-stamp-phase={phase} ref={observe}>
      <Pressable as="button" type="button" className={`fs277-tile-btn fs277-${phase}`} innerClassName="fs277-tile" innerStyle={{ display: 'flex' }}
        data-feed-stamp-rare={stamp.rare ? '' : undefined} aria-label={STAMP_COPY.openLabel(label)}
        onPress={(e) => { e.stopPropagation(); navigate(stampPassportHref(stamp.list_slug, authorId, own)); }}>
        {stamp.rare ? <span className="fs277-rare">{STAMP_COPY.rareBand}</span> : null}
        <StampLogo src={stamp.logo_url} size="tile" />
        {caption ? <span className="fs277-cap">{caption}</span> : null}
      </Pressable>
      <span aria-hidden className={`fs277-ink fs277-${phase}`} />
    </div>
  );
}

export function FeedStampLine({ stamp, own, authorId, displayName, phase, observe }: {
  stamp: FeedPostStamp; own: boolean; authorId: string; displayName: string | null | undefined; phase: StampPhase; observe?: (el: Element | null) => void;
}) {
  const navigate = useNavigate();
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return (
    <div ref={observe} data-feed-stamp-line={stamp.list_slug}>
      <Pressable as="button" type="button" className={`fs277-line-btn fs277-${phase}`} innerClassName="fs277-line" innerStyle={{ display: 'flex' }}
        aria-label={`${stampTitle(displayName, own)}. ${stampSub(stamp)}. ${STAMP_COPY.openLabel(label)}`}
        onPress={(e) => { e.stopPropagation(); navigate(stampPassportHref(stamp.list_slug, authorId, own)); }}>
        <span className="fs277-mini" aria-hidden><StampLogo src={stamp.logo_url} size="mini" /></span>
        <span className="fs277-txt"><b>{stampTitle(displayName, own)}</b><span>{stampSub(stamp)}</span></span>
        <span className="fs277-go">{STAMP_COPY.open}</span>
      </Pressable>
    </div>
  );
}
