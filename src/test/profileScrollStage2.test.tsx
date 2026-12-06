/** Profile scroll stage 2 (AH/AI): default-tab mounts never scroll; ?tab= deep links still do. */
import React, { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useDeepLinkTabScroll } from '@/hooks/useDeepLinkTabScroll';
import { defaultProfileTab, resolveProfileTab } from '@/lib/profile/profile98Rules';
import { ProfileTabSwitcher } from '@/pages/ProfilePageV2';

const roCount = { n: 0 };
class RO { constructor() { roCount.n++; } observe() {} disconnect() {} }
let spy: ReturnType<typeof vi.fn>;
beforeEach(() => {
  roCount.n = 0; spy = vi.fn();
  (globalThis as any).ResizeObserver = RO;
  (Element.prototype as any).scrollIntoView = spy;
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => { cb(0); return 1; });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const Probe: React.FC<{ tab: string | null; isCreator?: boolean; isTourPro?: boolean }> = ({ tab, isCreator, isTourPro }) => {
  const ref = useRef<HTMLDivElement>(null);
  const initial = resolveProfileTab({ tab, isCreator, isTourPro });
  useDeepLinkTabScroll(ref, initial, true, true, tab, defaultProfileTab({ isCreator, isTourPro }));
  return <div ref={ref} data-bar />;
};
const root = () => document.documentElement;

describe('profile scroll stage 2', () => {
  it.each([
    ['golfer default (overview)', {}],
    ['creator default (videos)', { isCreator: true }],
    ['tour-pro member default (overview)', { isTourPro: true }],
  ])('%s: no ?tab= performs no scrollIntoView, no re-apply observer, scroll stays 0', (_l, p) => {
    render(<Probe tab={null} {...p} />);
    expect(spy).not.toHaveBeenCalled();
    expect(roCount.n).toBe(0);
    expect(root().scrollTop).toBe(0);
  });
  it('?tab= naming the default tab also does nothing', () => {
    render(<Probe tab="overview" />);
    expect(spy).not.toHaveBeenCalled();
    expect(roCount.n).toBe(0);
  });
  it('?tab= naming a non-default tab still scrolls the tab bar', () => {
    render(<Probe tab="courses" />);
    expect(spy).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' });
    expect(roCount.n).toBe(1);
  });
  it('defaults come from one source', () => {
    expect(defaultProfileTab({})).toBe('overview');
    expect(defaultProfileTab({ isCreator: true })).toBe('videos');
    expect(defaultProfileTab({ isTourPro: true })).toBe('overview');
  });
  it('a 6+ tab strip never calls scrollIntoView, on mount or tab change', () => {
    const tabs = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, label: id }));
    const v = render(<ProfileTabSwitcher tabs={tabs} active="a" onChange={() => {}} />);
    act(() => { v.rerender(<ProfileTabSwitcher tabs={tabs} active="f" onChange={() => {}} />); });
    expect(spy).not.toHaveBeenCalled();
    expect(root().scrollTop).toBe(0);
  });
});
