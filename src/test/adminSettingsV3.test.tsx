import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const f = vi.hoisted(() => ({
  role: vi.fn(), settings: vi.fn(), members: vi.fn(), setConfig: vi.fn(), setStaff: vi.fn(),
}));

vi.mock('@/hooks/usePanelRole', () => ({ usePanelRole: f.role }));
vi.mock('@/features/admin/hooks/useAdminSettings', () => ({ useAdminSettings: f.settings }));
vi.mock('@/features/admin/hooks/useMembersRadar', () => ({ useMembersOverview: f.members }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'ben-id', email: 'benjamin@clbhouz.co.uk' } }) }));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { display_name: 'Benjamin Holmes', username: 'ben' }, error: null }) }) }) }),
    auth: { signOut: vi.fn() },
  },
}));

import SettingsPage from '@/features/admin/pages/SettingsPage';

const H = 3_600_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const member = (id: string, over: Record<string, unknown> = {}) => ({
  user_id: id, display_name: id, username: id, email: `${id}@x.co`, last_seen_at: null,
  rounds_total: 0, admin_role: null, is_suspended: false, ...over,
});

const SETTINGS = {
  maintenance: { on: false, message: 'Back soon.', changed_at: null, changed_by: null },
  links: { app_store_url: 'https://apps.apple.com/app/clbhouz', play_store_url: null },
  staff: [
    { user_id: 'ben-id', email: 'benjamin@clbhouz.co.uk', name: 'Benjamin Holmes', is_you: true },
    { user_id: 'sam-id', email: 'sam@clbhouz.co.uk', name: 'Sam Staff', is_you: false },
  ],
};
const OVERVIEW = {
  total: 7,
  members: [
    member('ben-id', { display_name: 'Benjamin Holmes', admin_role: 'full', last_seen_at: ago(1 * H), rounds_total: 189 }),
    member('a', { last_seen_at: ago(2 * H) }),
    member('b', { last_seen_at: ago(3 * 24 * H) }),
    member('c', { last_seen_at: ago(20 * 24 * H) }),
    member('d', { last_seen_at: ago(60 * 24 * H) }),
    member('mod-id', { display_name: 'Mo Derator', admin_role: 'moderator', last_seen_at: ago(1 * H) }),
    member('sus', { is_suspended: true, last_seen_at: ago(1 * H) }),
  ],
  team: [
    { user_id: 'mod-id', display_name: 'Mo Derator', role: 'moderator' },
    { user_id: 'ben-id', display_name: 'Benjamin Holmes', role: 'full' },
  ],
  invites: [] as unknown[],
};

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/admin-v2/settings']}><SettingsPage /></MemoryRouter>
    </QueryClientProvider>,
  );
}
const withSettings = (over: Record<string, unknown>) =>
  f.settings.mockReturnValue({ data: { ...SETTINGS, ...over }, isLoading: false, isError: false, setConfig: f.setConfig, setStaff: f.setStaff });

beforeEach(() => {
  vi.clearAllMocks();
  f.role.mockReturnValue({ role: 'full', loading: false });
  f.setConfig.mockResolvedValue(true);
  f.setStaff.mockResolvedValue(true);
  withSettings({});
  f.members.mockReturnValue({ data: OVERVIEW, isLoading: false, isError: false });
});
afterEach(cleanup);

describe('ADMIN_SETTINGS_V3', () => {
  it('(a) a full admin sees You, Maintenance, Team, Get the app, This device in order', () => {
    mount();
    const order = [...document.querySelectorAll('[data-panel]')].map((n) => n.getAttribute('data-panel'));
    expect(order).toEqual(['You', 'Maintenance', 'Team', 'Get the app', 'This device']);
  });

  it('(b) reach figures are cumulative and leave out admins and suspended members', () => {
    mount();
    const fig = (k: string) => document.querySelector(`[data-reach-figure="${k}"]`)?.textContent;
    expect([fig('Today'), fig('This week'), fig('This month'), fig('All')]).toEqual(['1', '2', '3', '4']);
  });

  it('(c) the off line names when and who, or stands alone without changed_at', () => {
    withSettings({ maintenance: { ...SETTINGS.maintenance, changed_at: '2026-10-19T15:24:00Z', changed_by: { user_id: 'ben-id', name: 'Benjamin Holmes' } } });
    const m = mount();
    expect(screen.getByText('Members are in. Last turned off 19 Oct, 16:24 by you.')).toBeInTheDocument();
    m.unmount();
    withSettings({});
    mount();
    expect(document.querySelector('[data-maintenance-line]')?.textContent).toBe('Members are in.');
  });

  it('(d) Team shows each person once, viewer first, staff-only as Member, and flags an admin as staff', () => {
    mount();
    const rows = [...document.querySelectorAll('[data-team-row]')].map((n) => n.getAttribute('data-team-row'));
    expect(rows).toEqual(['ben-id', 'mod-id', 'sam-id']);
    expect(document.querySelector('[data-team-row="sam-id"]')?.textContent).toContain('Member');
    fireEvent.click(screen.getByRole('switch', { name: 'Staff account mod-id@x.co' }));
    expect(f.setStaff).toHaveBeenCalledWith('mod-id', true);
  });

  it('(e) invites read expires in n days or a bad-toned expired; none reads the empty line', () => {
    f.members.mockReturnValue({ data: { ...OVERVIEW, invites: [
      { id: 'i1', email: 'new@x.co', display_name: null, role: 'limited', created_at: ago(H), expires_at: new Date(Date.now() + 3 * 24 * H - 60_000).toISOString(), expired: false },
      { id: 'i2', email: 'old@x.co', display_name: 'Old Invite', role: 'moderator', created_at: ago(9 * 24 * H), expires_at: ago(H), expired: true },
    ] }, isLoading: false, isError: false });
    const m = mount();
    expect(document.querySelector('[data-invite="i1"]')?.textContent).toContain('expires in 3 days');
    const expired = document.querySelector('[data-invite="i2"] [data-tone="bad"]');
    expect(expired?.textContent).toBe('expired');
    m.unmount();
    f.members.mockReturnValue({ data: OVERVIEW, isLoading: false, isError: false });
    mount();
    expect(screen.getByText('No pending admin invites.')).toBeInTheDocument();
  });

  it('(f) the message keeps the name "What members see" and counts characters', () => {
    mount();
    const box = screen.getByLabelText('What members see') as HTMLTextAreaElement;
    expect(box.tagName).toBe('TEXTAREA');
    expect(screen.getByText('10 characters')).toBeInTheDocument();
    fireEvent.change(box, { target: { value: 'Abc' } });
    expect(screen.getByText('3 characters')).toBeInTheDocument();
  });

  it('(g) the role pill and initials are neutral-toned', () => {
    mount();
    const pill = document.querySelector('[data-role-pill]') as HTMLElement;
    expect(pill.getAttribute('data-tone')).toBe('neutral');
    for (const n of document.querySelectorAll('[data-initials]')) expect(n.getAttribute('data-tone')).toBe('neutral');
  });

  it('(h) source scan: no heavy or tiny type, no amber tokens, no ellipsis or monospace outside the unchanged Diagnostics sheet', () => {
    const src = readFileSync(resolve(__dirname, '../features/admin/pages/SettingsPage.tsx'), 'utf8');
    const weights = [...src.matchAll(/fontWeight:\s*(\d+)/g)].map((m) => Number(m[1]));
    expect(weights.filter((w) => w > 700)).toEqual([]);
    const sizes = [...src.matchAll(/fontSize:\s*(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
    expect(sizes.filter((s) => s < 10)).toEqual([]);
    for (const p of [/t\.brand\b/, /t\.warnText\b/, /t\.warnSoft\b/, /\bMONO\b/, /textOverflow/, /ellipsis/]) expect(src).not.toMatch(p);
    // The Diagnostics sheet stays exactly as it was (brief section 7); its one font line is the only monospace.
    expect(src.split('\n').filter((l) => l.includes('monospace')).length).toBe(1);
    expect(src).toMatch(/const DIAG_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';/);
  });
  it('(i) every member name may wrap and no button or link icon can shrink', () => {
    mount();
    const names = [...document.querySelectorAll('.pro-inline-name')];
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.getAttribute('data-flow')).toBe('text');
    const icons = [...document.querySelectorAll('button svg, a svg')] as SVGElement[];
    expect(icons.length).toBeGreaterThan(0);
    for (const svg of icons) expect(svg.style.flexShrink).toBe('0');
  });
});
