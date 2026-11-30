/** WEB_FIX homepage: wordmark, one-tap section links, Get the app, business line, certain-browser boot. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'fs';
import { resolve } from 'path';
const h = vi.hoisted(() => ({ rpc: vi.fn(), track: vi.fn(), links: vi.fn(), loc: [] as string[] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: h.rpc } }));
vi.mock('@/pages/gate/useGateContext', () => ({ useGateContext: () => ({ data: null }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/lib/storeLinks', () => ({ FALLBACK_STORE_URL: 'https://apps.apple.com/fallback', FALLBACK_PLAY_URL: 'https://play.google.com/fallback', fetchStoreLinks: h.links }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
import AppDownloadGate from '@/pages/AppDownloadGate';
import { isCertainBrowser } from '@/utils/native/isNativeApp';

const css = readFileSync(resolve(__dirname, '../styles/web-home.css'), 'utf8');
const UA = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  macSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iosChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  androidWebview: 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36',
  wkWebview: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  median: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 median gonative',
  instagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101 (iPhone15,2; iOS 18_1; en_GB; en)',
};
const realUA = navigator.userAgent;
const setUA = (ua: string) => Object.defineProperty(window.navigator, 'userAgent', { value: ua, configurable: true });
let assign: ReturnType<typeof vi.fn>; let into: ReturnType<typeof vi.fn>; const realLocation = window.location;
beforeEach(() => {
  h.links.mockResolvedValue({ appStore: 'https://apps.apple.com/live', play: 'https://play.google.com/live', business: null });
  h.rpc.mockImplementation(async () => ({ data: [], error: null }));
  into = vi.fn(); Element.prototype.scrollIntoView = into as never;
  assign = vi.fn(); Object.defineProperty(window, 'location', { value: { ...realLocation, assign, hash: '', pathname: '/', search: '' }, configurable: true });
  h.loc.length = 0;
});
afterEach(() => { cleanup(); vi.clearAllMocks(); setUA(realUA); Object.defineProperty(window, 'location', { value: realLocation, configurable: true }); });
function Spy() { const l = useLocation(); h.loc.push(l.pathname + l.hash); return null; }
function mount() { const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/']}><Spy/><AppDownloadGate/></MemoryRouter></QueryClientProvider>); }

describe('WEB_FIX homepage', () => {
  it('inverts the nav/footer wordmark', () => { expect(css).toMatch(/\.web-home \.brand \.word\{filter:invert\(1\)\}/); });

  it.each([
    ['nav', 'Features', 'why'], ['nav', 'Courses', 'look'], ['nav', 'How it works', 'how'], ['nav', 'For business', 'business'], ['nav', 'FAQ', 'faq'],
    ['footer', 'Why clbhouz', 'why'], ['footer', 'Look up a course', 'look'], ['footer', 'How it works', 'how'], ['footer', 'FAQ', 'faq'], ['footer', 'Golf clubs', 'business'],
  ])('%s link %s scrolls to #%s on one click without a router change', (where, label, id) => {
    const { container } = mount();
    const a = [...container.querySelectorAll(`${where} a`)].find(x => x.textContent === label)!;
    const target = document.getElementById(id);
    const before = h.loc.at(-1);
    into.mockClear(); fireEvent.click(a);
    if (target) { expect(into).toHaveBeenCalledTimes(1); expect(into.mock.instances[0]).toBe(target); expect(into.mock.calls[0][0]).toMatchObject({ block: 'start' }); }
    expect(h.loc.at(-1)).toBe(before);
  });

  it('the wordmark scrolls to the top', () => {
    const top = vi.fn(); window.scrollTo = top as never;
    const { container } = mount(); fireEvent.click(container.querySelector('nav a.brand')!);
    expect(top).toHaveBeenCalledWith(expect.objectContaining({ top: 0 })); expect(h.loc.at(-1)).toBe('/');
  });

  it('Get the app opens the App Store on iPhone', async () => {
    setUA(UA.iphoneSafari); const { container } = mount();
    await waitFor(() => expect(container.querySelector('a[href="https://apps.apple.com/live"]')).not.toBeNull());
    fireEvent.click(container.querySelector('nav a.cta')!);
    expect(assign).toHaveBeenCalledWith('https://apps.apple.com/live');
    expect(h.track).toHaveBeenCalledWith('store_link_tapped', { surface: 'download_gate', store: 'app_store', placement: 'nav' });
  });
  it('Get the app opens Google Play on Android', async () => {
    setUA(UA.androidChrome); const { container } = mount();
    await waitFor(() => expect(container.querySelector('a[href="https://play.google.com/live"]')).not.toBeNull());
    fireEvent.click(container.querySelector('.how a.cta')!);
    expect(assign).toHaveBeenCalledWith('https://play.google.com/live');
    expect(h.track).toHaveBeenCalledWith('store_link_tapped', { surface: 'download_gate', store: 'play_store', placement: 'how' });
  });
  it('Get the app scrolls to #download on desktop', () => {
    setUA(UA.chrome); const { container } = mount(); into.mockClear();
    fireEvent.click(container.querySelector('nav a.cta')!);
    expect(assign).not.toHaveBeenCalled(); expect(into.mock.instances[0]).toBe(document.getElementById('download'));
    expect(document.getElementById('download')?.tagName).toBe('SECTION');
  });

  it('business card has no button and carries the sentence', () => {
    const { container } = mount(); const card = container.querySelector('.bizcard')!;
    expect(card.querySelector('a, button')).toBeNull(); expect(card.querySelector('.soonrow')).not.toBeNull();
    expect(card.querySelector('[data-web-business-next]')?.textContent).toBe('Download the clbhouz app, set up your personal profile, then create your business or claim your golf club.');
  });

  it.each([['desktop Chrome', UA.chrome], ['Windows Edge', UA.edge], ['Mac Safari', UA.macSafari], ['iPhone Safari', UA.iphoneSafari], ['iOS Chrome', UA.iosChrome], ['Android Chrome', UA.androidChrome]])('isCertainBrowser true for %s', (_n, ua) => { expect(isCertainBrowser(ua, 0)).toBe(true); });
  it.each([['Android webview', UA.androidWebview], ['iOS WKWebView', UA.wkWebview], ['Median', UA.median], ['Instagram', UA.instagram], ['jsdom', realUA]])('isCertainBrowser false for %s', (_n, ua) => { expect(isCertainBrowser(ua, 0)).toBe(false); });
  it('iPadOS-as-Mac WKWebView is not certain', () => { expect(isCertainBrowser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)', 5)).toBe(false); });

  it('envStatus starts web for a certain browser and pending otherwise', async () => {
    Object.defineProperty(window, 'location', { value: { ...realLocation, hostname: 'clbhouz.co.uk' }, configurable: true });
    vi.resetModules(); setUA(UA.chrome);
    expect((await import('@/utils/native/envStatus')).getEnvStatus()).toBe('web');
    vi.resetModules(); setUA(realUA);
    expect((await import('@/utils/native/envStatus')).getEnvStatus()).toBe('pending');
  });
});
