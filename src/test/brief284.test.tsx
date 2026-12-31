// Brief 284 — the top post must not bounce off the top islands after the feed loads. The scroll anchor corrects only
// for the list moving, never for the member's own scroll.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdScrollAnchor } from '@/components/feed/stableDrops';
import { scrollIsIdle, SCROLL_IDLE_MS } from '@/components/feed/feedShapeHold';
import { markScrolled, track } from '@/components/feed/scrollIdle';

const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');

type Rect = { top: number; bottom: number };
function rectOf(r: Rect) {
  return { ...r, left: 0, right: 390, width: 390, height: r.bottom - r.top, x: 0, y: r.top, toJSON: () => ({}) } as DOMRect;
}

/** A scroller 800 tall with two cards. The first card's screen position follows scrollTop plus any layout shift. */
function makeFeed() {
  const scroller = document.createElement('div');
  scroller.getBoundingClientRect = () => rectOf({ top: 0, bottom: 800 });
  let scrollTop = 0;
  let shift = 0;
  Object.defineProperty(scroller, 'scrollTop', { get: () => scrollTop, set: (v: number) => { scrollTop = v; }, configurable: true });
  const card = document.createElement('div');
  card.dataset.postId = 'p1';
  card.getBoundingClientRect = () => rectOf({ top: 100 + shift - scrollTop, bottom: 700 + shift - scrollTop });
  const below = document.createElement('div');
  below.dataset.postId = 'p2';
  below.getBoundingClientRect = () => rectOf({ top: 900, bottom: 1500 });
  scroller.append(card, below);
  document.body.append(scroller);
  return {
    scroller,
    get scrollTop() { return scrollTop; },
    /** The member drags the list: the content moves, nothing in the layout does. */
    userScroll(by: number) { scrollTop += by; markScrolled(scroller); },
    /** Something above the card changes height. */
    layoutShift(by: number) { shift += by; },
  };
}

let frames: FrameRequestCallback[] = [];
const runFrames = (n: number) => { for (let i = 0; i < n; i++) { const q = frames; frames = []; q.forEach((f) => f(0)); } };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'] });
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return frames.length; });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('Brief 284 — the scroll anchor never pulls against the member', () => {
  it('T1 while the member is scrolling, a late read landing below them does not move the list back', () => {
    const feed = makeFeed();
    track(feed.scroller);
    const realign = holdScrollAnchor(feed.scroller); // a card below the viewport reshapes mid-drag
    feed.userScroll(40);                              // the finger keeps going
    realign();
    runFrames(10);
    feed.userScroll(30);
    runFrames(10);
    expect(feed.scrollTop).toBe(70);                  // every pixel the member moved is kept
  });

  it('T2 when scrolling is idle, a change above the card is still held where it was (Brief 254 unchanged)', () => {
    const feed = makeFeed();
    track(feed.scroller);
    vi.advanceTimersByTime(SCROLL_IDLE_MS + 1);
    expect(scrollIsIdle(feed.scroller)).toBe(true);
    const realign = holdScrollAnchor(feed.scroller);
    feed.layoutShift(120);
    realign();
    expect(feed.scrollTop).toBe(120);
    runFrames(10);
    expect(feed.scrollTop).toBe(120);
  });

  it('T3 a touch during the settle frames stops the anchor at once', () => {
    const feed = makeFeed();
    track(feed.scroller);
    vi.advanceTimersByTime(SCROLL_IDLE_MS + 1);
    const realign = holdScrollAnchor(feed.scroller);
    realign();
    feed.scroller.dispatchEvent(new Event('touchstart'));
    feed.userScroll(50);
    runFrames(10);
    expect(feed.scrollTop).toBe(50);
  });

  it('T4 a scroller never scrolled counts as idle, so the first correction still lands', () => {
    const feed = makeFeed();
    const realign = holdScrollAnchor(feed.scroller);
    feed.layoutShift(-60);
    realign();
    expect(feed.scrollTop).toBe(-60);
  });

  it('T5 the anchor and the Brief 283 holds read one shared idle clock', () => {
    const drops = read('components/feed/stableDrops.ts');
    const hold = read('components/feed/feedShapeHold.ts');
    expect(drops).toContain("import { scrollIsIdle, track } from './scrollIdle';");
    expect(drops).toContain('if (!anchor || !scrollIsIdle(scroller)) return;');
    expect(hold).toContain("import { markScrolled, scrollClock, scrollIsIdle, SCROLL_IDLE_MS, track } from './scrollIdle';");
    expect(hold).not.toContain('new WeakMap<HTMLElement, number>()');
  });
});
