/** Brief 201 — Edit business, Settings tab: audit fixes (phase 1). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const fx = vi.hoisted(() => ({
  stored: { muted_types: [] } as Record<string, unknown> | null,
  readError: false, reads: 0, rows: 1, updateError: false,
  role: 'owner', request: null as null | { status: string }, verified: false,
  update: vi.fn(), selected: vi.fn(), toastError: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({
  select: () => ({ eq: () => ({ maybeSingle: async () => { fx.reads += 1; return fx.readError ? { data: null, error: new Error('offline') } : { data: { notification_preferences: fx.stored }, error: null }; } }) }),
  update: (payload: unknown) => { fx.update(payload); return { eq: (_k: string, id: string) => ({ select: async (cols: string) => { fx.selected(cols); return fx.updateError ? { data: null, error: new Error('denied') } : { data: Array.from({ length: fx.rows }, () => ({ id })), error: null }; } }) }; },
}) } }));
vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessInvites: () => ({ data: [] }), useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));
vi.mock('@/hooks/useBusinessVerificationRequest', async original => ({ ...(await original<typeof import('@/hooks/useBusinessVerificationRequest')>()), useBusinessVerificationRequest: () => ({ data: fx.request }) }));
vi.mock('@/hooks/useDeleteBusiness', () => ({ useDeleteBusiness: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: (m: string) => fx.toastError(m), success: vi.fn(), warning: vi.fn() }) }));
import { BusinessEditSettings } from '@/components/business/editor/BusinessEditSettings';
import { NotificationsSection, NOTIFICATION_TOGGLES } from '@/components/business/editor/NotificationsSection';
import type { BusinessRole } from '@/hooks/useBusinessTeam';

const wrap = (node: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
const settings = () => wrap(<div className="ep-shell"><BusinessEditSettings business={{ id: 'b1', name: 'Sample business', is_verified: fx.verified }} role={fx.role as BusinessRole} userId="viewer" /></div>);
const ready = async (name = 'Likes') => { const sw = screen.getByRole('switch', { name }); await waitFor(() => expect(sw).toBeEnabled()); return sw; };
const businessEditCss = readFileSync(resolve(process.cwd(), 'src/components/business/editor/business-edit.css'), 'utf8');
const RETRY = "Couldn't load these settings. Try again.";
const LOCKED = 'Only owners and admins can do this.';
const DESCRIPTIONS = ['Someone likes a post from this business', 'New comments and replies on your posts', 'Someone follows this business', 'This business is @-mentioned'];
const rule = (selector: string) => { const at = businessEditCss.indexOf(`${selector}{`); expect(at).toBeGreaterThanOrEqual(0); return businessEditCss.slice(at + selector.length + 1, businessEditCss.indexOf('}', at)); };

beforeEach(() => { Object.assign(fx, { stored: { muted_types: [] }, readError: false, reads: 0, rows: 1, updateError: false, role: 'owner', request: null, verified: false }); fx.update.mockReset(); fx.selected.mockReset(); fx.toastError.mockReset(); });
afterEach(cleanup);

describe('§1 a toggle keeps the rest of the stored preferences', () => {
  it('stored { muted_types: [], x: 1 } saves { muted_types: [like], x: 1 }', async () => {
    fx.stored = { muted_types: [], x: 1 }; settings(); fireEvent.click(await ready());
    expect(fx.update).toHaveBeenCalledTimes(1);
    expect(fx.update).toHaveBeenCalledWith({ notification_preferences: { muted_types: ['like'], x: 1 } });
  });
  it('keeps a server-owned mute and every other key across two taps', async () => {
    fx.stored = { muted_types: ['dm'], new_post: true, nested: { a: [1] } }; settings();
    const likes = await ready(); fireEvent.click(likes); await waitFor(() => expect(likes).toBeEnabled());
    fireEvent.click(screen.getByRole('switch', { name: 'Mentions' }));
    expect(fx.update).toHaveBeenNthCalledWith(1, { notification_preferences: { muted_types: ['dm', 'like'], new_post: true, nested: { a: [1] } } });
    expect(fx.update).toHaveBeenNthCalledWith(2, { notification_preferences: { muted_types: ['dm', 'like', 'mention'], new_post: true, nested: { a: [1] } } });
  });
  it('a null stored value writes muted_types alone', async () => {
    fx.stored = null; settings(); fireEvent.click(await ready('Mentions'));
    expect(fx.update).toHaveBeenCalledWith({ notification_preferences: { muted_types: ['mention'] } });
  });
});

describe('§2 a failed read', () => {
  it('disables every switch and shows the retry line in place of the note', async () => {
    fx.readError = true; const v = settings();
    const line = await screen.findByRole('button', { name: RETRY });
    expect(line).toHaveClass('be1-retry');
    expect(v.container.querySelectorAll('.be1-note')).toHaveLength(1);
    expect(screen.queryByText('These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.')).toBeNull();
    for (const sw of screen.getAllByRole('switch')) { expect(sw).toBeDisabled(); fireEvent.click(sw); }
    expect(fx.update).not.toHaveBeenCalled();
    expect(rule('.be1-retry')).toContain('color:#FF6B60');
    expect(rule('.be1-note')).toContain('font-size:12.5px');
  });
  it('tapping the line reads again and restores the switches and the note', async () => {
    fx.readError = true; settings(); const line = await screen.findByRole('button', { name: RETRY });
    expect(fx.reads).toBe(1); fx.readError = false; fx.stored = { muted_types: ['follow'] }; fireEvent.click(line);
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Likes' })).toBeEnabled());
    expect(fx.reads).toBe(2); expect(screen.queryByRole('button', { name: RETRY })).toBeNull();
    expect(screen.getByRole('switch', { name: 'New followers' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText('These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.')).toBeInTheDocument();
  });
  it('switches stay disabled while the read is in flight, with the note not the retry line', () => {
    settings(); for (const sw of screen.getAllByRole('switch')) expect(sw).toBeDisabled();
    expect(screen.queryByRole('button', { name: RETRY })).toBeNull();
  });
});

describe('§3 a save that changes nothing is a failure', () => {
  it('reads id back from the update', async () => {
    settings(); fireEvent.click(await ready()); await waitFor(() => expect(fx.selected).toHaveBeenCalledWith('id'));
    expect(fx.toastError).not.toHaveBeenCalled();
  });
  it('a zero-row update reverts the switch and toasts', async () => {
    fx.rows = 0; settings(); const sw = await ready('Comments'); fireEvent.click(sw);
    await waitFor(() => expect(fx.toastError).toHaveBeenCalledWith('Could not save notification preference'));
    await waitFor(() => expect(sw).toBeEnabled()); expect(sw).toHaveAttribute('aria-checked', 'true');
  });
  it('after a zero-row revert the next save starts from the held value', async () => {
    fx.stored = { muted_types: ['dm'], x: 1 }; fx.rows = 0; settings(); const sw = await ready(); fireEvent.click(sw);
    await waitFor(() => expect(fx.toastError).toHaveBeenCalledTimes(1)); await waitFor(() => expect(sw).toBeEnabled());
    fx.rows = 1; fireEvent.click(screen.getByRole('switch', { name: 'Mentions' }));
    expect(fx.update).toHaveBeenLastCalledWith({ notification_preferences: { muted_types: ['dm', 'mention'], x: 1 } });
  });
  it('a refused update reverts and toasts as before', async () => {
    fx.updateError = true; settings(); const sw = await ready(); fireEvent.click(sw);
    await waitFor(() => expect(fx.toastError).toHaveBeenCalledWith('Could not save notification preference'));
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });
});

describe('§4 the verified title row', () => {
  it('is an inline-flex row, centred, gap 6, with the sm tick in a flex wrapper', () => {
    fx.verified = true; settings(); const title = screen.getByRole('heading', { name: 'Verified' });
    expect(title).toHaveClass('be1-verification-title');
    const wrapper = title.querySelector('.be1-verification-tick'); expect(wrapper).not.toBeNull();
    const tick = wrapper?.querySelector('svg'); expect(tick).toHaveAttribute('width', '7'); expect(tick).toHaveAttribute('height', '7');
    const h2 = rule('.be1-verification h2');
    expect(h2).toContain('display:inline-flex'); expect(h2).toContain('align-items:center'); expect(h2).toContain('gap:6px');
    expect(rule('.be1-verification-tick')).toBe('display:flex');
  });
  it('has no tick wrapper outside the verified state', () => {
    const v = settings(); expect(v.container.querySelector('.be1-verification-tick')).toBeNull();
  });
});

describe('§5 the editor line under an action they cannot take', () => {
  for (const [status, action] of [['none', 'Start verification'], ['pending', 'See your request'], ['needs_more_info', 'Add details'], ['rejected', 'See why']] as const) {
    it(`shows for an editor in state ${status}, directly under the body, without the action`, () => {
      fx.role = 'editor'; fx.request = status === 'none' ? null : { status }; const v = settings();
      const line = screen.getByText(LOCKED); expect(line).toHaveClass('be1-verification-locked');
      expect(line.previousElementSibling?.tagName).toBe('P'); expect(line.parentElement).toHaveClass('be1-verification');
      expect(screen.queryByRole('button', { name: action })).toBeNull(); expect(v.container.querySelector('.be1-pill')).toBeNull();
    });
    for (const role of ['owner', 'admin']) it(`does not show for an ${role} in state ${status}`, () => {
      fx.role = role; fx.request = status === 'none' ? null : { status }; settings();
      expect(screen.queryByText(LOCKED)).toBeNull(); expect(screen.getByRole('button', { name: action })).toBeInTheDocument();
    });
  }
  for (const role of ['owner', 'admin', 'editor']) it(`does not show on Verified for ${role}`, () => {
    fx.role = role; fx.verified = true; settings(); expect(screen.getByRole('heading', { name: 'Verified' })).toBeInTheDocument(); expect(screen.queryByText(LOCKED)).toBeNull();
  });
  it('is 12.5px, 42% ink, 8px below the body', () => {
    const css = rule('.be1-verification .be1-verification-locked');
    expect(css).toContain('font-size:12.5px'); expect(css).toContain('color:rgba(248,250,252,.42)'); expect(css).toContain('margin-top:8px');
  });
});

describe('§6 one source for the toggle wording', () => {
  it('TOGGLES carries the four Settings descriptions in order', () => {
    expect(NOTIFICATION_TOGGLES.map(t => t.help)).toEqual(DESCRIPTIONS);
    expect(NOTIFICATION_TOGGLES.map(t => t.key)).toEqual(['like', 'comment', 'follow', 'mention']);
  });
  it('the Settings appearance prints them', () => {
    const v = settings(); expect(Array.from(v.container.querySelectorAll('.be1-small')).map(n => n.textContent)).toEqual(DESCRIPTIONS);
  });
  it('the card appearance prints the same four', async () => {
    wrap(<NotificationsSection businessId="b1" />); await waitFor(() => expect(screen.getAllByRole('switch')).toHaveLength(4));
    for (const text of DESCRIPTIONS) expect(screen.getByText(text)).toBeInTheDocument();
  });
});

describe('§7 no Direct messages switch', () => {
  const FOUR = ['Likes', 'Comments', 'New followers', 'Mentions'];
  it('the Settings appearance has four switches in order', async () => {
    settings(); await ready();
    expect(screen.getAllByRole('switch').map(sw => sw.getAttribute('aria-label'))).toEqual(FOUR);
    expect(screen.queryByText('Direct messages')).toBeNull(); expect(screen.queryByText('New conversations and messages')).toBeNull();
  });
  it('the one source holds the same four and no dm key', () => {
    expect(NOTIFICATION_TOGGLES.map(t => t.label)).toEqual(FOUR);
    expect(NOTIFICATION_TOGGLES.map(t => t.key)).not.toContain('dm');
  });
  it('the card appearance has four switches and no Direct messages', async () => {
    wrap(<NotificationsSection businessId="b1" />); await waitFor(() => expect(screen.getAllByRole('switch')).toHaveLength(4));
    expect(screen.queryByText('Direct messages')).toBeNull();
  });
  it("a stored 'dm' survives turning a type off and on again", async () => {
    fx.stored = { muted_types: ['dm'], x: 1 }; settings(); const sw = await ready(); fireEvent.click(sw);
    expect(fx.update).toHaveBeenNthCalledWith(1, { notification_preferences: { muted_types: ['dm', 'like'], x: 1 } });
    await waitFor(() => expect(sw).toBeEnabled()); fireEvent.click(sw);
    expect(fx.update).toHaveBeenNthCalledWith(2, { notification_preferences: { muted_types: ['dm'], x: 1 } });
  });
});

describe('§8 delete wording', () => {
  it('describes what goes with the business; the title names it and the buttons are unchanged', () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: 'Delete business' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Sample business?' });
    expect(within(dialog).getByText("This removes Sample business from clbhouz, with its posts, followers, likes and team. It can't be undone.")).toBeInTheDocument();
    expect(within(dialog).queryByText(/permanently/)).toBeNull();
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Delete business' })).toBeInTheDocument();
  });
});
