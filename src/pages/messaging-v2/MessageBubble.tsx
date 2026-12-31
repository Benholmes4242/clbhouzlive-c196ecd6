/**
 * Brief 158 §4/§5 — one message (or one album) in a thread.
 *
 * Yours: `.msg-glass-mine` (lit amber glass). Theirs: `.msg-glass-theirs`
 * (smoked). Radius 20 with 6 on the run side. The meta line under a run comes
 * from threadRules.metaLine; the Seen line arrives finished as `seenLine` from
 * ThreadV2Page (this component calls no read hook and falls back to
 * "Sent hh:mm"). A 480ms long-press opens MessageActionsMenu; the wrapper is
 * aria-haspopup="menu" with tabIndex 0 and never role="button" (Brief 52
 * counts the bubble's buttons). Press feedback is opacity only.
 */
import React, { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { AlertCircle, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { INK_ON_LIGHT } from '@/lib/tokens/surfaces';
import { ReportSheet } from '@/components/moderation/ReportSheet';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import type { ThreadMessage, MessageReaction, MessageAttachment } from '@/types/messaging';
import { Button } from '@/components/ui/button';
import { messageActions } from './messageActionRules';
import { MessageImage } from './MessageImage';
import { VoiceNote } from './VoiceNote';
import { MessageVideo } from './MessageVideo';
import { MediaPreviewViewer } from '@/components/shared/media/MediaPreviewViewer';
import { getSignedUrl } from '@/hooks/messaging/useSignedUrl';
import type { OrderedMediaItem } from '@/components/shared/media/types';
import { MSG } from '@/features/messaging-dark/tokens';
import { RoundShareCardView, CourseShareCardView } from './ShareCards';
import type { RoundShareCard } from '@/hooks/messaging/useRoundShareCards';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { toast } from '@/lib/toast';
import { MessageActionsMenu, type MenuRect } from './MessageActionsMenu';
import { albumLayout, attachmentsOf, menuItems, metaLine, youLine, type MenuItem } from './threadRules';

const FIGS: React.CSSProperties = { fontVariantNumeric: 'tabular-nums' };
const R_LG = 20;
const R_SM = 6;
export const LONG_PRESS_MS = 480;

interface Props {
  message: ThreadMessage;
  isOutgoing: boolean;
  isFirstOfRun: boolean;
  isLastOfRun: boolean;
  /** Your last non-deleted sent message: its meta line reads Sent / Seen. */
  showTicks: boolean;
  onRetry?: (clientId: string) => void;
  /** Brief 159 §1g — remove a failed pending message (one tap). */
  onRemove?: (clientId: string) => void;
  /** MS3 §4 — card data for a round_share message; absent renders the body. */
  roundShareCard?: RoundShareCard;
  /** §11 the finished Seen line; absent falls back to "Sent hh:mm". */
  seenLine?: string | null;
  /** Group thread: the sender name sits above each run of theirs. */
  isGroup?: boolean;
  /** The acting actor, for the amber ring on reactions you gave. */
  selfActor?: { actorType: string; actorId: string } | null;
  /** §4 album: consecutive image-only messages drawn as one (message is album[0]). */
  album?: ThreadMessage[];
  onToggleReaction?: (message: ThreadMessage, emoji: string) => void;
  onReply?: (message: ThreadMessage) => void;
  onEdit?: (message: ThreadMessage) => void;
  onDelete?: (message: ThreadMessage) => void;
  onHide?: (message: ThreadMessage) => void;
  /** Tapping a quote scrolls its original into view when loaded. */
  onQuoteTap?: (messageId: string) => void;
}

function groupReactions(rs: MessageReaction[], self: Props['selfActor']): { emoji: string; count: number; mine: boolean }[] {
  const map = new Map<string, { count: number; mine: boolean }>();
  for (const r of rs) {
    const cur = map.get(r.emoji) ?? { count: 0, mine: false };
    cur.count += 1;
    if (self && r.actor_type === self.actorType && r.actor_id === self.actorId) cur.mine = true;
    map.set(r.emoji, cur);
  }
  return Array.from(map.entries()).map(([emoji, v]) => ({ emoji, ...v }));
}

/** The pressed element, cloned into the menu overlay at the same size. */
const PreviewClone: React.FC<{ node: HTMLElement }> = ({ node }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    const clone = node.cloneNode(true) as HTMLElement;
    clone.style.maxWidth = 'none';
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.margin = '0';
    host.appendChild(clone);
    return () => { host.removeChild(clone); };
  }, [node]);
  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
};

export const MessageBubble: React.FC<Props> = ({
  message, isOutgoing, isFirstOfRun, isLastOfRun, showTicks, onRetry, onRemove, roundShareCard,
  seenLine, isGroup, selfActor, album, onToggleReaction, onReply, onEdit, onDelete, onHide, onQuoteTap,
}) => {
  const { t } = useTranslation('messaging');
  const navigate = useNavigate();
  const isDeleted = message.deleted_at != null;
  const isSystem = message.type === 'system';
  const [showReport, setShowReport] = useState(false);
  const [viewer, setViewer] = useState<{ items: OrderedMediaItem[]; index: number } | null>(null);
  const [menu, setMenu] = useState<{ target: ThreadMessage; rect: MenuRect; node: HTMLElement } | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const pressRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  const topInner = isFirstOfRun ? R_LG : R_SM;
  const bottomInner = isLastOfRun ? R_LG : R_SM;
  const borderRadius = isOutgoing
    ? `${R_LG}px ${topInner}px ${bottomInner}px ${R_LG}px`
    : `${topInner}px ${R_LG}px ${R_LG}px ${bottomInner}px`;

  // ── long-press → menu ─────────────────────────────────────────────────
  const openMenu = (target: ThreadMessage, el: HTMLElement | null) => {
    if (!el || menuItems(target, isOutgoing).length === 0) return;
    const r = el.getBoundingClientRect();
    setMenu({ target, node: el, rect: { top: r.top, left: r.left, width: r.width, height: r.height } });
  };
  const pressHandlers = (target: ThreadMessage, getEl: () => HTMLElement | null) => ({
    onPointerDown: () => {
      firedRef.current = false;
      if (pressRef.current) window.clearTimeout(pressRef.current);
      pressRef.current = window.setTimeout(() => { firedRef.current = true; openMenu(target, getEl()); }, LONG_PRESS_MS);
    },
    onPointerUp: () => { if (pressRef.current) window.clearTimeout(pressRef.current); pressRef.current = null; },
    onPointerCancel: () => { if (pressRef.current) window.clearTimeout(pressRef.current); pressRef.current = null; },
    onPointerLeave: () => { if (pressRef.current) window.clearTimeout(pressRef.current); pressRef.current = null; },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onClickCapture: (e: React.MouseEvent) => { if (firedRef.current) { e.stopPropagation(); e.preventDefault(); firedRef.current = false; } },
  });

  const handleAction = (item: MenuItem) => {
    const target = menu?.target ?? message;
    setMenu(null);
    if (item === 'copy') {
      const body = target.body ?? '';
      // Brief 159 §7b — a missing or failing clipboard says so.
      const failed = () => toast.error(t('toast.copyFailed', { defaultValue: "Couldn't copy" }));
      try {
        const p = navigator.clipboard?.writeText?.(body);
        if (!p) { failed(); return; }
        void p.then(() => toast.success(t('toast.copied', { defaultValue: 'Copied' })), failed);
      } catch { failed(); }
      return;
    }
    if (item === 'retry') { if (target.client_id) onRetry?.(target.client_id); return; }
    if (item === 'remove') { if (target.client_id) onRemove?.(target.client_id); return; }
    if (item === 'report') { setShowReport(true); return; }
    if (item === 'reply') onReply?.(target);
    if (item === 'edit') onEdit?.(target);
    if (item === 'delete') onDelete?.(target);
    if (item === 'hide' && !isOutgoing) onHide?.(target);
  };

  // ── system line ───────────────────────────────────────────────────────
  if (isSystem) {
    return (
      <div data-msg-id={message.id} data-system-message style={{ textAlign: 'center', fontSize: 12.5, color: MSG.INK_3, lineHeight: 1.4, margin: '8px 24px 2px' }}>
        {youLine(message.body ?? '', message, selfActor)}
      </div>
    );
  }

  const albumMsgs = album && album.length > 0 ? album : null;
  const allReactions = albumMsgs ? albumMsgs.flatMap((m) => m.reactions ?? []) : (message.reactions ?? []);
  const reactions = groupReactions(allReactions, selfActor ?? null);
  const actions = messageActions(message.metadata, isDeleted);

  const atts: MessageAttachment[] = attachmentsOf(message);
  const images = atts.filter((a) => a.kind === 'image');
  const voices = atts.filter((a) => a.kind === 'voice');
  const hasBody = !!message.body?.trim();
  const reply = message.reply_preview;
  /* Brief 241: a video is drawn and framed as a photo is. */
  const videos = atts.filter((a) => a.kind === 'video').map((a): MessageAttachment => ({
    ...a, uploadStatus: message.status === 'failed' ? 'failed' : message.status === 'sending' ? 'uploading' : message.status === 'sent' ? 'uploaded' : a.uploadStatus,
  }));
  const imageOnly = images.length + videos.length > 0 && voices.length === 0 && !hasBody && !reply;
  const voiceOnly = voices.length > 0 && images.length + videos.length === 0 && !hasBody && !reply;

  const openVideo = async (att: MessageAttachment) => {
    const url = att.localUrl ?? (att.path ? await getSignedUrl(att.path) : null);
    if (!url) return;
    const poster = att.poster ? await getSignedUrl(att.poster) : null;
    setViewer({ items: [{ id: att.path || att.localUrl || 'video', type: 'video', previewUrl: url, thumbnailUrl: poster ?? undefined, order: 0 }], index: 0 });
  };

  const openViewer = async (list: MessageAttachment[], tappedIndex: number, fallbackUrl: string) => {
    const resolved = await Promise.all(
      list.map(async (att, i): Promise<OrderedMediaItem | null> => {
        let url: string | null = att.localUrl ?? null;
        if (!url && att.path) url = await getSignedUrl(att.path);
        if (!url && i === tappedIndex) url = fallbackUrl;
        if (!url) return null;
        return { id: att.path ?? att.localUrl ?? `img-${i}`, type: 'image', previewUrl: url, order: i };
      }),
    );
    const items = resolved.filter((x): x is OrderedMediaItem => x !== null);
    if (items.length === 0) return;
    const idx = items.findIndex((it) => it.order === tappedIndex);
    setViewer({ items, index: idx < 0 ? 0 : idx });
  };

  // ── quote ─────────────────────────────────────────────────────────────
  const quotesYou = !!reply && !!selfActor && reply.sender_actor_type === selfActor.actorType && reply.sender_actor_id === selfActor.actorId;
  const quote = reply ? (
    <button
      type="button"
      data-reply-quote
      onClick={(e) => { e.stopPropagation(); onQuoteTap?.(reply.id); }}
      className="active:opacity-60"
      style={{
        display: 'block', width: 'auto', textAlign: 'left', border: 'none', cursor: 'pointer',
        padding: '7px 10px', borderRadius: 12, margin: '-1px -4px 6px', minWidth: 0,
        background: isOutgoing ? 'rgba(10,10,12,0.28)' : 'rgba(255,255,255,0.07)',
        borderLeft: `3px solid ${isOutgoing ? MSG.AMBER_SOFT : quotesYou ? MSG.AMBER : MSG.INK_2}`,
      }}
    >
      <span
        className="truncate"
        style={{ display: 'block', fontSize: 12.5, fontWeight: 600, lineHeight: 1.3, color: isOutgoing ? MSG.AMBER_SOFT : quotesYou ? MSG.AMBER : MSG.INK_2 }}
      >
        {quotesYou && !isOutgoing ? t('shared.you', { defaultValue: 'You' }) : reply.sender_name ?? t('bubble.unknownSender', { defaultValue: 'Deleted member' })}
      </span>
      <span
        className="truncate"
        style={{ display: 'block', fontSize: 13, lineHeight: 1.3, color: isOutgoing ? '#F1DFC9' : MSG.INK_2, maxWidth: '100%' }}
      >
        {reply.deleted ? t('bubble.deleted', { defaultValue: 'Message deleted' }) : reply.body?.trim() || `[${reply.type}]`}
      </span>
    </button>
  ) : null;

  // ── the bubble ────────────────────────────────────────────────────────
  const glassClass = isDeleted || imageOnly ? undefined : isOutgoing ? 'msg-glass-mine' : 'msg-glass-theirs';
  let inner: React.ReactNode;
  if (isDeleted) {
    inner = isOutgoing ? t('bubble.deletedMine', { defaultValue: 'You deleted this message' }) : t('bubble.deleted', { defaultValue: 'Message deleted' });
  } else if (albumMsgs) {
    const cells = albumMsgs.flatMap((m) => attachmentsOf(m).filter((a) => a.kind === 'image').map((att) => ({ m, att })));
    const layout = albumLayout(cells.length);
    inner = (
      <div
        data-testid="message-album"
        data-album-count={cells.length}
        style={{ display: 'grid', gridTemplateColumns: '119px 119px', gridAutoRows: cells.length === 2 ? '160px' : '119px', gap: 2, width: 240, borderRadius, overflow: 'hidden' }}
      >
        {layout.map((cell, i) => {
          const { m, att } = cells[i];
          let cellEl: HTMLDivElement | null = null;
          return (
            <div
              key={att.path ?? att.localUrl ?? i}
              ref={(el) => { cellEl = el; }}
              data-album-cell={i}
              style={{ position: 'relative', gridRow: `${cell.row} / span ${cell.rowSpan}`, gridColumn: cell.col, width: cell.w, height: cell.h }}
              {...pressHandlers(m, () => cellEl)}
            >
              <MessageImage
                attachment={att}
                isOutgoing={isOutgoing}
                radius="0"
                cell={{ w: cell.w, h: cell.h }}
                onOpen={(url) => void openViewer(cells.map((c) => c.att), i, url)}
                onRetry={() => { if (onRetry && m.client_id) onRetry(m.client_id); }}
              />
              {cell.more ? (
                <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,10,12,0.55)', color: MSG.INK, fontSize: 22, fontWeight: 700, pointerEvents: 'none' }}>
                  +{cell.more}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  } else {
    inner = (
      <>
        {quote}
        {images.map((att, i) => (
          <MessageImage
            key={att.path ?? att.localUrl ?? i}
            attachment={att}
            isOutgoing={isOutgoing}
            radius={imageOnly ? borderRadius : '12px'}
            onOpen={(url) => void openViewer(images, i, url)}
            onRetry={() => { if (onRetry && message.client_id) onRetry(message.client_id); }}
          />
        ))}
        {videos.map((att, i) => (
          <MessageVideo
            key={att.path || att.localUrl || `video-${i}`}
            attachment={att}
            radius={imageOnly ? borderRadius : '12px'}
            onOpen={() => void openVideo(att)}
            onRetry={() => { if (onRetry && message.client_id) onRetry(message.client_id); }}
          />
        ))}
        {voices.map((att, i) => (
          <VoiceNote key={att.path ?? att.localUrl ?? i} attachment={att} isOutgoing={isOutgoing} iconColor={INK_ON_LIGHT} />
        ))}
        {hasBody || message.type === 'text' ? (
          <span style={{ whiteSpace: 'pre-wrap', color: MSG.INK }}>{message.body ?? ''}</span>
        ) : null}
        {actions.length > 0 ? (
          <div style={{ margin: '8px -14px -9px', display: 'flex', flexDirection: 'column' }}>
            {actions.map((action, index) => (
              <Button
                key={`${index}:${action.route}`}
                type="button"
                variant="ghost"
                onClick={() => navigate(action.route)}
                className="w-full h-auto rounded-none active:opacity-60 [&_svg]:size-[14px]"
                style={{
                  position: 'relative',
                  padding: '11px 14px',
                  background: 'transparent',
                  border: 'none',
                  borderTopWidth: '0.5px',
                  borderTopStyle: 'solid',
                  borderTopColor: MSG.RULE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: MSG.INK,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{action.label}</span>
                <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true" color={MSG.INK_3} />
              </Button>
            ))}
          </div>
        ) : null}
      </>
    );
  }

  const bubbleBody = (
    <div
      ref={bubbleRef}
      className={glassClass}
      data-bubble={isOutgoing ? 'mine' : 'theirs'}
      style={{
        position: 'relative',
        maxWidth: '78%',
        minWidth: isDeleted || imageOnly || albumMsgs ? 0 : 44,
        color: MSG.INK,
        borderRadius,
        padding: isDeleted ? '9px 14px' : imageOnly || albumMsgs || voiceOnly ? 0 : '9px 14px',
        background: isDeleted || imageOnly || albumMsgs ? 'transparent' : undefined,
        border: isDeleted ? '1px dashed #3A3A42' : undefined,
        fontSize: isDeleted ? 14 : 15,
        fontWeight: 400,
        lineHeight: 1.4,
        letterSpacing: '-0.008em',
        ...(isDeleted ? { color: MSG.INK_3 } : null),
        display: 'flex',
        flexDirection: 'column',
        gap: imageOnly ? 4 : 0,
        wordBreak: 'break-word',
        overflow: imageOnly ? 'hidden' : undefined,
      }}
    >
      {inner}
    </div>
  );

  const courseShareId =
    message.type === 'course_share' && !isDeleted
      ? ((message.metadata as { course_id?: unknown } | null)?.course_id as string | undefined)
      : undefined;
  const shareContent =
    message.type === 'round_share' && !isDeleted && roundShareCard ? (
      <div ref={bubbleRef} style={{ display: 'contents' }}>
        <RoundShareCardView card={roundShareCard} isOutgoing={isOutgoing} senderUserId={message.sender_user_id ?? null} radius={borderRadius} />
      </div>
    ) : courseShareId ? (
      <CourseShareCardView courseId={courseShareId} isOutgoing={isOutgoing} fallback={bubbleBody} radius={borderRadius} />
    ) : (
      bubbleBody
    );

  const hasMenu = menuItems(message, isOutgoing).length > 0;
  const meta = isLastOfRun || message.edited_at || message.status === 'failed' || message.status === 'sending'
    ? metaLine({ message, isOutgoing, isLastOfRun, isLastSent: showTicks, seenLine, t: t as never })
    : null;

  const wrapperProps = hasMenu && !albumMsgs
    ? {
        'aria-haspopup': 'menu' as const,
        tabIndex: 0,
        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); openMenu(message, bubbleRef.current); } },
        ...pressHandlers(message, () => bubbleRef.current),
        style: { WebkitUserSelect: 'none' as const, userSelect: 'none' as const, WebkitTouchCallout: 'none' as const, maxWidth: '100%', display: 'flex', flexDirection: 'column' as const, alignItems: isOutgoing ? 'flex-end' as const : 'flex-start' as const, width: '100%', outline: 'none' },
      }
    : { style: { maxWidth: '100%', display: 'flex', flexDirection: 'column' as const, alignItems: isOutgoing ? 'flex-end' as const : 'flex-start' as const, width: '100%' } };

  return (
    <div
      data-msg-id={message.id}
      className="w-full flex flex-col"
      style={{
        position: 'relative',
        alignItems: isOutgoing ? 'flex-end' : 'flex-start',
        marginTop: isFirstOfRun ? 10 : 3,
        paddingLeft: isOutgoing ? 0 : 16,
      }}
    >
      {isGroup && !isOutgoing && isFirstOfRun ? (
        <div data-group-sender style={{ fontSize: 12, fontWeight: 600, color: MSG.INK_2, margin: '0 0 4px 36px' }}>
          <InlineProMemberName userId={message.sender_actor_type === 'personal' ? message.sender_user_id : null}>
            {message.sender_name ?? ''}
          </InlineProMemberName>
        </div>
      ) : null}
      {!isOutgoing ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', maxWidth: '100%', width: '100%' }}>
          <div data-testid="incoming-avatar-slot" style={{ width: 28, height: 28, flex: 'none' }}>
            {isLastOfRun ? (
              <SquircleAvatar src={message.sender_avatar_url} userId={message.sender_user_id ?? undefined} alt={message.sender_name ?? ''} size={28} hairlineRing />
            ) : null}
          </div>
          <div {...wrapperProps} style={{ ...wrapperProps.style, flex: 1, minWidth: 0 }}>{shareContent}</div>
        </div>
      ) : (
        <div {...wrapperProps}>{shareContent}</div>
      )}

      {reactions.length > 0 && !isDeleted ? (
        <div
          data-testid="reaction-row"
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4,
            marginTop: -8,
            justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
            paddingRight: isOutgoing ? 10 : 0,
            paddingLeft: isOutgoing ? 0 : 46,
          }}
        >
          {reactions.map((r) => (
            <button
              key={r.emoji}
              type="button"
              data-reaction-chip={r.emoji}
              aria-pressed={r.mine}
              className="active:opacity-60"
              onClick={() => onToggleReaction?.(message, r.emoji)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 3,
                height: 24, padding: '0 8px', borderRadius: 12, border: 'none',
                background: '#26262D',
                boxShadow: r.mine ? `0 0 0 2px ${MSG.BLACK}, inset 0 0 0 1.5px ${MSG.AMBER}` : `0 0 0 2px ${MSG.BLACK}`,
                fontSize: 13, lineHeight: '24px', cursor: 'pointer',
              }}
            >
              <span>{r.emoji}</span>
              {r.count > 1 ? <span style={{ ...FIGS, fontSize: 11.5, fontWeight: 700, color: MSG.INK_2 }}>{r.count}</span> : null}
            </button>
          ))}
        </div>
      ) : null}

      {meta ? (
        meta.kind === 'refused' ? (
          <div
            data-meta-line
            data-refused
            className="inline-flex items-center"
            style={{ marginTop: 5, marginRight: 4, gap: 4, color: MSG.DANGER, fontSize: 11.5, fontWeight: 600 }}
          >
            <AlertCircle size={13} />
            {meta.text}
          </div>
        ) : meta.kind === 'failed' ? (
          <button
            type="button"
            data-meta-line
            onClick={() => { if (onRetry && message.client_id) onRetry(message.client_id); }}
            className="inline-flex items-center active:opacity-60"
            aria-label={t('action.retrySend', { defaultValue: 'Retry send' })}
            style={{ marginTop: 5, marginRight: 4, gap: 4, color: MSG.DANGER, fontSize: 11.5, fontWeight: 600, background: 'transparent', border: 'none', padding: 0, cursor: 'pointer' }}
          >
            <AlertCircle size={13} />
            {meta.text}
          </button>
        ) : (
          <div
            data-meta-line
            style={{ ...FIGS, marginTop: 5, marginLeft: isOutgoing ? 0 : 36, marginRight: isOutgoing ? 4 : 0, fontSize: 11.5, color: MSG.INK_3, lineHeight: 1.3 }}
          >
            {meta.text}
          </div>
        )
      ) : null}

      {!isOutgoing && !isDeleted && (
        <ReportSheet
          open={showReport}
          onOpenChange={setShowReport}
          reportType="message"
          reportedUserId={message.sender_user_id ?? undefined}
          reportedConversationId={message.conversation_id}
          reportedMessageId={message.id}
        />
      )}
      {menu ? (
        <MessageActionsMenu
          rect={menu.rect}
          isOutgoing={isOutgoing}
          items={menuItems(menu.target, isOutgoing)}
          myEmoji={selfActor ? (menu.target.reactions ?? []).filter((r) => r.actor_type === selfActor.actorType && r.actor_id === selfActor.actorId).map((r) => r.emoji) : []}
          preview={<PreviewClone node={menu.node} />}
          onClose={() => setMenu(null)}
          onReact={(emoji) => { const target = menu.target; setMenu(null); onToggleReaction?.(target, emoji); }}
          onAction={handleAction}
          showReactions={menu.target.status !== 'failed' && menu.target.status !== 'sending' && !String(menu.target.id).startsWith('optimistic-')}
        />
      ) : null}
      {viewer
        ? createPortal(
            <MediaPreviewViewer items={viewer.items} initialIndex={viewer.index} onClose={() => setViewer(null)} />,
            document.body,
          )
        : null}
    </div>
  );
};

export default MessageBubble;
