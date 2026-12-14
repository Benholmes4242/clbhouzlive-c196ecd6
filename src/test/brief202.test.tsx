/** Brief 202 — delete-dialog authorisation fix and Brief 201 clean-up.
 * §1 the rejected-listing card offers Delete to the owner only, through the
 * same canDeleteBusiness test as Edit business Settings and My businesses.
 * §2 the 'new_post' comment. §3 one trigger label. §4 the unused card's
 * delete item is gone. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'eq', 'order', 'limit']) chain[k] = () => chain;
  chain.maybeSingle = async () => ({ data: { admin_note: 'Wrong domain.', created_at: '2026-11-20' }, error: null });
  return { supabase: { from: () => chain, rpc: vi.fn() } };
});
vi.mock('@/components/business/ClaimYourCourseSheet', () => ({ ClaimYourCourseSheet: () => null }));

import { ListingStatusPanel } from '@/features/business-listing/ListingStatusPanel';
import { ListingStatusCard } from '@/features/business-listing/ListingStatusCard';
import { CLBHOUZ_BUSINESS_ID, canDeleteBusiness } from '@/lib/business/clbhouzAccount';
import profileEn from '../../src/locales/en/profile.json';

afterEach(() => { cleanup(); vi.clearAllMocks(); });
const src = (p: string) => readFileSync(p, 'utf8');
function wrap(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
}
const panel = (role: string | null | undefined, onDelete = vi.fn(), businessId = 'biz-7') => {
  wrap(<ListingStatusPanel status="rejected" businessId={businessId} businessName="Club" userId="me" role={role} onDelete={onDelete} />);
  return onDelete;
};

describe('Brief 202 §1 — one ownership test', () => {
  it.each([
    ['owner', 'b1', true], ['admin', 'b1', false], ['editor', 'b1', false], ['analyst', 'b1', false],
    [null, 'b1', false], [undefined, 'b1', false], ['owner', CLBHOUZ_BUSINESS_ID, false],
  ] as const)('canDeleteBusiness(%s, %s) is %s', (role, id, expected) => {
    expect(canDeleteBusiness(role, id)).toBe(expected);
  });
  it.each([
    'src/components/business/editor/BusinessEditSettings.tsx',
    'src/components/business/home/BusinessHomeHeader.tsx',
    'src/features/business-listing/ListingStatusPanel.tsx',
    'src/pages/BusinessProfilePage.tsx',
  ])('%s reads canDeleteBusiness and holds no owner test of its own', (file) => {
    const text = src(file);
    expect(text).toMatch(/canDeleteBusiness\(/);
    expect(text).not.toMatch(/role === 'owner' && !isProtectedBusiness/);
  });
  it('the business page mounts the delete dialog only when canDeleteBusiness holds', () => {
    expect(src('src/pages/BusinessProfilePage.tsx')).toMatch(/listingLocked && user\?\.id && canDeleteBusiness\(membership\?\.role, business\.id\) && <>\s*<DeleteBusinessDialog/);
  });
});

describe('Brief 202 §1 — rejected-listing card', () => {
  it.each(['admin', 'editor'])('a rejected listing renders no delete control for %s', async (role) => {
    panel(role);
    await waitFor(() => expect(screen.getByTestId('listing-fix')).toBeInTheDocument());
    expect(screen.getByTestId('listing-status-card')).toHaveAttribute('data-status', 'rejected');
    expect(screen.queryByTestId('listing-delete')).toBeNull();
    expect(screen.getByTestId('listing-status-card').querySelectorAll('button')).toHaveLength(1);
  });
  it.each([null, undefined, 'analyst'])('renders no delete control when the role is %s', (role) => {
    panel(role);
    expect(screen.queryByTestId('listing-delete')).toBeNull();
  });
  it('the owner of a rejected listing still sees it, and it asks the page to open the dialog', () => {
    const onDelete = panel('owner');
    const button = screen.getByTestId('listing-delete');
    expect(screen.getByTestId('listing-status-card').querySelectorAll('button')).toHaveLength(2);
    fireEvent.click(button);
    expect(onDelete).toHaveBeenCalledOnce();
  });
  it("never offers it for the app's own account, even to its owner", () => {
    panel('owner', vi.fn(), CLBHOUZ_BUSINESS_ID);
    expect(screen.queryByTestId('listing-delete')).toBeNull();
  });
  it('the card alone renders no delete button without an onDelete', () => {
    wrap(<ListingStatusCard status="rejected" businessId="b" onFix={vi.fn()} />);
    expect(screen.getByTestId('listing-fix')).toBeInTheDocument();
    expect(screen.queryByTestId('listing-delete')).toBeNull();
  });
});

describe('Brief 202 §2 — new_post comment', () => {
  it('names personal settings, not the business object, as the source', () => {
    const text = src('src/components/business/editor/NotificationsSection.tsx');
    expect(text).not.toContain("the server reads a\n * 'new_post' mute");
    expect(text).toContain("the server reads that from the\n * member's personal settings, never from this business object");
  });
});

describe('Brief 202 §3 — one trigger label, one confirm label', () => {
  it('the rejected-listing card reads Delete business', () => {
    panel('owner');
    expect(screen.getByTestId('listing-delete').textContent).toBe('Delete business');
    expect((profileEn as { businessPending: { deleteProfile: string } }).businessPending.deleteProfile).toBe('Delete business');
  });
  it('the My businesses menu item reads Delete business', () => {
    const text = src('src/components/business/home/BusinessHomeHeader.tsx');
    expect(text).toMatch(/<Trash2 [^>]*\/>Delete business\n/);
    expect(text).not.toContain('Delete business profile');
  });
  it('the Settings row reads Delete business', () => {
    expect(src('src/components/business/editor/BusinessEditSettings.tsx')).toContain('<b className="be1-delete">Delete business</b>');
  });
  it('the dialog names the business in its title and keeps its description and confirm button', () => {
    const text = src('src/components/business/DeleteBusinessDialog.tsx');
    expect(text).toContain('<AlertDialogTitle style={TITLE_STYLE}>Delete {businessName}?</AlertDialogTitle>');
    expect(text).toContain('This removes {businessName} from clbhouz, with its posts, followers, likes and team. It can{"\'"}t be undone.');
    expect(text).toMatch(/>\s*Delete business\s*<\/AlertDialogAction>/);
  });
  it('no other trigger wording is left in the app', () => {
    for (const file of ['src/components/business/home/BusinessHomeHeader.tsx', 'src/features/business-listing/ListingStatusCard.tsx', 'src/components/business/BusinessCommandCard.tsx', 'src/components/business/editor/BusinessEditSettings.tsx']) {
      const text = src(file);
      expect(text).not.toContain('Delete profile');
      expect(text).not.toContain('Delete business profile');
    }
  });
});

describe('Brief 202 §4 — the unused card offers no delete', () => {
  it('BusinessCommandCard has no delete item, prop or owner test', () => {
    const text = src('src/components/business/BusinessCommandCard.tsx');
    expect(text).not.toContain('onRequestDelete');
    expect(text).not.toContain('canDelete');
    expect(text).not.toContain('Trash2');
    expect(text).not.toMatch(/Delete business/);
  });
});
