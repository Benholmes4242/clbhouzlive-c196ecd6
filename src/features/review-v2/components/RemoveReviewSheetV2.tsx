/**
 * RemoveReviewSheetV2 — confirm sheet. Deletion goes through the v2 RPC
 * and cleanup-review-media handles storage assets.
 */

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SECTION_TITLE } from '@/lib/tokens/type';
import { RV2 } from '../tokens';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';

interface Props {
  open: boolean;
  submitting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /** REVIEW_EDITOR_SAFETY §3 — what the removal takes with it. */
  hasText?: boolean;
  photos?: number;
  videos?: number;
  /** The course the review comes off (Brief 130 lede). */
  course?: string | null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export function removeReviewCopy({ hasText = false, photos = 0, videos = 0 }: { hasText?: boolean; photos?: number; videos?: number }): string {
  const parts = ['your review', hasText ? 'its written review' : null, photos ? `its ${plural(photos, 'photo')}` : null, videos ? `its ${plural(videos, 'video')}` : null, 'its post'].filter(Boolean) as string[];
  return `This deletes ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}. This can't be undone.`;
}

/** Brief 130 §4: the sheet's lede, from the same facts as removeReviewCopy. */
export function removeReviewLede({ hasText = false, photos = 0, videos = 0, course }: { hasText?: boolean; photos?: number; videos?: number; course?: string | null }): string {
  const parts = ['your score', hasText ? 'your words' : null, photos ? plural(photos, 'photo') : null, videos ? plural(videos, 'video') : null].filter(Boolean) as string[];
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  const what = list.charAt(0).toUpperCase() + list.slice(1);
  return `${what} ${parts.length > 1 ? 'come' : 'comes'} off ${course || 'the course page'} and the Clubhouse. This can’t be undone.`;
}

export function RemoveReviewSheetV2({ open, submitting, onCancel, onConfirm, hasText, photos, videos, course }: Props) {
  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="rw-remove-title" className="rw-scrim rw130-sheet" data-remove-review-sheet onClick={onCancel}>
      <div className="rw-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="rw-grabber" />
        <div className="rw-sheet-head">
          <h2 id="rw-remove-title" className="rw-sheet-title" style={{ ...SECTION_TITLE, color: RV2.ink }}>Remove your review?</h2>
          <button type="button" aria-label="Close" className="rw-sheet-close" onClick={onCancel}><X strokeWidth={2.4} /></button>
        </div>
        <p className="rw-sheet-lede">{removeReviewLede({ hasText, photos, videos, course })}</p>
        <div className="rw-sheet-actions">
          <button type="button" className="rw-btn rw-btn-sm rw-btn-outline" onClick={onCancel} disabled={submitting}>Cancel</button>
          <button type="button" className="rw-btn rw-btn-sm rw-btn-danger" onClick={onConfirm} disabled={submitting}>{submitting ? 'Removing…' : 'Remove'}</button>
        </div>
      </div>
    </div>
  );
}
