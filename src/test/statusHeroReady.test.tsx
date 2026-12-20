/** Ben's 20 Dec first-paint ruling. The actual height invariant is also
 * checked with the real cover band in Chromium at 390px and 320px. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStatusHeroReady } from '@/features/honours/useStatusHeroReady';
import type { MemberStatus, StatusTier } from '@/features/honours/statusTypes';

const held = { visible: true, ranked: true, tier: 'top5', pct: '5%', pool_label: 'men' } as MemberStatus & { tier: StatusTier };
const initial = { userId: 'member', profileReady: false, eligibilityReady: true, eligible: true, statusSettled: false, status: null as typeof held | null };

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Status hero first paint', () => {
  it('starts status beside the profile read, with the target id rather than the returned profile', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8');
    expect(page).toMatch(/useUserProfile\(profileUserId\);\s*\/\/[^\n]*\n\s*const memberStatus = useMemberStatus\(profileUserId\);/);
    expect(page).toContain('const heroReady = profileReady && statusHero.ready;');
    expect(page).toContain('(profileReady && !heroReady)');
    expect(page).toContain('const heldStatus = statusHero.status;');
  });

  it('does not spend the 800ms allowance before the profile is ready', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: initial });
    act(() => vi.advanceTimersByTime(5000));
    expect(view.result.current.ready).toBe(false);
    view.rerender({ ...initial, profileReady: true });
    act(() => vi.advanceTimersByTime(799));
    expect(view.result.current.ready).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('paints once with a settled tier and freezes that exact first-paint choice through refetches', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: initial });
    view.rerender({ ...initial, profileReady: true, statusSettled: true, status: held });
    expect(view.result.current).toEqual({ ready: true, status: held });
    view.rerender({ ...initial, profileReady: true });
    expect(view.result.current.status).toBe(held);
    view.rerender({ ...initial, profileReady: true, statusSettled: true, status: { ...held, tier: 'top1' } });
    act(() => vi.advanceTimersByTime(2000));
    expect(view.result.current).toEqual({ ready: true, status: held });
  });

  it.each(['empty', 'error'])('paints once without status after a settled %s and never inserts a later tier', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: initial });
    view.rerender({ ...initial, profileReady: true, statusSettled: true });
    expect(view.result.current).toEqual({ ready: true, status: null });
    view.rerender({ ...initial, profileReady: true, statusSettled: true, status: held });
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('accepts the status at 799ms, before the 800ms fallback', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: { ...initial, profileReady: true } });
    act(() => vi.advanceTimersByTime(799));
    view.rerender({ ...initial, profileReady: true, statusSettled: true, status: held });
    act(() => vi.advanceTimersByTime(1));
    expect(view.result.current).toEqual({ ready: true, status: held });
  });

  it('at 800ms paints without status and never inserts a result arriving later that visit', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: { ...initial, profileReady: true } });
    act(() => vi.advanceTimersByTime(800));
    expect(view.result.current).toEqual({ ready: true, status: null });
    view.rerender({ ...initial, profileReady: true, statusSettled: true, status: held });
    act(() => vi.advanceTimersByTime(1000));
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('does not restart the deadline when another pending status render occurs', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: { ...initial, profileReady: true } });
    act(() => vi.advanceTimersByTime(500));
    view.rerender({ ...initial, profileReady: true, status: held });
    act(() => vi.advanceTimersByTime(300));
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('waits for eligibility so a pro classification cannot add a late line', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: { ...initial, profileReady: true, eligibilityReady: false, statusSettled: true, status: held } });
    expect(view.result.current.ready).toBe(false);
    view.rerender({ ...initial, profileReady: true, eligibilityReady: true, eligible: false, statusSettled: true, status: held });
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('paints non-golfers immediately without awaiting their status read', () => {
    const view = renderHook(() => useStatusHeroReady({ ...initial, profileReady: true, eligible: false }));
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('a next visit can show a tier omitted by the previous visit deadline', () => {
    const first = renderHook(() => useStatusHeroReady({ ...initial, profileReady: true }));
    act(() => vi.advanceTimersByTime(800));
    expect(first.result.current.status).toBeNull();
    first.unmount();
    const next = renderHook(() => useStatusHeroReady({ ...initial, profileReady: true, statusSettled: true, status: held }));
    expect(next.result.current).toEqual({ ready: true, status: held });
  });

  it('starts a fresh decision and deadline when the target member changes', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: { ...initial, profileReady: true, statusSettled: true, status: held } });
    expect(view.result.current.status).toBe(held);
    view.rerender({ ...initial, userId: 'other', profileReady: true });
    expect(view.result.current).toEqual({ ready: false, status: null });
    act(() => vi.advanceTimersByTime(800));
    expect(view.result.current).toEqual({ ready: true, status: null });
  });

  it('returning to A before B settles starts a new A visit, not its expired previous decision', () => {
    const view = renderHook((props) => useStatusHeroReady(props), { initialProps: { ...initial, profileReady: true } });
    act(() => vi.advanceTimersByTime(800));
    expect(view.result.current.status).toBeNull();
    view.rerender({ ...initial, userId: 'B', profileReady: true });
    act(() => vi.advanceTimersByTime(100));
    view.rerender({ ...initial, profileReady: true, statusSettled: true, status: held });
    expect(view.result.current).toEqual({ ready: true, status: held });
    act(() => vi.advanceTimersByTime(800));
    expect(view.result.current).toEqual({ ready: true, status: held });
  });

  it('ordinary tab arrivals wait for the final hero mount and retain status-next ownership', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8');
    expect(page).toContain('useDeepLinkTabScroll(tabBarRef, initialTab, heroReady, !statusScrollOwnsArrival.current');
    expect(page.indexOf('useDeepLinkTabScroll(tabBarRef')).toBeGreaterThan(page.indexOf('const heroReady ='));
  });

  it('the long-bio measurement attaches after hero paint and still respects expanded state', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8');
    expect(page).toMatch(/useLayoutEffect\(\(\) => \{\s*const el = bioRef.current;\s*if \(!el \|\| bioExpanded\) return;[\s\S]*?\}, \[profile\?\.bio, bioExpanded, heroReady\]\);/);
  });
});