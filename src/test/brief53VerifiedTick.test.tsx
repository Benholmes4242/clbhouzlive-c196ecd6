import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { InboxConversation } from '@/types/messaging';

const h = vi.hoisted(() => ({ pros: new Set<string>(), ams: new Set<string>(), verified: new Set<string>(), businesses: new Set<string>(), from: vi.fn(), failed: false, conversation: null as InboxConversation | null }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: h.pros, isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: h.ams, isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: h.verified, isLoading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: h.from, rpc: vi.fn(async () => ({ data: [], error: null })) } }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'personal', actorId: 'me' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/hooks/messaging/useThread', () => ({ useThread: () => ({ messages: [], fetchOlder: vi.fn(), hasOlder: false, isLoading: false, isFetchingOlder: false, error: null, refetch: vi.fn() }) }));
vi.mock('@/hooks/messaging/useConversations', () => ({ useConversations: () => ({ conversations: h.conversation ? [h.conversation] : [] }) }));
vi.mock('@/hooks/messaging/useConversationDetail', () => ({ useConversationDetail: () => ({ detail: null }) }));
vi.mock('@/hooks/messaging/useSendMessage', () => ({ useSendMessage: () => ({ retry: vi.fn() }) }));
vi.mock('@/hooks/messaging/useKeyboardHeight', () => ({ useKeyboardHeight: () => 0 }));
vi.mock('@/hooks/messaging/useMessagesStagePhoto', () => ({ useMessagesStagePhoto: () => ({ imageUrl: null }) }));
vi.mock('@/hooks/messaging/useSharedGround', () => ({ useSharedGroundOne: () => ({ ground: { count: 0, rounds: [], lastCourseName: null, lastPlayDate: null, record: null }, isLoading: false }) }));
vi.mock('@/hooks/messaging/useRoundShareCards', () => ({ useRoundShareCards: () => new Map() }));
vi.mock('@/pages/messaging-v2/Composer', () => ({ Composer: () => null }));
vi.mock('@/pages/messaging-v2/ConversationSettingsSheet', () => ({ ConversationSettingsSheet: () => null }));
vi.mock('@/pages/messaging-v2/PlayingOffRail', () => ({ PlayingOffRail: () => null }));

import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { ProOrVerifiedMark } from '@/features/pro-verification/ProOrVerifiedMark';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { readVerifiedBusinesses, invalidateVerifiedBusinesses, cachedVerifiedBusiness } from '@/features/pro-verification/verifiedBusinessesCache';
import { ConversationRow } from '@/pages/messaging-v2/ConversationRow';
import ThreadV2Page from '@/pages/messaging-v2/ThreadV2Page';
import { ClubRow } from '@/features/search-v2/components/ClubRow';
import { BusinessRow, ProRow } from '@/features/search-v2/components/ProRow';

beforeEach(() => {
  h.pros.clear(); h.ams.clear(); h.verified.clear(); h.businesses.clear(); h.failed = false; h.conversation = null;
  invalidateVerifiedBusinesses(); h.from.mockReset();
  h.from.mockImplementation(() => ({ select: () => ({ in: async (_key: string, ids: string[]) => h.failed ? { data: null, error: new Error('unreadable') } : { data: ids.map(id => ({ id, is_verified: h.businesses.has(id) })), error: null } }) }));
});
afterEach(cleanup);
function mount(node: React.ReactNode) {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/messages/c1']}><Routes><Route path="/messages/:conversationId" element={node} /></Routes></MemoryRouter></QueryClientProvider>);
}
function conversation(id: string, actorType: 'personal' | 'business', verified: boolean): InboxConversation {
  return { conversation_id: 'c1', type: 'direct', title: null, avatar_url: null, last_message_at: '2026-11-29T09:49:00Z', last_message_preview: 'Morning', unread_count: 0, is_muted: false, is_archived: false, my_role: 'member', participants: [
    { actor_type: 'personal', actor_id: 'me', name: 'Me', avatar_url: null, username: 'me', role: 'member', verified: false },
    { actor_type: actorType, actor_id: id, name: 'Account', avatar_url: null, username: id, role: 'member', verified },
  ] };
}

describe('Brief 53 verification contract', () => {
  it.each([['sm', 7], ['md', 8], ['lg', 9], ['xl', 10]] as const)('seal %s has canonical %ipx geometry and accessible identity', (size, px) => {
    render(<VerifiedBadge size={size} />);
    const seal = screen.getByRole('img', { name: 'Verified' });
    expect(seal.getAttribute('width')).toBe(String(px)); expect(seal.getAttribute('height')).toBe(String(px));
    expect(seal.getAttribute('viewBox')).toBe('2.5 2.5 19 19');
    expect(seal.querySelector('.verified-badge-seal')?.getAttribute('d')).toBe('M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z');
    expect(seal.querySelector('.verified-badge-check')?.getAttribute('stroke-width')).toBe('2.6');
    const tokens = readFileSync('src/index.css', 'utf8');
    expect(tokens).toContain('--verified-seal: #F5F7F8'); expect(tokens).toContain('--verified-check: #0A0A0C');
  });
  for (const [surface, Comp] of [['ProMemberName', ProMemberName], ['InlineProMemberName', InlineProMemberName], ['ProOrVerifiedMark', ProOrVerifiedMark]] as const) {
    it.each(['pro', 'am', 'verified', 'none'])(`${surface}: %s precedence`, kind => {
      if (kind === 'pro') h.pros.add('id'); if (kind === 'am') h.ams.add('id'); if (kind !== 'none') h.verified.add('id');
      const { container } = mount(<Comp userId="id">Account</Comp>);
      expect(container.querySelectorAll('.pro-label')).toHaveLength(kind === 'pro' || kind === 'am' ? 1 : 0);
      expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(kind === 'verified' ? 1 : 0);
      if (kind === 'pro' || kind === 'am') expect(container.querySelector('.pro-label')?.getAttribute('data-kind')).toBe(kind);
    });
  }
  for (const surface of ['ConversationRow', 'ThreadV2Page']) {
    it.each(['pro', 'am', 'verified', 'business', 'unverified-business'])(`${surface}: %s resolves one mark`, async kind => {
      if (kind === 'pro') h.pros.add('id'); if (kind === 'am') h.ams.add('id'); if (kind === 'verified') h.verified.add('id');
      const c = conversation('id', kind.includes('business') ? 'business' : 'personal', kind !== 'unverified-business'); h.conversation = c;
      const { container } = mount(surface === 'ConversationRow' ? <ConversationRow conversation={c} /> : <ThreadV2Page />);
      expect(container.querySelectorAll('.pro-label')).toHaveLength(kind === 'pro' || kind === 'am' ? 1 : 0);
      expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(kind === 'verified' || kind === 'business' ? 1 : 0);
    });
  }
  it('search verified club has a tick', async () => {
    h.businesses.add('club'); mount(<ClubRow club={{ id: 'club', name: 'Club' }} query="" onSelect={() => {}} />);
    await waitFor(() => expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(1));
  });
  it('search unverified club has no tick', async () => {
    mount(<ClubRow club={{ id: 'club', name: 'Club' }} query="" onSelect={() => {}} />);
    await waitFor(() => expect(cachedVerifiedBusiness('club')).toBeNull());
    expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(0);
  });
  it('search verified business has a tick', async () => {
    h.businesses.add('business'); mount(<BusinessRow business={{ id: 'business', name: 'Business' }} query="" onCommit={() => {}} />);
    await waitFor(() => expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(1));
  });
  it('search business-kind coach has a tick', async () => {
    h.businesses.add('coach'); mount(<ProRow pro={{ kind: 'business', id: 'coach', name: 'Coach' }} query="" onCommit={() => {}} />);
    await waitFor(() => expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(1));
  });
  it('search verified pro has PRO only', () => {
    h.pros.add('id'); h.verified.add('id'); const { container } = mount(<ProRow pro={{ kind: 'pro', id: 'id', name: 'Pro' }} query="" onCommit={() => {}} />);
    expect(container.querySelectorAll('.pro-label')).toHaveLength(1); expect(screen.queryAllByRole('img', { name: 'Verified' })).toHaveLength(0);
  });
  it('business cache batches siblings and caches verified and missing identities', async () => {
    h.businesses.add('yes'); const [a,b] = await Promise.all([readVerifiedBusinesses(['yes']), readVerifiedBusinesses(['no', 'yes'])]);
    expect([...a]).toEqual(['yes']); expect([...b]).toEqual(['yes']); expect(h.from).toHaveBeenCalledTimes(1);
    expect(h.from).toHaveBeenCalledWith('business_accounts'); await readVerifiedBusinesses(['yes', 'no']); expect(h.from).toHaveBeenCalledTimes(1);
  });
  it('failed business reads settle to no tick and cache the failure', async () => {
    h.failed = true; expect([...(await readVerifiedBusinesses(['id']))]).toEqual([]); expect(cachedVerifiedBusiness('id')).toBeNull();
    await readVerifiedBusinesses(['id']); expect(h.from).toHaveBeenCalledTimes(1);
  });
  it('no account-name file imports a local outline verification icon', () => {
    // Event taxonomy/success/checklist icons are not account-name verification.
    const eventOrAction = new Set(['src/features/admin/pages/UsersPage.tsx', 'src/features/activity-v2/components/ledgerKinds.tsx']);
    const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? e.name === 'test' ? [] : walk(join(dir, e.name)) : /\.(tsx?|jsx?)$/.test(e.name) && !/\.(test|spec)\./.test(e.name) ? [join(dir, e.name)] : []);
    const bad = walk('src').filter(f => !eventOrAction.has(f) && /import\s*\{[^}]*\bBadgeCheck\b[^}]*\}\s*from\s*['"]lucide-react/.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
    expect(readFileSync('src/components/mentions/MentionsComposerInput.tsx', 'utf8')).not.toMatch(/\bCheckCircle2\b/);
  });
});