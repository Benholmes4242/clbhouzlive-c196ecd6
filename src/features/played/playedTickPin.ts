import { getScrollAncestor } from '@/lib/getScrollParent';

const PIN_LIMIT_MS = 2_000;

type PlayedTickRequest = false | Promise<unknown>;

/** Keep a tapped played tick at its original viewport position while the
 * optimistic write and invalidated surfaces settle. The page scroller comes
 * from the canonical resolver; only our own compensating scrolls are ignored. */
export function pinPlayedTick(button: HTMLButtonElement, begin: () => PlayedTickRequest): void {
  const scroller = getScrollAncestor(button);
  if (!scroller) {
    begin();
    return;
  }

  const pinnedTop = button.getBoundingClientRect().top;
  let active = true;
  let settled = false;
  let frame = 0;
  let expectedScrollTop: number | null = null;

  const stop = () => {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frame);
    window.clearTimeout(timeout);
    scroller.removeEventListener('scroll', onScroll);
    document.removeEventListener('pointerdown', stop, true);
    document.removeEventListener('touchstart', stop, true);
    document.removeEventListener('wheel', stop, true);
  };

  const onScroll = () => {
    if (expectedScrollTop !== null && Math.abs(scroller.scrollTop - expectedScrollTop) <= 1) {
      expectedScrollTop = null;
      return;
    }
    stop();
  };

  const correctLayout = () => {
    const delta = button.getBoundingClientRect().top - pinnedTop;
    if (Math.abs(delta) < 1) return;
    const top = Math.max(0, scroller.scrollTop + delta);
    expectedScrollTop = top;
    setScrollTop(scroller, top);
  };

  const watchLayout = () => {
    if (!active) return;
    correctLayout();
    if (settled) {
      stop();
      return;
    }
    frame = requestAnimationFrame(watchLayout);
  };

  const timeout = window.setTimeout(stop, PIN_LIMIT_MS);
  scroller.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('pointerdown', stop, { capture: true, passive: true });
  document.addEventListener('touchstart', stop, { capture: true, passive: true });
  document.addEventListener('wheel', stop, { capture: true, passive: true });
  frame = requestAnimationFrame(watchLayout);

  let request: PlayedTickRequest;
  try {
    request = begin();
  } catch (error) {
    stop();
    throw error;
  }
  if (request === false) {
    stop();
    return;
  }
  void request.catch(() => undefined).then(() => { settled = true; });
}

/** Real WebKit/Chrome use scrollTo; environments without it (jsdom) fall back
 * to assigning scrollTop directly. A window scroller uses window.scrollTo or
 * document.scrollingElement. */
function setScrollTop(scroller: Element | Window, top: number): void {
  const options = { top, left: 0, behavior: 'instant' as ScrollBehavior };
  if (typeof (scroller as Window).scrollTo === 'function') {
    (scroller as Window).scrollTo(options);
    return;
  }
  if (scroller === window) {
    const el = document.scrollingElement;
    if (el) el.scrollTop = top;
    return;
  }
  (scroller as Element).scrollTop = top;
}
