/** Brief 244 — the AM (elite amateur) label is retired. A member with a
 * verified WAGR link is treated like any other golfer for marks; linking,
 * the ranking tab and the settings card stay. */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({
  rpc: vi.fn(), pros: new Set<string>(), linked: new Set<string>(), verified: new Set<string>(), tiers: new Map<string, string>(),
  link: null as unknown, summary: null as unknown,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: h.rpc, functions: { invoke: vi.fn() }, from: (table: string) => {
  const chain: Record<string, unknown> = {};
  Object.assign(chain, {
    select: () => chain, eq: () => chain, order: () => chain, delete: () => chain, gte: () => chain, lt: () => chain,
    single: () => Promise.resolve({ data: { show_tour_results: true }, error: null }),
    maybeSingle: () => Promise.resolve({ data: table === 'amateur_rank_links' ? h.link : h.summary, error: null }),
    then: (resolve: (v: unknown) => void) => Promise.resolve({ data: [], error: null }).then(resolve),
  });
  return chain;
} } }));

import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { ProOrVerifiedMark } from '@/features/pro-verification/ProOrVerifiedMark';
import { invalidateStatusMembers } from '@/features/pro-verification/statusMembersCache';
import { invalidateVerifiedMembers } from '@/features/pro-verification/verifiedMembersCache';
import { invalidateProMembers } from '@/features/pro-verification/proMembersCache';
import { ProfileCoverBand } from '@/components/profile/hero/ProfileCoverBand';
import { SettingsWagrCard } from '@/features/amateur-ranking/SettingsWagrCard';
import { ProfileRankingTab } from '@/features/amateur-ranking/ProfileRankingTab';
import { badgeCardCopy } from '@/features/member-badge/memberBadgeRules';

const rows = (ids: string[], set: Set<string>, extra = {}) => ids.filter(id => set.has(id)).map(user_id => ({ user_id, ...extra }));
const settle = () => act(async () => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); });
const plate = (c: Element) => c.querySelector('[data-status-mark]');
const amateurReads = () => h.rpc.mock.calls.filter(c => c[0] === 'get_verified_amateurs');
const wrap = (node: React.ReactNode) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
};

beforeEach(() => {
  invalidateStatusMembers(); invalidateVerifiedMembers(); invalidateProMembers();
  h.pros.clear(); h.linked.clear(); h.verified.clear(); h.tiers.clear(); h.link = null; h.summary = null;
  h.rpc.mockReset();
  h.rpc.mockImplementation(async (name: string, args: { p_user_ids: string[] }) => {
    if (name === 'get_status_marks') return { data: args.p_user_ids.filter(id => h.tiers.has(id)).map(user_id => ({ user_id, tier: h.tiers.get(user_id) })), error: null };
    if (name === 'get_verified_members') return { data: rows(args.p_user_ids, h.verified), error: null };
    if (name === 'get_pro_members') return { data: rows(args.p_user_ids, h.pros, { pro_kind: 'tour_pro' }), error: null };
    /* The database function stays: were anything still to ask, it would say yes. */
    if (name === 'get_verified_amateurs') return { data: rows(args.p_user_ids, h.linked), error: null };
    return { data: null, error: null };
  });
});
afterEach(() => cleanup());

const SURFACES = [
  ['ProMemberName', (id: string) => <ProMemberName userId={id}>Sam Golfer</ProMemberName>],
  ['InlineProMemberName', (id: string) => <InlineProMemberName userId={id}>Sam Golfer</InlineProMemberName>],
  ['ProOrVerifiedMark', (id: string) => <ProOrVerifiedMark userId={id} name="Sam Golfer" />],
] as const;

describe('Brief 244: marks beside a name', () => {
  for (const [title, node] of SURFACES) {
    it(`${title}: a verified WAGR link draws no AM label and makes no amateur read`, async () => {
      h.linked.add('wagr');
      const { container } = wrap(node('wagr'));
      await waitFor(() => expect(h.rpc.mock.calls.some(c => c[0] === 'get_status_marks')).toBe(true));
      await settle();
      expect(container.querySelector('.pro-label')).toBeNull();
      expect(container.textContent).not.toContain('AM');
      expect(amateurReads()).toHaveLength(0);
    });
    it(`${title}: a WAGR-linked member with a Top 5% tier shows the 5% plate`, async () => {
      h.linked.add('wagr'); h.tiers.set('wagr', 'top5');
      const { container } = wrap(node('wagr'));
      await waitFor(() => expect(plate(container)).not.toBeNull());
      expect(plate(container)!.getAttribute('data-status-mark')).toBe('top5');
      expect(plate(container)!.getAttribute('aria-label')).toBe('Top 5% on clbhouz, what this means');
      expect(container.querySelector('.pro-label')).toBeNull();
    });
    it(`${title}: a WAGR link gives no tick; a verified member's tick still shows, before the plate`, async () => {
      h.linked.add('wagr'); h.linked.add('both'); h.verified.add('both'); h.tiers.set('both', 'top10');
      const { container } = wrap(<><div data-id="wagr">{node('wagr')}</div><div data-id="both">{node('both')}</div></>);
      const cell = (id: string) => container.querySelector(`[data-id="${id}"]`)!;
      await waitFor(() => expect(plate(cell('both'))).not.toBeNull());
      await settle();
      expect(cell('wagr').querySelector('svg')).toBeNull();
      const tick = cell('both').querySelector('svg')!;
      expect(tick).not.toBeNull();
      expect(tick.compareDocumentPosition(plate(cell('both'))!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    it(`${title}: a pro still shows PRO only, even with a WAGR link and a tier`, async () => {
      h.pros.add('pro'); h.linked.add('pro'); h.tiers.set('pro', 'top1');
      const { container } = wrap(node('pro'));
      await waitFor(() => expect(container.querySelector('.pro-label')).not.toBeNull());
      await settle();
      expect(container.querySelectorAll('.pro-label')).toHaveLength(1);
      expect(container.querySelector('.pro-label')!.textContent).toBe('PRO');
      expect(container.querySelector('.pro-label')!.getAttribute('data-kind')).toBe('pro');
      expect(plate(container)).toBeNull();
    });
  }
});

describe('Brief 244: the profile header', () => {
  it('a pro keeps the large PRO label; anyone else has no badge group', () => {
    const pro = render(<ProfileCoverBand coverUrl={null} avatar={null} displayName="Member" subline={null} isPro />);
    const group = pro.container.querySelector('.identity-badges');
    expect(group?.children).toHaveLength(1);
    expect(group?.firstElementChild?.textContent).toBe('PRO');
    expect(group?.firstElementChild).toHaveAttribute('data-size', 'large');
    cleanup();
    const plain = render(<ProfileCoverBand coverUrl={null} avatar={null} displayName="Member" subline={null} />);
    expect(plain.container.querySelector('.identity-badges')).toBeNull();
    expect(plain.container.querySelector('.pro-label')).toBeNull();
  });
});

describe('Brief 244: what stays', () => {
  it('the WAGR settings card still renders its linked state, with no AM label', async () => {
    h.link = { status: 'verified', last_synced_at: null };
    h.summary = { user_id: 'member', rank: 318, best_rank: 312, wins: 3, top10s: 15, counting_events: 36 };
    const { container } = wrap(<SettingsWagrCard userId="member" />);
    await screen.findByText('312th');
    expect(screen.getByTestId('settings-wagr-card')).toBeInTheDocument();
    expect(screen.getByText('World Amateur Golf Ranking')).toBeInTheDocument();
    expect(container.querySelector('[data-figure="World rank"] b')?.textContent).toBe('318');
    expect(screen.getByRole('switch', { name: 'Show my ranking and results' })).toBeInTheDocument();
    expect(screen.getByText('Unlink WAGR')).toBeInTheDocument();
    expect(container.querySelector('.pro-label')).toBeNull();
  });
  it('the unlinked card offers linking without promising a badge', async () => {
    const { container } = wrap(<SettingsWagrCard userId="member" />);
    await screen.findByText('Link your WAGR profile and your ranking and events go on your profile, updated every week.');
    expect(container.textContent).not.toMatch(/badge/i);
  });
  it('the ranking tab still renders for a ranked member', async () => {
    h.summary = { user_id: 'member', rank: 318, best_rank: 312, wins: 3, top10s: 15, counting_events: 36, points_average: 590.49, divisor: 40, rank_week: 202645, fetched_at: '2026-11-12T00:00:00Z' };
    const { container } = wrap(<ProfileRankingTab userId="member" />);
    await waitFor(() => expect(container.textContent).toContain('318'));
    expect(container.querySelector('.pro-label')).toBeNull();
  });
});

describe('Brief 244: nothing left to draw or promise AM', () => {
  const read = (path: string) => readFileSync(path, 'utf8');
  const walk = (dir: string): string[] => readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'test' || name === '__tests__' || name === 'locales' || name === 'integrations' || path.endsWith(join('amateur', 'news')) ? [] : walk(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });
  const app = walk('src');
  it('the tap card has teaching pro and tour pro forms only', () => {
    expect(badgeCardCopy('teaching_pro', 'Sam Golfer', { club: 'Royal Club' }).title).toBe('Teaching professional');
    expect(badgeCardCopy('tour_pro', 'Sam Golfer', { tour: 'DP World Tour' }).title).toBe('Tour professional');
    const rules = read('src/features/member-badge/memberBadgeRules.ts');
    expect(rules).not.toContain('Elite amateur');
    expect(rules).toMatch(/export type BadgeKind = 'teaching_pro' \| 'tour_pro';/);
    expect(read('src/features/member-badge/MemberBadgeCard.tsx')).not.toMatch(/labelKind|'am'|'AM'/);
  });
  it('no app file passes kind="am", an isAmateur flag or asks for verified amateurs', () => {
    const offenders = app.filter(path => !path.includes('amateur-ranking/amateurMembersCache') && !path.includes('amateur-ranking/useAmateurMembers'))
      .filter(path => /kind="am"|kind: 'am'|isAmateur|useAmateurMembers|amateurMembersCache|get_verified_amateurs/.test(read(path)));
    expect(offenders).toEqual([]);
  });
  it('no member-facing copy mentions an AM badge or label', () => {
    expect(app.filter(path => /AM badge|AM label|Elite amateur badge|Elite amateur/.test(read(path)))).toEqual([]);
  });
  it('the three WAGR settings lines read as ruled', () => {
    const card = read('src/features/amateur-ranking/SettingsWagrCard.tsx');
    expect(card).toContain('Link your WAGR profile and your ranking and events go on your profile, updated every week.');
    expect(card).toContain('Your ranking and events come off your profile. You can link again any time.');
    expect(card).toContain("'Off hides your ranking, events and figures from everyone.'");
    expect(card).toContain('Your PRO badge stays.');
  });
});
