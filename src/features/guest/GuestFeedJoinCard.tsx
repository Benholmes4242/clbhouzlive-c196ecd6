/**
 * THE CLUBHOUSE FEED REMINDER CARD (Brief 286, signed-off mock option A,
 * guest_feed_card_and_search_mock.html).
 *
 * With the scroll limit gone, a guest meets the join card in the Clubhouse feed
 * instead: after every 15th post (15, 30, 45 …), guests only. It is the join
 * card's own material, words and buttons, sitting in the feed between two
 * posts rather than rising over the page, so there is no shade and no scroll
 * lock. Apple and Google show as the round buttons in the app only; the email
 * pill always shows. Each choice hands straight off to /auth and brings the
 * guest back to the Clubhouse.
 *
 * Closing it folds that card away (200ms) and it stays gone this session; the
 * next one still comes 15 posts later. Shown once per card per session at 50%
 * visibility as guest_gate_shown (trigger feed_card); every tap is a
 * guest_gate_choice with trigger feed_card.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, X } from 'lucide-react';
import { isMedianApp } from '@/utils/median/isMedianApp';
import { AppleLogo, GoogleLogo } from '@/pages/auth/components/AuthHeroScreen';
import { useIsGuest } from './useIsGuest';
import { closeGuestFeedCard, useGuestFeedCardClosed } from './guestGateStore';
import { GUEST_CARD_CHROME_COPY, guestSurfaceCopy } from './guestCopy';
import { trackGuestGateChoice, trackGuestGateShown, type GuestGateChoice } from './guestAnalytics';
import { guestHandoffPath } from './guestHandoff';
import './guestGate.css';

const FOLD_MS = 200;
/** Cards already counted as shown this session, by position. */
const SHOWN = new Set<number>();

export function resetGuestFeedCardViews(): void {
  SHOWN.clear();
}

export const GuestFeedJoinCard: React.FC<{ postIndex: number }> = ({ postIndex }) => {
  const isGuest = useIsGuest();
  const closed = useGuestFeedCardClosed(postIndex);
  const [folding, setFolding] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const copy = guestSurfaceCopy('clubhouse');
  const inMedian = isMedianApp();

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !isGuest || closed || SHOWN.has(postIndex) || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !SHOWN.has(postIndex)) {
        SHOWN.add(postIndex);
        trackGuestGateShown({ surface: 'clubhouse', trigger: 'feed_card' });
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [isGuest, closed, postIndex]);

  if (!isGuest || closed) return null;

  const onChoice = (choice: GuestGateChoice) => {
    trackGuestGateChoice({ surface: 'clubhouse', choice, trigger: 'feed_card' });
    if (choice === 'close') {
      setFolding(true);
      window.setTimeout(() => closeGuestFeedCard(postIndex), FOLD_MS);
      return;
    }
    navigate(guestHandoffPath(choice, 'clubhouse', location.pathname + location.search));
  };

  return (
    <div
      ref={rootRef}
      data-guest-feed-card={postIndex}
      className={folding ? 'guest-feed-slot guest-feed-slot--folding' : 'guest-feed-slot'}
    >
      <section className="guest-feed-card" aria-label={copy.kicker}>
        <button type="button" className="guest-gate-close" aria-label={GUEST_CARD_CHROME_COPY.close} onClick={() => onChoice('close')}>
          <X size={15} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div className="guest-gate-kicker">{copy.kicker}</div>
        <h2 className="guest-gate-head guest-gate-head--closable">
          {copy.headline.map((part, i) =>
            part.amber ? (
              <span key={i} className="guest-gate-amber">{part.text}</span>
            ) : (
              <React.Fragment key={i}>{part.text}</React.Fragment>
            ),
          )}
        </h2>
        <p className="guest-gate-body">{copy.body}</p>
        {inMedian && (
          <div className="guest-gate-circles">
            <button type="button" className="guest-gate-circ" aria-label={GUEST_CARD_CHROME_COPY.apple} onClick={() => onChoice('apple')}>
              <AppleLogo size={22} color="#F8FAFC" />
            </button>
            <button type="button" className="guest-gate-circ" aria-label={GUEST_CARD_CHROME_COPY.google} onClick={() => onChoice('google')}>
              <GoogleLogo size={21} />
            </button>
          </div>
        )}
        {inMedian && <div className="guest-gate-or">or</div>}
        <button type="button" className={`guest-gate-pill${inMedian ? '' : ' guest-gate-pill--first'}`} onClick={() => onChoice('email')}>
          <Mail size={18} strokeWidth={2} aria-hidden="true" />
          <span>{GUEST_CARD_CHROME_COPY.email}</span>
        </button>
        <button type="button" className="guest-gate-login" onClick={() => onChoice('login')}>
          {GUEST_CARD_CHROME_COPY.login}
          <span className="guest-gate-login-caret" aria-hidden="true">›</span>
        </button>
      </section>
    </div>
  );
};

export default GuestFeedJoinCard;
