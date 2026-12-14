/** Brief 204 — Edit business, Settings tab redesign (phase 2). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
type Member = { id: string; user_profile_id: string; role: string; user_profile?: { display_name: string | null; username: string | null; profile_photo_url: string | null } };
const fx = vi.hoisted(() => ({
  stored: { muted_types: ['mention'] } as Record<string, unknown> | null, readError: false,
  counts: { like: 55, comment: 1, follow: 12, mention: 0 } as Record<string, number>,
  countError: [] as string[], countsPending: false, countCalls: [] as { type: string; filters: Record<string, unknown>; or: string | null; head: unknown }[],
  role: 'owner', request: null as null | Record<string, unknown>, requestLoading: false, verified: false, verifiedAt: null as string | null,
  team: [] as unknown[], teamLoading: false, teamError: false, invites: [] as { status: string }[],
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => {
  if (table === 'notifications') return { select: (_cols: string, options: unknown) => {
    const call = { type: '', filters: {} as Record<string, unknown>, or: null as string | null, head: options };
    const builder = {
      eq: (k: string, v: unknown) => { call.filters[k] = v; if (k === 'type') call.type = String(v); return builder; },
      gte: (k: string, v: unknown) => { call.filters[`${k}>=`] = v; return builder; },
      or: (expr: string) => { call.or = expr; return builder; },
      then: (resolveFn: (v: unknown) => void) => {
        fx.countCalls.push(call);
        if (fx.countsPending) return;
        resolveFn(fx.countError.includes(call.type) ? { count: null, error: new Error('denied') } : { count: fx.counts[call.type], error: null });
      },
    };
    return builder;
  } };
  return {
    select: () => ({ eq: () => ({ maybeSingle: async () => (fx.readError ? { data: null, error: new Error('offline') } : { data: { notification_preferences: fx.stored }, error: null }) }) }),
    update: () => ({ eq: (_k: string, id: string) => ({ select: async () => ({ data: [{ id }], error: null }) }) }),
  };
} } }));
vi.mock('@/hooks/useBusinessTeam', () => ({
  useBusinessTeam: () => ({ data: fx.team, isLoading: fx.teamLoading, isError: fx.teamError }),
  useBusinessInvites: () => ({ data: fx.invites }),
}));
vi.mock('@/hooks/useBusinessVerificationRequest', async original => ({ ...(await original<typeof import('@/hooks/useBusinessVerificationRequest')>()), useBusinessVerificationRequest: () => ({ data: fx.request, isLoading: fx.requestLoading }) }));
vi.mock('@/hooks/useDeleteBusiness', () => ({ useDeleteBusiness: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn(), warning: vi.fn() }) }));
import { BusinessEditSettings, BusinessEditSettingsLoading } from '@/components/business/editor/BusinessEditSettings';
import { countLabel, declineReason, invitesLabel, peopleLabel, roleMix, sentOn, verifiedSince } from '@/components/business/editor/settingsTabRules';
import type { BusinessRole } from '@/hooks/useBusinessTeam';

const Loc = () => <output data-testid="location">{useLocation().pathname}</output>;
const settings = () => render(<MemoryRouter><div className="ep-shell be1-shell"><BusinessEditSettings business={{ id: 'b1', name: 'Fairway Coffee', is_verified: fx.verified, verified_at: fx.verifiedAt }} role={fx.role as BusinessRole} userId="viewer" /></div><Loc /></MemoryRouter>);
const member = (id: string, role: string, name: string | null = id, photo: string | null = null): Member => ({ id: `m-${id}`, user_profile_id: id, role, user_profile: { display_name: name, username: null, profile_photo_url: photo } });
const css = readFileSync(resolve(process.cwd(), 'src/components/business/editor/business-edit.css'), 'utf8');
const rule = (selector: string) => { const at = css.indexOf(`${selector}{`); expect(at).toBeGreaterThanOrEqual(0); return css.slice(at + selector.length + 1, css.indexOf('}', at)); };
const card = () => document.querySelector('.be1-verification') as HTMLElement;
const count = (key: string) => document.querySelector(`[data-count="${key}"]`);
const OWNER_FOOT = 'These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.';
const EDITOR_FOOT = 'Only owners and admins can change these. They apply to every manager, in the inbox and on push.';
const LOCKED = 'Only owners and admins can do this.';
const thisYear = new Date().getFullYear();

beforeEach(() => {
  Object.assign(fx, { stored: { muted_types: ['mention'] }, readError: false, counts: { like: 55, comment: 1, follow: 12, mention: 0 }, countError: [], countsPending: false, countCalls: [],
    role: 'owner', request: null, requestLoading: false, verified: false, verifiedAt: null, team: [member('u1', 'owner', 'Ben'), member('u2', 'admin', 'Tom')], teamLoading: false, teamError: false, invites: [] });
});
afterEach(cleanup);

describe('§0 group order', () => {
  it('reads Verification, Notifications, Team, Delete for the owner', () => {
    settings();
    expect(Array.from(document.querySelectorAll('h2.ep-group')).map(h => h.textContent)).toEqual(['Verification', 'Notifications', 'Team', 'Delete']);
  });
});

describe('§1 verification card', () => {
  it('Verified: title with the sm tick, no pill, "Verified since" as month and year, no action', () => {
    fx.verified = true; fx.verifiedAt = '2026-03-14T12:00:00Z'; settings();
    expect(card()).toHaveAttribute('data-state', 'verified');
    expect(card().querySelector('.be1-verification-title')!.textContent).toBe('Verified');
    expect(card().querySelector('.be1-verification-tick svg')).not.toBeNull();
    expect(screen.queryByTestId('bs-status-pill')).toBeNull();
    const rows = within(screen.getByTestId('bs-detail'));
    expect(rows.getByText('Verified since')).toBeInTheDocument(); expect(rows.getByText('March 2026')).toBeInTheDocument();
    expect(card().querySelector('.be1-pill')).toBeNull();
  });
  it('Verified with no verified_at omits the detail block', () => {
    fx.verified = true; settings(); expect(screen.queryByTestId('bs-detail')).toBeNull();
  });
  it('In review: pill "In review", "Sent" as day and month this year, and the action', () => {
    fx.request = { status: 'pending', created_at: `${thisYear}-12-12T12:00:00Z` }; settings();
    expect(card().querySelector('.be1-verification-title')!.textContent).toBe('Verification in review');
    expect(screen.getByTestId('bs-status-pill').textContent).toBe('In review');
    const rows = within(screen.getByTestId('bs-detail'));
    expect(rows.getByText('Sent')).toBeInTheDocument(); expect(rows.getByText('12 December')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'See your request' })).toBeInTheDocument();
    expect(card().querySelector('.be1-verification-tick')).toBeNull();
  });
  it('In review sent in another year carries the year', () => {
    fx.request = { status: 'pending', created_at: `${thisYear - 1}-12-12T12:00:00Z` }; settings();
    expect(within(screen.getByTestId('bs-detail')).getByText(`12 December ${thisYear - 1}`)).toBeInTheDocument();
  });
  it('We need a bit more: pill "Action needed" and the note in curly quotes with its source', () => {
    fx.request = { status: 'needs_more_info', created_at: '2026-12-01T12:00:00Z', admin_note: "Please add a contact email on your club's own domain." }; settings();
    expect(card().querySelector('.be1-verification-title')!.textContent).toBe('We need a bit more');
    expect(screen.getByTestId('bs-status-pill').textContent).toBe('Action needed');
    const note = screen.getByTestId('bs-note');
    expect(note.tagName).toBe('BLOCKQUOTE');
    expect(note.firstChild!.textContent).toBe("\u201CPlease add a contact email on your club's own domain.\u201D");
    expect(note.querySelector('cite')!.textContent).toBe('From the clbhouz team');
    expect(screen.queryByTestId('bs-detail')).toBeNull();
    expect(screen.getByRole('button', { name: 'Add details' })).toBeInTheDocument();
  });
  it('We need a bit more with no note omits the quote', () => {
    fx.request = { status: 'needs_more_info', created_at: '2026-12-01T12:00:00Z', admin_note: null }; settings();
    expect(screen.queryByTestId('bs-note')).toBeNull();
  });
  it('Not approved: pill "Not approved" and the reason from review_reason first', () => {
    fx.request = { status: 'rejected', created_at: '2026-12-01T12:00:00Z', review_reason: 'ownership_unclear', admin_note: 'A note' }; settings();
    expect(card().querySelector('.be1-verification-title')!.textContent).toBe('Not approved');
    expect(screen.getByTestId('bs-status-pill').textContent).toBe('Not approved');
    const rows = within(screen.getByTestId('bs-detail'));
    expect(rows.getByText('Reason')).toBeInTheDocument(); expect(rows.getByText('Your relationship to the business was unclear')).toBeInTheDocument();
    expect(rows.queryByText('A note')).toBeNull(); expect(rows.queryByText(/ownership_unclear/)).toBeNull();
    expect(screen.getByRole('button', { name: 'See why' })).toBeInTheDocument();
  });
  it('Not approved falls back to admin_note, and omits the block when both are null', () => {
    fx.request = { status: 'rejected', created_at: '2026-12-01T12:00:00Z', review_reason: null, admin_note: 'We could not confirm you manage this club' }; const first = settings();
    expect(within(screen.getByTestId('bs-detail')).getByText('We could not confirm you manage this club')).toBeInTheDocument();
    first.unmount();
    fx.request = { status: 'rejected', created_at: '2026-12-01T12:00:00Z', review_reason: null, admin_note: null }; settings();
    expect(screen.queryByTestId('bs-detail')).toBeNull();
  });
  it('Not verified yet has no pill and no detail, with its action', () => {
    settings();
    expect(card().querySelector('.be1-verification-title')!.textContent).toBe('Not verified yet');
    expect(screen.queryByTestId('bs-status-pill')).toBeNull(); expect(screen.queryByTestId('bs-detail')).toBeNull();
    expect(screen.getByRole('button', { name: 'Start verification' })).toBeInTheDocument();
  });
  it('for an editor the Brief 201 line replaces the pill button, after the detail', () => {
    fx.role = 'editor'; fx.request = { status: 'pending', created_at: `${thisYear}-12-12T12:00:00Z` }; settings();
    expect(card().querySelector('.be1-pill')).toBeNull();
    const line = screen.getByText(LOCKED);
    expect(line.previousElementSibling).toBe(screen.getByTestId('bs-detail'));
    expect(screen.getByTestId('bs-status-pill').textContent).toBe('In review');
  });
  it('card and head row follow the signed-off sizes', () => {
    expect(rule('.be1-verification h2')).toContain('font-size:20px'); expect(rule('.be1-verification h2')).toContain('font-weight:700'); expect(rule('.be1-verification h2')).toContain('letter-spacing:-.01em');
    expect(rule('.be1-verification h2')).toContain('gap:6px');
    expect(rule('.be1-verification p')).toContain('font-size:13.5px');
    const pill = rule('.bs-vtone');
    for (const part of ['margin-left:auto', 'height:24px', 'padding:0 10px', 'border-radius:999px', 'border:1px solid rgba(255,255,255,.18)', 'font-size:12px', 'font-weight:600', 'color:rgba(248,250,252,.8)']) expect(pill).toContain(part);
    for (const part of ['margin-top:12px', 'padding-top:10px', 'border-top:1px solid rgba(255,255,255,.06)']) expect(rule('.bs-vmeta')).toContain(part);
    for (const part of ['margin:12px 0 0', 'padding:10px 12px', 'background:#1E1E23', 'border-radius:12px', 'font-size:13.5px', 'line-height:1.45']) expect(rule('.bs-quote')).toContain(part);
  });
});

describe('§2 notification counts', () => {
  it('shows n for each type, "None in 30 days" for 0, before the switch', async () => {
    settings();
    await waitFor(() => expect(count('like')).not.toBeNull());
    expect(count('like')!.textContent).toBe('55 in 30 days'); expect(count('comment')!.textContent).toBe('1 in 30 days');
    expect(count('follow')!.textContent).toBe('12 in 30 days'); expect(count('mention')!.textContent).toBe('None in 30 days');
    expect(count('like')!.nextElementSibling).toBe(screen.getByRole('switch', { name: 'Likes' }));
  });
  it('reads head-only exact counts for this business, each type, the last 30 days', async () => {
    settings(); await waitFor(() => expect(fx.countCalls).toHaveLength(4));
    expect(fx.countCalls.map(c => c.type)).toEqual(['like', 'comment', 'follow', 'mention']);
    for (const call of fx.countCalls) {
      expect(call.head).toEqual({ count: 'exact', head: true });
      expect(call.filters.recipient_actor_type).toBe('business'); expect(call.filters.recipient_actor_id).toBe('b1');
      const age = Date.now() - new Date(String(call.filters['created_at>='])).getTime();
      expect(Math.abs(age - 30 * 24 * 60 * 60 * 1000)).toBeLessThan(60_000);
    }
  });
  it("leaves out rows whose actor is on the team, keeping rows with no actor", async () => {
    settings(); await waitFor(() => expect(fx.countCalls).toHaveLength(4));
    for (const call of fx.countCalls) expect(call.or).toBe('actor_id.is.null,actor_id.not.in.(u1,u2)');
  });
  it('shows no count while the counts load', async () => {
    fx.countsPending = true; settings();
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Likes' })).toBeEnabled());
    expect(document.querySelectorAll('[data-count]')).toHaveLength(0); expect(screen.queryByText(/in 30 days$/)).toBeNull();
  });
  it('a failed count read hides that row\'s count only, never "None"', async () => {
    fx.countError = ['mention']; settings();
    await waitFor(() => expect(count('like')).not.toBeNull());
    expect(count('mention')).toBeNull(); expect(screen.queryByText('None in 30 days')).toBeNull();
  });
  it('reads no counts until the team list is known', async () => {
    fx.teamLoading = true; settings();
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Likes' })).toBeEnabled());
    expect(fx.countCalls).toHaveLength(0); expect(document.querySelectorAll('[data-count]')).toHaveLength(0);
  });
  it('owner and admin read the foot line with the counts sentence', async () => {
    for (const role of ['owner', 'admin']) {
      fx.role = role; const view = settings();
      expect(screen.getByText(OWNER_FOOT)).toBeInTheDocument(); view.unmount();
    }
  });
  it('an editor reads the read-only line, sees the counts, and every row is dimmed with its switch disabled', async () => {
    fx.role = 'editor'; settings();
    expect(screen.getByText(EDITOR_FOOT)).toBeInTheDocument(); expect(screen.queryByText(OWNER_FOOT)).toBeNull();
    await waitFor(() => expect(count('like')).not.toBeNull());
    for (const row of document.querySelectorAll('.be1-notification')) expect(row).toHaveAttribute('data-readonly', 'true');
    for (const sw of screen.getAllByRole('switch')) expect(sw).toBeDisabled();
    expect(css).toContain('.be1-notification[data-readonly=true],.be1-notification[data-failed=true]{opacity:.45}');
  });
  it('count type follows the signed-off size', () => {
    for (const part of ['font-size:12px', 'font-weight:600', 'color:rgba(248,250,252,.62)', 'font-variant-numeric:tabular-nums', 'white-space:nowrap']) expect(rule('.bs-count')).toContain(part);
  });
  it('failed load: rows dimmed, every switch drawn off and disabled, no counts, the retry line as the foot', async () => {
    fx.readError = true; fx.stored = { muted_types: [] }; settings();
    const retry = await screen.findByRole('button', { name: "Couldn't load these settings. Try again." });
    const switches = screen.getAllByRole('switch');
    expect(switches).toHaveLength(4);
    for (const sw of switches) { expect(sw).toBeDisabled(); expect(sw).toHaveAttribute('aria-checked', 'false'); }
    for (const row of document.querySelectorAll('.be1-notification')) expect(row).toHaveAttribute('data-failed', 'true');
    await waitFor(() => expect(fx.countCalls).toHaveLength(4));
    expect(document.querySelectorAll('[data-count]')).toHaveLength(0);
    expect(screen.queryByText(OWNER_FOOT)).toBeNull(); expect(retry).toHaveClass('be1-retry');
  });
});

describe('§3 team', () => {
  it("draws one of the app's squircle avatars per manager, the count and the role mix", () => {
    settings();
    const avatars = screen.getByTestId('bs-avatars');
    expect(Array.from(avatars.children).map(a => a.getAttribute('data-avatar'))).toEqual(['member', 'member']);
    expect(avatars.querySelectorAll('img[src]').length).toBe(0);
    expect(screen.getByText('2 people')).toBeInTheDocument();
    expect(screen.getByTestId('bs-role-mix').textContent).toBe('1 owner · 1 admin');
  });
  it('uses the profile photo when there is one', () => {
    fx.team = [member('u1', 'owner', 'Ben', 'https://example.com/b.jpg')]; settings();
    const photo = screen.getByTestId('bs-avatars').children[0].querySelector('img');
    expect(photo).not.toBeNull(); expect(photo!.getAttribute('src')).toContain('example.com/b.jpg');
    expect(screen.getByText('1 person')).toBeInTheDocument(); expect(screen.getByTestId('bs-role-mix').textContent).toBe('1 owner');
  });
  it('caps the avatars at 4 and then reads "+n"', () => {
    fx.team = [member('u1', 'owner', 'Ann'), member('u2', 'admin', 'Bob'), member('u3', 'admin', 'Cy'), member('u4', 'editor', 'Di'), member('u5', 'editor', 'Ed'), member('u6', 'editor', 'Flo')]; settings();
    const avatars = Array.from(screen.getByTestId('bs-avatars').children);
    expect(avatars.map(a => a.getAttribute('data-avatar'))).toEqual(['member', 'member', 'member', 'member', 'more']);
    expect(avatars[4].textContent).toBe('+2');
    expect(screen.getByText('6 people')).toBeInTheDocument();
    expect(screen.getByTestId('bs-role-mix').textContent).toBe('1 owner · 2 admins · 3 editors');
  });
  it('exactly four managers shows four avatars and no "+n"', () => {
    fx.team = [member('u1', 'owner', 'Ann'), member('u2', 'admin', 'Bob'), member('u3', 'editor', 'Cy'), member('u4', 'editor', 'Di')]; settings();
    expect(screen.getByTestId('bs-avatars').children).toHaveLength(4); expect(document.querySelector('[data-avatar="more"]')).toBeNull();
  });
  it('role mix names only roles with a count, in owner, admin, editor order', () => {
    expect(roleMix(['editor', 'owner', 'admin'])).toBe('1 owner · 1 admin · 1 editor');
    expect(roleMix(['editor', 'owner'])).toBe('1 owner · 1 editor'); expect(roleMix(['owner'])).toBe('1 owner'); expect(roleMix([])).toBe('');
    expect(peopleLabel(1)).toBe('1 person'); expect(peopleLabel(3)).toBe('3 people');
  });
  it('has no Invites row without pending invites', () => {
    fx.invites = [{ status: 'accepted' }, { status: 'revoked' }, { status: 'expired' }]; settings();
    expect(screen.queryByTestId('bs-invites')).toBeNull(); expect(screen.queryByText('Invites')).toBeNull();
  });
  it('pending invites get their own row that opens the team page', () => {
    fx.invites = [{ status: 'pending' }, { status: 'pending' }, { status: 'accepted' }]; settings();
    const row = screen.getByTestId('bs-invites');
    expect(within(row).getByText('Invites')).toBeInTheDocument(); expect(within(row).getByText('2 waiting to be accepted')).toBeInTheDocument();
    fireEvent.click(row); expect(screen.getByTestId('location').textContent).toBe('/business/b1/team');
  });
  it('one pending invite reads "1 waiting to be accepted"', () => {
    fx.invites = [{ status: 'pending' }]; settings();
    expect(within(screen.getByTestId('bs-invites')).getByText('1 waiting to be accepted')).toBeInTheDocument(); expect(invitesLabel(1)).toBe('1 waiting to be accepted');
  });
  it('the Managers row opens the team page and follows the signed-off sizes', () => {
    settings(); fireEvent.click(screen.getByText('Managers').closest('button')!);
    expect(screen.getByTestId('location').textContent).toBe('/business/b1/team');
    expect(rule('.be1-settings .ep-row.bs-team')).toContain('padding:11px 0');
    // Ben's ruling: the app's squircle with the 1px hairline, at the mock's 28px and -8px overlap.
    for (const part of ['width:28px', 'margin-left:-8px', 'border-radius:34%', 'box-shadow:0 0 0 2px #17171B']) expect(rule('.bs-av')).toContain(part);
    expect(rule('.bs-av-more b')).toContain('border:1px solid rgba(255,255,255,0.22)');
    expect(readFileSync(resolve(process.cwd(), 'src/components/business/editor/BusinessEditSettings.tsx'), 'utf8')).toContain('<SquircleAvatar size={28} src={member?.user_profile?.profile_photo_url} alt={memberName(member)} userId={member?.user_profile_id} hairlineRing ringWidth={1} />');
    expect(css).not.toMatch(/\.bs-av[^{]*\{[^}]*border-radius:50%/);
  });
  it('shows no avatars, count or mix while the team loads or fails', () => {
    fx.teamLoading = true; const first = settings();
    expect(screen.queryByTestId('bs-avatars')).toBeNull(); expect(screen.queryByTestId('bs-role-mix')).toBeNull(); expect(screen.queryByText(/people|person/)).toBeNull();
    first.unmount(); fx.teamLoading = false; fx.teamError = true; settings();
    expect(screen.queryByTestId('bs-avatars')).toBeNull(); expect(screen.queryByTestId('bs-role-mix')).toBeNull();
  });
});

describe('§4 delete', () => {
  const HELP = "Removes the profile with its posts, followers, likes and team. It can't be undone.";
  it('the owner sees its own group with the label and the line', () => {
    settings();
    const button = screen.getByRole('button', { name: 'Delete business' });
    expect(within(button).getByText('Delete business')).toHaveClass('be1-delete'); expect(within(button).getByText(HELP)).toBeInTheDocument();
    expect(button.closest('.ep-rows')!.previousElementSibling!.textContent).toBe('Delete');
  });
  it.each(['admin', 'editor'])('%s sees no Delete group', (role) => {
    fx.role = role; settings();
    expect(screen.queryByRole('button', { name: 'Delete business' })).toBeNull(); expect(screen.queryByText(HELP)).toBeNull();
    expect(Array.from(document.querySelectorAll('h2.ep-group')).map(h => h.textContent)).toEqual(['Verification', 'Notifications', 'Team']);
  });
  it('the confirm is the dark card with the business named, red delete first, then Cancel', () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: 'Delete business' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Fairway Coffee?' });
    expect(dialog.style.background).toBe('rgb(10, 10, 12)'); expect(dialog.style.borderRadius).toBe('22px'); expect(dialog.style.padding).toBe('20px');
    expect(dialog.style.width).toBe('calc(100% - 48px)'); expect(dialog.style.border.replace(/\s/g, '')).toBe('1pxsolidrgba(255,255,255,0.1)');
    const title = within(dialog).getByText('Delete Fairway Coffee?');
    expect(title.style.fontSize).toBe('20px'); expect(title.style.fontWeight).toBe('700');
    const body = within(dialog).getByText("This removes Fairway Coffee from clbhouz, with its posts, followers, likes and team. It can't be undone.");
    expect(body.style.fontSize).toBe('14px'); expect(body.style.marginTop).toBe('8px');
    const buttons = within(dialog).getAllByRole('button');
    expect(buttons.map(b => b.textContent)).toEqual(['Delete business', 'Cancel']);
    expect(buttons[0].style.background).toBe('rgb(255, 107, 96)'); expect(buttons[0].style.color).toBe('rgb(11, 11, 13)'); expect(buttons[0].style.height).toBe('46px'); expect(buttons[0].style.marginTop).toBe('18px'); expect(buttons[0].style.width).toBe('100%');
    expect(buttons[1].style.border.replace(/\s/g, '')).toBe('1pxsolidrgba(255,255,255,0.18)'); expect(buttons[1].style.height).toBe('46px'); expect(buttons[1].style.marginTop).toBe('12px');
    expect(readFileSync(resolve(process.cwd(), 'src/components/business/DeleteBusinessDialog.tsx'), 'utf8')).toContain('overlayClassName="bg-black/[0.55]"');
  });
  it('Cancel closes the confirm', async () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: 'Delete business' }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });
});

describe('§5 loading', () => {
  const shapes = (root: Element) => Array.from(root.querySelectorAll('.be-sk')).map(s => { const st = (s as HTMLElement).style; return [st.width, st.height, st.marginTop, st.borderRadius].join(' '); });
  it('draws the verification card, four switch rows and one team row, with no spinner', () => {
    render(<BusinessEditSettingsLoading />);
    const root = screen.getByTestId('bs-loading');
    expect(root).toHaveAttribute('aria-busy', 'true');
    expect(shapes(root.querySelector('[data-sk="verification"]')!)).toEqual(['45% 20px 0px 8px', '85% 13px 10px 8px', '40% 30px 14px 8px']);
    const rows = root.querySelectorAll('[data-sk="switches"] .ep-row');
    expect(rows).toHaveLength(4);
    for (const row of rows) expect(shapes(row)).toEqual(['40% 14px 0px 8px', '44px 26px 0px 13px']);
    expect(shapes(root.querySelector('[data-sk="team"]')!)).toEqual(['26% 13px 0px 8px', '40% 13px 0px 8px']);
    expect(root.querySelectorAll('.ep-group .be-sk')).toHaveLength(3);
    expect(root.querySelector('.animate-spin')).toBeNull(); expect(root.querySelector('svg')).toBeNull();
    expect(css).toContain('.be-sk{display:block;background:rgba(255,255,255,.06)}');
  });
  it('shows while the verification request is still being read, with no state guessed', () => {
    fx.requestLoading = true; settings();
    expect(screen.getByTestId('bs-loading')).toBeInTheDocument(); expect(screen.queryByText('Not verified yet')).toBeNull(); expect(screen.queryByRole('switch')).toBeNull();
  });
  it('the editor page hands the frame these shapes for the Settings tab while it loads', () => {
    expect(readFileSync(resolve(process.cwd(), 'src/pages/BusinessProfileEditor.tsx'), 'utf8')).toContain('return frame(<BusinessEditLoading />, <BusinessEditSettingsLoading />);');
  });
});

describe('wording rules', () => {
  it('dates', () => {
    expect(verifiedSince('2026-03-14T12:00:00Z')).toBe('March 2026'); expect(verifiedSince(null)).toBeNull(); expect(verifiedSince('nope')).toBeNull();
    const now = new Date('2026-12-14T12:00:00Z');
    expect(sentOn('2026-12-12T12:00:00Z', now)).toBe('12 December'); expect(sentOn('2025-12-12T12:00:00Z', now)).toBe('12 December 2025'); expect(sentOn(null, now)).toBeNull();
  });
  it('counts', () => {
    expect(countLabel(0)).toBe('None in 30 days'); expect(countLabel(1)).toBe('1 in 30 days'); expect(countLabel(1234)).toBe('1,234 in 30 days');
  });
  it('reason: the stored key is never shown raw', () => {
    expect(declineReason('ownership_unclear', 'note')).toBe('Your relationship to the business was unclear');
    expect(declineReason('other', 'Free text')).toBe('Free text'); expect(declineReason('unknown_key', 'Free text')).toBe('Free text');
    expect(declineReason('unknown_key', null)).toBeNull(); expect(declineReason(null, '  ')).toBeNull();
  });
});
