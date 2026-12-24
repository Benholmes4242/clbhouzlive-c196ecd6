/** Brief 227 — Honours Phase 3: the status plate, the hero line, the status
 *  sheet, Your next line, the earned moment and the three Activity rows.
 *  Structure and rules, from the brief and Ben's rulings of 20 Dec 2026. */
import React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDeepLinkTabScroll } from '@/hooks/useDeepLinkTabScroll';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ rpc: vi.fn(), answers: {} as Record<string, unknown>, track: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'in', 'eq', 'neq', 'not', 'or', 'lte', 'order', 'limit', 'update', 'insert']) chain[k] = () => chain;
  chain.maybeSingle = () => Promise.resolve({ data: null, error: null });
  chain.single = () => Promise.resolve({ data: null, error: null });
  chain.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(r);
  return {
    SUPABASE_URL: 'https://example.supabase.co',
    supabase: {
      from: () => chain,
      rpc: (...a: unknown[]) => h.rpc(...a),
      auth: { getSession: () => Promise.resolve({ data: { session: null }, error: null }), getUser: () => Promise.resolve({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      channel: () => ({ on() { return this; }, subscribe() { return this; } }),
      removeChannel: () => Promise.resolve(),
    },
  };
});
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...a: unknown[]) => { h.track(...a); return Promise.resolve(); }, notifications: { clicked: vi.fn() } } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));

import { StatusPlate } from '@/features/honours/StatusPlate';
import { statusKeys } from '@/features/honours/useStatus';
import { HonourEarnedGate } from '@/features/honours/HonourEarnedGate';
import type { MemberStatus, StatusTier, UnseenStatus } from '@/features/honours/statusTypes';
import type { UnseenHonour } from '@/features/honours/honourTypes';
import { StatusLine } from '@/features/status/StatusLine';
import { StatusSheet } from '@/features/status/StatusSheet';
import { YourNextLine } from '@/features/status/YourNextLine';
import {
  RISK_BODY, SCALE_LEFT, SCALE_RIGHT, SCALE_UNHELD, SOURCE_LINE, STATUS_NEXT_LINK, distance, heroLineText, holdsTier,
  isStatusTier, nextLineState, ordinal, poolBar, pronoun, scalePosition, statusBestFirst,
} from '@/features/status/statusRules';
import { CATEGORIES } from '@/lib/notifications/notificationCategories';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { resolveKind, isCrownNotifType } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { burstSegments } from '@/features/activity-v2/activityFoldRules';
import { RETIRED_ACTIVITY_KINDS } from '@/features/activity-v2/retiredActivityKinds';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';
import { isRetiredNotifType } from '../../supabase/functions/_shared/retiredNotifTypes';

/* The mock's men's lines. The server writes a plus handicap as a negative index. */
const LINES = { top1: -4.6, top5: -2.6, top1_text: '+4.6', top5_text: '+2.6' };
const visitor = (over: Partial<MemberStatus> = {}): MemberStatus => ({
  visible: true, ranked: true, own: false, tier: 'top5', pct: '5%', pool: 'men', pool_label: 'men',
  index: -3.1, index_text: '+3.1', rank: 3, rank_text: '3rd', pool_size: 82, lines: LINES, ...over,
});
const owner = (over: Partial<MemberStatus> = {}): MemberStatus => visitor({
  own: true, pool_live: true, pool_min: 30, pool_count: 82, tier_since: '2026-12-02', next_tier: 'top1', next_pct: '1%',
  next_line: -4.6, next_line_text: '+4.6', gap: 1.5, risk_line: -2.6, risk_line_text: '+2.6', margin: 0.5, at_risk: false,
  second_index: null, second_index_text: null, ...over,
});
const CHASING = owner({ tier: 'top5', pct: '5%', index: -4.1, index_text: '+4.1', rank: 7, rank_text: '7th', next_tier: 'top1', next_pct: '1%', next_line: -4.6, next_line_text: '+4.6', gap: 0.5, risk_line: -2.6, risk_line_text: '+2.6', margin: 1.5 });
const NOT_IN = owner({ tier: null, pct: null, index: 4.6, index_text: '4.6', rank: 24, rank_text: '24th', next_tier: 'top5', next_pct: '5%', next_line: -2.6, next_line_text: '+2.6', gap: 7.2, risk_line: null, risk_line_text: null, margin: null });
const AT_RISK = owner({ tier: 'top5', pct: '5%', index: -2.7, index_text: '+2.7', rank: 8, rank_text: '8th', risk_line: -2.6, risk_line_text: '+2.6', margin: 0.1, at_risk: true, next_tier: 'top1', next_pct: '1%', next_line: -4.6, next_line_text: '+4.6', gap: 1.9 });
const TOP1 = owner({ tier: 'top1', pct: '1%', index: -4.6, index_text: '+4.6', rank: 1, rank_text: '1st', next_tier: null, next_pct: null, next_line: null, next_line_text: null, gap: null, risk_line: -4.6, risk_line_text: '+4.6', margin: 0.9, second_index: -3.7, second_index_text: '+3.7' });
const WOMEN_WAIT = owner({ tier: null, pct: null, pool: 'women', pool_label: 'women', pool_live: false, pool_min: 30, pool_count: 2, at_risk: true });

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const Where: React.FC = () => { const l = useLocation(); return <span data-testid="where">{l.pathname + l.search}</span>; };
function mount(node: React.ReactNode, path = '/profile') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>{node}<Where /></MemoryRouter></QueryClientProvider>);
  return { ...view, client };
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const text = (sel: string) => q(sel)?.textContent ?? null;

beforeEach(() => {
  h.answers = {};
  h.track.mockClear();
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => {
    const value = h.answers[name];
    if (value instanceof Promise) return value;
    if (value instanceof Error) return Promise.resolve({ data: null, error: { message: value.message } });
    return Promise.resolve({ data: value ?? null, error: null });
  });
});
afterEach(() => { cleanup(); document.querySelectorAll('[data-test-blocker]').forEach((n) => n.remove()); });

const read = (path: string) => readFileSync(path, 'utf8');
const STATUS_DIR = 'src/features/status';
const statusFiles = readdirSync(STATUS_DIR).map((name) => ({ name, text: read(join(STATUS_DIR, name)) }));
const css = read('src/features/status/status.css');
const plateCss = read('src/features/honours/statusPlate.css');

describe('Brief 227 §2 the status plate', () => {
  it('Top 10% is gone: it is not a status tier', () => {
    expect(isStatusTier('top10')).toBe(false);
    expect([isStatusTier('top1'), isStatusTier('top5')]).toEqual([true, true]);
  });
  it.each([['top1', 'gold', '1%'], ['top5', 'silver', '5%']] as const)('%s is the %s plate reading %s', (tier, kind, pct) => {
    render(<StatusPlate tier={tier} />);
    const plate = q('[data-status-plate]')!;
    expect(plate.getAttribute('data-kind')).toBe(kind);
    expect(plate.getAttribute('data-size')).toBe('small');
    expect(plate.textContent).toBe(pct);
  });
  it('has the three sizes of the mock: 16, 20 and the 34px earned plate', () => {
    expect(plateCss).toMatch(/\.st-plate \{[^}]*height:16px; padding:0 5px; border-radius:5\.4px;/);
    expect(plateCss).toMatch(/\.st-foil \{ font-size:8px; font-weight:700; letter-spacing:\.06em;/);
    expect(plateCss).toMatch(/\.st-plate\[data-size="large"\] \{ --lg-h:20px; height:20px; padding:0 7px; border-radius:6\.5px; \}/);
    expect(plateCss).toMatch(/\.st-plate\[data-size="large"\] \.st-foil \{ font-size:10px; \}/);
    expect(plateCss).toMatch(/\.st-plate\[data-size="big"\] \{ --lg-h:34px; height:34px; padding:0 12px; border-radius:10px; \}/);
    expect(plateCss).toMatch(/\.st-plate\[data-size="big"\] \.st-foil \{ font-size:16px; \}/);
    expect(plateCss).toContain('--lg-t:255,204,96; --lg-tx:255,236,190;');
    expect(plateCss).toContain('--lg-t:205,214,226; --lg-tx:240,244,250;');
    expect(plateCss).not.toContain('data-kind="bronze"');
  });
  it('is its own component: the PRO/AM plate files are not touched or imported', () => {
    expect(read('src/features/honours/StatusPlate.tsx')).not.toMatch(/pro-label|ProLabel|member-badge/);
    expect(plateCss).not.toMatch(/pro-label|member-badge/);
    expect(read('src/features/pro-verification/pro-label.css')).not.toMatch(/st-plate|st-foil/);
  });
});

describe('Brief 227 §1 the reads', () => {
  it('are keyed as the brief states', () => {
    expect(statusKeys.member('u')).toEqual(['member-status', 'u']);
    expect(statusKeys.unseen).toEqual(['status-unseen']);
  });
  it('a failed read renders nothing and never throws', async () => {
    h.answers.get_member_status = new Error('boom');
    mount(<YourNextLine userId="me" />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_member_status', { p_user_id: 'me' }));
    await waitFor(() => expect(q('[data-status-next]')).toBeNull());
  });
});

describe('Brief 227 §3 the hero line', () => {
  it('holdsTier: shown only for a visible, ranked member with a tier', () => {
    expect(holdsTier(visitor())).toBe(true);
    expect(holdsTier(visitor({ tier: null }))).toBe(false);
    expect(holdsTier(visitor({ visible: false }))).toBe(false);
    expect(holdsTier(visitor({ ranked: false }))).toBe(false);
    expect(holdsTier(null)).toBe(false);
    expect(holdsTier(undefined)).toBe(false);
  });
  it('draws the small plate, the sentence and the 14px chevron, and opens on press', () => {
    const onOpen = vi.fn();
    render(<StatusLine status={visitor() as MemberStatus & { tier: StatusTier }} onOpen={onOpen} />);
    const line = q('[data-status-line]')!;
    expect(line.tagName).toBe('BUTTON');
    expect(q('[data-status-line] [data-status-plate]')!.getAttribute('data-size')).toBe('small');
    expect(text('.st-line-text')).toBe('Top 5% of men on clbhouz');
    expect(q('.st-chev svg')!.getAttribute('width')).toBe('14');
    press(line);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(css).toMatch(/\.st-line-in \{[^}]*gap:7px;[^}]*font-size:12\.5px; font-weight:600;/);
    expect(css).toMatch(/\.st-line \{[^}]*margin:8px 0 0;[^}]*color:rgba\(248,250,252,\.72\)/);
  });
  it.each([['men', 'Top 1% of men on clbhouz'], ['women', 'Top 1% of women on clbhouz'], ['members', 'Top 1% of members on clbhouz']])('names the %s pool', (pool_label, line) => {
    expect(heroLineText({ tier: 'top1', pct: '1%', pool_label })).toBe(line);
  });
  it('the profile page gates it: golfers only, nothing while loading or with no tier, the same for owner and visitor', () => {
    const page = read('src/pages/ProfilePageV2.tsx');
    expect(page).toContain('const statusShown = isPersonal && !profilePros.isLoading && !proMember && !!profile?.id;');
    expect(page).toContain('status: statusShown && holdsTier(memberStatus.data) ? memberStatus.data : null,');
    expect(page).toContain('const heldStatus = statusHero.status;');
    expect(page).toMatch(/statusLine=\{heldStatus \? <StatusLine status=\{heldStatus\}[\s\S]{0,260}: heldCoach \? <TopCoachLine status=\{heldCoach\}[\s\S]{0,260}: undefined\}/);
    expect(page).toContain("analyticsEvents.track('status_line_tap', { own: isSelf, tier: heldStatus.tier })");
    /* The hero never reads status itself, and the business hero never receives the line. */
    expect(read('src/components/profile/hero/ProfileHero.tsx')).not.toMatch(/useMemberStatus|features\/status/);
    expect(read('src/components/profile/hero/ProfileCoverBand.tsx')).toMatch(/\{socialLine\}\s*\{statusLine\}/);
    expect(read('src/components/business/hero/BusinessProfileHero.tsx')).not.toMatch(/\bStatusLine\b|useMemberStatus|features\/status\//);
  });
});

describe('Brief 227 §4 the status sheet', () => {
  const open = (status: MemberStatus, own: boolean, extra: Partial<React.ComponentProps<typeof StatusSheet>> = {}) =>
    mount(<StatusSheet status={status as MemberStatus & { tier: StatusTier }} own={own} firstName="Danny" onClose={vi.fn()} onNext={vi.fn()} {...extra} />);

  it('someone else: the large plate, "Top 5%", their sentence, and a ghost Close', () => {
    const onClose = vi.fn();
    open(visitor(), false, { onClose });
    expect(q('.st-top [data-status-plate]')!.getAttribute('data-size')).toBe('large');
    expect(text('.st-tt')).toBe('Top 5%');
    expect(text('[data-status-body]')).toBe("Danny's Handicap Index is +3.1. That makes him 3rd of the 82 men with a handicap on clbhouz.");
    expect(text('.st-src')).toBe(SOURCE_LINE);
    expect(q('[data-status-sheet-next]')).toBeNull();
    const close = q('[data-status-sheet-close]')!;
    expect(close.textContent).toBe('Close');
    expect(close.classList.contains('ghost')).toBe(true);
    press(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it.each([['men', 'him'], ['women', 'her'], ['members', 'them']])('%s read as "%s"', (pool_label, word) => {
    expect(pronoun(pool_label)).toBe(word);
    open(visitor({ pool_label }), false);
    expect(text('[data-status-body]')).toBe(`Danny's Handicap Index is +3.1. That makes ${word} 3rd of the 82 ${pool_label} with a handicap on clbhouz.`);
  });
  it('your own: "You\'re Top 5%", your index as your own figure, and a solid See your next line', () => {
    const onNext = vi.fn();
    open(owner(), true, { onNext });
    expect(text('.st-tt')).toBe("You're Top 5%");
    expect(text('[data-status-body]')).toBe("Your Handicap Index is +3.1. You're 3rd of the 82 men with a handicap on clbhouz.");
    expect(text('[data-status-body] [data-status-own-figure]')).toBe('+3.1');
    expect(q('[data-status-sheet-close]')).toBeNull();
    const next = q('[data-status-sheet-next]')!;
    expect(next.textContent).toBe('See your next line');
    expect(next.classList.contains('solid')).toBe(true);
    press(next);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
  it.each(['top1', 'top5'] as const)('the ladder has two rows with their lines, and only %s is lit when held', (tier) => {
    open(visitor({ tier }), false);
    const rungs = qa('[data-status-rung]');
    expect(rungs.map((r) => r.getAttribute('data-status-rung'))).toEqual(['top1', 'top5']);
    expect(rungs.map((r) => r.textContent)).toEqual(['1%Top 1%+4.6 or better', '5%Top 5%+2.6 or better']);
    expect(rungs.filter((r) => r.getAttribute('data-on') === 'true').map((r) => r.getAttribute('data-status-rung'))).toEqual([tier]);
    expect(qa('[data-status-rung] [data-status-plate]').every((p) => p.getAttribute('data-size') === 'small')).toBe(true);
    expect(css).toMatch(/\.st-ladder > div \{[^}]*color:rgba\(248,250,252,\.62\)/);
    expect(css).toMatch(/\.st-ladder > div\[data-on="true"\] > span:not\(\.st-pw\) \{ color:#F8FAFC; \}/);
  });
  it('the page sends See your next line to the Handicap tab link', () => {
    const page = read('src/pages/ProfilePageV2.tsx');
    expect(page).toMatch(/track\('status_sheet_next_tap'\);[\s\S]{0,120}afterSheetHistorySettled\(\(\) => navigate\(STATUS_NEXT_LINK\)\)/);
    expect(STATUS_NEXT_LINK).toBe('/profile?tab=handicap&status=next');
    expect(css).toMatch(/\.st-tt \{[^}]*font-size:21px; font-weight:700;/);
    expect(css).toMatch(/\.st-src \{[^}]*font-size:12px;/);
  });
});

describe('Brief 227 §5 Your next line', () => {
  const card = async (data: MemberStatus | null) => {
    h.answers.get_member_status = data;
    const view = mount(<YourNextLine userId="me" />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalled());
    await act(async () => { await Promise.resolve(); });
    return view;
  };
  const state = () => q('[data-status-next]')?.getAttribute('data-status-next') ?? null;

  it('precedence: (a) pool not live, then (b) at risk, then (c) top 1%, then (d) chasing, then (e) not in', () => {
    expect(nextLineState(WOMEN_WAIT)).toBe('a');
    expect(nextLineState({ ...TOP1, at_risk: true })).toBe('b');
    expect(nextLineState(AT_RISK)).toBe('b');
    expect(nextLineState(TOP1)).toBe('c');
    expect(nextLineState(owner())).toBe('d');
    expect(nextLineState(CHASING)).toBe('d');
    expect(nextLineState(NOT_IN)).toBe('e');
    /* at_risk without a tier is not a risk card. */
    expect(nextLineState({ ...NOT_IN, at_risk: true })).toBe('e');
  });
  it('(f) not ranked, not visible, a visitor payload or no payload: no card', async () => {
    expect(nextLineState(owner({ ranked: false }))).toBeNull();
    expect(nextLineState(owner({ visible: false }))).toBeNull();
    expect(nextLineState(visitor())).toBeNull();
    expect(nextLineState(null)).toBeNull();
    await card(owner({ ranked: false }));
    await waitFor(() => expect(q('[data-status-next]')).toBeNull());
    expect(q('[data-cp86-section="status-next"]')).toBeNull();
  });
  it('(g) loading: the shell with the mock\'s five blocks, under the kicker', () => {
    h.answers.get_member_status = new Promise(() => {});
    mount(<YourNextLine userId="me" />);
    expect(state()).toBe('loading');
    expect(text('[data-status-next] .ov48-kicker')).toBe('Your next line');
    expect(qa('[data-status-next-card] .st-sk').map((n) => n.className.replace('st-sk ', ''))).toEqual(['pl', 'ln3', 'ln4', 'fig', 'bar']);
    expect(css).toMatch(/\.st-sk\.pl \{ width:42px; height:20px; border-radius:6px;/);
    expect(css).toMatch(/\.st-sk\.bar \{ height:58px; margin-top:16px; border-radius:10px; \}/);
    expect(h.track).not.toHaveBeenCalledWith('status_next_line_viewed', expect.anything());
  });
  it('(a) women under the minimum: no plate, the count, the bar and the ordinal of the minimum', async () => {
    await card(WOMEN_WAIT);
    await waitFor(() => expect(state()).toBe('a'));
    expect(q('[data-status-next-card] [data-status-plate]')).toBeNull();
    expect(text('[data-status-next-title]')).toBe('Coming when 30 women have a handicap');
    expect(text('[data-status-next-sub]')).toBe('2 so far on clbhouz');
    expect(q('[data-status-pool-bar] > i')!.style.width).toBe('7%');
    expect(text('[data-status-next-body]')).toBe("Women are ranked against women. The Top 1% and 5% switch on by themselves the day the 30th woman connects a handicap, and you'll get a push if you're in.");
    expect(q('[data-status-own-figure]')).toBeNull();
    expect(q('[data-status-scale]')).toBeNull();
    expect(css).toMatch(/\.st-bar \{[^}]*height:6px;/);
    expect([ordinal(1), ordinal(2), ordinal(3), ordinal(11), ordinal(12), ordinal(13), ordinal(21), ordinal(22), ordinal(30)]).toEqual(['1st', '2nd', '3rd', '11th', '12th', '13th', '21st', '22nd', '30th']);
    expect(poolBar(2, 30)).toBe('7%');
    expect(poolBar(40, 30)).toBe('100%');
  });
  it('(b) at risk: the held tier\'s edge, the margin "inside the line", no scale', async () => {
    await card(AT_RISK);
    await waitFor(() => expect(state()).toBe('b'));
    const box = q('[data-status-next-card]')!;
    expect(box.getAttribute('data-risk')).toBe('true');
    expect(box.style.getPropertyValue('--st-edge')).toBe('rgba(142,153,168,.45)');
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-size')).toBe('large');
    expect(text('[data-status-next-title]')).toBe('Top 5% · at risk');
    expect(text('[data-status-next-sub]')).toBe('Your index +2.7 · the line is +2.6');
    expect(text('[data-status-own-figure]')).toBe('0.1');
    expect(text('[data-status-next-unit]')).toBe('inside the line');
    expect(text('[data-status-next-body]')).toBe(RISK_BODY);
    expect(q('[data-status-scale]')).toBeNull();
    expect(css).toMatch(/\.st-next\[data-risk="true"\] \{ box-shadow:inset 0 0 0 1px var\(--st-edge\); \}/);
  });
  it.each([['top1', 'rgba(184,137,47,.45)'], ['top5', 'rgba(142,153,168,.45)']] as const)('(b) %s at risk takes its own tone', async (tier, edge) => {
    await card({ ...AT_RISK, tier, pct: tier === 'top1' ? '1%' : '5%' });
    await waitFor(() => expect(state()).toBe('b'));
    expect(q('[data-status-next-card]')!.style.getPropertyValue('--st-edge')).toBe(edge);
  });
  it('(c) top 1% at rank 1: gold plate, "clear of 2nd", next best and the month it was taken', async () => {
    await card(TOP1);
    await waitFor(() => expect(state()).toBe('c'));
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-kind')).toBe('gold');
    expect(text('[data-status-next-title]')).toBe('Top 1%');
    expect(text('[data-status-next-sub]')).toBe('1st of 82 men');
    expect(text('[data-status-own-figure]')).toBe('0.9');
    expect(text('[data-status-next-unit]')).toBe('clear of 2nd');
    expect(text('[data-status-next-body]')).toBe('You hold the top line. Next best is +3.7. Nobody has passed you since you took it in Dec 2026.');
    expect(q('[data-status-scale]')).toBeNull();
    expect(q('[data-status-next-card]')!.getAttribute('data-risk')).toBeNull();
  });
  it('(c) top 1% not at rank 1: "inside the line" and the at-risk wording, without the edge', async () => {
    await card({ ...TOP1, rank: 2, rank_text: '2nd', margin: 0.4 });
    await waitFor(() => expect(state()).toBe('c'));
    expect(text('[data-status-next-sub]')).toBe('2nd of 82 men');
    expect(text('[data-status-own-figure]')).toBe('0.4');
    expect(text('[data-status-next-unit]')).toBe('inside the line');
    expect(text('[data-status-next-body]')).toBe(RISK_BODY);
    expect(q('[data-status-next-card]')!.getAttribute('data-risk')).toBeNull();
    expect(q('[data-status-next-card]')!.style.getPropertyValue('--st-edge')).toBe('');
  });
  it('(d) chasing: the held plate, the gap "to go", both ticks labelled, and the you dot placed by index', async () => {
    await card(CHASING);
    await waitFor(() => expect(state()).toBe('d'));
    expect(q('[data-status-next-card] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top5');
    expect(text('[data-status-next-title]')).toBe('Top 1% next');
    expect(text('[data-status-next-sub]')).toBe('You hold Top 5% · 7th of 82 men');
    expect(text('[data-status-own-figure]')).toBe('0.5');
    expect(text('[data-status-next-unit]')).toBe('to go');
    expect(qa('[data-status-tick]').map((t) => [t.getAttribute('data-status-tick'), t.style.left])).toEqual([['held', '8%'], ['next', '92%']]);
    /* +4.1 is three quarters of the way from +2.6 to +4.6: three quarters of the way from 8% to 92%. */
    expect(q('[data-status-you]')!.style.left).toBe('71%');
    const labels = qa('[data-status-scale-label]');
    expect(labels.map((l) => [l.getAttribute('data-status-scale-label'), l.textContent, l.style.left])).toEqual([
      ['Top 5%', '+2.6Top 5%', '8%'], ['you', '+4.1you', '71%'], ['Top 1%', '+4.6Top 1%', '92%'],
    ]);
    expect(labels[2].getAttribute('data-end')).toBe('right');
    expect(text('[data-status-next-body]')).toBe('Your index has to reach +4.6 to make Top 1%. The line moves as other members play, so it can come to you too.');
    expect(css).toMatch(/\.st-track \{[^}]*top:6px; height:4px;/);
    expect(css).toMatch(/\.st-you \{[^}]*width:12px; height:12px; border-radius:50%;/);
    expect(css).toMatch(/\.st-sl\[data-end="right"\] \{ transform:translateX\(-75%\); \}/);
  });
  it('(d) the scale is proportional between the two lines and clamped to 8%–92%', () => {
    expect([SCALE_LEFT, SCALE_RIGHT]).toEqual([8, 92]);
    expect(scalePosition(-0.2, -0.2, -2.6)).toBe(8);
    expect(scalePosition(-2.6, -0.2, -2.6)).toBe(92);
    expect(scalePosition(-0.8, -0.2, -2.6)).toBeCloseTo(29, 5);
    expect(scalePosition(-2.0, -0.2, -2.6)).toBeCloseTo(71, 5);
    /* Outside either line: held at the tick, never past it. */
    expect(scalePosition(3, -0.2, -2.6)).toBe(8);
    expect(scalePosition(-9, -0.2, -2.6)).toBe(92);
    /* The other sign convention places the dot identically. */
    expect(scalePosition(1.4, 0.2, 2.6)).toBeCloseTo(50, 5);
    /* Nothing to measure with: the held tick, never NaN. */
    expect(scalePosition(null, -0.2, -2.6)).toBe(8);
    expect(scalePosition(-1, -1, -1)).toBe(8);
  });
  it('(e) not in yet: the dimmed 5% plate, both ticks with only the right one labelled, and the you dot fixed at 30%', async () => {
    await card(NOT_IN);
    await waitFor(() => expect(state()).toBe('e'));
    const plate = q('[data-status-next-card] [data-status-plate]')!;
    expect(plate.getAttribute('data-status-plate')).toBe('top5');
    expect(plate.getAttribute('data-dim')).toBe('true');
    expect(plateCss).toMatch(/\.st-plate\[data-dim="true"\] \{ opacity:\.55; \}/);
    expect(text('[data-status-next-title]')).toBe('Top 5% next');
    expect(text('[data-status-next-sub]')).toBe('24th of 82 men');
    expect(text('[data-status-own-figure]')).toBe('7.2');
    expect(text('[data-status-next-unit]')).toBe('to go');
    expect(qa('[data-status-tick]').map((t) => [t.getAttribute('data-status-tick'), t.style.left])).toEqual([['held', '8%'], ['next', '92%']]);
    expect(SCALE_UNHELD).toBe(30);
    expect(q('[data-status-you]')!.style.left).toBe('30%');
    expect(qa('[data-status-scale-label]').map((l) => [l.getAttribute('data-status-scale-label'), l.textContent, l.style.left])).toEqual([
      ['you', '4.6you', '30%'], ['Top 5%', '+2.6Top 5%', '92%'],
    ]);
    expect(text('[data-status-next-body]')).toBe('Get your index to +2.6 and you hold Top 5%. The line moves as other members play.');
  });
  it('(e) the dot stays at 30% whatever the gap, while (d) still moves with the index', async () => {
    for (const gap of [0.4, 12.5]) {
      await card({ ...NOT_IN, gap, index: -2.6 + gap, index_text: String(gap) });
      await waitFor(() => expect(state()).toBe('e'));
      expect(q('[data-status-you]')!.style.left).toBe('30%');
      cleanup();
    }
    await card({ ...CHASING, index: -3.1, index_text: '+3.1' });
    await waitFor(() => expect(state()).toBe('d'));
    expect(parseFloat(q('[data-status-you]')!.style.left)).toBeCloseTo(29, 5);
  });
  it('a distance is one decimal and never signed', () => {
    expect([distance(1.3), distance(-0.1), distance(4.84), distance(2), distance(null)]).toEqual(['1.3', '0.1', '4.8', '2.0', '']);
  });
  it.each([['a', WOMEN_WAIT], ['b', AT_RISK], ['c', TOP1], ['d', CHASING], ['e', NOT_IN]] as const)('records status_next_line_viewed with state %s', async (letter, data) => {
    await card(data);
    await waitFor(() => expect(h.track).toHaveBeenCalledWith('status_next_line_viewed', { state: letter }));
  });
  it('sits on the owner\'s Handicap tab only, directly under the index section', () => {
    const dash = read('src/components/profile/handicap/whs/HandicapDashboard.tsx');
    expect(dash).toMatch(/<IndexSection [^\n]*\/>\n[^\n]*\n\s*\{isOwnProfile && !readOnly && <YourNextLine userId=\{userId\} \/>\}\n\s*<WhatsNextSection/);
    const users = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !f.includes('test') && read(join('src', f)).includes('<YourNextLine'));
    expect(users.map((f) => f.replace(/\\/g, '/'))).toEqual(['components/profile/handicap/whs/HandicapDashboard.tsx']);
    expect(css).toMatch(/\.st-next \{ background:#16161A; border-radius:18px; padding:14px;/);
  });
  it('the deep link switches to the Handicap tab, scrolls to the card and strips itself, on your own profile only', () => {
    const page = read('src/pages/ProfilePageV2.tsx');
    const at = page.indexOf("if (searchParams.get('status') !== 'next'");
    const effect = page.slice(at, at + 1400);
    expect(at).toBeGreaterThan(0);
    expect(effect).toContain('if (!isSelf) { strip(); return; }');
    expect(effect).toMatch(/if \(searchParams\.get\('tab'\) !== 'handicap'\) \{\s*const next = new URLSearchParams\(searchParams\); next\.set\('tab', 'handicap'\);/);
    expect(effect).toContain("document.querySelector('[data-status-next]')");
    expect(effect).toContain("card.scrollIntoView({ block: 'start', behavior: 'smooth' })");
    expect(effect).toContain("next.delete('status')");
  });
  it('status arrival retains exclusive scrolling after its parameter is consumed, while ordinary tab arrivals still scroll', async () => {
    const page = read('src/pages/ProfilePageV2.tsx');
    expect(page).toContain("const statusScrollOwnsArrival = useRef(searchParams.get('status') === 'next')");
    expect(page).toContain("if (searchParams.get('status') === 'next') statusScrollOwnsArrival.current = true");
    expect(page).toContain('!statusScrollOwnsArrival.current && !(initialTab');
    const scroll = vi.fn();
    function Arrival({ statusNext }: { statusNext: boolean }) {
      const ref = React.useRef<HTMLElement>(null);
      const owns = React.useRef(statusNext);
      if (statusNext) owns.current = true;
      useDeepLinkTabScroll(ref, 'handicap', true, !owns.current, 'handicap', 'overview');
      return <section ref={(el) => { ref.current = el; if (el) el.scrollIntoView = scroll; }} />;
    }
    const view = render(<Arrival statusNext />);
    view.rerender(<Arrival statusNext={false} />);
    await act(async () => { await new Promise(requestAnimationFrame); });
    expect(scroll).not.toHaveBeenCalled();
    view.unmount();
    render(<Arrival statusNext={false} />);
    await waitFor(() => expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' }));
  });
});

describe('Brief 227 §6 the earned moment', () => {
  const status = (id: number, tier: StatusTier, over: Partial<UnseenStatus> = {}): UnseenStatus => ({
    id, tier, pct: tier === 'top1' ? '1%' : '5%', index: -3.1, index_text: '+3.1', rank: 3, rank_text: '3rd', pool_size: 82, pool_label: 'men', created_at: '2026-12-20T10:00:00Z', ...over,
  });
  const honour = (id: number, tier: UnseenHonour['tier']): UnseenHonour => ({ id, kind: 'courses_played', scope_key: '', label: 'Courses played', tier, value: 50, next_tier: null, next_at: null, holders: 4, rarity_pct: 2, created_at: '2026-12-20T10:00:00Z' });
  const seen = () => h.rpc.mock.calls.filter((c) => c[0] === 'mark_honours_seen').map((c) => (c[1] as { p_ids: number[] }).p_ids);

  it('orders status events best tier first', () => {
    expect(statusBestFirst([status(1, 'top5'), status(2, 'top1'), status(3, 'top5')]).map((e) => e.id)).toEqual([2, 1, 3]);
  });
  it('shows the sheet of mock part 11 and marks it seen as it is shown', async () => {
    h.answers.get_unseen_status = [status(41, 'top5')];
    h.answers.get_unseen_honours = [];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(q('[data-status-earned]')).not.toBeNull());
    expect(q('[data-status-earned]')!.getAttribute('data-status-earned')).toBe('41');
    expect(q('.st-bigplate [data-status-plate]')!.getAttribute('data-size')).toBe('big');
    expect(q('[data-status-earned]')!.style.getPropertyValue('--st-glow')).toBe('rgba(174,183,195,.22)');
    expect(q('.st-glow')).not.toBeNull();
    expect(text('[data-status-earned] h3')).toBe("You're Top 5%");
    expect(text('[data-status-body]')).toBe('Your index moved to +3.1. That puts you 3rd of the 82 men with a handicap on clbhouz.');
    expect(text('[data-status-body] [data-status-own-figure]')).toBe('+3.1');
    expect(qa('[data-status-earned] .hon-btn').map((b) => [b.textContent, b.classList.contains('solid')])).toEqual([['Share', false], ['See your next line', true]]);
    expect(seen()).toEqual([[41]]);
    expect(h.track).toHaveBeenCalledWith('status_earned_shown', { tier: 'top5' });
    expect(css).toMatch(/\.st-earned h3 \{[^}]*font-size:24px; font-weight:700;/);
  });
  it('status comes before honours, best first, one at a time', async () => {
    h.answers.get_unseen_status = [status(1, 'top5'), status(2, 'top1')];
    h.answers.get_unseen_honours = [honour(9, 'gold')];
    const view = mount(<HonourEarnedGate />);
    await waitFor(() => expect(q('[data-status-earned]')?.getAttribute('data-status-earned')).toBe('2'));
    expect(qa('[data-status-earned], [data-honour-earned]')).toHaveLength(1);
    expect(seen()).toEqual([[2]]);
    press(q('[data-status-earned-see]')!);
    expect(h.track).toHaveBeenCalledWith('status_earned_see', { tier: 'top1' });
    await waitFor(() => expect(q('[data-status-earned]')?.getAttribute('data-status-earned')).toBe('1'), { timeout: 4000 });
    await waitFor(() => expect(view.getByTestId('where').textContent).toBe(STATUS_NEXT_LINK));
    expect(q('[data-honour-earned]')).toBeNull();
    expect(seen()).toEqual([[2], [1]]);
  });
  it('an honour never overtakes a status read that is still on its way', async () => {
    let release: (v: unknown) => void = () => {};
    h.answers.get_unseen_status = new Promise((resolve) => { release = resolve; });
    h.answers.get_unseen_honours = [honour(9, 'gold')];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_unseen_honours'));
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(q('[data-honour-earned]')).toBeNull();
    await act(async () => { release({ data: [status(5, 'top1')], error: null }); });
    await waitFor(() => expect(q('[data-status-earned]')?.getAttribute('data-status-earned')).toBe('5'));
    expect(q('[data-honour-earned]')).toBeNull();
    expect(seen()).toEqual([[5]]);
  });
  it('a failed status read does not hold the honours back', async () => {
    h.answers.get_unseen_status = new Error('boom');
    h.answers.get_unseen_honours = [honour(9, 'gold')];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(q('[data-honour-earned]')).not.toBeNull());
    expect(q('[data-status-earned]')).toBeNull();
  });
  it.each([false, true])('a cached resume waits for the status refresh before honours (status fails: %s)', async (fails) => {
    h.answers.get_unseen_status = [];
    h.answers.get_unseen_honours = [];
    const view = mount(<HonourEarnedGate />);
    await waitFor(() => expect(view.client.getQueryState(statusKeys.unseen)?.fetchStatus).toBe('idle'));
    await waitFor(() => expect(view.client.getQueryData(['honours-unseen'])).toEqual([]));
    let release: (v: unknown) => void = () => {};
    h.answers.get_unseen_status = new Promise((resolve) => { release = resolve; });
    h.answers.get_unseen_honours = [honour(9, 'gold')];
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    await waitFor(() => expect(view.client.getQueryData(['honours-unseen'])).toEqual([honour(9, 'gold')]));
    expect(view.client.getQueryState(statusKeys.unseen)?.fetchStatus).toBe('fetching');
    expect(q('[data-honour-earned]')).toBeNull();
    expect(seen()).toEqual([]);
    await act(async () => { release(fails ? { data: null, error: { message: 'offline' } } : { data: [status(5, 'top1')], error: null }); });
    await waitFor(() => expect(seen()).toEqual([[fails ? 9 : 5]]));
    expect(q(fails ? '[data-honour-earned]' : '[data-status-earned]')).not.toBeNull();
  });
  it('waits while something else is open, and marks nothing seen until it shows', async () => {
    const blocker = document.createElement('div');
    blocker.setAttribute('role', 'dialog'); blocker.setAttribute('data-test-blocker', '');
    document.body.appendChild(blocker);
    h.answers.get_unseen_status = [status(7, 'top5')];
    h.answers.get_unseen_honours = [];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_unseen_status'));
    await act(async () => { await new Promise((r) => setTimeout(r, 100)); });
    expect(q('[data-status-earned]')).toBeNull();
    expect(seen()).toEqual([]);
    blocker.remove();
    await waitFor(() => expect(q('[data-status-earned]')).not.toBeNull(), { timeout: 3000 });
    expect(seen()).toEqual([[7]]);
  });
  it('Share sends the profile link with the status sentence', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    h.answers.get_unseen_status = [status(41, 'top5')];
    h.answers.get_unseen_honours = [];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(q('[data-status-earned-share]')).not.toBeNull());
    press(q('[data-status-earned-share]')!);
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(share.mock.calls[0][0]).toEqual({ title: 'Top 5% of men on clbhouz', text: 'Top 5% of men on clbhouz', url: `${window.location.origin}/profile/me` });
    expect(h.track).toHaveBeenCalledWith('status_earned_share', { tier: 'top5' });
    delete (navigator as { share?: unknown }).share;
  });
  it('rows that are not status events are ignored', async () => {
    h.answers.get_unseen_status = [honour(3, 'gold'), { id: 'x', tier: 'top1' }, null];
    h.answers.get_unseen_honours = [];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_unseen_status'));
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(q('[data-status-earned]')).toBeNull();
    expect(seen()).toEqual([]);
  });
});

describe('Brief 227 §7 the Activity rows and their routes', () => {
  const notif = (type: string, data: Record<string, unknown>, over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 => ({
    notif_id: 'n1', notif_type: type, created_at: new Date(Date.now() - 2 * 3_600_000).toISOString(), is_read: false,
    message: 'Index +3.1 · 3rd of 82 men', title: "You're Top 5%", entity_id: null, entity_type: null, data,
    actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null, ...over,
  } as ActivityFeedRowV2);

  it('status_earned: the large plate in the 40px slot, title and message as sent, and the tap to Your next line', () => {
    const view = mount(<LedgerRow row={notif('status_earned', { tier: 'top5', pct: '5%', index: -3.1 })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    const plate = q('[data-status-activity-plate] [data-status-plate]')!;
    expect(plate.getAttribute('data-status-plate')).toBe('top5');
    expect(plate.getAttribute('data-size')).toBe('large');
    expect(css).toMatch(/\.st-aplate \{ width:40px; display:inline-flex; justify-content:center; flex:none; \}/);
    expect(text('[data-status-activity] > b')).toBe("You're Top 5%");
    expect(text('[data-status-activity] > span')).toBe('Index +3.1 · 3rd of 82 men');
    expect(q('[data-activity-time]')!.textContent).not.toBe('');
    expect(q('[data-activity-sentence]')).toBeNull();
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/profile?tab=handicap&status=next');
    expect(h.track).toHaveBeenCalledWith('status_activity_tap', { type: 'status_earned' });
  });
  it('status_risk: the held tier\'s plate and the same destination', () => {
    const view = mount(<LedgerRow row={notif('status_risk', { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 }, { title: 'Your Top 5% is at risk', message: 'Index +2.7 · the line is +2.6' })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(q('[data-status-activity-plate] [data-status-plate]')!.getAttribute('data-kind')).toBe('silver');
    expect(text('[data-status-activity] > b')).toBe('Your Top 5% is at risk');
    expect(text('[data-status-activity] > span')).toBe('Index +2.7 · the line is +2.6');
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/profile?tab=handicap&status=next');
    expect(h.track).toHaveBeenCalledWith('status_activity_tap', { type: 'status_risk' });
  });
  it('friend_status_top1: the friend\'s avatar, no plate, and the tap to that friend\'s profile', () => {
    const view = mount(<LedgerRow row={notif('friend_status_top1', { friend_id: 'sam', index: -4.6 }, { title: 'Sam Burton is now Top 1%', message: 'Index +4.6 · tap to see his profile', actor_user_id: 'sam', actor_display_name: 'Sam Burton' })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(q('[data-status-plate]')).toBeNull();
    expect(text('[data-status-activity] > b')).toBe('Sam Burton is now Top 1%');
    expect(text('[data-status-activity] > span')).toBe('Index +4.6 · tap to see his profile');
    fireEvent.click(view.container.querySelector('[role="button"]')!);
    expect(view.getByTestId('where').textContent).toBe('/profile/sam');
    expect(h.track).toHaveBeenCalledWith('status_activity_tap', { type: 'friend_status_top1' });
  });
  it('resolve to the plate or the actor, never a crown tile', () => {
    expect(resolveKind({ notif_type: 'status_earned', data: { tier: 'top1' } })).toMatchObject({ left: 'status', right: 'none', titled: true, status: { tier: 'top1' } });
    expect(resolveKind({ notif_type: 'status_risk', data: { pct: '5%' } })).toMatchObject({ left: 'status', status: { tier: 'top5' } });
    expect(resolveKind({ notif_type: 'friend_status_top1', actor_user_id: 'sam', data: {} })).toMatchObject({ left: 'actor', right: 'none', titled: true });
  });
  it.each(['status_earned', 'status_risk', 'friend_status_top1'])('%s is not a crown type, never folds and is not retired', (type) => {
    expect(isCrownNotifType(type)).toBe(false);
    const rows = ['a', 'b', 'c'].map((id) => notif(type, { tier: 'top5', friend_id: 'sam' }, { notif_id: id }));
    expect(burstSegments(rows).every((seg) => (seg as { kind?: string }).kind !== 'burst')).toBe(true);
    expect(RETIRED_ACTIVITY_KINDS.has(type)).toBe(false);
    expect(isRetiredNotifType(type)).toBe(false);
  });
  it.each([
    ['status_earned', { tier: 'top5', pct: '5%', index: -3.1 }, null, '/profile?tab=handicap&status=next'],
    ['status_risk', { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 }, null, '/profile?tab=handicap&status=next'],
    ['friend_status_top1', { friend_id: 'sam', index: -4.6 }, null, '/profile/sam'],
    ['friend_status_top1', { index: -4.6 }, 'sam', '/profile/sam'],
  ] as const)('%s routes the same in the app and on a push tap', (type, data, actor, route) => {
    expect(getActivityLink(notif(type, data, { actor_user_id: actor }))).toBe(route);
    expect(routeForNotif({ notif_type: type, data, actor_user_id: actor } as Parameters<typeof routeForNotif>[0])).toBe(route);
  });
  it('a friend row with nobody to open is inert in the app and lands on Activity from a push', () => {
    expect(getActivityLink(notif('friend_status_top1', {}))).toBe('');
    expect(routeForNotif({ notif_type: 'friend_status_top1', data: {} } as Parameters<typeof routeForNotif>[0])).toBe('/notificationmessages');
  });
  it('the three types sit in the gamification settings group and nowhere else', () => {
    const cat = CATEGORIES.find((c) => c.key === 'gamification')!;
    for (const type of ['status_earned', 'status_risk', 'friend_status_top1']) {
      expect(cat.types).toContain(type);
      expect(CATEGORIES.filter((c) => c.types.includes(type))).toHaveLength(1);
    }
  });
});

describe('Brief 227 guards', () => {
  const code = statusFiles.filter((f) => /\.tsx?$/.test(f.name));
  it('amber is one class, used only on the viewing member\'s own figures', () => {
    const amber = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{[^}]*#F7931E[^}]*\}/g)].map((m) => m[1].trim());
    expect(amber).toEqual(['.st-own', '.st-body b.st-own', '.st-you.st-own']);
    expect(plateCss).not.toMatch(/#F7931E/i);
    for (const f of code) expect(f.text, f.name).not.toMatch(/#F7931E|247,\s*147,\s*30/i);
    /* Where the class is used: your index, your gap or margin, your dot and its label. */
    const uses = code.filter((f) => f.text.includes('st-own')).map((f) => f.name).sort();
    expect(uses).toEqual(['StatusEarnedSheet.tsx', 'StatusSheet.tsx', 'YourNextLine.tsx']);
    expect(read('src/features/status/StatusLine.tsx')).not.toContain('st-own');
    expect(read('src/features/activity-v2/components/LedgerRow.tsx')).not.toContain('st-own');
  });
  it('nothing a visitor is shown carries amber', () => {
    mount(<StatusSheet status={visitor() as MemberStatus & { tier: StatusTier }} own={false} firstName="Danny" onClose={vi.fn()} onNext={vi.fn()} />);
    expect(qa('.st-own')).toHaveLength(0);
    expect(q('[data-status-own-figure]')).toBeNull();
    cleanup();
    render(<StatusLine status={visitor() as MemberStatus & { tier: StatusTier }} onOpen={vi.fn()} />);
    expect(qa('.st-own')).toHaveLength(0);
    /* In the sheet the class sits only inside the own branch. */
    const sheet = read('src/features/status/StatusSheet.tsx');
    expect(sheet.match(/st-own/g)).toHaveLength(1);
    expect(sheet).toMatch(/\{own\s*\? <p className="st-body" data-status-body>Your Handicap Index is <b className="st-own"/);
  });
  it('every tappable is a Pressable, and nothing scales when pressed', () => {
    for (const f of code) expect(f.text, f.name).not.toMatch(/<button\b|onClick=|whileTap|active:scale/);
    const tappers = code.filter((f) => /onPress=/.test(f.text)).map((f) => f.name).sort();
    expect(tappers).toEqual(['StatusEarnedSheet.tsx', 'StatusLine.tsx', 'StatusSheet.tsx']);
    for (const f of code.filter((x) => /onPress=/.test(x.text))) expect(f.text).toContain("import Pressable from '@/components/ui/Pressable'");
    expect(css + plateCss).not.toMatch(/:active|scale\(/);
  });
  it('font weights are 400, 500, 600 or 700 only', () => {
    const weights = [...(css + plateCss).matchAll(/font-weight:\s*(\d+)/g)].map((m) => m[1]);
    expect(weights.length).toBeGreaterThan(0);
    for (const w of weights) expect(['400', '500', '600', '700']).toContain(w);
    for (const f of code) for (const m of f.text.matchAll(/fontWeight:\s*(\d+)/g)) expect(['400', '500', '600', '700']).toContain(m[1]);
  });
  it('nothing can overflow at 320px: every row shrinks and every text cell wraps inside its box', () => {
    for (const cls of ['st-line', 'st-line-in', 'st-line-text', 'st-sheet', 'st-sec', 'st-next', 'st-nl-top']) {
      expect(css, cls).toMatch(new RegExp(`\\.${cls} \\{[^}]*min-width:0`));
    }
    expect(css).toMatch(/\.st-nl-top > \.st-nl-mid \{ flex:1; min-width:0; \}/);
    expect(css).toMatch(/\.st-line-text \{[^}]*overflow-wrap:anywhere/);
    expect(css).toMatch(/\.st-nl-mid > b \{[^}]*overflow-wrap:anywhere/);
    expect(css).toMatch(/\.st-nl-mid > span \{[^}]*overflow-wrap:anywhere/);
    expect(css).toMatch(/\.st-body \{[^}]*overflow-wrap:anywhere/);
    expect(css).toMatch(/\.st-ladder > div \{[^}]*min-width:0/);
  });
  it('the events are the seven the brief names', () => {
    const all = code.map((f) => f.text).join('\n') + read('src/features/honours/HonourEarnedGate.tsx')
      + read('src/features/activity-v2/components/LedgerRow.tsx') + read('src/pages/ProfilePageV2.tsx');
    const names = [...new Set([...all.matchAll(/track\('(status_[a-z_]+)'/g)].map((m) => m[1]))].sort();
    expect(names).toEqual(['status_activity_tap', 'status_earned_see', 'status_earned_share', 'status_earned_shown', 'status_line_tap', 'status_next_line_viewed', 'status_sheet_next_tap']);
  });
  it('no tier line is written down in the app', () => {
    for (const f of code) expect(f.text, f.name).not.toMatch(/[+-]?4\.6|[+-]?2\.6|\b0\.3\b/);
  });
});

describe('Brief 227 §9 the Stage B leftovers', () => {
  it('the weekly digest is gone from the dispatcher and the push copy', () => {
    expect(read('supabase/functions/gam-notifications-dispatcher/index.ts')).not.toMatch(/weekly_digest|digest/i);
    expect(read('supabase/functions/_shared/pushCopy.ts')).not.toMatch(/digest/i);
  });
  it('the two files are deleted and the two job descriptions reworded', () => {
    expect(() => read('supabase/functions/gam-evaluator/legendTitleTrigger_test.ts')).toThrow();
    expect(() => read('src/lib/gam/seasonClock.ts')).toThrow();
    const jobs = read('src/features/admin/components/health/jobNames.ts');
    expect(jobs).toContain("what: 'Sends pending crown, record, honour and round-award pushes every minute.'");
    expect(jobs).toContain("what: 'Scores new rounds every minute: round stats, crowns, course records and round awards.'");
  });
});
