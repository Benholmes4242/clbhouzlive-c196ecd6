/** Brief 163c: public confirmation and deliberate POST; seven new cases. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isGateExemptPath } from '@/pages/gate/gateRoutes';
import StopInvitesPage from '@/pages/public/StopInvitesPage';
import { inviteEmail } from '../../supabase/functions/send-member-invite/inviteEmail';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ SUPABASE_URL: 'https://example.test', supabase: {} }));

const token = '123e4567-e89b-42d3-a456-426614174000';
const source = (path: string) => readFileSync(path, 'utf8');
const request = vi.fn();
function open(query = `?t=${token}`) {
  vi.stubGlobal('fetch', request);
  return render(<MemoryRouter initialEntries={[`/stop-invites${query}`]}><Routes><Route path="/stop-invites" element={<StopInvitesPage />} /></Routes></MemoryRouter>);
}
afterEach(() => { cleanup(); request.mockReset(); vi.unstubAllGlobals(); });

describe('Brief 163c', () => {
  it('confirm with a valid token makes no request on load', () => {
    open();
    expect(screen.getByRole('heading', { name: 'Stop invites from clbhouz members?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop invites', exact: true })).toBeEnabled();
    expect(request).not.toHaveBeenCalled();
  });

  it('tap POSTs the JSON accept contract then shows Done on ok true', async () => {
    let finish!: (value: unknown) => void;
    request.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Stop invites', exact: true }));
    expect(screen.getByRole('button', { name: 'Stopping', exact: true })).toBeDisabled();
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(`https://example.test/functions/v1/invite-optout?t=${encodeURIComponent(token)}`, {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click',
    });
    finish({ status: 200, json: async () => ({ ok: true }) });
    expect(await screen.findByRole('heading', { name: 'Done', exact: true })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('ok false expires and missing or invalid tokens never fetch', async () => {
    request.mockResolvedValue({ status: 200, json: async () => ({ ok: false }) });
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Stop invites', exact: true }));
    expect(await screen.findByRole('heading', { name: 'That link has expired' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    cleanup(); request.mockClear();
    for (const query of ['', '?t=not-a-uuid']) {
      open(query);
      expect(screen.getByRole('heading', { name: 'That link has expired' })).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(request).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it('network failure or non-200 preserves confirmation with red alert and retry', async () => {
    for (const response of [() => Promise.reject(new Error('private server text')), () => Promise.resolve({ status: 503 })]) {
      request.mockImplementation(response);
      const view = open();
      fireEvent.click(screen.getByRole('button', { name: 'Stop invites', exact: true }));
      expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't do that. Check your connection and try again.");
      expect(screen.getByRole('button', { name: 'Try again', exact: true })).toBeEnabled();
      expect(view.container.querySelector('.stop-invites-failure svg')).toHaveAttribute('width', '16');
      expect(view.container.querySelector('style')?.textContent).toContain('color:#F0616D');
      expect(screen.queryByText('private server text')).not.toBeInTheDocument();
      request.mockResolvedValue({ status: 200, json: async () => ({ ok: true }) });
      fireEvent.click(screen.getByRole('button', { name: 'Try again', exact: true }));
      await waitFor(() => expect(screen.getByRole('heading', { name: 'Done', exact: true })).toBeInTheDocument());
      cleanup();
    }
  });

  it('exact public route renders without session or chrome and is wired in every exemption', () => {
    expect(isGateExemptPath('/stop-invites')).toBe(true);
    expect(isGateExemptPath('/stop-invites-other')).toBe(false);
    expect(isGateExemptPath('/stop-invites/child')).toBe(false);
    const view = open();
    expect(view.container.querySelector('[data-stop-invites-page]')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    const app = source('src/App.tsx');
    expect(app).toContain('<Route path="/stop-invites"');
    expect(app.slice(app.indexOf('const AppShellOnly:'), app.indexOf('// Brief 93'))).toContain("pathname === '/stop-invites'");
    for (const path of ['src/components/maintenance/MaintenanceGate.tsx', 'src/features/onboarding/OnboardingGuard.tsx', 'src/features/guest/guestRoutes.tsx', 'src/features/guest/guestSession.ts']) {
      expect(source(path)).toContain("'/stop-invites'");
    }
    const page = source('src/pages/public/StopInvitesPage.tsx');
    expect(page).not.toMatch(/useProfileData|useAuth|\.auth\.|getSession|from\(/);
    expect(request).not.toHaveBeenCalled();
  });

  it('email visible links use pageUrl while one-click headers retain function URL', () => {
    const functionUrl = `https://example.test/functions/v1/invite-optout?t=${token}`;
    const pageUrl = `https://clbhouz.co.uk/stop-invites?t=${token}`;
    const record = { inviter_first_name: 'Ben', contact: 'friend@example.test', message: 'Join me', share_url: 'https://clbhouz.co.uk/i/example' };
    const email = inviteEmail(record, false, functionUrl, pageUrl);
    expect(email.html).toContain(`href="${pageUrl}">Stop them`);
    expect(email.text).toContain(`Stop them: ${pageUrl}`);
    expect(email.headers['List-Unsubscribe']).toBe(`<${functionUrl}>`);
    expect(email.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
    expect(inviteEmail(record, false, functionUrl).text).toContain(`Stop them: ${functionUrl}`);
  });

  it('GET source redirects with 302 and no RPC; POST keeps one RPC and ignores body', () => {
    const handler = source('supabase/functions/invite-optout/index.ts');
    const get = handler.slice(handler.indexOf("if (req.method === 'GET')"), handler.indexOf("if (req.method === 'POST')"));
    expect(get).toContain('new Response(null, { status: 302');
    expect(get).toContain('https://clbhouz.co.uk/stop-invites');
    expect(get).toContain('encodeURIComponent(parsed.data)');
    expect(get).not.toMatch(/\.rpc\s*\(/);
    expect(handler.match(/\.rpc\(/g)).toHaveLength(1);
    expect(handler).toContain("req.headers.get('Accept')?.includes('application/json')");
    expect(handler).toContain('JSON.stringify({ ok })');
    expect(handler).not.toMatch(/req\.(json|text|formData|arrayBuffer|body)\b/);
  });
});
