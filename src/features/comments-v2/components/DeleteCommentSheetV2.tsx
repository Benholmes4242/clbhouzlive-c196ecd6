/**
 * DeleteCommentSheetV2 — delete asks in a black sheet (Brief 150 §6), in the
 * same portal / motion / z pattern as CommentActionSheetV2. Behaviour is the
 * sheet's existing deleteComment mutation and toasts; this only asks.
 */
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SHEET_CANVAS, SHEET_EDGE, SHEET_CARD, SHEET_CARD_EDGE } from '@/lib/tokens/surfaces';
import { A } from '@/features/courses/components/holes/analytical/tokens';

const DANGER = '#FF5A5A';

/** "This can't be undone." — with replies, the replies go with it. */
export function deleteCommentLine(replyCount: number): string {
  if (replyCount <= 0) return "This can't be undone.";
  return replyCount === 1
    ? "Its 1 reply will go with it. This can't be undone."
    : `Its ${replyCount} replies will go with it. This can't be undone.`;
}

interface Props {
  open: boolean;
  replyCount: number;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteCommentSheetV2({ open, replyCount, pending, onCancel, onConfirm }: Props) {
  const content = (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[12004]"
            style={{ background: 'rgba(0,0,0,0.40)' }}
            onClick={onCancel}
          />
          <motion.div
            role="dialog"
            aria-modal
            aria-label="Delete your comment?"
            data-delete-comment-sheet="true"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed left-0 right-0 bottom-0 z-[12005] mx-auto"
            style={{
              maxWidth: 560, background: SHEET_CANVAS, borderTop: `1px solid ${SHEET_EDGE}`,
              borderRadius: '20px 20px 0 0',
              padding: '0 16px calc(env(safe-area-inset-bottom, 0px) + 8px)',
            }}
          >
            <div className="flex justify-center pt-2.5 pb-2">
              <div style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.18)' }} />
            </div>
            <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.03em', textAlign: 'center', marginTop: 10, color: A.INK }}>
              Delete your comment?
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.45, color: A.MUTE, textAlign: 'center', maxWidth: 280, margin: '6px auto 18px' }}>
              {deleteCommentLine(replyCount)}
            </div>
            <button
              type="button"
              onClick={onConfirm}
              disabled={pending}
              className="w-full cursor-pointer"
              style={{
                height: 50, borderRadius: 14, background: SHEET_CARD, border: `1px solid ${SHEET_CARD_EDGE}`,
                fontSize: 15.5, fontWeight: 600, color: DANGER, opacity: pending ? 0.6 : 1,
              }}
            >
              {pending ? 'Deleting\u2026' : 'Delete'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full bg-transparent border-0 cursor-pointer"
              style={{ height: 50, marginTop: 8, fontSize: 15.5, fontWeight: 600, color: A.INK }}
            >
              Cancel
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
  return typeof window !== 'undefined' ? createPortal(content, document.body) : null;
}

export default DeleteCommentSheetV2;
