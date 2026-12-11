/** MESSAGES AMBER GLASS — rewritten to Brief 158 §10.1 values (same five it() blocks). */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(() => Promise.resolve({ data: null, error: null })) } }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'personal', actorId: 'me' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useAllScores: () => ({ data: [] }) }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));

import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';

afterEach(cleanup);
const base = { id: 'm1', conversation_id: 'c1', sender_actor_type: 'personal', sender_actor_id: 'me', sender_user_id: 'me', sender_name: 'Me', sender_avatar_url: null, sender_username: 'me', sender_verified: null, type: 'text', body: 'Hello there', attachments: null, metadata: null, reply_to_id: null, reply_preview: null, edited_at: null, deleted_at: null, created_at: '2026-10-29T06:44:00Z', reactions: [], status: 'sent' };
const mount = (over: Record<string, unknown> = {}, isOutgoing = true) => render(<MemoryRouter><MessageBubble message={{ ...base, ...over } as never} isOutgoing={isOutgoing} isFirstOfRun isLastOfRun showTicks={false} /></MemoryRouter>).container;
const bubbleOf = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('div')].find(d => d.style.maxWidth === '78%')!;
const ns = (v: string | null | undefined) => (v ?? '').replace(/\s+/g, '').replace(/0\.(\d)0\b/g, '0.$1');
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };

describe('own bubble amber glass', () => {
  it('(a) outgoing bubble: msg-glass-mine, #F8FAFC text, exact .msg-glass-mine rule', () => {
    const b = bubbleOf(mount());
    expect(b.className).toContain('msg-glass-mine');
    expect(b.style.color).toBe(rgb('#F8FAFC'));
    const css = readFileSync('src/features/messaging-dark/messages-dark.css', 'utf8');
    expect(css).toContain('.msg-glass-mine { background: linear-gradient(165deg, rgba(255,184,96,0.62) 0%, rgba(247,147,30,0.40) 45%, rgba(247,147,30,0.30) 100%); box-shadow: inset 0 1px 0 rgba(255,232,195,0.75), inset 0 0 0 1px rgba(255,190,110,0.55), 0 8px 22px -10px rgba(247,147,30,0.55); -webkit-backdrop-filter: blur(18px) saturate(1.4); backdrop-filter: blur(18px) saturate(1.4); color: #F8FAFC; }');
  });
  it('(b) incoming bubble: msg-glass-theirs, not ec-glass, no amber', () => {
    const b = bubbleOf(mount({ sender_user_id: 't', sender_actor_id: 't' }, false));
    expect(b.className).toContain('msg-glass-theirs');
    expect(b.className).not.toContain('ec-glass');
    expect(b.outerHTML).not.toMatch(/247, ?147, ?30/);
  });
  it('(c) outgoing reply quote: 3px #FFB25E rule and name at 600, #F1DFC9 snippet', () => {
    const c = mount({ reply_preview: { id: 'r', sender_name: 'Thomas', body: 'See you on the 1st', type: 'text', sender_actor_type: 'personal', sender_actor_id: 't' } });
    const quote = c.querySelector<HTMLElement>('[data-reply-quote]')!;
    expect(quote.style.borderLeftWidth).toBe('3px');
    expect(rgb(quote.style.borderLeftColor.startsWith('#') ? quote.style.borderLeftColor : '#000000') === rgb('#FFB25E') || quote.style.borderLeftColor === rgb('#FFB25E')).toBe(true);
    const [name, snippet] = [...quote.querySelectorAll<HTMLElement>('span')];
    expect(name.style.color).toBe(rgb('#FFB25E'));
    expect(name.style.fontWeight).toBe('600');
    expect(snippet.style.color).toBe(rgb('#F1DFC9'));
  });
  it('(d) outgoing action row: rgba(255,255,255,0.08) top edge and #F8FAFC', () => {
    const c = mount({ metadata: { action: { label: 'Connect your handicap', route: '/settings' } } });
    const btn = c.querySelector<HTMLElement>('button.w-full')!;
    expect(ns(btn.style.borderTopColor)).toBe(ns('rgba(255,255,255,0.08)'));
    expect(btn.style.color).toBe(rgb('#F8FAFC'));
  });
  it('(e) reaction chip is #26262D with its count INK_2', () => {
    const c = mount({ reactions: [{ emoji: '👍', actor_id: 'x', actor_type: 'personal', user_id: 'x' }, { emoji: '👍', actor_id: 'y', actor_type: 'personal', user_id: 'y' }] });
    const chip = c.querySelector<HTMLElement>('[data-reaction-chip="👍"]')!;
    expect(chip.style.background).toBe(rgb('#26262D'));
    const count = [...chip.querySelectorAll<HTMLElement>('span')].find(sp => sp.textContent === '2')!;
    expect(count.style.color).toBe(rgb('#A9B4C0'));
  });
});
