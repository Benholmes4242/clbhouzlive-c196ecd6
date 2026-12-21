/** Brief 169 — Settings redesign (mock169_settings.html, frames 1–31). */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { globSync } from 'glob';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { WhsConnection } from '@/lib/whs/types';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({
  connection: null as unknown, invite: vi.fn(), logout: vi.fn(async () => {}), setWarning: vi.fn(), warning: false, owned: [] as string[],
  rpc: vi.fn(async (_n: string, _a?: unknown): Promise<{ data: unknown; error: unknown }> => ({ data: null, error: null })),
  invoke: vi.fn(async (_n: string, _a?: unknown): Promise<{ data: unknown; error: unknown }> => ({ data: null, error: null })),
  blocks: [] as { blocked_id: string; created_at: string }[], update: vi.fn(),
  articles: [
    { id: 'a1', category: 'Account', question: 'How do I sign in?', answer: 'Use your email.' },
    { id: 'a2', category: 'Account', question: 'How do I change my username?', answer: 'Open Edit profile.' },
    { id: 'h1', category: 'Handicap', question: 'Who can see my handicap?', answer: 'You choose.' },
  ],
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me', email: 'benjamin@clbhouz.co.uk' }, loading: false }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'me', username: 'ben', is_public: true, eg_handicap_index: 1.9, handicap_visibility: 'public', leaderboard_visibility: 'public', top100_visibility: 'public', auto_post_rounds: true }, loading: false, error: null }) }));
vi.mock('@/hooks/useMyBusinesses', () => ({ useHasBusinesses: () => ({ hasBusinesses: true, count: 2, isLoading: false }) }));
vi.mock('@/hooks/useMyRequests', async importOriginal => ({ ...await importOriginal<typeof import('@/hooks/useMyRequests')>(), useMyRequestsList: () => ({ data: [], isLoading: false, isError: false, error: null }) }));
vi.mock('@/hooks/useInviteSheet', () => ({ useInviteSheet: () => ({ openInviteSheet: h.invite }) }));
vi.mock('@/hooks/useDeleteAccount', () => ({ useDeleteAccount: () => ({ showDeleteConfirm: false, setShowDeleteConfirm: vi.fn(), showBusinessWarning: h.warning, setShowBusinessWarning: h.setWarning, ownedBusinessNames: h.owned, deleteConfirmText: '', setDeleteConfirmText: vi.fn(), isDeleting: false, initiateDelete: vi.fn(), confirmDelete: vi.fn() }) }));
vi.mock('@/hooks/useLogout', () => ({ useLogout: () => ({ logout: h.logout }) }));
vi.mock('@/hooks/usePushNotifications', () => ({ usePushNotifications: () => ({ state: 'enabled', isLoading: false, enable: vi.fn(), disable: vi.fn() }) }));
vi.mock('@/lib/whs/hooks', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/hooks')>(), useWhsConnection: () => ({ data: h.connection, isFetched: true, isError: false }) }));
vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ verified: false, pending: false, declined: false, kind: null, tour: null, tourCode: null, club: null, body: null, reviewReason: null, request: null, isLoading: false, unknown: false }) }));
vi.mock('@/hooks/profile/useMemberRoundTotal', () => ({ useMemberRoundTotal: () => ({ total: 260, state: 'ok' }) }));
vi.mock('@/hooks/profile/useMemberFirstRoundYear', () => ({ useMemberFirstRoundYear: () => ({ year: 2018, state: 'ok' }) }));
vi.mock('@/components/settings/useSettingsBlockedCount', () => ({ useSettingsBlockedCount: () => 0 }));
vi.mock('@/hooks/useHelpArticles', () => ({ useHelpArticles: () => ({ data: { all: h.articles, grouped: { Account: h.articles.slice(0, 2), Handicap: h.articles.slice(2) } }, isLoading: false, isError: false, refetch: vi.fn() }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/lib/getScrollParent', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/getScrollParent')>(), scrollPageToTop: vi.fn() }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: (name: string, args?: unknown) => h.rpc(name, args),
  functions: { invoke: (name: string, args?: unknown) => h.invoke(name, args) },
  auth: { updateUser: vi.fn(async () => ({ error: null })), verifyOtp: vi.fn(async () => ({ error: null })) },
  from: (table: string) => {
    const chain = {
      select: () => chain, eq: () => chain, in: () => chain, order: () => chain, limit: () => chain, delete: () => chain,
      update: (p: unknown) => { h.update(p); return chain; },
      maybeSingle: async () => ({ data: null, error: null }),
      single: async () => ({ data: { show_tour_results: true }, error: null }),
      then: (resolve: (v: unknown) => unknown) => Promise.resolve({ data: table === 'user_blocks' ? h.blocks : [{ id: 'me' }], count: 0, error: null }).then(resolve),
    };
    return chain;
  },
} }));

import { SettingsTabContent } from '@/components/settings/SettingsTabContent';
import { visibilityLabel } from '@/components/settings/privacySummary';
import { WagrLinkSheet } from '@/features/amateur-ranking/WagrLinkSheet';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import ContactPage from '@/pages/manage/ContactPage';
import HelpPage from '@/pages/manage/HelpPage';
import BlockedPage from '@/pages/manage/BlockedPage';
import EmailPage from '@/pages/manage/EmailPage';

const CSS = readFileSync('src/components/settings/settings-169.css', 'utf8');
const CONNECTION = { id: 'c', provider: 'england_golf', passport_id: 1, membership_number: '1', last_synced_at: '2026-12-12T10:00:00Z', last_sync_status: 'ok', last_sync_error: null, consecutive_failures: 0, initial_sync_complete: true, created_at: '2018-01-01' } as unknown as WhsConnection;
let qc: QueryClient;
function Location() { const l = useLocation(); return <output data-testid="location">{l.pathname}{l.search}</output>; }
function Wrap({ children, path = '/' }: { children: React.ReactNode; path?: string }) { return <QueryClientProvider client={qc}><MemoryRouter initialEntries={[path]}>{children}<Location /></MemoryRouter></QueryClientProvider>; }
const settings = () => render(<Wrap><div className="ep-shell"><SettingsTabContent /></div></Wrap>);
const location = () => screen.getByTestId('location').textContent;
function withCss() { const style = document.createElement('style'); style.textContent = CSS.replace(/\/\*[\s\S]*?\*\//g, ''); document.head.appendChild(style); return () => style.remove(); }

beforeEach(() => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  vi.clearAllMocks(); h.connection = null; h.warning = false; h.owned = []; h.blocks = [];
  h.rpc.mockImplementation(async (name: string) => name === 'create_support_ticket' ? { data: 'ticket-1', error: null } : name === 'my_rounds_export_summary' ? { data: { rounds: 260, holes: 4293, courses: 39 }, error: null } : { data: [], error: null });
  h.invoke.mockImplementation(async () => ({ data: { name: 'Oliver Holmes', country: 'England', rank: 1204, isPro: false, slug: 'oliver-holmes-48213', playerId: 48213 }, error: null }));
});
afterEach(() => { cleanup(); qc.clear(); vi.useRealTimers(); });

describe('Brief 169 (1) Settings body and section labels', () => {
  it('the Settings body carries data-ep-settings', () => {
    const { container } = settings();
    expect(container.querySelector('.ep-settings')).toHaveAttribute('data-ep-settings');
  });
  it('every section label computes to ink rgb(248, 250, 252)', () => {
    const drop = withCss(); h.connection = CONNECTION;
    const { container } = settings();
    const labels = [...container.querySelectorAll('.ep-group')];
    expect(labels.map(n => n.textContent)).toEqual(['Your handicap', 'Privacy', 'Notifications', 'Account', 'Your data', 'Friends', 'Help']);
    for (const label of labels) expect(getComputedStyle(label).color).toBe('rgb(248, 250, 252)');
    drop();
  });
  it('the rules are scoped, row labels are 100px and no existing editor rule is redefined', () => {
    const rules = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules).toContain('.s9[data-ep-settings] .ep-row .ep-row-label{width:100px');
    for (const m of rules.matchAll(/(^|\})\s*([^{}]+)\{/g)) for (const sel of m[2].split(',')) expect(sel.trim()).not.toMatch(/^\.(ep-row|ep-rows|ep-opt|ep-group)\b/);
    expect(readFileSync('src/features/edit-profile/edit-profile-167.css', 'utf8')).toContain('.ep-body[data-ep-profile] .ep7-l{width:86px');
  });
  it('the loading state is four static blocks, no spinner', () => {
    expect(readFileSync('src/components/settings/SettingsTabContent.tsx', 'utf8')).not.toContain('SettingsSkeleton');
    expect(CSS).not.toMatch(/animation/);
  });
});

describe('Brief 169 (2) Friends only', () => {
  it('visibilityLabel says Friends only', () => { expect(visibilityLabel('friends')).toBe('Friends only'); expect(visibilityLabel('public')).toBe('Everyone'); expect(visibilityLabel('private')).toBe('Only me'); });
  it.each([['Profile', 2], ['Leaderboards', 3], ['Courses', 3]] as const)('the %s sheet offers Friends only among %s choices', (title, count) => {
    settings(); fireEvent.click(screen.getByRole('button', { name: `${title} Everyone` }));
    const radios = within(screen.getByRole('dialog', { name: title })).getAllByRole('radio');
    expect(radios).toHaveLength(count);
    expect(radios.map(r => r.querySelector('.ep7-o-lb')?.firstChild?.textContent)).toEqual(['Everyone', 'Friends only', 'Only me'].slice(0, count));
    for (const r of radios) { expect(r.querySelector('.ep7-o-ic svg')).not.toBeNull(); expect(r.querySelector('.ep7-rad')).not.toBeNull(); }
  });
});

describe('Brief 169 (3) handicap card', () => {
  it('connected: the three figure labels', () => {
    h.connection = CONNECTION; settings();
    const card = screen.getByTestId('st2-handicap-card');
    expect([...card.querySelectorAll('.st2-figure > span')].map(n => n.textContent)).toEqual(['Index', 'Rounds', 'First round']);
    expect([...card.querySelectorAll('.st2-figure b')].map(n => n.textContent)).toEqual(['1.9', '260', '2018']);
  });
  it('not connected: a white Connect your handicap, never amber', () => {
    const drop = withCss(); settings();
    const button = screen.getByRole('button', { name: 'Connect your handicap' });
    const style = getComputedStyle(button);
    expect(style.backgroundColor).toBe('rgb(248, 250, 252)'); expect(style.color).toBe('rgb(10, 10, 12)'); expect(style.height).toBe('44px');
    expect(screen.getByTestId('st2-handicap-card').querySelector('.st2-figures')).toBeNull();
    drop();
  });
  it('the WAGR card button is glass, not white', async () => {
    const drop = withCss(); settings();
    const button = await screen.findByRole('button', { name: 'Link your WAGR profile' });
    expect(button).toHaveClass('s9-glass'); expect(getComputedStyle(button).backgroundColor).toBe('rgba(255, 255, 255, 0.07)');
    drop();
  });
});

describe('Brief 169 (4) Friends', () => {
  it('Invite friends opens the invite sheet from settings', () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: 'Invite friends' }));
    expect(h.invite).toHaveBeenCalledExactlyOnceWith('settings'); expect(screen.queryByText('Share your link')).toBeNull();
  });
});

describe('Brief 169 (5) sign out', () => {
  it('opens a BizcSheet with data-ep167, no AlertDialog, and Sign out calls logout', async () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: /^Sign out$/ }));
    const sheet = screen.getByRole('dialog', { name: 'Sign out?' });
    expect(sheet).toHaveClass('bizc-sheet'); expect(sheet).toHaveAttribute('data-ep167'); expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(sheet).toHaveTextContent("You'll need your email, Apple or Google to get back in."); expect(sheet.querySelector('.bizc-sheet-done')).toBeNull();
    expect(h.logout).not.toHaveBeenCalled();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Sign out' }));
    expect(within(sheet).getByRole('button', { name: 'Signing out…' })).toBeDisabled();
    await waitFor(() => expect(h.logout).toHaveBeenCalledTimes(1));
  });
  it('Cancel closes without signing out', () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: /^Sign out$/ }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull(); expect(h.logout).not.toHaveBeenCalled();
  });
  it('the source no longer imports AlertDialog', () => { expect(readFileSync('src/components/settings/SettingsTabContent.tsx', 'utf8')).not.toContain('AlertDialog'); });
});

describe('Brief 169 (6) business warning', () => {
  beforeEach(() => { h.warning = true; h.owned = ['Sundridge Park Golf Club', 'clbhouz']; });
  it('is a BizcSheet titled Transfer your businesses first that lists the owned names', () => {
    settings(); const sheet = screen.getByRole('dialog', { name: 'Transfer your businesses first' });
    expect(sheet).toHaveAttribute('data-ep167'); expect(screen.queryByRole('alertdialog')).toBeNull();
    expect([...within(sheet).getByTestId('s9-owned-businesses').children].map(n => n.textContent)).toEqual(['Sundridge Park Golf Club', 'clbhouz']);
    expect(sheet).toHaveTextContent('You own these business profiles. Hand each one to another team member, then you can delete your account.');
  });
  it('Manage businesses goes to /businesses/manage and closes the sheet', () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: 'Manage businesses' }));
    expect(location()).toBe('/businesses/manage'); expect(h.setWarning).toHaveBeenCalledWith(false);
  });
  it('Not now only closes', () => {
    settings(); fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(h.setWarning).toHaveBeenCalledWith(false); expect(location()).toBe('/');
  });
});

describe('Brief 169 (7) WAGR sheet', () => {
  const mount = (open = true) => render(<QueryClientProvider client={qc}><WagrLinkSheet userId="me" open={open} onClose={vi.fn()} /></QueryClientProvider>);
  it('Send is disabled until a profile is found, then shows the found tile', async () => {
    vi.useFakeTimers(); mount();
    const send = () => screen.getByRole('button', { name: 'Send for checking' });
    expect(send()).toBeDisabled(); expect(screen.getByRole('textbox', { name: 'Your WAGR profile' })).toHaveAttribute('placeholder', 'wagr.com/player/your-name-12345');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'wagr.com/player/oliver-holmes-48213' } });
    expect(send()).toBeDisabled();
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(send()).toBeEnabled();
    expect(screen.getByTestId('wagr-found')).toHaveTextContent('Oliver Holmes'); expect(screen.getByTestId('wagr-found')).toHaveTextContent('England · world amateur rank 1,204');
    expect(screen.getByTestId('wagr-found').querySelector('.pro-label')).toHaveAttribute('data-kind', 'am');
  });
  it('a link that is not a WAGR profile shows the red note and keeps Send disabled', async () => {
    vi.useFakeTimers(); mount();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'wagr.com/rankings' } });
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    const note = screen.getByRole('alert');
    expect(note).toHaveTextContent("That isn't a WAGR profile link. Open your own profile on wagr.com and copy its address."); expect(note).toHaveAttribute('data-kind', 'bad'); expect(note.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Send for checking' })).toBeDisabled(); expect(h.invoke).not.toHaveBeenCalled();
  });
  it('lifts by the visualViewport difference on resize and removes its listeners on close', () => {
    const listeners = new Map<string, () => void>();
    const vv = { height: window.innerHeight, offsetTop: 0, addEventListener: vi.fn((type: string, fn: () => void) => { listeners.set(type, fn); }), removeEventListener: vi.fn() };
    const previous = Object.getOwnPropertyDescriptor(window, 'visualViewport');
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: vv });
    try {
      const view = mount();
      const sheet = screen.getByTestId('wagr-link-sheet');
      expect(sheet).toHaveAttribute('data-ep167'); expect(sheet.style.bottom).toBe('0px');
      expect([...listeners.keys()].sort()).toEqual(['resize', 'scroll']);
      vv.height = window.innerHeight - 292; act(() => listeners.get('resize')!());
      expect(sheet.style.bottom).toBe('292px');
      vv.offsetTop = 40; act(() => listeners.get('scroll')!());
      expect(sheet.style.bottom).toBe('252px');
      vv.height = window.innerHeight + 50; vv.offsetTop = 0; act(() => listeners.get('resize')!());
      expect(sheet.style.bottom).toBe('0px');
      view.rerender(<QueryClientProvider client={qc}><WagrLinkSheet userId="me" open={false} onClose={vi.fn()} /></QueryClientProvider>);
      expect(vv.removeEventListener).toHaveBeenCalledWith('resize', listeners.get('resize')); expect(vv.removeEventListener).toHaveBeenCalledWith('scroll', listeners.get('scroll'));
    } finally { if (previous) Object.defineProperty(window, 'visualViewport', previous); else delete (window as unknown as { visualViewport?: unknown }).visualViewport; }
  });
});

describe('Brief 169 (8) Contact', () => {
  const mount = () => render(<Wrap path="/manage/contact"><ContactPage /></Wrap>);
  it('offers exactly the five topics and the button reads Send', () => {
    mount();
    expect(within(screen.getByRole('group', { name: "What it's about" })).getAllByRole('button').map(b => b.textContent)).toEqual(['Bug', 'Account', 'Handicap', 'Report a problem', 'Other']);
    const send = screen.getByRole('button', { name: 'Send' }); expect(send).toBeDisabled(); expect(screen.queryByRole('button', { name: 'Send request' })).toBeNull();
    fireEvent.change(screen.getByPlaceholderText('Short summary'), { target: { value: 'Sync' } }); expect(send).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText('What happened? Include steps, device and anything else that helps us see it.'), { target: { value: 'Stuck' } }); expect(send).toBeEnabled();
  });
  it('the sent state shows Request sent and Go to your requests', async () => {
    mount();
    fireEvent.change(screen.getByPlaceholderText('Short summary'), { target: { value: 'Sync' } });
    fireEvent.change(screen.getByPlaceholderText(/What happened/), { target: { value: 'Stuck' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('Request sent')).toBeInTheDocument();
    expect(screen.getByText("We'll reply in your requests and let you know when we do.")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send another' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to your requests' })); expect(location()).toBe('/manage/requests');
  });
  it('Handicap reads the same on Your requests and the thread', () => {
    for (const file of ['src/pages/manage/MyRequestsPage.tsx', 'src/pages/manage/SupportThreadPage.tsx', 'src/pages/manage/ContactPage.tsx']) { const src = readFileSync(file, 'utf8'); expect(src).not.toContain('Handicap / WHS'); expect(src).toMatch(/handicap'?[:,] (label: )?'Handicap'/); }
  });
});

describe('Brief 169 (9) Help centre', () => {
  const mount = () => render(<Wrap path="/manage/help"><HelpPage /></Wrap>);
  it('keeps only one article open at a time', () => {
    mount(); expect(screen.queryAllByTestId('s9-answer')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'How do I sign in?' }));
    expect(screen.getAllByTestId('s9-answer').map(n => n.textContent)).toEqual(['Use your email.']);
    fireEvent.click(screen.getByRole('button', { name: 'Who can see my handicap?' }));
    expect(screen.getAllByTestId('s9-answer').map(n => n.textContent)).toEqual(['You choose.']);
    expect(screen.getByRole('button', { name: 'How do I sign in?' })).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Who can see my handicap?' })); expect(screen.queryAllByTestId('s9-answer')).toHaveLength(0);
  });
  it("shows Can't find it? with a link to /manage/contact", () => {
    mount(); const foot = screen.getByTestId('s9-help-foot'); expect(foot.textContent).toBe("Can't find it? Contact us");
    fireEvent.click(within(foot).getByRole('button', { name: 'Contact us' })); expect(location()).toBe('/manage/contact');
    expect(screen.getByPlaceholderText('Search help')).toBeInTheDocument();
  });
});

describe('Brief 169 (10) Blocked', () => {
  it('the empty state reads No one blocked', async () => {
    render(<Wrap><BlockedPage /></Wrap>);
    const empty = await screen.findByTestId('s9-blocked-empty');
    expect(empty.querySelector('b')?.textContent).toBe('No one blocked'); expect(empty.querySelector('span')?.textContent).toBe('Golfers you block will show here.');
  });
  it('a blocked golfer has the blocked date and Unblock', async () => {
    h.blocks = [{ blocked_id: 'tom', created_at: '2026-11-02T10:00:00Z' }];
    render(<Wrap><BlockedPage /></Wrap>);
    expect(await screen.findByRole('button', { name: 'Unblock' })).toBeInTheDocument(); expect(screen.getByText('blocked 2 Nov')).toBeInTheDocument();
  });
});

describe('Brief 169 (11) sheet look', () => {
  it('every BizcSheet opened from Settings carries data-ep167', async () => {
    h.connection = CONNECTION; settings();
    for (const title of ['Profile', 'Leaderboards', 'Courses']) {
      fireEvent.click(screen.getByRole('button', { name: `${title} Everyone` }));
      expect(screen.getByRole('dialog', { name: title })).toHaveAttribute('data-ep167');
      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Done' })); expect(screen.queryByRole('dialog')).toBeNull();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Rounds Download all 260' }));
    const rounds = screen.getByRole('dialog', { name: 'Your rounds' }); expect(rounds).toHaveAttribute('data-ep167');
    await waitFor(() => expect(screen.getByTestId('st5-holes')).toHaveTextContent('4,293'));
    expect(within(rounds).getByRole('button', { name: 'Email it to me' })).toHaveClass('ep7-wbtn');
    fireEvent.click(within(rounds).getByRole('button', { name: 'Done' }));
    fireEvent.click(screen.getByRole('button', { name: /^Sign out$/ })); expect(screen.getByRole('dialog', { name: 'Sign out?' })).toHaveAttribute('data-ep167');
  });
  it('every BizcSheet in the Settings sources passes appearance="ep167"', () => {
    for (const file of ['src/components/settings/SettingsTabContent.tsx', 'src/components/settings/SettingsPrivacyCard.tsx', 'src/components/settings/SettingsYourData.tsx']) {
      const opens = [...readFileSync(file, 'utf8').matchAll(/<BizcSheet\b[^>]*>/g)].map(m => m[0]);
      expect(opens.length).toBeGreaterThan(0); for (const tag of opens) expect(tag).toContain('appearance="ep167"');
    }
  });
  it('a business-editor BizcSheet does not', () => {
    render(<BizcSheet title="Opening hours" testId="biz-sheet" onDone={() => {}}><div /></BizcSheet>);
    expect(screen.getByTestId('biz-sheet')).not.toHaveAttribute('data-ep167'); expect(screen.getByTestId('biz-sheet').querySelector('.ep7-sbody')).toBeNull();
    const editor = globSync('src/components/business/editor/**/*.tsx'); expect(editor.length).toBeGreaterThan(0);
    for (const file of editor) expect(readFileSync(file, 'utf8')).not.toContain('appearance="ep167"');
  });
});

describe('Brief 169 (12) Email', () => {
  it('the button reads Send a code and waits for a valid address', () => {
    render(<Wrap><EmailPage /></Wrap>);
    const send = screen.getByRole('button', { name: 'Send a code' }); expect(send).toBeDisabled(); expect(screen.queryByRole('button', { name: 'Send verification code' })).toBeNull();
    expect(screen.getByTestId('s9-current-email')).toHaveTextContent('be••••••@clbhouz.co.uk');
    fireEvent.change(screen.getByPlaceholderText('your@email.com'), { target: { value: 'ben@holmesgolf' } }); expect(send).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText('your@email.com'), { target: { value: 'ben@holmesgolf.co.uk' } }); expect(send).toBeEnabled();
    expect(screen.getByText("We'll send a six-digit code to your new address. Your email only changes once you enter it.")).toBeInTheDocument();
  });
  it('a disabled primary button fades to 40%, never a grey fill', () => {
    const rules = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules).toContain('.ep7-wbtn.s9-btn:disabled,.ep7-wbtn.s9-btn[data-off=true]{opacity:.4');
    for (const file of ['EmailPage', 'ContactPage']) expect(readFileSync(`src/pages/manage/${file}.tsx`, 'utf8')).not.toContain('rgba(255,255,255,0.14)');
  });
});
