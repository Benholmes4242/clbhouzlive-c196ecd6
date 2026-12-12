/** Shared search presentation and sizing. Review mode preserves its no-focus,
 * undocked behaviour and passes no keyboard offset. The first typed character
 * holds the measured content height until clear/close; the shared BottomSheet
 * still owns viewport/headroom constraints.
 *
 * CLUB MODE OWNS ITS KEYBOARD (Brief 170 §3), and every way into club search
 * comes through here:
 *  - focus is a layout effect in the commit that opens the sheet, with
 *    preventScroll, never autoFocus: iOS scrolled the page to reveal a field
 *    still sliding up and carried the fixed sheet's head off the top;
 *  - the page is locked for as long as the sheet is open;
 *  - the sheet rides on the keyboard through BottomSheet's bottomOffset, read
 *    from visualViewport (0 where the webview already resizes);
 *  - a tap on the sheet that is not a control drops the keyboard. */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomSheet from '@/features/post-v2/components/BottomSheet';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { keyboardInset } from '@/lib/keyboardInset';
import './review-course-search.css';

interface Props {
  open: boolean; onClose: () => void; mode?: 'review' | 'club';
  title: string; closeLabel: string; clearLabel: string; placeholder: string;
  query: string; onQueryChange: (value: string) => void; children: ReactNode;
  testId?: string;
  /** Brief 134 §1: open at the capped full height from the first frame (review mode). */
  reserveHeight?: boolean;
  /** Brief 167: Edit profile's club search shows this text action in place of the round close. */
  headAction?: string;
}
export default function KeyboardSearchSheet(p: Props) {
  const club = p.mode === 'club';
  const content = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [heldHeight, setHeldHeight] = useState<number | null>(null);
  const [lift, setLift] = useState(0);
  useLayoutEffect(() => {
    if (!p.open || !club) return;
    lockBodyScroll();
    field.current?.focus({ preventScroll: true });
    return () => unlockBodyScroll();
  }, [p.open, club]);
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!p.open || !club || !vv) { setLift(0); return; }
    const read = () => setLift(keyboardInset(window.innerHeight, vv));
    read();
    vv.addEventListener('resize', read);
    vv.addEventListener('scroll', read);
    return () => { vv.removeEventListener('resize', read); vv.removeEventListener('scroll', read); };
  }, [p.open, club]);
  // A tap on the sheet itself (not a control, not the backdrop) drops the
  // keyboard. Controls are left alone so a row never moves under the finger.
  useEffect(() => {
    const sheet = p.open && club ? content.current?.closest('.post-v2-sheet') : null;
    if (!sheet) return;
    const drop = (e: Event) => {
      const target = e.target as Element | null;
      if (target?.closest?.('button, a, input, label, [role="button"]')) return;
      field.current?.blur();
    };
    sheet.addEventListener('pointerdown', drop);
    return () => sheet.removeEventListener('pointerdown', drop);
  }, [p.open, club]);
  useEffect(() => { if (!p.open || !p.query.length) setHeldHeight(null); }, [p.open, p.query]);
  const change = (next: string) => {
    if (!next.length) setHeldHeight(null);
    else if (!p.query.length) setHeldHeight(content.current?.getBoundingClientRect().height ?? null);
    p.onQueryChange(next);
  };
  return <BottomSheet open={p.open} onClose={p.onClose} surfaceClassName="post-or-review-surface" fullHeight={p.reserveHeight} bottomOffset={club && lift ? lift : undefined}>
    <div ref={content} className="rcs" data-mode={club ? 'club' : 'review'} data-testid={p.testId} data-reserved={p.reserveHeight ? 'true' : undefined} data-ep167={p.headAction ? '' : undefined} style={{ minHeight: heldHeight ?? undefined }}>
      <header className="rcs-head"><h1>{p.title}</h1>{p.headAction ? <button type="button" className="ep7-rcs-done" onClick={p.onClose}>{p.headAction}</button> : <Button variant="ghost" size="icon" className="rcs-close" aria-label={p.closeLabel} onClick={p.onClose}><X size={17} strokeWidth={2.2} /></Button>}</header>
      <label className="rcs-field" data-filled={p.query.length > 0}>
        <Search size={18} aria-hidden="true" />
        <input ref={field} type="search" value={p.query} onChange={e => change(e.target.value)} placeholder={p.placeholder} aria-label={p.placeholder} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
        {p.query.length > 0 && <Button variant="ghost" size="icon" className="rcs-clear" aria-label={p.clearLabel} onClick={() => change('')}><X size={16} /></Button>}
      </label>
      <div className="rcs-content">{p.children}</div>
    </div>
  </BottomSheet>;
}