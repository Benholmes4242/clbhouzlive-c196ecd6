import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

const f = vi.hoisted(() => ({ role: vi.fn() }));
vi.mock('@/hooks/usePanelRole', () => ({ usePanelRole: f.role }));
vi.mock('@/features/admin/components/health/StatusLens', () => ({ default: () => <div data-testid="lens-status" /> }));
vi.mock('@/features/admin/components/health/GolfDataLens', () => ({ default: () => <div data-testid="lens-golf" /> }));
vi.mock('@/features/admin/components/health/AppLens', () => ({ default: () => <div data-testid="lens-app" /> }));
vi.mock('@/features/admin/components/health/JobsLens', () => ({ default: () => <div data-testid="lens-jobs" /> }));
vi.mock('@/features/admin/pages/VideoPerfPage', () => ({ default: () => <div data-testid="video-perf" /> }));

import HealthPage from '@/features/admin/pages/HealthPage';

const seen: string[] = [];
function Spy() { const l = useLocation(); seen.push(l.pathname); return <div data-testid="path">{l.pathname}</div>; }

function mount(url = '/admin-v2/health') {
  seen.length = 0;
  const tree = () => (
    <MemoryRouter initialEntries={[url]}>
      <Spy />
      <Routes>
        <Route path="/admin-v2/health" element={<HealthPage />} />
        <Route path="/admin-v2/settings" element={<div data-testid="settings-route" />} />
      </Routes>
    </MemoryRouter>
  );
  const r = render(tree());
  return { ...r, again: () => r.rerender(tree()) };
}

afterEach(() => { cleanup(); f.role.mockReset(); });

describe('HealthPage waits for the panel role', () => {
  it('(a) loading with role none shows loading and never reaches Settings', () => {
    f.role.mockReturnValue({ role: 'none', loading: true });
    mount();
    expect(screen.queryByTestId('settings-route')).toBeNull();
    expect(screen.queryByTestId('lens-status')).toBeNull();
    expect(seen.every(p => p === '/admin-v2/health')).toBe(true);
  });

  it('(b) resolved full admin sees the Status lens', () => {
    f.role.mockReturnValue({ role: 'full', loading: false });
    mount();
    expect(screen.getByTestId('lens-status')).toBeTruthy();
  });

  it('(c) loading to resolved full never visits Settings', () => {
    f.role.mockReturnValue({ role: 'none', loading: true });
    const m = mount();
    f.role.mockReturnValue({ role: 'full', loading: false });
    m.again();
    expect(screen.getByTestId('lens-status')).toBeTruthy();
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(p => p === '/admin-v2/health')).toBe(true);
  });

  it('(d) resolved limited lands on Settings', () => {
    f.role.mockReturnValue({ role: 'limited', loading: false });
    mount();
    expect(screen.getByTestId('settings-route')).toBeTruthy();
    expect(screen.getByTestId('path').textContent).toBe('/admin-v2/settings');
  });

  it('(e) unknown role does not redirect', () => {
    f.role.mockReturnValue({ role: 'unknown', loading: false });
    mount();
    expect(screen.queryByTestId('settings-route')).toBeNull();
    expect(seen.every(p => p === '/admin-v2/health')).toBe(true);
  });

  it('(f) ?tab=video with full renders VideoPerfPage', () => {
    f.role.mockReturnValue({ role: 'full', loading: false });
    mount('/admin-v2/health?tab=video');
    expect(screen.getByTestId('video-perf')).toBeTruthy();
  });
});
