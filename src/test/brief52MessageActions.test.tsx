import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import en from '@/locales/en/messaging.json';
import type { ThreadMessage } from '@/types/messaging';
import { messageActions } from '@/pages/messaging-v2/messageActionRules';

const { reportSpy } = vi.hoisted(() => ({ reportSpy: vi.fn() }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: (props: unknown) => { reportSpy(props); return null; } }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => null }));
vi.mock('@/pages/messaging-v2/MessageImage', () => ({ MessageImage: () => null }));
vi.mock('@/pages/messaging-v2/VoiceNote', () => ({ VoiceNote: () => null }));
vi.mock('@/pages/messaging-v2/ShareCards', () => ({ RoundShareCardView: () => null, CourseShareCardView: () => null }));
vi.mock('@/components/shared/media/MediaPreviewViewer', () => ({ MediaPreviewViewer: () => null }));
vi.mock('@/hooks/messaging/useSignedUrl', () => ({ getSignedUrl: vi.fn() }));

import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';

const i18n = createInstance();
void i18n.init({ lng: 'en', initAsync: false, resources: { en: { messaging: en } } });
const base: ThreadMessage = {
  id: 'last-message', conversation_id: 'club-thread', sender_actor_type: 'business',
  sender_actor_id: 'club', sender_user_id: 'club-owner', sender_name: 'The Club',
  sender_avatar_url: null, sender_username: null, sender_verified: null,
  type: 'action', body: 'Thank you for playing both courses.', attachments: null,
  metadata: null, reply_to_id: null, reply_preview: null, edited_at: null,
  deleted_at: null, created_at: '2026-11-29T08:50:00', reactions: [],
};
const east = { label: 'Review the East Course', route: '/courses/east?tab=reviews' };
const west = { label: 'Review the West Course', route: '/courses/west?tab=reviews' };
function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname + location.search}</output>; }
function mount(metadata: ThreadMessage['metadata'] = null, outgoing = false, last = true, deleted = false) {
  return render(<I18nextProvider i18n={i18n}><MemoryRouter>
    <MessageBubble message={{ ...base, metadata, deleted_at: deleted ? base.created_at : null }} isOutgoing={outgoing} isFirstOfRun isLastOfRun={last} showTicks={outgoing} />
    <Location />
  </MemoryRouter></I18nextProvider>);
}
afterEach(() => { cleanup(); reportSpy.mockClear(); });

describe('Brief 52 message action contract', () => {
  it('two rows share one bubble in order and navigate independently', () => {
    const { container } = mount({ actions: [east, west] });
    const bubbles = [...container.querySelectorAll<HTMLElement>('div')].filter(node => node.style.maxWidth === '78%');
    expect(bubbles).toHaveLength(1);
    const [bubble] = bubbles;
    if (!bubble) throw new Error('Missing message bubble');
    expect(within(bubble).getAllByRole('button').map(button => button.getAttribute('aria-label') ?? button.textContent)).toEqual([east.label, west.label]);
    fireEvent.click(screen.getByRole('button', { name: east.label }));
    expect(screen.getByTestId('location').textContent).toBe(east.route);
    fireEvent.click(screen.getByRole('button', { name: west.label }));
    expect(screen.getByTestId('location').textContent).toBe(west.route);
  });
  it('valid actions suppress the legacy first row without duplication', () => {
    expect(messageActions({ actions: [east, west], action: east }, false)).toEqual([east, west]);
  });
  it('drops absolute and protocol-relative routes but keeps a valid row', () => {
    expect(messageActions({ actions: [{ label: 'Absolute', route: 'https://example.com' }, { label: 'Protocol relative', route: '//example.com' }, east] }, false)).toEqual([east]);
  });
  it('caps four valid rows at three in display order', () => {
    const third = { label: 'Third', route: '/third' };
    expect(messageActions({ actions: [east, west, third, { label: 'Fourth', route: '/fourth' }] }, false)).toEqual([east, west, third]);
  });
  it('filters invalid rows before applying the three-row cap', () => {
    expect(messageActions({ actions: [null, {}, east, west, { label: 'Third', route: '/third' }] }, false)).toHaveLength(3);
  });
  it.each([[], [{ label: 'Bad', route: '//external' }], 'not-an-array'])('empty or invalid actions fall back to the legacy row (%j)', actions => {
    expect(messageActions({ actions, action: east }, false)).toEqual([east]);
  });
  it('rejects empty, whitespace and non-string labels on both paths', () => {
    for (const label of ['', '   ', 42]) {
      const invalid = { label, route: '/valid' };
      expect(messageActions({ actions: [invalid], action: invalid }, false)).toEqual([]);
    }
  });
  it('rejects an embedded scheme and trims a valid internal route', () => {
    expect(messageActions({ actions: [{ label: 'Bad', route: '/https://external' }, { ...east, route: ' /east ' }] }, false)).toEqual([{ ...east, route: '/east' }]);
  });
  it('deleted messages render no array or legacy action rows', () => {
    mount({ actions: [east, west], action: east }, false, true, true);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(messageActions({ actions: [east], action: east }, true)).toEqual([]);
  });
});

describe('Brief 52 report lifecycle', () => {
  // Brief 158 §10.2 — Report moved from the meta line into the message menu.
  const longPress = (container: HTMLElement) => {
    vi.useFakeTimers();
    const target = container.querySelector<HTMLElement>('[aria-haspopup="menu"]');
    if (!target) { vi.useRealTimers(); return false; }
    act(() => { fireEvent.pointerDown(target); vi.advanceTimersByTime(480); });
    vi.useRealTimers();
    return true;
  };
  it('an incoming message menu (long-press) has Report, which opens its own ReportSheet', () => {
    const { container } = mount();
    expect(longPress(container)).toBe(true);
    const report = screen.getByRole('menuitem', { name: en.menu.report });
    fireEvent.click(report);
    expect(reportSpy).toHaveBeenLastCalledWith(expect.objectContaining({ open: true, reportType: 'message', reportedUserId: 'club-owner', reportedConversationId: 'club-thread', reportedMessageId: 'last-message' }));
  });
  it('the meta line has no Report button and no separator dot', () => {
    const { container } = mount();
    const meta = container.querySelector<HTMLElement>('[data-meta-line]');
    expect(meta?.textContent).toBe('08:50');
    expect(meta?.textContent).not.toContain('·');
    expect(screen.queryByRole('button', { name: en.a11y.reportMessage })).toBeNull();
  });
  it('outgoing: no Report in its menu, no ReportSheet, and the meta line reads Sent 08:50', () => {
    const { container } = mount(null, true);
    expect(reportSpy).not.toHaveBeenCalled();
    expect(container.querySelector('[data-meta-line]')?.textContent).toBe('Sent 08:50');
    expect(longPress(container)).toBe(true);
    expect(screen.queryByRole('menuitem', { name: en.menu.report })).toBeNull();
  });
  it('a deleted incoming message has no menu and no ReportSheet', () => {
    const { container } = mount(null, false, true, true);
    expect(container.querySelector('[aria-haspopup="menu"]')).toBeNull();
    expect(reportSpy).not.toHaveBeenCalled();
  });
});
