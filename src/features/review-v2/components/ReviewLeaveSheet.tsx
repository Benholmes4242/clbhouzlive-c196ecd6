/** Brief 130 §4: the review route's own "Leave your review?" sheet. It replaces
 * the shared DiscardDraftDialog on this route only (that dialog is unchanged)
 * and runs the same exit-guard handlers. Rows are listed only when true. */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { joinNames } from '../lib/reviewReceiptRows';

export interface LeaveFacts { words: number; media: number; playedWith: string[]; overall: number | null }

export function countWords(text: string) {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** The rows the sheet lists, in order, only the ones that are true. */
export function leaveRows(f: LeaveFacts): Array<'words' | 'media' | 'played' | 'scores'> {
  const rows: Array<'words' | 'media' | 'played' | 'scores'> = [];
  if (f.words > 0) rows.push('words');
  if (f.media > 0) rows.push('media');
  if (f.playedWith.length > 0) rows.push('played');
  if (f.overall != null) rows.push('scores');
  return rows;
}

export function ReviewLeaveSheet({ open, edit, facts, onKeepEditing, onDiscard }: {
  open: boolean; edit: boolean; facts: LeaveFacts; onKeepEditing: () => void; onDiscard: () => void;
}) {
  const { t } = useTranslation('courses');
  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);
  if (!open) return null;
  const k = (n: string) => `review.wizard.leave.${n}`;
  const value = {
    words: t(k('words'), { count: facts.words }),
    media: String(facts.media),
    played: joinNames(facts.playedWith, t),
    scores: facts.overall != null ? facts.overall.toFixed(1) : '',
  };
  const label = { words: t(k('rowWords')), media: t(k('rowMedia')), played: t(k('rowPlayed')), scores: t(k('rowScores')) };
  const rows = leaveRows(facts);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="rw-leave-title" data-review-leave-sheet className="rw-scrim rw130-sheet" onClick={onKeepEditing}>
      <div className="rw-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="rw-grabber" />
        <div className="rw-sheet-head"><h2 id="rw-leave-title" className="rw-sheet-title">{t(k('title'))}</h2></div>
        <p className="rw-sheet-lede">{t(k(edit ? 'ledeEdit' : 'lede'))}</p>
        {rows.length > 0 && <div className="rw-sheet-list" data-leave-list>
          {rows.map(r => <div key={r} data-leave-row={r}><span>{label[r]}</span><b className="tabular-nums">{value[r]}</b></div>)}
        </div>}
        <div className="rw-sheet-stack">
          <button type="button" className="rw-btn" onClick={onKeepEditing}>{t(k('keep'))}</button>
          <button type="button" className="rw-discard" onClick={onDiscard}>{t(k('discard'))}</button>
        </div>
      </div>
    </div>
  );
}
