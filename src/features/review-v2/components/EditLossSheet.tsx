/**
 * EditLossSheet — REVIEW_EDITOR_SAFETY §2. Asked before an edit saves over
 * published words or removes published photos/videos. Same bottom-sheet
 * pattern as RemoveReviewSheetV2; "Keep them" changes nothing.
 */
import React, { useEffect } from 'react';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';

export interface EditLoss { textRemoved: boolean; photos: number; videos: number }

/** Null when the save loses nothing published. */
export function editLoss(publishedText: string, nextText: string, removals: readonly { type: string }[]): EditLoss | null {
  const textRemoved = publishedText.trim().length > 0 && nextText.trim().length === 0;
  const videos = removals.filter(r => r.type === 'video').length;
  const photos = removals.length - videos;
  return textRemoved || removals.length > 0 ? { textRemoved, photos, videos } : null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** "your written review, 3 photos and 1 video" */
export function lossList(loss: EditLoss): string {
  const parts = [
    loss.textRemoved ? 'your written review' : null,
    loss.photos ? plural(loss.photos, 'photo') : null,
    loss.videos ? plural(loss.videos, 'video') : null,
  ].filter(Boolean) as string[];
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] ?? '';
}

export function EditLossSheet({ loss, onKeep, onConfirm }: { loss: EditLoss | null; onKeep: () => void; onConfirm: () => void }) {
  const open = !!loss;
  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);
  if (!loss) return null;
  const list = lossList(loss);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="rw-loss-title" data-edit-loss-sheet className="rw-scrim rw130-sheet" onClick={onKeep}>
      <div className="rw-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="rw-grabber" />
        <div className="rw-sheet-head"><h2 id="rw-loss-title" className="rw-sheet-title">Remove from your review?</h2></div>
        <p className="rw-sheet-lede" data-edit-loss-list>{list.charAt(0).toUpperCase() + list.slice(1)} will be removed.</p>
        <div className="rw-sheet-actions">
          <button type="button" className="rw-btn rw-btn-sm rw-btn-outline" onClick={onKeep}>Keep them</button>
          <button type="button" className="rw-btn rw-btn-sm" onClick={onConfirm}>Save anyway</button>
        </div>
      </div>
    </div>
  );
}
