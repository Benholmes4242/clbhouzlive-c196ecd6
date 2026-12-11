import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronUp } from 'lucide-react';
import { getPrimaryScrollElement } from '@/lib/getScrollParent';
import { useIsFullScreenSurfaceOpen } from '@/stores/fullScreenSurfaceStore';

const ScrollToTopGlass = () => {
  const [visible, setVisible] = useState(false);
  // A scroll affordance for a scrolling PAGE. While a full-screen surface
  // covers the page there is nothing to scroll, so the button is ABSENT —
  // not transparent, not click-through. This is also the fix for the button
  // (portalled to body) outranking an in-tree surface's confined zIndex.
  const surfaceOpen = useIsFullScreenSurfaceOpen();

  useEffect(() => {
    // #root is the page scroller by definition. Prefer the live node here so
    // an early cached document fallback cannot strand this route listener.
    const root = document.getElementById('root');
    const target = root instanceof HTMLElement ? root : getPrimaryScrollElement();
    if (!target) return;
    let ticking = false;

    const computeVisible = () => {
      // Hide when a fullscreen overlay is active
      if (document.body.classList.contains('route-fullscreen-overlay')) {
        setVisible(false);
        return;
      }
      setVisible(target.scrollTop > 400);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        computeVisible();
        ticking = false;
      });
    };

    computeVisible();

    target.addEventListener('scroll', onScroll, { passive: true } as AddEventListenerOptions);

    // Also watch for body class changes (fullscreen overlay toggle)
    const observer = new MutationObserver(() => computeVisible());
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => {
      target.removeEventListener('scroll', onScroll as EventListener);
      observer.disconnect();
    };
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const root = document.getElementById('root');
    const target = root instanceof HTMLElement ? root : getPrimaryScrollElement();
    target?.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  if (surfaceOpen) return null;

  return createPortal(
    <div 
      className={`
        fixed
        z-[39]
        transition-all
        duration-200
        ease-out
        ${visible ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'}
      `}
      /* Brief 155 §8: 12px in, 12px above the nav (32px when the nav is hidden). */
      style={{ right: 12, bottom: 'calc(var(--nav-pill-h, 60px) + 32px)' }}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-label="Back to top"
        className="
          pointer-events-auto
          flex
          items-center
          justify-center
          active:opacity-70
          transition-transform
          duration-150
          touch-manipulation
        "
        style={{ 
          WebkitTapHighlightColor: 'transparent',
          width: 46,
          height: 46,
          borderRadius: 16,
          background: 'rgba(14, 14, 16, 0.84)',
          backdropFilter: 'blur(22px) saturate(150%)',
          WebkitBackdropFilter: 'blur(22px) saturate(150%)',
          border: '1px solid rgba(255, 255, 255, 0.10)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        <ChevronUp size={18} className="text-white" />
      </button>
    </div>,
    document.body
  );
};

export default ScrollToTopGlass;
