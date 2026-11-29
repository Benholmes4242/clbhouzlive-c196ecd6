import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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
void i18n.init({ lng: 'en', initImmediate: false, resources: { en: { messaging: en } } });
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
  it('incoming last-of-run reports its own message from the time line', () => {
    const { container } = mount();
    const report = screen.getByRole('button', { name: en.a11y.reportMessage });
    const meta = report.parentElement;
    expect(meta?.querySelector('span')?.textContent).toBe('08:50');
    expect(meta?.querySelector('[aria-hidden="true"]')?.textContent).toBe('·');
    expect(container.querySelector('.lucide-flag')).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(report);
    expect(reportSpy).toHaveBeenLastCalledWith(expect.objectContaining({ open: true, reportType: 'message', reportedUserId: 'club-owner', reportedConversationId: 'club-thread', reportedMessageId: 'last-message' }));
  });
  it('incoming non-last bubbles keep the sheet but have no Report trigger', () => {
    mount(null, false, false);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(reportSpy).toHaveBeenCalledWith(expect.objectContaining({ open: false, reportedMessageId: base.id }));
  });
  it('outgoing last-of-run has ticks and no Report or report sheet', () => {
    const { container } = mount(null, true);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(container.querySelectorAll('.lucide-check')).toHaveLength(2);
    expect(reportSpy).not.toHaveBeenCalled();
  });
  it('deleted incoming last-of-run has no Report or report sheet', () => {
    mount(null, false, true, true);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(reportSpy).not.toHaveBeenCalled();
  });
});