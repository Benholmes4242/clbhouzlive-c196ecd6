import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, ArrowUp, X, Play, Check, Pencil } from 'lucide-react';
import { MSG } from '@/features/messaging-dark/tokens';
import { INK_ON_LIGHT } from '@/lib/tokens/surfaces';
import type { ThreadMessage } from '@/types/messaging';
import { useSendMessage } from '@/hooks/messaging/useSendMessage';
import { useKeyboardHeight } from '@/hooks/messaging/useKeyboardHeight';
import { pickMediaFiles, validateMediaFiles } from '@/utils/media/pickMediaFiles';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useWhsConnection, useAllScores } from '@/lib/whs/hooks';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { ShareActionSheet, ShareRoundSheet, ShareCourseSheet } from './ShareSheets';
import type { WhsScore } from '@/lib/whs/types';
import type { CourseSearchResult } from '@/hooks/gam/useCourseSearch';


/**
 * Brief 158 §6 — the composer. BLACK bar with a RULE top edge, a RAISED plus
 * and field, and a send key that is INK with a BLACK arrow when there is
 * something to send, RAISED with an INK_3 arrow when empty (no opacity).
 * Reply mode quotes the message above the field and sends replyToId; edit
 * mode loads the body, shows Check and saves through onEditSubmit.
 */
const INK = MSG.INK;
const SUB = MSG.INK_2;
const HINT = MSG.INK_3;
const HAIRLINE = MSG.RULE;
const COMPOSER_BG = MSG.BLACK;
const COMPOSER_INPUT_BG = MSG.RAISED;

export interface ComposerMode {
  kind: 'reply' | 'edit';
  message: ThreadMessage;
  /** Reply: the quoted sender's first name. */
  name?: string;
  /** Reply: the quoted message is yours. */
  isSelf?: boolean;
}

const LINE_HEIGHT = 20;
const MAX_LINES = 5;
const MIN_HEIGHT = 38;
const MAX_HEIGHT = MIN_HEIGHT + LINE_HEIGHT * (MAX_LINES - 1);

interface Props {
  conversationId: string;
  disabled?: boolean;
  /**
   * Seeds the composer ONCE on mount (e.g. the handicap sync nudge). It is
   * fully editable and is never sent automatically. Deliberately not synced on
   * later renders, or the member could not delete the text.
   */
  initialText?: string;
  focusOnOpen?: boolean;
  onHeightChange?: (heightPx: number) => void;
  onAfterSend?: () => void;
  /** §6 reply / edit mode, owned by the thread. */
  mode?: ComposerMode | null;
  onCancelMode?: () => void;
  /** §6 edit save: msg_edit. Resolves true when saved. */
  onEditSubmit?: (messageId: string, body: string) => Promise<boolean> | boolean;
  /** §4 typing: fired while the field has text (the hook throttles). */
  onTyping?: () => void;
}

type PendingKind = 'image' | 'video';

interface PendingAttachment {
  id: string;
  file: File;
  kind: PendingKind;
  localPreviewUrl: string;
}

let pendingSeq = 0;
const nextPendingId = () => `pending-${Date.now()}-${++pendingSeq}`;

export const Composer: React.FC<Props> = ({
  conversationId,
  disabled,
  initialText,
  focusOnOpen = false,
  onHeightChange,
  onAfterSend,
  mode = null,
  onCancelMode,
  onEditSubmit,
  onTyping,
}) => {
  const { t } = useTranslation('messaging');

  const { send, sendMedia } = useSendMessage(conversationId);
  const [picking, setPicking] = useState(false);
  // MS3 §1 — the + sheet and its two pickers.
  const [sheet, setSheet] = useState<null | 'actions' | 'round' | 'course'>(null);
  const { user } = useSupabaseSession();
  const connection = useWhsConnection(user?.id);
  const allScores = useAllScores(connection.data?.id);
  const rounds = useMemo(
    () => (allScores.data ?? []).filter((s) => s.adjusted_gross != null),
    [allScores.data],
  );
  // MS3 §1 — Share a round hides with no WHS connection or no rounds.
  const canShareRound = !!connection.data && rounds.length > 0;
  const keyboardHeight = useKeyboardHeight();
  const [text, setText] = useState(initialText ?? '');
  const [pending, setPending] = useState<PendingAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    if (focusOnOpen && !disabled) textareaRef.current?.focus();
  }, [focusOnOpen, disabled]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  // Track URLs we've minted so we can revoke on unmount even after state clears.
  const mintedUrlsRef = useRef<Set<string>>(new Set());

  // §6 edit mode loads the original body; leaving it restores an empty field.
  const editId = mode?.kind === 'edit' ? mode.message.id : null;
  const prevEditRef = useRef<string | null>(null);
  useEffect(() => {
    if (editId) { setText(mode?.message.body ?? ''); textareaRef.current?.focus(); }
    else if (prevEditRef.current) setText('');
    prevEditRef.current = editId;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);
  useEffect(() => {
    if (mode?.kind === 'reply') textareaRef.current?.focus();
  }, [mode?.kind, mode?.message.id]);
  useEffect(() => {
    if (text.trim() && !editId) onTyping?.();
  }, [text, editId, onTyping]);

  const hasPending = pending.length > 0;
  const hasText = text.trim().length > 0;
  const canSend = (hasText || hasPending) && !disabled;

  // Auto-grow textarea between MIN and MAX heights.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const next = Math.min(Math.max(el.scrollHeight, MIN_HEIGHT), MAX_HEIGHT);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? 'auto' : 'hidden';
  }, [text]);

  // Report full bar height so the thread pads its scroll area.
  useLayoutEffect(() => {
    if (!onHeightChange) return;
    const el = containerRef.current;
    if (!el) return;
    onHeightChange(el.getBoundingClientRect().height);
  }, [onHeightChange, text, keyboardHeight, pending.length, mode]);

  // Revoke any outstanding object URLs on unmount.
  useEffect(() => {
    return () => {
      for (const url of mintedUrlsRef.current) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          /* noop */
        }
      }
      mintedUrlsRef.current.clear();
    };
  }, []);

  const revoke = useCallback((url: string) => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* noop */
    }
    mintedUrlsRef.current.delete(url);
  }, []);

  const removePending = useCallback(
    (id: string) => {
      setPending((prev) => {
        const next: PendingAttachment[] = [];
        for (const p of prev) {
          if (p.id === id) revoke(p.localPreviewUrl);
          else next.push(p);
        }
        return next;
      });
    },
    [revoke],
  );

  const handleSend = useCallback(() => {
    if (!canSend) return;
    const body = text.trim();
    if (mode?.kind === 'edit') {
      if (!body) return;
      const id = mode.message.id;
      void Promise.resolve(onEditSubmit?.(id, body)).then((ok) => {
        if (ok !== false) { setText(''); onCancelMode?.(); }
      });
      return;
    }
    const replyToId = mode?.kind === 'reply' ? mode.message.id : null;
    const attachments = pending;
    // Clear immediately so the composer is ready — optimism handles bubbles.
    setText('');
    setPending([]);

    // Fire media in order; keep going on individual failures so the rest still send.
    (async () => {
      for (const att of attachments) {
        try {
          await sendMedia({ file: att.file, kind: att.kind });
        } catch (e) {
          console.warn('[composer] sendMedia failed', e);
        } finally {
          revoke(att.localPreviewUrl);
        }
      }
      if (body) {
        try {
          void send(replyToId ? { body, replyToId } : { body });
        } catch (e) {
          console.warn('[composer] send text failed', e);
        }
      }
      onAfterSend?.();
    })();
    if (replyToId) onCancelMode?.();
  }, [canSend, text, pending, sendMedia, send, revoke, onAfterSend, mode, onEditSubmit, onCancelMode]);

  const handleAttach = useCallback(async () => {
    if (disabled || picking) return;
    setPicking(true);
    try {
      const picked = await pickMediaFiles({
        accept: 'image/*,video/*',
        multiple: true,
        maxFiles: 10,
      });
      if (!picked.length) return;
      const valid = await validateMediaFiles(picked);
      const staged: PendingAttachment[] = [];
      for (const file of valid) {
        const kind: PendingKind = file.type.startsWith('video/') ? 'video' : 'image';
        const url = URL.createObjectURL(file);
        mintedUrlsRef.current.add(url);
        staged.push({ id: nextPendingId(), file, kind, localPreviewUrl: url });
      }
      if (staged.length > 0) {
        setPending((prev) => [...prev, ...staged]);
      }
    } catch (e) {
      console.warn('[composer] attach failed', e);
    } finally {
      setPicking(false);
    }
  }, [disabled, picking]);

  /** MS3 §2 — tap sends through the existing msg_send path, then closes. */
  const shareRound = useCallback(
    (score: WhsScore) => {
      const course = shortCourseName(score.course?.name ?? '');
      void send({
        body: `${score.adjusted_gross} at ${course}`,
        type: 'round_share',
        metadata: { whs_score_id: score.id },
      });
      setSheet(null);
    },
    [send],
  );

  /** MS3 §3 — the body is the course name; it becomes the inbox preview. */
  const shareCourse = useCallback(
    (course: CourseSearchResult) => {
      void send({
        body: course.name,
        type: 'course_share',
        metadata: { course_id: course.id },
      });
      setSheet(null);
    },
    [send],
  );

  return (
    <div
      ref={containerRef}
      style={{
        background: COMPOSER_BG,
        borderTop: `0.5px solid ${HAIRLINE}`,
        paddingTop: 8,
        paddingBottom: `calc(env(safe-area-inset-bottom, 0px) + 8px)`,
        paddingLeft: 12,
        paddingRight: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        flexShrink: 0,
        // Dock above the keyboard.
        transform: keyboardHeight > 0 ? `translateY(-${keyboardHeight}px)` : undefined,
        transition: 'transform 120ms ease-out',
      }}
    >
      {hasPending ? (
        <div
          style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 2,
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {pending.map((p) => (
            <div
              key={p.id}
              style={{
                position: 'relative',
                width: 64,
                height: 64,
                borderRadius: 12,
                overflow: 'hidden',
                flexShrink: 0,
                background: COMPOSER_INPUT_BG,
              }}
            >
              <img
                src={p.localPreviewUrl}
                alt=""
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              {p.kind === 'video' ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(0,0,0,0.25)',
                    color: '#FFFFFF',
                  }}
                >
                  <Play size={18} fill="#FFFFFF" />
                </div>
              ) : null}
              <button
                type="button"
                aria-label={t('a11y.removeAttachment', { defaultValue: 'Remove attachment' })}
                onClick={() => removePending(p.id)}
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  background: 'rgba(0,0,0,0.65)',
                  color: '#FFFFFF',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {mode ? (
        <div data-testid="composer-mode" data-mode={mode.kind} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 2px 10px' }}>
          {mode.kind === 'edit' ? (
            <Pencil size={20} color={SUB} style={{ flexShrink: 0 }} />
          ) : (
            <span aria-hidden style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, background: mode.isSelf ? MSG.AMBER : SUB, flexShrink: 0 }} />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: SUB }}>
              {mode.kind === 'edit'
                ? t('composer.editing', { defaultValue: 'Editing message' })
                : mode.isSelf
                  ? t('composer.replyingToSelf', { defaultValue: 'Replying to yourself' })
                  : t('composer.replyingTo', { name: mode.name ?? '', defaultValue: `Replying to ${mode.name ?? ''}` })}
            </div>
            <div className="truncate" style={{ fontSize: 13.5, color: INK }}>{mode.message.body ?? ''}</div>
          </div>
          <button
            type="button"
            aria-label={t('composer.cancel', { defaultValue: 'Cancel' })}
            className="active:opacity-60"
            onClick={() => onCancelMode?.()}
            style={{ width: 28, height: 28, borderRadius: 14, border: 'none', background: MSG.RAISED, color: SUB, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0 }}
          >
            <X size={14} />
          </button>
        </div>
      ) : null}

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        <button
          type="button"
          aria-label={t('a11y.attachImage')}
          onClick={() => setSheet('actions')}
          disabled={disabled || picking}
          className="active:opacity-60"
          style={{
            width: 38,
            height: 38,
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: MSG.RAISED,
            border: 'none',
            color: INK,
            flexShrink: 0,
          }}
        >
          <Plus size={20} />
        </button>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('composer.placeholder', { defaultValue: 'Message' })}
          rows={1}
          disabled={disabled}
          className="msg-composer-field"
          style={{
            flex: 1,
            minHeight: MIN_HEIGHT,
            maxHeight: MAX_HEIGHT,
            background: COMPOSER_INPUT_BG,
            borderRadius: 20,
            padding: '9px 14px',
            color: INK,
            caretColor: INK,
            fontSize: 15.5,
            lineHeight: `${LINE_HEIGHT}px`,
            border: 'none',
            outline: 'none',
            resize: 'none',
            fontFamily: 'inherit',
          }}
        />

        <button
          type="button"
          aria-label={t('a11y.send')}
          onClick={handleSend}
          disabled={!canSend}
          className={canSend ? 'active:opacity-80' : ''}
          data-send-ready={canSend ? 'true' : 'false'}
          style={{
            width: 38,
            height: 38,
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: canSend ? INK : MSG.RAISED,
            border: 'none',
            color: canSend ? INK_ON_LIGHT : HINT,
            flexShrink: 0,
            alignSelf: 'flex-end',
          }}
        >
          {mode?.kind === 'edit' ? <Check size={18} /> : <ArrowUp size={18} />}
        </button>
      </div>

      {/* MS3 §1–§3 — the + sheet and its pickers. */}
      <ShareActionSheet
        open={sheet === 'actions'}
        canShareRound={canShareRound}
        onClose={() => setSheet(null)}
        onPickMedia={() => {
          setSheet(null);
          void handleAttach();
        }}
        onShareRound={() => setSheet('round')}
        onShareCourse={() => setSheet('course')}
      />
      <ShareRoundSheet
        open={sheet === 'round'}
        rounds={rounds}
        onClose={() => setSheet(null)}
        onPick={shareRound}
      />
      <ShareCourseSheet
        open={sheet === 'course'}
        onClose={() => setSheet(null)}
        onPick={shareCourse}
      />
    </div>
  );
};

// Placeholder colour export to keep tree-shakers happy if imported elsewhere.
export const COMPOSER_PLACEHOLDER_COLOR = HINT;

export default Composer;
