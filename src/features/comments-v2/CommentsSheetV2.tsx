import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * CommentsSheetV2 - the ONE comments sheet for posts, top-ten cards,
 * and editorial cards. Fetches via useCommentsV2 (RPC-only writes); realtime
 * merges via useCommentsRealtimeV2.
 *
 * Design: shared SHEET_SURFACE, matching LikesSheet; FIX6 replaces page canvas,
 * comments as hairline
 * separated ROWS (no cards). Height is content-driven, capped at 75dvh.
 * Keyboard-aware via useKeyboardHeight.
 */
import { replyTargetForComment, replyTargetForReply, type ReplyTarget } from './lib/replyTarget';
import { useClaimedLayer } from '@/lib/overlayLayers';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FIELD_PAINT_CLASS, FIELD_PLACEHOLDER_CLASS } from '@/lib/tokens/field';
import { createPortal } from 'react-dom';
import { hideOthers } from 'aria-hidden';
import { DiscardDraftDialog } from '@/components/ui/DiscardDraftDialog';
import { COMMENTS_SHEET_Z } from '@/lib/zLayers';
import { Z } from '@/config/zIndex';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { useDraftDismissGuard } from '@/components/ui/useDraftDismissGuard';

import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toast } from '@/lib/toast';

import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { useKeyboardHeight } from '@/hooks/messaging/useKeyboardHeight';
import type { ActiveActor } from '@/types/actor';

import { useCommentsV2, type TargetType, type CommentV2 } from './hooks/useCommentsV2';
import { useCommentsRealtimeV2 } from './hooks/useCommentsRealtimeV2';
import { CommentCard, COMMENT_AVATAR_SIZE, COMMENT_RULE_INSET } from './components/CommentCard';
import { CommentComposer } from './components/CommentComposer';
import { CommentActionSheetV2 } from './components/CommentActionSheetV2';
import {
  commentDraftKey,
  commentEditDraftKey,
  readCommentDraft,
  writeCommentDraft,
  clearCommentDraft,
  COMMENT_DRAFT_DEBOUNCE_MS,
} from './lib/commentDraft';

import { ReportCommentSheetV2 } from './components/ReportCommentSheetV2';
import { FIGS, A } from '@/features/courses/components/holes/analytical/tokens';
import { MessageCircle, EyeOff } from 'lucide-react';
import { Trans } from 'react-i18next';
import { SubjectContextLine } from '@/components/sheets/SubjectContextLine';
import { useCommentsSubject, useThreadStandings } from './hooks/useCommentsContext';
import { firstAppearanceStandings, standingUserId } from './lib/standing';
import { useMemo } from 'react';
import { TITLE as TITLE_SCALE, BODY, SECTION_TITLE } from '@/lib/tokens/type';
import { SHEET_SURFACE } from '@/lib/tokens/surfaces';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

/*
  Dark baseline. Rows carry no fill; separation is the hairline alone, which
  is why BORDER steps up one notch from the light value it replaces.
*/
const CANVAS = SHEET_SURFACE;
const INK = A.INK;
const MUTE = A.MUTE;
const AMBER = '#F7931E';
const BORDER = A.BORDER;
const HAIRLINE = BORDER;
const SHIMMER = 'rgba(255,255,255,0.08)';

/**
 * Floor for the content-driven sheet. Measured on the smallest supported
 * viewport (320x568, iPhone SE): handle 12 + header 44 + empty line 20 +
 * composer 72 = ~148, so 160 clears it without clipping while still leaving
 * the post behind the sheet visible.
 */
const MIN_SHEET_HEIGHT = 160;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetType: TargetType;
  targetId: string;
  targetSecondaryId?: string | null;
  /** Deep-link: scroll to + briefly highlight this comment on open. */
  initialCommentId?: string | null;
  /** Open with the composer already focused — for entry points that are
   *  themselves a comment affordance (the fullscreen viewer's bar). */
  autoFocusComposer?: boolean;
  layer?: 'base' | 'stacked';
  /** Expose the existing draft guard to the scorecard's dismissal wrapper. */
  onDismissReady?: (dismiss: (() => void) | null) => void;
}

function CommentsSheetV2Inner({
  isOpen, onClose, targetType, targetId, targetSecondaryId, initialCommentId,
  autoFocusComposer = false,
  layer = 'base', onDismissReady,
}: Props) {
  const [composerFocusToken, setComposerFocusToken] = useState(0);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const { user } = useSupabaseSession();
  const { t } = useTranslation('common');
  const kb = useKeyboardHeight();

  const {
    threads, visibleCount, hiddenCount, threadFetched, totalCountFetched, isFetched, isLoading,
    fetchNextPage, hasNextPage, isFetchingNextPage,
    addComment, editComment, deleteComment, toggleLike, hideComment, reportComment,
  } = useCommentsV2({ targetType, targetId, targetSecondaryId, enabled: isOpen });
  // BRIEF 20 D1 — claim-on-open layer; floors are the existing base/stacked backdrops.
  const commentsZ = useClaimedLayer(isOpen, layer === 'stacked' ? Z.stackedSheetBackdrop : Z.sheetBackdrop);

  useCommentsRealtimeV2(targetType, targetId, isOpen);

  /* G.3 / G.4 — the subject the sheet covers, and each commenter's standing
     at its course: two batched reads for the whole thread. */
  const { data: subject } = useCommentsSubject(targetType, targetId, isOpen);
  const commenterIds = useMemo(
    () => threads.flatMap((c) => [c, ...c.replies]).map(standingUserId).filter((x): x is string => !!x),
    [threads],
  );
  const { data: standingByUser } = useThreadStandings(subject?.courseId ?? null, commenterIds, isOpen);
  const standings = useMemo(
    () => firstAppearanceStandings(threads, standingByUser ?? new Map()),
    [threads, standingByUser],
  );
  /* Every page + the global total must be in before the count is printed. */
  const countReady = threadFetched && totalCountFetched;

  const [replyingTo, setReplyingTo] = useState<ReplyTarget | null>(null);
  const [editing, setEditing] = useState<CommentV2 | null>(null);
  const [editText, setEditText] = useState('');
  const [actionTarget, setActionTarget] = useState<CommentV2 | null>(null);
  const [reportTarget, setReportTarget] = useState<CommentV2 | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CommentV2 | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [confirmDeleteWithReplies, setConfirmDeleteWithReplies] = useState(false);

  /* BRIEF_SHEET_BACK_BEHAVIOUR_02 §3 — DRAFT-HOLDING SHEET.
     Two drafts live here: the composer's typed text or attached image
     (reported up by CommentComposer, which stays the owner of those fields)
     and an in-progress edit of an existing comment. Either one is lost by a
     dismissal, so both gate it.
     BASE ONLY: this sheet is its own portal overlay, not the
     shared BottomSheet, so it has no Escape handler and no sheet-stack history
     entry — backdrop tap is its only dismiss path, and hardware back leaves
     the route with the sheet open. Migrating it to BottomSheet is a separate
     change; the guard is wired to the dismiss path that exists today.
     The `onClose` handed to CommentCard is deliberately NOT guarded: there it
     means "a tap navigated away from this post", not "the member dismissed the
     sheet", and a question on a navigation would be answered wrong. */
  const [composerDirty, setComposerDirty] = useState(false);
  const draftDirty =
    composerDirty || (editing != null && editText.trim() !== (editing.content ?? '').trim());
  const { requestClose, confirmOpen, discard, keepEditing } = useDraftDismissGuard(draftDirty, onClose);

  // Stacked comments own dismissal; base callers retain their existing lifecycle.
  // Publish the guard, never raw onClose, so the host cannot discard a draft.
  useEffect(() => {
    onDismissReady?.(requestClose);
    return () => onDismissReady?.(null);
  }, [onDismissReady, requestClose]);

  // Stacked-only aria ownership: the foreground keeps both its portals and
  // hides the scorecard beneath. Reapply when a late-entering scorecard mounts
  // (Activity deep links mount comments first); release on close/unmount.
  useLayoutEffect(() => {
    const backdrop = backdropRef.current;
    const sheet = sheetRef.current;
    if (!isOpen || layer !== 'stacked' || !backdrop || !sheet) return;
    let cards = Array.from(document.querySelectorAll('[data-scorecard-glass-card]'));
    let release = hideOthers([backdrop, sheet]);
    const observer = new MutationObserver(() => {
      const next = Array.from(document.querySelectorAll('[data-scorecard-glass-card]'));
      if (next.length === cards.length && next.every((node, i) => node === cards[i])) return;
      release();
      cards = next;
      release = hideOthers([backdrop, sheet]);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); release(); };
  }, [isOpen, layer]);

  useEffect(() => {
    if (!isOpen || layer !== 'stacked') return;
    // The scorecard mounts its portal in an effect. Register after that commit,
    // so the comments marker is above, never below, the scorecard marker.
    let entry: ReturnType<typeof pushSheetEntry> = null;
    const frame = requestAnimationFrame(() => { entry = pushSheetEntry(requestClose); });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      requestClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey, true);
      releaseSheetEntry(entry);
    };
  }, [isOpen, layer, requestClose]);

  /* PERSISTED, NOT JUST GUARDED (BRIEF_SHEET_BACK_BEHAVIOUR_05 §2). The guard
     above only asks; it cannot survive a hardware back, which this sheet does
     not own an entry for. The words are therefore written to sessionStorage
     under a per-thread key and restored silently on reopen — same mechanism,
     same 24h window, same 400ms debounce as the review draft. */
  const commentsDraftKey = commentDraftKey(targetType, targetId);



  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const registerRef = useCallback((id: string) => (el: HTMLDivElement | null) => {
    if (el) rowRefs.current.set(id, el);
    else rowRefs.current.delete(id);
  }, []);

  // Body scroll lock while open.
  useEffect(() => {
    if (!isOpen) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [isOpen]);

  // Reset composer/context on close.
  useEffect(() => {
    if (!isOpen) {
      setReplyingTo(null); setEditing(null); setEditText('');
      setActionTarget(null); setReportTarget(null); setDeleteTarget(null);
      setHighlightedId(null); setConfirmDeleteWithReplies(false);
    }
  }, [isOpen]);

  // Deep-link scroll + highlight. Loads earlier pages if the comment isn't
  // in the initial payload yet.
  const deepLinkHandled = useRef(false);
  useEffect(() => {
    if (!isOpen) { deepLinkHandled.current = false; return; }
    if (!initialCommentId || isLoading || deepLinkHandled.current) return;

    const flat = threads.flatMap(t => [t, ...t.replies]);
    const found = flat.find(c => c.id === initialCommentId);
    if (!found && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
      return; // rerun after page appends
    }
    if (!found) return;

    deepLinkHandled.current = true;
    setHighlightedId(initialCommentId);
    requestAnimationFrame(() => {
      rowRefs.current.get(initialCommentId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const t = setTimeout(() => setHighlightedId(null), 1400);
    return () => clearTimeout(t);
  }, [isOpen, initialCommentId, isLoading, threads, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Infinite loader - bottom sentinel triggers "earlier" pages (newest-first).
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = sentinelRef.current;
    const r = scrollRef.current;
    if (!s || !r || !hasNextPage || isFetchingNextPage) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) fetchNextPage();
    }, { root: r, rootMargin: '300px' });
    io.observe(s);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Handlers
  const onReply = useCallback((c: CommentV2) => {
    setReplyingTo(replyTargetForComment(c));
  }, []);
  const onReplyToReply = useCallback((r: CommentV2) => {
    setReplyingTo(replyTargetForReply(r, user?.id ?? null));
  }, [user?.id]);
  const onLike = useCallback((id: string) => { toggleLike.mutate(id); }, [toggleLike]);

  const onMore = useCallback((c: CommentV2) => setActionTarget(c), []);
  const onCopy = useCallback((c: CommentV2) => {
    if (c.content) {
      navigator.clipboard.writeText(c.content)
        .then(() => toast.success('Copied'))
        .catch(() => toast.error('Could not copy'));
    }
  }, []);
  /* AN EDIT IS ITS OWN NAMESPACE (_05 §2). comment-draft:edit:<id> can never
     collide with the new-comment key for the thread, so an abandoned rewrite
     cannot surface in the box where a fresh comment is typed. A stored edit
     seeds the field; with none, the published text does, as before. */
  const beginEdit = useCallback((c: CommentV2) => {
    const stored = readCommentDraft(commentEditDraftKey(c.id));
    setEditing(c);
    setEditText(stored || (c.content ?? ''));
  }, []);

  /* Debounced write of the in-progress edit, 400ms, matching the composer. */
  const editDraftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!editing) return;
    const key = commentEditDraftKey(editing.id);
    if (editDraftTimer.current) clearTimeout(editDraftTimer.current);
    editDraftTimer.current = setTimeout(() => {
      /* Identical to what is published is not a draft: storing it would keep a
         key alive that restores nothing. */
      if (editText.trim() === (editing.content ?? '').trim()) clearCommentDraft(key);
      else writeCommentDraft(key, editText);
    }, COMMENT_DRAFT_DEBOUNCE_MS);
    return () => {
      if (editDraftTimer.current) clearTimeout(editDraftTimer.current);
    };
  }, [editing, editText]);

  const saveEdit = useCallback(async () => {
    if (!editing) return;
    try {
      await editComment.mutateAsync({ id: editing.id, content: editText });
      toast.success('Comment updated');
      if (editDraftTimer.current) clearTimeout(editDraftTimer.current);
      clearCommentDraft(commentEditDraftKey(editing.id));
      setEditing(null); setEditText('');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update');
    }
  }, [editing, editText, editComment]);

  const beginDelete = useCallback((c: CommentV2) => {
    setDeleteTarget(c);
    setConfirmDeleteWithReplies(c.reply_count > 0);
  }, []);
  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteComment.mutateAsync({ id: deleteTarget.id, replyCount: deleteTarget.reply_count });
      toast.success('Comment deleted');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
    setDeleteTarget(null);
  }, [deleteTarget, deleteComment]);

  const onSubmit = useCallback(async (input: {
    content?: string; mediaUrl?: string; mediaType?: string; actor: ActiveActor;
  }) => {
    try {
      await addComment.mutateAsync({
        content: input.content,
        parentId: replyingTo?.id ?? null,
        mediaUrl: input.mediaUrl,
        mediaType: input.mediaType,
        actorType: input.actor.type,
        actorId: input.actor.id,
      });
      setReplyingTo(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to post comment');
    }
  }, [addComment, replyingTo]);

  // -- Render --
  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            ref={backdropRef}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40"
            data-comments-backdrop={layer}
            data-stacked-over-sheet={layer === 'stacked' && isOpen ? 'true' : undefined}
            style={{ zIndex: commentsZ }}
            onClick={requestClose}
          />
          <motion.div
            ref={sheetRef}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            /* Focus AFTER the open spring settles, never on mount — focusing
               mid-transition fights the animation. Exit completions are
               ignored because isOpen is false by then. */
            onAnimationComplete={() => {
              if (autoFocusComposer && isOpen) setComposerFocusToken((n) => n + 1);
            }}
            className="fixed inset-x-0 bottom-0 w-full md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:max-w-[560px] flex flex-col"
            data-comments-sheet={layer}
            data-stacked-over-sheet={layer === 'stacked' && isOpen ? 'true' : undefined}
            role={layer === 'stacked' ? 'dialog' : undefined}
            aria-modal={layer === 'stacked' ? true : undefined}
            style={{
              zIndex: commentsZ + 1,
              background: CANVAS,
              borderRadius: '20px 20px 0 0',
              maxHeight: '85dvh',
              minHeight: MIN_SHEET_HEIGHT,
              paddingBottom: kb > 0 ? kb : 0,
              transition: 'padding-bottom 120ms ease-out',
            }}
          >
            {/* Grabber */}
            <div className="flex justify-center pt-2 pb-1 shrink-0">
              <div style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.18)' }} />
            </div>

            {/* Header - the count is stated ONCE; no kicker, no close button.

                NEVER GATE ON isLoading IN THIS CODEBASE. Every read here is
                DISABLED while the sheet is shut, and a disabled React Query v5
                query is pending with fetchStatus 'idle' — so isLoading is
                FALSE before it has ever run, and `!isLoading && count === 0`
                confidently announced "No comments yet" about a thread it had
                not asked about. isFetched is the only gate that means "the
                answer is in". This is the FOURTH instance of that trap here:
                ChromeIsland, the profile counters, the review wizard's step
                strip, and this sheet. Reaching for isLoading is the natural
                thing to write and it has been wrong every time. */}
            <div className="px-5 pb-3 shrink-0" style={{ borderBottom: `1px solid ${BORDER}` }}>
              {/* Title and count split, matching LikesSheet. */}
              <div style={{ ...SECTION_TITLE, color: INK }}>
                {t('comments.sheetTitle')}
              </div>
              <SubjectContextLine subject={subject} dataAttr="comments-context" />
              {/* G.1 — the number is the rows rendered below, never posts.comment_count. */}
              {!countReady ? (
                <div
                  className="rounded-sm"
                  style={{ width: 72, height: 11, marginTop: 6, background: SHIMMER }}
                />
              ) : visibleCount === 0 ? null /* No count line at zero (incl. all-hidden) — the body states it. */ : (
                /* Uppercase by textTransform — the locale strings stay sentence case. */
                <div style={{ ...FIGS, fontSize: 9.5, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: A.DIM, marginTop: 6 }}>
                  {t('comments.count', { count: visibleCount })}
                </div>
              )}
            </div>

            {/* Scroll area */}
            <div
              ref={scrollRef}
              className="overflow-y-auto overscroll-contain"
              style={{
                // 0 1 auto: take only what the content needs, shrink when the
                // 75dvh cap bites, and scroll from that point.
                flex: '0 1 auto',
                minHeight: 0,
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                padding: threads.length === 0 ? 0 : '4px 16px 16px',
              }}
            >
              {/* SKELETON UNTIL THE READ HAS LANDED — see the header note. An
                  unresolved thread used to render as blank space because
                  isLoading was false while the query sat disabled-pending. */}
              {!isFetched ? (
                <SkeletonRows />
              ) : threads.length === 0 ? (
                /* G.2 / G.5 — two different situations, never one block of copy. */
                <EmptyState hiddenCount={hiddenCount} name={subject?.authorFirstName ?? null} userId={subject?.actorType === 'personal' ? subject.authorUserId : null} />
              ) : (
                <div>
                  {threads.map((c, i) => (
                    <CommentCard
                      key={c.id}
                      comment={c}
                      isFirst={i === 0}
                      currentUserId={user?.id ?? null}
                      registerRef={registerRef}
                      highlightedId={highlightedId}
                      onReply={onReply}
                      onReplyToReply={onReplyToReply}
                      onLike={onLike}
                      onMore={onMore}
                      onClose={onClose}
                      standings={standings}
                    />
                  ))}
                  {hasNextPage && (
                    <button
                      ref={(el) => { sentinelRef.current = (el as unknown as HTMLDivElement | null); }}
                      type="button"
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                      className="mt-1 mx-auto py-2 px-3 bg-transparent border-0 cursor-pointer"
                      style={{ fontSize: 13, fontWeight: 700, color: AMBER, letterSpacing: '0.06em' }}
                    >
                      {isFetchingNextPage ? t('comments.loading') : t('comments.viewEarlier')}
                    </button>
                  )}
                  {/* G.2 — some shown, some hidden: stated once at the foot. */}
                  {hiddenCount > 0 && (
                    <div
                      data-comments-hidden-foot="true"
                      style={{ ...FIGS, borderTop: `1px solid ${BORDER}`, paddingTop: 12, marginTop: 4, textAlign: 'center', fontSize: 11, color: A.DIM }}
                    >
                      {t('comments.hiddenCount', { count: hiddenCount })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Composer */}
            <CommentComposer
              replyingTo={replyingTo}
              onClearReply={() => setReplyingTo(null)}
              onSubmit={onSubmit}
              isSubmitting={addComment.isPending}
              onDirtyChange={setComposerDirty}
              draftKey={commentsDraftKey}
              focusToken={composerFocusToken}
            />


            {/* Above this sheet's z-[12003] shell. */}
            <DiscardDraftDialog
              open={confirmOpen}
              onKeepEditing={keepEditing}
              onDiscard={discard}
              zIndex={COMMENTS_SHEET_Z}
            />


          </motion.div>

          {/* Action sheet */}
          <CommentActionSheetV2
            open={!!actionTarget}
            onClose={() => setActionTarget(null)}
            isOwn={!!actionTarget && actionTarget.user_id === user?.id}
            onEdit={() => actionTarget && beginEdit(actionTarget)}
            onDelete={() => actionTarget && beginDelete(actionTarget)}
            onCopy={() => actionTarget && onCopy(actionTarget)}
            onReport={() => setReportTarget(actionTarget)}
            onHide={async () => {
              if (!actionTarget) return;
              try {
                await hideComment.mutateAsync(actionTarget.id);
                toast.success('Comment hidden');
              } catch (e) {
                toast.error(e instanceof Error ? e.message : 'Failed to hide');
              }
            }}
          />

          {/* Report */}
          <ReportCommentSheetV2
            open={!!reportTarget}
            onClose={() => setReportTarget(null)}
            onSubmit={async (reason, details) => {
              if (!reportTarget) return;
              try {
                await reportComment.mutateAsync({
                  id: reportTarget.id,
                  targetUserId: reportTarget.user_id,
                  reason,
                  details,
                });
              } catch (e) {
                toast.error(e instanceof Error ? e.message : 'Failed to submit report');
                throw e;
              }
            }}
          />

          {/* Edit dialog */}
          <AlertDialog open={!!editing} onOpenChange={(o) => { if (!o) { setEditing(null); setEditText(''); } }}>
            <AlertDialogContent className="z-[12008]">
              <AlertDialogHeader>
                <AlertDialogTitle>Edit comment</AlertDialogTitle>
                <AlertDialogDescription>Your comment will be marked as edited.</AlertDialogDescription>
              </AlertDialogHeader>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                /* FIELD CANON (lib/tokens/field.ts). Textarea: minHeight
                   governs, no height exception. */
                className={`${FIELD_PAINT_CLASS} ${FIELD_PLACEHOLDER_CLASS} w-full outline-none`}
                style={{
                  minHeight: 96, padding: 12,
                  fontSize: 14, color: INK, resize: 'vertical',
                }}
              />
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={saveEdit}
                  disabled={editComment.isPending || !editText.trim()}
                  style={{ background: AMBER, color: '#FFFFFF' }}
                >
                  {editComment.isPending ? 'Saving\u2026' : 'Save'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Delete confirm */}
          <AlertDialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
            <AlertDialogContent className="z-[12008]">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete comment?</AlertDialogTitle>
                <AlertDialogDescription>
                  {confirmDeleteWithReplies
                    ? `This comment has ${deleteTarget?.reply_count ?? 0} ${(deleteTarget?.reply_count ?? 0) === 1 ? 'reply' : 'replies'} that will also be removed. This can't be undone.`
                    : "This can't be undone."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmDelete}
                  disabled={deleteComment.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteComment.isPending ? 'Deleting\u2026' : 'Delete'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </AnimatePresence>
  );

  return typeof window !== 'undefined' ? createPortal(content, document.body) : null;
}

function SkeletonRows() {
  return (
    <div style={{ padding: '4px 16px 16px' }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex"
          style={{
            gap: 11,
            position: 'relative',
            padding: i === 0 ? '0 0 16px' : '16px 0',
          }}
        >
          {i > 0 && (
            <span aria-hidden style={{ position: 'absolute', top: 0, left: COMMENT_RULE_INSET, right: 0, height: 1, background: A.SOFT }} />
          )}
          {/* 34% squircle = SquircleAvatar's radius, sized from the row's constant. */}
          <div className="rounded-[34%] shrink-0" style={{ width: COMMENT_AVATAR_SIZE, height: COMMENT_AVATAR_SIZE, background: SHIMMER }} />
          <div className="flex-1 space-y-2 py-0.5">
            <div className="h-4 w-24 rounded" style={{ background: SHIMMER }} />
            <div className="h-4 w-[85%] rounded" style={{ background: SHIMMER }} />
            <div className="h-4 w-[55%] rounded" style={{ background: SHIMMER }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export const CommentsSheetV2 = memo(CommentsSheetV2Inner);
export default CommentsSheetV2;

/** G.5 genuine empty (132px) and G.2 all-hidden, sharing one shell. */
function EmptyState({ hiddenCount, name, userId }: { hiddenCount: number; name: string | null; userId?: string | null }) {
  const { t } = useTranslation('common');
  const hidden = hiddenCount > 0;
  return (
    <div
      data-comments-empty={hidden ? 'hidden' : 'none'}
      style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        padding: '22px 28px 20px', gap: 6, minHeight: 132,
      }}
    >
      {hidden
        ? <EyeOff size={24} strokeWidth={1.5} color={A.DIM} aria-hidden />
        : <MessageCircle size={24} strokeWidth={1.5} color={A.DIM} aria-hidden />}
      <div style={{ fontSize: 15, fontWeight: 600, color: A.INK, letterSpacing: '-0.1px' }}>
        {hidden ? t('comments.hiddenCount', { count: hiddenCount }) : t('comments.countNone')}
      </div>
      <div style={{ fontSize: 13, lineHeight: 1.45, color: A.MUTE, maxWidth: 260 }}>
        {hidden
          ? t('comments.hiddenLine', { count: hiddenCount })
          : name
            ? <Trans t={t} i18nKey="comments.emptyLineTo" values={{ name }} components={{ b: <InlineProMemberName userId={userId}><strong style={{ color: A.INK, fontWeight: 700 }} /></InlineProMemberName> }} />
            : t('comments.emptyLine')}
      </div>
    </div>
  );
}
