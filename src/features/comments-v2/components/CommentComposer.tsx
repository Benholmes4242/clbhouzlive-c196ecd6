/**
 * CommentComposer - docked composer with:
 * - actor picker (personal / business) on the self-squircle
 * - pill input (MentionsComposerInput)
 * - image attach (compressed, uploaded to comment-images bucket)
 * - "Replying to <name>" context row
 * - white send when non-empty
 *
 * Keyboard math is handled by CommentsSheetV2 via the shared visualViewport
 * hook (`useKeyboardHeight`), which pads the sheet bottom.
 */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Image as ImageIcon, Send, Check } from 'lucide-react';
import { uploadToR2Only } from '@/utils/r2OnlyUpload';
import { toast } from '@/lib/toast';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { SHEET_CANVAS, SHEET_CARD, SHEET_CARD_EDGE } from '@/lib/tokens/surfaces';
import { MentionsComposerInput } from '@/components/mentions/MentionsComposerInput';
import { nextReplyText, type ReplyTarget } from '../lib/replyTarget';
import { useActiveActor } from '@/context/ActiveActorContext';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { compressImage, COMPRESSION_PRESETS } from '@/uploads/imageCompression';
import type { ActiveActor } from '@/types/actor';
import { FIELD_REST_BG, FIELD_REST_BORDER, FIELD_FOCUS_BG, FIELD_FOCUS_BORDER } from '@/lib/tokens/field';
import { readCommentDraft, writeCommentDraft, clearCommentDraft, COMMENT_DRAFT_DEBOUNCE_MS } from '../lib/commentDraft';


/*
  DARK BASELINE (MICRO_BRIEF_COMMENTS_DARK §1). The comments sheet is no
  longer a light-forced surface: the bar shares SHEET_CANVAS, the field
  is a 6% well on it, and AMBER keeps its single meaning (the viewing
  member) — it is not used for chrome here.
*/
const INK = '#F8FAFC';
const MUTED = 'rgba(248,250,252,0.42)';
const SECONDARY = 'rgba(248,250,252,0.62)';
const AMBER = '#F7931E';
const HAIRLINE = 'rgba(255,255,255,0.10)';


export interface CommentComposerHandles {
  focus: () => void;
}

interface Props {
  replyingTo: ReplyTarget | null;
  onClearReply: () => void;
  onSubmit: (input: {
    content?: string;
    mediaUrl?: string;
    mediaType?: string;
    actor: ActiveActor;
  }) => Promise<void>;
  isSubmitting: boolean;
  /* BRIEF_SHEET_BACK_BEHAVIOUR_02 §3 — the draft lives here, the dismiss lives
     in the sheet above. This reports typed text or an attached image upward so
     the sheet can ask before throwing it away. Reporting rather than lifting
     the state keeps the composer the only owner of its own fields. */
  onDirtyChange?: (dirty: boolean) => void;

  /* BRIEF_SHEET_BACK_BEHAVIOUR_05 §2 — where this composer's words survive a
     dismiss. The sheet computes the key (it knows the thread); the composer
     still owns the text, so persistence is a write of state it already holds
     rather than a second owner of the field. Absent key = no persistence. */
  draftKey?: string | null;
  /** Bump to focus the input once (CommentsSheetV2 autoFocusComposer). */
  focusToken?: number;
  /* Brief 150 §5 — EDIT MODE. The sheet owns the edit text and its
     commentEditDraftKey persistence; while editing, the field shows that text
     and reports changes back, so the new-comment text (and its thread key) is
     never touched and returns on Save or Cancel. Edits are text only. */
  editing?: { id: string; initialText: string } | null;
  onEditTextChange?: (text: string) => void;
  onSaveEdit?: (text: string) => Promise<void>;
  onCancelEdit?: () => void;
  isSavingEdit?: boolean;
}


export function CommentComposer({
  replyingTo, onClearReply, onSubmit, isSubmitting, onDirtyChange, draftKey, focusToken = 0,
  editing = null, onEditTextChange, onSaveEdit, onCancelEdit, isSavingEdit = false,
}: Props) {
  const { user } = useSupabaseSession();
  const { t } = useTranslation('common');
  const { activeActor, availableActors, setActiveActor } = useActiveActor();
  /* RESTORED SILENTLY (_05 §2). The stored draft seeds the field on mount, with
     no notice: a comment box is not a document, and announcing three recovered
     words costs more attention than losing them. */
  const [text, setText] = useState(() => (draftKey ? readCommentDraft(draftKey) : ''));
  const [uploading, setUploading] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const selfActor = activeActor ?? null;
  const canPick = availableActors.length > 1;
  const hasImage = !!pendingImage;
  const hasText = text.trim().length > 0;
  const canSend = (hasText || hasImage) && !isSubmitting && !uploading;
  const isEditing = !!editing;
  const editText = editing?.initialText ?? '';
  const canSave = isEditing && editText.trim().length > 0 && !isSavingEdit;

  /* Entering edit: focus with the caret at the end. */
  const editingId = editing?.id ?? null;
  useEffect(() => {
    if (!editingId) return;
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      const end = el.value.length;
      try { el.setSelectionRange(end, end); } catch { /* not a text field */ }
    });
  }, [editingId]);

  const handleSaveEdit = async () => {
    if (!canSave || !onSaveEdit) return;
    await onSaveEdit(editText);
  };

  /* Brief 127: a reply to a reply prefills the author's mention; clearing or
     switching drops it only while untouched. */
  const insertedRef = useRef<string | null>(null);
  const firstReplyRun = useRef(true);
  useEffect(() => {
    if (firstReplyRun.current) { firstReplyRun.current = false; if (!replyingTo?.mention) return; }
    setText((cur) => {
      const r = nextReplyText(cur, insertedRef.current, replyingTo);
      insertedRef.current = r.inserted;
      return r.text;
    });
    if (replyingTo) requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      const end = el.value.length;
      try { el.setSelectionRange(end, end); } catch { /* not a text field */ }
    });
  }, [replyingTo]);

  useEffect(() => {
    if (focusToken > 0) inputRef.current?.focus();
  }, [focusToken]);

  /* Debounced write, 400ms, same figure as the review composer. The key is the
     thread, so words typed on one post cannot appear on another. */
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!draftKey) return;
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      writeCommentDraft(draftKey, text);
    }, COMMENT_DRAFT_DEBOUNCE_MS);
    return () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
    };
  }, [draftKey, text]);

  /* Typed text or an uploaded-but-unsent image is a draft. An open actor
     picker or a focused empty field is not. Reported on every change so the
     owning sheet's dismiss guard is never a frame behind. */
  useEffect(() => {
    onDirtyChange?.(hasText || hasImage);
  }, [hasText, hasImage, onDirtyChange]);
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);


  const handleFile = async (file: File) => {
    if (!user?.id) return;
    setUploading(true);
    try {
      const result = await compressImage(file, COMPRESSION_PRESETS.feed);
      const ext = (result.file.type.split('/')[1] || 'jpg').split('+')[0];
      const path = `comments/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      /* FIX_COMMENT_IMG_1 — comment photos go to R2 like every other image; the
         stored media_url is the absolute public URL. CommentImageV2 still signs
         legacy bare comment-images paths. */
      const res = await uploadToR2Only(result.file, 'clbhouz-post-images', path);
      if (!res.success || !res.publicUrl) throw new Error(res.error || 'Upload failed');
      setPendingImage(res.publicUrl);
    } catch (e) {
      console.warn('[CommentComposer] upload failed', e);
      toast.error("Couldn't attach photo", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setUploading(false);
    }
  };

  const handleSend = async () => {
    if (!canSend || !selfActor) return;
    const content = text.trim() || undefined;
    const mediaUrl = pendingImage || undefined;
    const mediaType = pendingImage ? 'image' : undefined;
    setText('');
    setPendingImage(null);
    try {
      await onSubmit({ content, mediaUrl, mediaType, actor: selfActor });
      /* CLEARED ON SUCCESS ONLY (_05 §2). The in-flight debounce is cancelled
         first, or a timer armed before the send would rewrite the words a
         moment after the comment landed and offer them back on reopen. */
      if (draftTimer.current) clearTimeout(draftTimer.current);
      if (draftKey) clearCommentDraft(draftKey);
    } catch (e) {
      // restore text on failure
      if (content) setText(content);
      if (mediaUrl) setPendingImage(mediaUrl);
      throw e;
    }
  };


  return (
    <div
      className="shrink-0"
      style={{
        background: SHEET_CANVAS,
        borderTop: `1px solid ${A.BORDER}`,
        padding: '12px',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      {isEditing && (
        <div data-composer-editing="true" className="flex items-center justify-between mb-2">
          <span style={{ fontSize: 12.5, color: A.MUTE }}>Editing your comment</span>
          <button
            type="button"
            onClick={onCancelEdit}
            className="bg-transparent border-0 p-1 cursor-pointer"
            style={{ fontSize: 12.5, fontWeight: 600, color: INK }}
          >
            Cancel
          </button>
        </div>
      )}

      {!isEditing && replyingTo && (
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontSize: 13, color: SECONDARY }}>
            {t('comments.replyingTo')} <span style={{ color: INK, fontWeight: 600 }}>{replyingTo.displayName}</span>
          </span>
          <button
            type="button"
            onClick={onClearReply}
            className="bg-transparent border-0 p-1 cursor-pointer"
            aria-label="Cancel reply"
            style={{ color: MUTED }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {!isEditing && pendingImage && (
        <div className="mb-2 flex items-center gap-2">
          <div className="w-14 h-14 rounded-[10px] bg-white/[0.06] flex items-center justify-center overflow-hidden">
            <ImageIcon size={18} style={{ color: SECONDARY }} />
          </div>
          <span style={{ fontSize: 13, color: SECONDARY }}>Photo attached</span>
          <button
            type="button"
            onClick={() => setPendingImage(null)}
            className="ml-auto bg-transparent border-0 p-1 cursor-pointer"
            style={{ color: MUTED }}
            aria-label="Remove attachment"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2 relative">
        {/* Self actor picker — hidden while editing (edits are text only). */}
        {!isEditing && <button
          type="button"
          onClick={() => canPick && setPickerOpen((v) => !v)}
          className="shrink-0 bg-transparent border-0 p-0"
          style={{ cursor: canPick ? 'pointer' : 'default' }}
          aria-label="Change actor"
        >
          <SquircleAvatar
            size={32}
            src={selfActor?.avatarUrl}
            alt={selfActor?.name || 'You'}
            userId={selfActor?.id ?? null}
            hairlineRing ringColor={DARK_HAIRLINE}
          />
        </button>}

        {!isEditing && pickerOpen && (
          <div
            style={{
              position: 'absolute', bottom: 44, left: 0, zIndex: 20,
              background: SHEET_CARD, border: `1px solid ${SHEET_CARD_EDGE}`,
              borderRadius: 12, minWidth: 200, padding: 4,
              boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
            }}
          >
            {availableActors.map((a) => (
              <button
                key={`${a.type}:${a.id}`}
                type="button"
                onClick={() => { setActiveActor(a); setPickerOpen(false); }}
                className="w-full flex items-center gap-2 px-2 py-2 bg-transparent border-0 rounded-[8px] cursor-pointer hover:bg-white/[0.06] text-left"
              >
                <SquircleAvatar
                  size={22}
                  src={a.avatarUrl}
                  alt={a.name}
                  userId={a.id}
                  hairlineRing ringColor={DARK_HAIRLINE}
                />
                <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{a.name}</span>
                {a.type === 'business' && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: AMBER, letterSpacing: '0.14em' }}>BUSINESS</span>
                )}
                {/*
                  Selected identity. Briefed as amber; note that ActorCards.tsx
                  answers the same question with the canonical 28% white border
                  instead, on the grounds that BOTH identities are the viewing
                  member so amber cannot separate them. Flagged, not resolved.
                */}
                {selfActor?.type === a.type && selfActor?.id === a.id && (
                  <Check size={14} style={{ color: AMBER, marginLeft: 'auto' }} />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Pill input */}
        <div
          className="flex-1 min-w-0"
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={() => setFocused(false)}
          style={{
            background: focused ? FIELD_FOCUS_BG : FIELD_REST_BG,
            border: `1px solid ${focused ? FIELD_FOCUS_BORDER : FIELD_REST_BORDER}`,
            transition: 'background-color 140ms ease-out, border-color 140ms ease-out',
            borderRadius: 22,
            padding: '4px 6px 4px 14px',
            minHeight: 42,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 4,
          }}
        >
          <MentionsComposerInput
            panelPlacement="above"
            value={isEditing ? editText : text}
            onChange={isEditing ? (v: string) => onEditTextChange?.(v) : setText}
            onSubmit={isEditing ? handleSaveEdit : handleSend}
            placeholder={!isEditing && replyingTo
              ? t('comments.replyPlaceholder', { name: replyingTo.displayName })
              : t('comments.placeholder')}
            inputRef={(el) => { inputRef.current = el; }}
            currentUserId={user?.id ?? null}
            textStyle={{
              color: INK,
              caretColor: INK,
              placeholderColor: 'rgba(255,255,255,0.38)',
            }}
          />

          {!isEditing && <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading || hasImage}
            className="shrink-0 bg-transparent border-0 p-2 cursor-pointer"
            aria-label="Attach image"
            style={{ color: MUTED }}
          >
            <ImageIcon size={18} />
          </button>}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
        </div>

        <button
          type="button"
          onClick={isEditing ? handleSaveEdit : handleSend}
          disabled={isEditing ? !canSave : !canSend}
          className="shrink-0"
          aria-label={isEditing ? 'Save' : 'Send'}
          style={{
            width: 38, height: 38, borderRadius: '50%',
            background: (isEditing ? canSave : canSend) ? 'var(--comment-send-bg)' : 'rgba(255,255,255,0.08)',
            color: (isEditing ? canSave : canSend) ? 'var(--comment-send-ink)' : MUTED,
            border: 0, cursor: (isEditing ? canSave : canSend) ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'none',
            transition: 'background 150ms',
          }}
        >
          {isEditing ? <Check size={17} strokeWidth={2.6} /> : <Send size={16} />}
        </button>
      </div>
    </div>
  );
}

export default CommentComposer;
