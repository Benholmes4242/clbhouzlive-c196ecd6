import { AccountName } from '@/features/pro-verification/AccountName';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { Check, AlertCircle, Clock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ReportSheet } from "@/components/moderation/ReportSheet";
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import type { ThreadMessage, MessageReaction, MessageAttachment } from '@/types/messaging';
import { Button } from '@/components/ui/button';
import { messageActions } from './messageActionRules';
import { MessageImage } from './MessageImage';
import { VoiceNote } from './VoiceNote';
import { MediaPreviewViewer } from '@/components/shared/media/MediaPreviewViewer';
import { getSignedUrl } from '@/hooks/messaging/useSignedUrl';
import { FIGS } from '@/lib/tokens/type';
import type { OrderedMediaItem } from '@/components/shared/media/types';
import { IMMERSIVE_FEED_CANVAS, INK_ON_LIGHT, surfaceWithAlpha } from '@/lib/tokens/surfaces';
import { MSG } from '@/features/messaging-dark/tokens';
import { RoundShareCardView, CourseShareCardView } from './ShareCards';
import type { RoundShareCard } from '@/hooks/messaging/useRoundShareCards';

/**
 * MESSAGES AMBER GLASS (signed-off message-bubbles-amber-glass mock). The
 * member's own text bubble is AMBER GLASS WITH WHITE TEXT: an amber gradient
 * with an inset amber edge (box-shadow, so size is unchanged; no blur).
 * Amber otherwise appears only on the member's own score on a shared-round
 * card. Theirs are glass over the dark canvas. Reaction chips stay white.
 * §2.4 no faded colour: three solid ink values, no alpha on text.
 */
const INK = '#F5F7F8';
const SUB = '#A8AFB4';
const HINT = '#7C8489';
const HAIRLINE = 'rgba(255,255,255,0.10)';

// Incoming: flat fill base (blur is an enhancement, applied via .ec-glass).
const IN_BG = 'rgba(255,255,255,0.10)';
const OUT_BG = 'linear-gradient(155deg, rgba(247,147,30,0.30) 0%, rgba(247,147,30,0.16) 100%)';
const OUT_EDGE = 'inset 0 0 0 1px rgba(247,147,30,0.48)';
const OUT_FG = MSG.INK;
const OUT_SOFT = '#E6CDAA';


interface Props {
  message: ThreadMessage;
  isOutgoing: boolean;
  isFirstOfRun: boolean;
  isLastOfRun: boolean;
  showTicks: boolean;
  onRetry?: (clientId: string) => void;
  /** MS3 §4 — card data for a round_share message; absent renders the body. */
  roundShareCard?: RoundShareCard;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function groupReactions(rs: MessageReaction[]): { emoji: string; count: number }[] {
  const map = new Map<string, number>();
  for (const r of rs) map.set(r.emoji, (map.get(r.emoji) ?? 0) + 1);
  return Array.from(map.entries()).map(([emoji, count]) => ({ emoji, count }));
}

/** Double-check (read ticks) rendered in monochrome grey. */
const DoubleCheck: React.FC<{ color: string }> = ({ color }) => {
  const { t } = useTranslation('messaging');
  return (
    <span
      style={{ position: "relative", 
        display: 'inline-flex',
        alignItems: 'center',
        color,
        lineHeight: 0,
      }}
      aria-label={t('a11y.sent')}
    >
      <Check size={12} strokeWidth={2.5} />
      <Check size={12} strokeWidth={2.5} style={{ position: "relative",  marginLeft: -6 }} />
    </span>
  );
};

export const MessageBubble: React.FC<Props> = ({
  message,
  isOutgoing,
  isFirstOfRun,
  isLastOfRun,
  showTicks,
  onRetry,
  roundShareCard,
}) => {
  const { t } = useTranslation('messaging');
  const navigate = useNavigate();
  const isDeleted = message.deleted_at != null;
  const isSending = message.status === 'sending';
  const isFailed = message.status === 'failed';

  const bg = isOutgoing ? OUT_BG : IN_BG;
  const fg = isOutgoing ? OUT_FG : INK;

  const R_LG = 18;
  const R_SM = 6;
  // Flatten inner-adjacent corners for stacked runs.
  const topInner = isFirstOfRun ? R_LG : R_SM;
  const bottomInner = isLastOfRun ? R_LG : R_SM;
  const borderRadius = isOutgoing
    ? `${R_LG}px ${topInner}px ${bottomInner}px ${R_LG}px`
    : `${topInner}px ${R_LG}px ${R_LG}px ${bottomInner}px`;

  const reactions = groupReactions(message.reactions ?? []);

  const actions = messageActions(message.metadata, isDeleted);

  const atts: MessageAttachment[] = Array.isArray(message.attachments)
    ? (message.attachments as unknown as MessageAttachment[])
    : [];
  const images = atts.filter((a) => a && a.kind === 'image');
  const voices = atts.filter((a) => a && a.kind === 'voice');
  const hasMedia = images.length > 0 || voices.length > 0;
  const hasBody = !!message.body?.trim();
  const hugMedia = hasMedia && !hasBody && !message.reply_preview;

  const reply = message.reply_preview;
  const replyRule = isOutgoing ? 'rgba(247,147,30,0.70)' : 'rgba(255,255,255,0.28)';
  const replyName = isOutgoing ? '#FFD9A8' : SUB;
  const replySnippet = isOutgoing ? OUT_SOFT : HINT;


  const [showReport, setShowReport] = useState(false);
  const [viewer, setViewer] = useState<{ items: OrderedMediaItem[]; index: number } | null>(null);

  const openViewer = async (tappedIndex: number, fallbackUrl: string) => {
    // Resolve signed URLs (or reuse localUrl) for every image in this message.
    const resolved = await Promise.all(
      images.map(async (att, i): Promise<OrderedMediaItem | null> => {
        let url: string | null = att.localUrl ?? null;
        if (!url && att.path) url = await getSignedUrl(att.path);
        if (!url && i === tappedIndex) url = fallbackUrl;
        if (!url) return null;
        return {
          id: att.path ?? att.localUrl ?? `img-${i}`,
          type: 'image',
          previewUrl: url,
          order: i,
        };
      }),
    );
    const items = resolved.filter((x): x is OrderedMediaItem => x !== null);
    if (items.length === 0) return;
    const adjustedIndex = Math.max(
      0,
      items.findIndex((it) => it.order === tappedIndex),
    );
    setViewer({ items, index: adjustedIndex === -1 ? 0 : adjustedIndex });
  };

  const bubbleBody = (
    <div
      className={!isOutgoing && !isDeleted && !hugMedia ? 'ec-glass' : undefined}
      style={{
        position: 'relative',
        maxWidth: '78%',
          /* §4.3 A ONE-WORD MESSAGE IS A BUBBLE, NOT A DISC. The floor plus the
             fixed radius means "Hi" comes out as a short rounded rectangle. */
          minWidth: isDeleted || hugMedia ? 0 : 58,
          background: isDeleted || hugMedia ? 'transparent' : bg,
          boxShadow: isOutgoing && !isDeleted && !hugMedia ? OUT_EDGE : undefined,
          color: fg,
          borderRadius,
          padding: isDeleted ? '0' : hugMedia ? '0' : '8px 12px',

          border: isDeleted
            ? `0.5px dashed ${HAIRLINE}`
            : !isOutgoing && !hugMedia
              ? `0.5px solid ${HAIRLINE}`
              : 'none',
          opacity: isSending ? 0.7 : 1,
          display: 'flex',
          flexDirection: 'column',
          gap: hugMedia ? 0 : 4,
          wordBreak: 'break-word',
        }}
      >
        {isDeleted ? (
          <span
            style={{ position: "relative", 
              padding: '8px 12px',
              fontSize: 14,
              lineHeight: 1.4,
              fontStyle: 'italic',
              color: SUB,
            }}
          >
            {t('bubble.deleted')}
          </span>
        ) : (
          <>
            {reply ? (
              <div
                style={{ position: "relative", 
                  borderLeft: `2px solid ${replyRule}`,
                  paddingLeft: 8,
                  marginBottom: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  minWidth: 0,
                }}
              >
                <span
                  style={{ position: "relative", 
                    fontSize: 12,
                    fontWeight: isOutgoing ? 600 : 500,
                    color: replyName,
                    lineHeight: 1.3,
                  }}
                >
                  <AccountName actorType={reply.sender_actor_type} actorId={reply.sender_actor_id}>{reply.sender_name ?? t('bubble.unknownSender')}</AccountName>
                </span>
                <span
                  className="truncate"
                  style={{ position: "relative", 
                    fontSize: 12,
                    color: replySnippet,
                    lineHeight: 1.3,
                    maxWidth: '100%',
                  }}
                >
                  {reply.deleted
                    ? t('bubble.deleted')
                    : reply.body?.trim() || `[${reply.type}]`}
                </span>
              </div>
            ) : null}

            {images.length > 0 ? (
              <div
                style={{ position: "relative", 
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  borderRadius: hugMedia ? 12 : 0,
                  overflow: 'hidden',
                }}
              >
                {images.map((att, i) => (
                  <MessageImage
                    key={att.path ?? att.localUrl ?? i}
                    attachment={att}
                    isOutgoing={isOutgoing}
                    onOpen={(url) => openViewer(i, url)}
                  />
                ))}
              </div>
            ) : null}

            {voices.length > 0 ? (
              <div
                style={{ position: "relative", 
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  padding: hugMedia ? '6px 8px' : 0,
                }}
              >
                {voices.map((att, i) => (
                  <VoiceNote
                    key={att.path ?? att.localUrl ?? i}
                    attachment={att}
                    isOutgoing={isOutgoing}
                  />
                ))}
              </div>
            ) : null}

            {hasBody ||
            message.type === 'text' ||
            message.type === 'system' ? (
              <span
                style={{ position: "relative", 
                  fontSize: 14,
                  lineHeight: 1.4,
                  whiteSpace: 'pre-wrap',
                  color: fg,
                  padding: hugMedia ? '4px 8px 6px' : 0,
                }}
              >
                {message.type === 'text' || message.type === 'system'
                  ? message.body ?? ''
                  : message.body ?? ''}
                {message.edited_at ? (
                  <span
                    style={{ position: "relative", 
                      color: isOutgoing ? OUT_SOFT : HINT,
                      fontSize: 11,
                      marginLeft: 6,
                    }}
                  >
                    {t('bubble.edited')}
                  </span>
                ) : null}
              </span>
            ) : null}

            {actions.length > 0 ? (
              <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column' }}>
              {actions.map((action, index) => (
              <Button
                key={`${index}:${action.route}`}
                type="button"
                variant="ghost"
                onClick={() => navigate(action.route)}
                className="w-full h-auto rounded-none active:opacity-60 [&_svg]:size-[14px]"
                style={{
                  position: 'relative',
                  minHeight: 40,
                  padding: index === actions.length - 1 ? '10px 0 4px' : '10px 0',
                  borderTop: `0.5px solid ${isOutgoing ? 'rgba(247,147,30,0.35)' : HAIRLINE}`,
                  background: 'transparent',
                  border: 'none',
                  borderTopWidth: '0.5px',
                  borderTopStyle: 'solid',
                  borderTopColor: isOutgoing ? 'rgba(247,147,30,0.35)' : HAIRLINE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  color: fg,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{action.label}</span>
                <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true" />
              </Button>
              ))}
              </div>
            ) : null}
          </>

        )}
      </div>
  );

  /* MS3 §4–§5 — share types draw a card when its data is there, else the body
     in a normal bubble (read failed, round deleted, not the sender's, missing
     course). */
  const courseShareId =
    message.type === 'course_share' && !isDeleted
      ? ((message.metadata as { course_id?: unknown } | null)?.course_id as string | undefined)
      : undefined;
  const shareContent =
    message.type === 'round_share' && !isDeleted && roundShareCard ? (
      <RoundShareCardView
        card={roundShareCard}
        isOutgoing={isOutgoing}
        senderUserId={message.sender_user_id ?? null}
      />
    ) : courseShareId ? (
      <CourseShareCardView courseId={courseShareId} isOutgoing={isOutgoing} fallback={bubbleBody} />
    ) : (
      bubbleBody
    );

  return (
    <div
      className="w-full flex flex-col"
      style={{ position: "relative",
        alignItems: isOutgoing ? 'flex-end' : 'flex-start',
        marginTop: isFirstOfRun ? 10 : 3,
        /* MS1 §7 — the incoming row carries 16px left padding so the sender
           avatar sits fully inside the screen (it was clipped to a sliver). */
        paddingLeft: isOutgoing ? 0 : 16,
      }}
    >
      {/* MS1 §7 — incoming bubbles sit beside the sender's 28px avatar (shown
          on the last bubble of a run; the slot is reserved either way so the
          bubbles of one sender stay aligned, in group threads too). */}
      {!isOutgoing ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', maxWidth: '100%' }}>
          <div data-testid="incoming-avatar-slot" style={{ width: 28, height: 28, flex: 'none' }}>
            {isLastOfRun ? (
              <SquircleAvatar
                src={message.sender_avatar_url}
                userId={message.sender_user_id ?? undefined}
                alt={message.sender_name ?? ''}
                size={28}
                hairlineRing
              />
            ) : null}
          </div>
          {shareContent}
        </div>
      ) : (
        shareContent
      )}

      {reactions.length > 0 && !isDeleted ? (
        <div
          className="flex flex-wrap gap-1"
          style={{ position: "relative", 
            marginTop: 4,
            justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
          }}
        >
          {reactions.map((r) => (
            <span
              key={r.emoji}
              className="inline-flex items-center"
              style={{ position: "relative", 
                // MICRO_BRIEF_MESSAGES_LEFTOVERS §1, option (a): the chip is an
                // ACCENT. The white fill stays — emoji are full-colour glyphs and
                // white is the one ground they read on. What was wrong is the
                // RELATIONSHIP: a black-alpha hairline is invisible on the
                // incoming bubble's dark ground, and INK (near-white) was set as
                // the chip's text colour ON a white fill. The chip now takes the
                // bubble's context: an edge only where there is something to
                // separate it from, and dark ink because its ground is white.
                background: '#FFFFFF',
                border: isOutgoing ? `0.5px solid ${surfaceWithAlpha(IMMERSIVE_FEED_CANVAS, 0.12)}` : 'none',
                borderRadius: 11,
                padding: '1px 7px',
                fontSize: 12,
                lineHeight: '18px',
                color: INK_ON_LIGHT,
                gap: 3,
              }}
            >
              <span>{r.emoji}</span>
              {r.count > 1 ? <span style={{ position: "relative",  ...FIGS, color: 'rgba(5,7,10,0.55)' }}>{r.count}</span> : null}
            </span>
          ))}
        </div>
      ) : null}

      {isLastOfRun ? (
        <div
          className="flex items-center gap-1.5"
          style={{ position: "relative", 
            marginTop: 8,
            /* MS1 §7 — under the bubble, past the 28px avatar slot + 8px gap. */
            paddingLeft: isOutgoing ? 0 : 36,
            paddingRight: isOutgoing ? 4 : 0,
          }}
        >
          {isFailed ? (
            <button
              type="button"
              onClick={() => {
                if (onRetry && message.client_id) onRetry(message.client_id);
              }}
              className="inline-flex items-center gap-1 active:opacity-60"
              style={{ position: "relative", 
                color: '#DC2626',
                // READ 11: the failed-send prompt is language.
                fontSize: 11,
                fontWeight: 500,
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
              aria-label={t('action.retrySend')}
            >
              <AlertCircle size={11} />
              {t('bubble.failedTapRetry')}
            </button>
          ) : isSending ? (
            <Clock size={11} style={{ position: "relative",  color: HINT }} />
          ) : null}
          {/* READ 11: the bubble timestamp. Outside the bubble body, so no reflow. */}
          <span style={{ position: "relative",  ...FIGS, color: HINT, fontSize: 11, lineHeight: 1 }}>
            {formatTime(message.created_at)}
          </span>
          {!isOutgoing && !isDeleted ? (
            <>
              <span aria-hidden="true" style={{ color: HINT, fontSize: 11, lineHeight: 1 }}>·</span>
              <Button
                type="button"
                variant="ghost"
                className="h-auto rounded-none"
                aria-label={t('a11y.reportMessage')}
                onClick={() => setShowReport(true)}
                style={{ color: HINT, fontSize: 11, lineHeight: 1, fontWeight: 500, background: 'transparent', border: 'none', textDecoration: 'none', padding: '8px 4px', margin: '-8px -4px' }}
              >
                {t('bubble.report')}
              </Button>
            </>
          ) : null}
          {showTicks && !isFailed && !isSending ? (
            <DoubleCheck color={HINT} />
          ) : null}
        </div>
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
      {viewer
        ? createPortal(
            <MediaPreviewViewer
              items={viewer.items}
              initialIndex={viewer.index}
              onClose={() => setViewer(null)}
            />,
            document.body,
          )
        : null}
    </div>
  );
};

export default MessageBubble;
