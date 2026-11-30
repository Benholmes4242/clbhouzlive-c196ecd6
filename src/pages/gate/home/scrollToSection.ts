/**
 * WEB_FIX homepage in-page links. Every nav/footer/Get-the-app jump goes
 * through here, never through a native fragment navigation: a hash change
 * fires popstate, which react-router reports as a POP, and ScrollRestoration
 * then restores the saved "/" position 100ms later, undoing the first tap.
 * replaceState updates the address without any router navigation.
 */
import type React from 'react';

const behavior = (): ScrollBehavior => {
  try { return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth'; } catch { return 'smooth'; }
};
const setHash = (hash: string) => {
  try { history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`); } catch { /* ignore */ }
};

export function scrollToSection(id: string, opts?: { instant?: boolean }): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: opts?.instant ? 'auto' : behavior(), block: 'start' });
  setHash(`#${id}`);
  // Content above can still grow while the page loads (images, live rails);
  // once the scroll settles, land on the section if it moved underneath us.
  const root = document.getElementById('root');
  let fixed = false;
  const settle = () => {
    if (fixed) return; fixed = true; root?.removeEventListener('scrollend', settle);
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (Math.abs(el.getBoundingClientRect().top - margin) > 2) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  };
  root?.addEventListener('scrollend', settle);
  window.setTimeout(settle, 1200);
  return true;
}

export function scrollToPageTop(): void {
  const root = document.getElementById('root');
  const b = behavior();
  if (root && root.scrollHeight > root.clientHeight) root.scrollTo({ top: 0, behavior: b });
  window.scrollTo?.({ top: 0, behavior: b });
  setHash('');
}

/** onClick for an <a href="#id">: one tap, no router navigation. */
export const sectionLink = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToSection(id); };

export type Platform = 'ios' | 'android' | 'other';
export function detectPlatform(ua: string = navigator.userAgent || '', platform: string = navigator.platform || '', touch: number = navigator.maxTouchPoints || 0): Platform {
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if ((/Macintosh/i.test(ua) || /^MacIntel$/i.test(platform)) && touch > 1) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}
