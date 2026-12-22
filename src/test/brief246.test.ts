/** Brief 246 — Ben's verified-pro defaults; all other profile types retain their order. */
import React, { useRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { profileTabs, defaultProfileTab, resolveProfileTab } from '@/lib/profile/profile98Rules';
import { creatorTab } from '@/features/creator/profileCreator';
import { useDeepLinkTabScroll } from '@/hooks/useDeepLinkTabScroll';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const cases = [
  { name: 'teaching pro creator', input: { isVerifiedPro: true, isCreator: true }, order: ['overview', 'videos', 'activity', 'courses'], default: 'overview' },
  { name: 'tour pro creator', input: { isVerifiedPro: true, isTourPro: true, isCreator: true, showTour: true }, order: ['overview', 'videos', 'activity', 'tour', 'courses'], default: 'overview' },
  { name: 'non-pro creator', input: { isCreator: true, showRounds: true, showHandicap: true }, order: ['videos', 'overview', 'activity', 'courses', 'rounds', 'handicap'], default: 'videos' },
  { name: 'pro non-creator', input: { isVerifiedPro: true }, order: ['overview', 'activity', 'courses'], default: 'overview' },
  { name: 'golfer', input: { showRounds: true, showHandicap: true }, order: ['overview', 'activity', 'courses', 'rounds', 'handicap'], default: 'overview' },
];
for (const c of cases) {
  it(`${c.name}: tab order`, () => expect(profileTabs(c.input).map(t => t.id)).toEqual(c.order));
  it(`${c.name}: default tab`, () => {
    expect(defaultProfileTab(c.input)).toBe(c.default);
    expect(resolveProfileTab({ ...c.input, tab: null })).toBe(c.default);
  });
}
it.each([false, true])('?tab=videos opens Videos for a pro creator (tour=%s)', isTourPro => {
  const input = { isVerifiedPro: true, isTourPro, isCreator: true };
  expect(resolveProfileTab({ ...input, tab: 'videos', allowedTabs: profileTabs(input).map(t => t.id) })).toBe('videos');
});
it('a pro default never requests the creator content skeleton while the creator read is pending', () => {
  expect(creatorTab(null, false, true, true)).toBe('overview');
  expect(creatorTab(null, true, false, true)).toBe('overview');
});
it('an explicit pro video link retains the pending skeleton then opens Videos', () => {
  expect(creatorTab('videos', false, true, true)).toBeNull();
  expect(creatorTab('videos', true, false, true)).toBe('videos');
});
it('a non-pro creator retains the pending skeleton and Videos default', () => {
  expect(creatorTab(null, false, true, false)).toBeNull();
  expect(creatorTab(null, true, false, false)).toBe('videos');
});
it('a tour pro creator keeps Overview before Videos even without other Overview content', () => {
  expect(profileTabs({ isVerifiedPro: true, isTourPro: true, isCreator: true, showOverview: false }).map(t => t.id)).toEqual(['overview', 'videos', 'activity', 'courses']);
});
function ScrollProbe({ tab }: { tab: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const input = { isVerifiedPro: true, isCreator: true };
  useDeepLinkTabScroll(ref, resolveProfileTab({ ...input, tab }), true, true, tab, defaultProfileTab(input));
  return React.createElement('div', { ref });
}
it.each([null, 'overview', 'videos'])('pro creator scroll follows the shared default (?tab=%s)', tab => {
  const scroll = vi.fn();
  const observer = vi.fn();
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(scroll);
  vi.stubGlobal('ResizeObserver', class { constructor() { observer(); } observe() {} disconnect() {} });
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { cb(0); return 1; });
  render(React.createElement(ScrollProbe, { tab }));
  if (tab === 'videos') {
    expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' });
    expect(observer).toHaveBeenCalledTimes(1);
  } else {
    expect(scroll).not.toHaveBeenCalled();
    expect(observer).not.toHaveBeenCalled();
  }
});
