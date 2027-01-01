/**
 * GUEST STAGE 2.3 — scroller cache, course sheets sharing the course's look,
 * and a session hold that cannot hang.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const h = vi.hoisted(() => ({
  failed: vi.fn(),
  signOut: vi.fn(() => Promise.resolve({ error: null })),
  resolve: null as null | ((v: unknown) => void),
}));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => true, isGuestUser: () => true }));
vi.mock('@/features/guest/guestConfig', () => ({ GUEST_BROWSING_ENABLED: true, guestEnabledForHost: () => true }));
vi.mock('@/features/guest/guestAnalytics', () => ({
  trackGuestGateShown: () => {}, trackGuestSessionStarted: () => {}, trackGuestSessionFailed: (r: string) => h.failed(r),
}));
vi.mock('@/utils/native/envStatus', () => ({ useEnvStatus: () => 'preview' }));
vi.mock('@/utils/auth/hasStoredSession', () => ({ hasStoredSession: () => false }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signInAnonymously: () => new Promise(r => { h.resolve = r; }),
    signOut: h.signOut,
  } },
}));

import { getDocumentScrollParent, __resetScrollerCache } from '@/lib/getScrollParent';
import { useGuestSheetPresence } from '@/features/guest/useGuestSurfaceGate';
import { getGuestCardRequest, resetGuestGateState } from '@/features/guest/guestGateStore';
import { GuestSessionHold } from '@/features/guest/GuestSessionHold';
import { registerGuestCourseSheet, useGuestCourseSheetOpen } from '@/features/guest/guestGateStore';
import { __resetGuestSignIn, GUEST_SIGN_IN_TIMEOUT_MS } from '@/features/guest/guestSession';


beforeEach(() => { resetGuestGateState(); __resetScrollerCache(); h.failed.mockClear(); h.signOut.mockClear(); h.resolve = null; __resetGuestSignIn(); });
afterEach(() => { cleanup(); document.body.innerHTML = ''; vi.useRealTimers(); window.sessionStorage.removeItem('clbhouz_preview_guest'); window.history.replaceState(null, '', '/'); });

describe('Stage 2.3 §1 — the scroller cache', () => {
  it('the first call while #root has overflow-y hidden still returns #root, and so does a call after unlock', () => {
    const root = document.createElement('div'); root.id = 'root'; root.style.overflowY = 'hidden';
    document.body.appendChild(root);
    expect(getDocumentScrollParent()).toBe(root);
    root.style.overflowY = 'auto';
    expect(getDocumentScrollParent()).toBe(root);
  });
  it('the fallback is never cached: once #root appears it wins', () => {
    expect(getDocumentScrollParent()).not.toBe(document.getElementById('root'));
    const root = document.createElement('div'); root.id = 'root';
    document.body.appendChild(root);
    expect(getDocumentScrollParent()).toBe(root);
  });
});

describe('Stage 2.3 §2 — course sheets (Brief 286: no scroll lock, the sheet only registers)', () => {
  it('an open course sheet registers itself so a join card is raised above it, and releases on close', () => {
    const open = renderHook(() => useGuestCourseSheetOpen());
    const { rerender, unmount } = renderHook(({ o }) => useGuestSheetPresence(o), { initialProps: { o: true } });
    expect(open.result.current).toBe(true);
    rerender({ o: false });
    expect(open.result.current).toBe(false);
    unmount();
    expect(getGuestCardRequest()).toBeNull();
  });
});

describe('Stage 2.3 §3 — the hold cannot hang', () => {
  const mount = () => render(<MemoryRouter initialEntries={['/courses']}><GuestSessionHold><p>page</p></GuestSessionHold></MemoryRouter>);
  it('stops holding after 8 seconds and tracks guest_session_failed timeout', () => {
    window.history.replaceState(null, '', '/?guest=1');
    vi.useFakeTimers();
    const { container, queryByText } = mount();
    expect(container.querySelector('[data-guest-session-hold]')).not.toBeNull();
    act(() => { vi.advanceTimersByTime(GUEST_SIGN_IN_TIMEOUT_MS); });
    expect(GUEST_SIGN_IN_TIMEOUT_MS).toBe(8000);
    expect(h.failed).toHaveBeenCalledWith('timeout');
    expect(container.querySelector('[data-guest-session-hold]')).toBeNull();
    expect(queryByText('page')).not.toBeNull();
  });
  it('a late success after the timeout is signed out again', async () => {
    window.history.replaceState(null, '', '/?guest=1');
    vi.useFakeTimers();
    mount();
    act(() => { vi.advanceTimersByTime(GUEST_SIGN_IN_TIMEOUT_MS); });
    await act(async () => { h.resolve?.({ data: { session: {} }, error: null }); await Promise.resolve(); await Promise.resolve(); });
    expect(h.signOut).toHaveBeenCalledTimes(1);
  });
});

describe('Stage 2.3 — raise only with a sheet', () => {
  it('the raised layer is on only while a course sheet is registered', () => {
    const { result } = renderHook(() => useGuestCourseSheetOpen());
    expect(result.current).toBe(false);
    let release: () => void = () => {};
    act(() => { release = registerGuestCourseSheet(); });
    expect(result.current).toBe(true);
    act(() => release());
    expect(result.current).toBe(false);
  });
});
