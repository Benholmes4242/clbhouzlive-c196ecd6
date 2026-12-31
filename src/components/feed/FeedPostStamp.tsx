/** Brief 277 — the Top 100 stamp on the review post that earned it (feed_stamp_options.html, option C, signed off).
 *  The tile: the club's own logo on a cream passport-page tile pressed onto the photo, top left (Brief 278), with the month
 *  it was earned. Rarity belongs to the passport, not the feed (Brief 280). The line: whose stamp, which number on which list, and the way to
 *  the passport. Brief 282: no pin and no motion; the tile simply sits on the photo, tipped -6deg with a soft shadow. */
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Pressable from '@/components/ui/Pressable';
import { CoverCrest } from '@/features/top100-collection/Top100Courses';
import {
  STAMP_COPY, STAMP_LIST_LABEL, stampCaption, stampSub, stampTitle,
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

function StampLogo({ src, size }: { src: string | null; size: 'tile' | 'mini' }) {
  /* Held against the src it failed for (Brief 279), never reset by an effect that can run after the event. */
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return <span className="fs277-crest" aria-hidden><CoverCrest size={size === 'tile' ? 44 : 22} /></span>;
  return <img className={size === 'tile' ? 'fs277-tile-logo' : 'fs277-mini-logo'} src={src} alt="" draggable={false} onError={() => setFailedSrc(src)} />;
}

export function FeedStampTile({ stamp, own, authorId, video }: {
  stamp: FeedPostStamp; own: boolean; authorId: string; video?: boolean;
}) {
  const { open, passport } = useStampPassport(stamp, authorId, own);
  const caption = stampCaption(stamp.date);
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return (
    <><div className={`fs277-tile-wrap${video ? ' fs277-video' : ''}`} data-feed-stamp-tile={stamp.list_slug}>
      <Pressable as="button" type="button" className="fs277-tile-btn" innerClassName="fs277-tile" innerStyle={{ display: 'flex' }}
        aria-label={STAMP_COPY.openLabel(label)}
        onPress={(e) => { e.stopPropagation(); open(e.currentTarget); }}>
        <StampLogo src={stamp.logo_url} size="tile" />
        {caption ? <span className="fs277-cap">{caption}</span> : null}
      </Pressable>
    </div>{passport}</>
  );
}

export function FeedStampLine({ stamp, own, authorId, displayName }: {
  stamp: FeedPostStamp; own: boolean; authorId: string; displayName: string | null | undefined;
}) {
  const { open, passport } = useStampPassport(stamp, authorId, own);
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return (
    <><div data-feed-stamp-line={stamp.list_slug}>
      <Pressable as="button" type="button" className="fs277-line-btn" innerClassName="fs277-line" innerStyle={{ display: 'flex' }}
        aria-label={`${stampTitle(displayName, own)}. ${stampSub(stamp, own)}. ${STAMP_COPY.openLabel(label)}`}
        onPress={(e) => { e.stopPropagation(); open(e.currentTarget); }}>
        <span className="fs277-mini" aria-hidden><StampLogo src={stamp.logo_url} size="mini" /></span>
        <span className="fs277-txt"><b>{stampTitle(displayName, own)}</b><span>{stampSub(stamp, own)}</span></span>
        <span className="fs277-go">{STAMP_COPY.open}</span>
      </Pressable>
    </div>{passport}</>
  );
}
