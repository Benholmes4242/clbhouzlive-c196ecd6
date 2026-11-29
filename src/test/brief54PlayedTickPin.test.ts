import { afterEach, describe, expect, it, vi } from 'vitest';
import { pinPlayedTick } from '@/features/played/playedTickPin';
import { __resetScrollerCache } from '@/lib/getScrollParent';

afterEach(() => {
  document.body.innerHTML = '';
  __resetScrollerCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Brief 54 played tick pinning', () => {
  it('compensates a +40px layout shift and stops immediately on a user touch', () => {
    let nextFrame = 0;
    const frames = new Map<number, FrameRequestCallback>();
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { frames.delete(id); });
    const flushFrame = () => {
      const callbacks = [...frames.values()];
      frames.clear();
      callbacks.forEach(callback => callback(0));
    };

    const root = document.createElement('div');
    root.id = 'root';
    const button = document.createElement('button');
    root.append(button);
    document.body.append(root);
    let top = 100;
    button.getBoundingClientRect = () => ({ top, height: 44 } as DOMRect);
    const scrollTo = vi.fn(({ top: nextTop }: { top: number }) => {
      root.scrollTop = nextTop;
      root.dispatchEvent(new Event('scroll'));
    });
    Object.defineProperty(root, 'scrollTo', { value: scrollTo, configurable: true });
    __resetScrollerCache();

    pinPlayedTick(button, () => new Promise<void>(() => {}));
    top += 40;
    flushFrame();
    expect(scrollTo).toHaveBeenCalledWith({ top: 40, left: 0, behavior: 'instant' });
    expect(root.scrollTop).toBe(40);

    document.dispatchEvent(new Event('touchstart'));
    top += 40;
    flushFrame();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(root.scrollTop).toBe(40);
  });
});
