/** Brief 58 §3: thread photo runs under the notch; the inbox keeps opaque chrome. */
import { describe, it, expect, vi, beforeEach } from 'vitest';
const h = vi.hoisted(() => ({ shield: vi.fn(), bar: vi.fn(() => true) }));
vi.mock('@/hooks/useMedianStatusBar', () => ({
  applyShieldColor: h.shield, setStatusBarStyleColor: h.bar,
  ensureStatusBarOverlayBooted: vi.fn(), isMedianLibraryReady: () => true,
}));
import { applyRouteChrome } from '@/lib/routeChrome';
import { isMessageThreadRoute, CANVAS_DARK_CANVAS } from '@/components/header/globalHeaderRules';
import { IMMERSIVE_FEED_STATUS_BAR } from '@/lib/tokens/surfaces';

beforeEach(() => { vi.clearAllMocks(); (window as unknown as { __lvChromeCache?: unknown }).__lvChromeCache = undefined; });

describe('message thread notch', () => {
  it('matches only single-conversation routes', () => {
    expect(isMessageThreadRoute('/messages/abc')).toBe(true);
    expect(isMessageThreadRoute('/messages/abc/')).toBe(true);
    expect(isMessageThreadRoute('/messages')).toBe(false);
    expect(isMessageThreadRoute('/messages/')).toBe(false);
  });
  it('thread: transparent shield and light transparent status bar', () => {
    applyRouteChrome('/messages/abc');
    expect(h.shield).toHaveBeenLastCalledWith('transparent');
    expect(h.bar).toHaveBeenLastCalledWith('light', '00000000');
  });
  it('inbox keeps the opaque values', () => {
    applyRouteChrome('/messages');
    expect(h.shield).toHaveBeenLastCalledWith(CANVAS_DARK_CANVAS);
    expect(h.bar).toHaveBeenLastCalledWith('light', IMMERSIVE_FEED_STATUS_BAR);
  });
});
