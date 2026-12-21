import { readFileSync } from 'node:fs';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/* Ben, 21 Dec 2026: "Accept invite" in the team invite email led to the public
   homepage and the invite was dropped. A recipient with no account must see who
   invited them to which business and how to join, the invite must survive until
   they have an account, and a signed-in recipient lands on the accept action. */
const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: mocks.invoke },
    from: () => ({ select: () => ({ in: () => Promise.resolve({ data: [], error: null }) }) }),
  },
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

import BusinessInviteLanding from '@/pages/gate/BusinessInviteLanding';
import {
  acceptRoute, isInviteAcceptPath, markOffered, rememberedInviteToken, rememberInviteToken, resumeStep, tokenFromSearch,
} from '@/features/business-invite/inviteJourney';

const read = (p: string) => readFileSync(p, 'utf8');
const code = (s: string) => s.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const TOKEN = 'a1b2c3d4-0000-4000-8000-123456789abc';
const base = { pathname: '/', search: '', loading: false, isMember: true, onboarded: true, busyPath: false, remembered: null as string | null };

function landing(search: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/business/invite/accept${search}`]}><BusinessInviteLanding /></MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => { localStorage.clear(); mocks.invoke.mockReset(); });

describe('what happens to the invite link', () => {
  it('on the web the invite link gets its own page before the download homepage is considered', () => {
    const app = read('src/App.tsx');
    const invite = app.indexOf("if (webEnvStatus === 'web' && isInviteAcceptPath(location.pathname))");
    const gate = app.indexOf("if (webEnvStatus === 'web' && !isGateExemptPath(location.pathname))");
    expect(invite).toBeGreaterThan(-1);
    expect(invite).toBeLessThan(gate);
    expect(isInviteAcceptPath('/business/invite/accept')).toBe(true);
    expect(isInviteAcceptPath('/business/invite')).toBe(false);
  });

  it('a link opened with nobody signed in is remembered, not dropped', () => {
    const step = resumeStep({ ...base, pathname: '/business/invite/accept', search: `?token=${TOKEN}`, isMember: false });
    expect(step).toEqual({ kind: 'remember', token: TOKEN });
  });

  it('a new member still setting up keeps the invite too', () => {
    const step = resumeStep({ ...base, pathname: '/business/invite/accept', search: `?token=${TOKEN}`, onboarded: false });
    expect(step).toEqual({ kind: 'remember', token: TOKEN });
  });

  it('a signed-in, set-up member with a remembered invite is taken to the accept screen', () => {
    rememberInviteToken(TOKEN);
    expect(resumeStep({ ...base, remembered: rememberedInviteToken() })).toEqual({ kind: 'open', token: TOKEN });
    expect(acceptRoute(TOKEN)).toBe(`/business/invite/accept?token=${TOKEN}`);
  });

  it('a signed-in member with nothing remembered asks the server for invites sent to them', () => {
    expect(resumeStep(base)).toEqual({ kind: 'ask' });
  });

  it('never interrupts sign-in or setup screens, and never re-opens an invite already shown', () => {
    expect(resumeStep({ ...base, busyPath: true })).toEqual({ kind: 'wait' });
    markOffered(TOKEN);
    expect(resumeStep({ ...base, remembered: TOKEN })).toEqual({ kind: 'ask' });
  });

  it('a member already on the accept screen is left there', () => {
    expect(resumeStep({ ...base, pathname: '/business/invite/accept', search: `?token=${TOKEN}` })).toEqual({ kind: 'arrived', token: TOKEN });
  });

  it('refuses a token that is not a plain token', () => {
    expect(tokenFromSearch('?token=<script>')).toBeNull();
    expect(tokenFromSearch('')).toBeNull();
  });

  it('never accepts on its own: the resume step only navigates', () => {
    const resume = code(read('src/features/business-invite/BusinessInviteResume.tsx'));
    expect(resume).not.toMatch(/accept_business_invite|useAcceptInvite|\.rpc\(/);
  });
});

describe('the page a recipient without the app sees', () => {
  it('names the business and the inviter and gives the three steps', async () => {
    mocks.invoke.mockResolvedValue({ data: { found: true, state: 'open', business_name: 'Royal Test Golf Club', inviter_name: 'Sam Example', role: 'editor' }, error: null });
    const { container } = landing(`?token=${TOKEN}`);
    await waitFor(() => expect(container.querySelector('[data-invite-head]')).not.toBeNull());
    const head = container.querySelector('[data-invite-head]')!.textContent!;
    expect(head).toContain('Royal Test Golf Club');
    expect(head).toContain('Sam Example');
    expect(container.querySelectorAll('[data-invite-steps] li')).toHaveLength(3);
    expect(screen.getAllByRole('link').filter((a) => /apps\.apple\.com|play\.google\.com/.test(a.getAttribute('href') || ''))).toHaveLength(2);
    expect(mocks.invoke).toHaveBeenCalledWith('business-invite-context', { body: { token: TOKEN } });
  });

  it('still says what to do when the invite cannot be read', async () => {
    mocks.invoke.mockResolvedValue({ data: null, error: new Error('down') });
    const { container } = landing(`?token=${TOKEN}`);
    await waitFor(() => expect(container.querySelector('[data-invite-head]')).not.toBeNull());
    expect(container.querySelectorAll('[data-invite-steps] li')).toHaveLength(3);
  });

  it('gives no steps for an invite that is used, expired or unknown', async () => {
    mocks.invoke.mockResolvedValue({ data: { found: true, state: 'expired', business_name: 'Royal Test Golf Club', inviter_name: 'Sam Example', role: 'editor' }, error: null });
    const { container } = landing(`?token=${TOKEN}`);
    await waitFor(() => expect(container.querySelector('[data-invite-head]')).not.toBeNull());
    expect(container.querySelector('[data-invite-steps]')).toBeNull();
    expect(container.querySelector('[data-invite-head]')!.textContent).not.toContain('Sam Example');
  });
});

describe('the two server reads', () => {
  const view = code(read('supabase/functions/_shared/businessInviteView.ts'));
  const context = code(read('supabase/functions/business-invite-context/index.ts'));
  const pending = code(read('supabase/functions/business-invite-pending/index.ts'));

  it('what a recipient is shown never includes an email address', () => {
    expect(view).not.toMatch(/invitee_email|\.email\b/);
    expect(context).not.toMatch(/invitee_email|\.email\b/);
  });

  it('the public read accepts only a token and changes nothing', () => {
    expect(context).toContain("z.object({ token: z.string().min(8).max(200)");
    expect(context).not.toMatch(/\.(insert|update|upsert|delete|rpc)\(/);
  });

  it('the waiting-invites read takes the member from the verified session, never from the request', () => {
    expect(pending).toContain('await resolveCaller(req)');
    expect(pending).not.toMatch(/req\.(json|text|formData)|searchParams/);
    expect(pending.indexOf('if (!caller) return')).toBeLessThan(pending.indexOf('createClient(url, service'));
    expect(pending).toContain("if (caller.isAnonymous) return json({ invites: [] })");
  });

  it('matches by address only for a confirmed address and an invite that names nobody else', () => {
    expect(pending).toContain('email_confirmed_at');
    expect(pending).toContain(".is('invitee_user_id', null).ilike('invitee_email', exactLike(email))");
    expect(pending).toContain(".eq('status', 'pending')");
    expect(pending).toContain(".gt('expires_at', nowIso)");
    expect(pending).not.toMatch(/\.(insert|update|upsert|delete|rpc)\(/);
  });
});

describe('the invite email and the invite screen', () => {
  it('the email no longer promises that the button accepts the invite', () => {
    const email = read('supabase/functions/send-business-invite/index.ts');
    expect(email).not.toContain('Tap the button below to accept and join the team.');
    expect(email).not.toContain('>Accept invite</a>');
  });

  it('a part-typed email address shows a line instead of an empty screen', () => {
    const page = read('src/pages/BusinessInvitePage.tsx');
    expect(page).toContain("showSearchCard && !isEmail && !proOnly && results.length === 0 && query.trim().indexOf('@') > 0");
    expect(page).toContain('data-email-keep-typing');
  });
});
