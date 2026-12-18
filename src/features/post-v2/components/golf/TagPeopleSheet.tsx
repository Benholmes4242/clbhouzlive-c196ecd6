/** Brief 220 (tag_people_mock.html, T2 to T7): tagging in its own sheet.
 *
 * ONE GESTURE EACH. A row toggles on a tap only: the finger lifts within
 * TAP_SLOP_PX of where it landed and the list did not scroll. No pointer-up
 * selection, so a swipe never tags and never closes. Dragging the list scrolls
 * it and blurs the field (the keyboard lowers); tapping the field brings it
 * back. Done, a swipe down from outside the list, the dimmed page above and
 * Escape close it and clear the query.
 *
 * Changes are live: a toggle calls onToggle at once. Done only closes.
 * Data is the caller's, unchanged: suggestions, search, MAX_PLAYED_WITH and
 * the selfId filter. Caption offers stay on the composer page. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Search, X } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import useKeyboardHeight from '@/hooks/messaging/useKeyboardHeight';
import BottomSheet from '../BottomSheet';
import { MAX_PLAYED_WITH, type WithCandidate } from '../../lib/golfPostRules';

/** The sheet's top sits this far below the screen top. */
export const TAG_SHEET_TOP = 56;
/** A tap: the finger lifts within this many px of where it landed. */
export const TAP_SLOP_PX = 8;
const SEARCH_DEBOUNCE_MS = 180;
const firstName = (name: string) => name.trim().split(/\s+/)[0];

export function TagPeopleSheet({ open, onClose, title, subLine, suggestions, tagged, onToggle, search, selfId }: {
  open: boolean; onClose: () => void; title: string; subLine?: string | null;
  suggestions: WithCandidate[]; tagged: WithCandidate[]; onToggle: (p: WithCandidate) => void;
  search: (q: string) => Promise<WithCandidate[]>; selfId: string | null;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<WithCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ id: string; x: number; y: number; top: number; moved: boolean; at: number } | null>(null);
  const keyboardHeight = useKeyboardHeight();
  const limited = tagged.length >= MAX_PLAYED_WITH;
  const typed = query.trim();
  const close = () => { setQuery(''); onClose(); };
  const closeRef = useRef(close); closeRef.current = close;

  useEffect(() => { if (!open) { setQuery(''); return; } const frame = requestAnimationFrame(() => inputRef.current?.focus()); return () => cancelAnimationFrame(frame); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    if (!open || !typed) { setResults([]); setLoading(false); return; }
    let cancelled = false; setLoading(true); setResults([]);
    const timer = setTimeout(() => { void search(query).then(rows => { if (!cancelled) setResults(rows); }).catch(() => { if (!cancelled) setResults([]); }).finally(() => { if (!cancelled) setLoading(false); }); }, SEARCH_DEBOUNCE_MS);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, typed, open, search]);

  const isTagged = (id: string) => tagged.some(t => t.id === id);
  const shown = (typed ? results : suggestions).filter(p => p.id !== selfId);
  const toggle = (p: WithCandidate) => { if (!isTagged(p.id) && limited) return; onToggle(p); };
  const far = (d: { x: number; y: number }, e: { clientX: number; clientY: number }) => Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP_SLOP_PX;
  const rowProps = (p: WithCandidate) => ({
    onPointerDown: (e: React.PointerEvent) => { press.current = { id: p.id, x: e.clientX, y: e.clientY, top: listRef.current?.scrollTop ?? 0, moved: false, at: Date.now() }; },
    onPointerMove: (e: React.PointerEvent) => { const d = press.current; if (d && far(d, e)) d.moved = true; },
    onPointerUp: (e: React.PointerEvent) => { const d = press.current; if (d && far(d, e)) d.moved = true; },
    onPointerCancel: () => { if (press.current) press.current.moved = true; },
    onClick: () => {
      const d = press.current; press.current = null;
      // A click with no recent press is a keyboard activation.
      if (d && Date.now() - d.at < 1500 && (d.id !== p.id || d.moved || (listRef.current?.scrollTop ?? 0) !== d.top)) return;
      toggle(p);
    },
  });
  const avatar = (p: WithCandidate, size: number) => <SquircleAvatar src={p.avatarUrl} alt={p.name} fallback={getInitialsFromName(p.name)} userId={p.id} surface="canvas" size={size} hairlineRing />;
  const label = loading ? 'Searching' : typed ? (shown.length ? `${shown.length} ${shown.length === 1 ? 'golfer' : 'golfers'}` : null) : shown.length ? 'Played with you lately' : null;

  // A body portal: the composer's scroller is a transformed ancestor, which
  // would otherwise trap a fixed sheet inside it.
  if (!open) return null;
  return createPortal(<div style={{ display: 'contents' }} onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}><BottomSheet open={open} onClose={close} bottomOffset={keyboardHeight} topInset={TAG_SHEET_TOP} swipeDownToClose backdrop="rgba(0,0,0,.55)" surfaceClassName="pw128-sheet pw-tag-sheet">
    <div className="pw-tag-sheet-body" role="dialog" aria-label={title} data-testid="tag-people-sheet">
      <div className="pw-tag-head">
        <div className="pw-tag-head-main"><h3 className="pw-tag-title">{title}</h3>{subLine ? <small className="pw-tag-sub">{subLine}</small> : null}</div>
        <button type="button" className="pw-tag-done" data-testid="tag-sheet-done" onClick={close}>Done</button>
      </div>
      <label className="pw-field pw-tag-field"><Search size={17} /><input ref={inputRef} autoFocus aria-label="Search name or @username" placeholder="Search name or @username" value={query} onChange={e => setQuery(e.target.value)} enterKeyHint="search" autoCapitalize="none" autoCorrect="off" />
        {query ? <button type="button" className="pw-tag-clear" aria-label="Clear search" onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()} onClick={() => { setQuery(''); inputRef.current?.focus(); }}><X size={12} strokeWidth={3} /></button> : null}</label>
      {tagged.length > 0 && <div className="pw-tag-chips" data-testid="tag-chips">{tagged.map(p => <span className="pw-tag-chip" key={p.id} data-tag-chip={p.id}>{avatar(p, 26)}<span className="pw-tag-chip-name">{firstName(p.name)}</span>
        <button type="button" className="pw-tag-chip-x" aria-label={`Untag ${p.name}`} onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()} onClick={() => onToggle(p)}>×</button></span>)}</div>}
      <div ref={listRef} className="pw-tag-list" data-testid="tag-list" data-sheet-no-swipe="" aria-busy={loading} onScroll={() => inputRef.current?.blur()} onMouseDown={e => e.preventDefault()}>
        {limited && <p className="pw-tag-limit" role="note" data-testid="tag-limit">8 is the most you can tag. Untick someone to add another.</p>}
        {label && <div className="pw-tag-label" data-testid="tag-label">{label}</div>}
        {loading ? [0, 1, 2].map(i => <div className="pw-tag-row pw-tag-bone-row" key={i} data-tag-bone="" aria-hidden><span className="pw-tag-bone-face" /><span className="pw-tag-row-main"><i className="pw-tag-bone" style={{ width: '55%' }} /><i className="pw-tag-bone" style={{ width: '38%', height: 10, marginTop: 8 }} /></span></div>)
          : typed && !shown.length ? <div className="pw-tag-empty" role="status" data-testid="tag-empty"><b>No golfers match “{typed}”</b>Try their first name or @username.</div>
          : shown.map(p => {
            const on = isTagged(p.id); const off = limited && !on;
            return <button type="button" className="pw-tag-row" key={p.id} data-tag-row={p.id} aria-pressed={on} aria-disabled={off || undefined} data-off={off || undefined} {...rowProps(p)}>
              {avatar(p, 44)}
              <span className="pw-tag-row-main"><b>{p.name}</b><small>{[p.username ? `@${p.username}` : null, p.homeClub].filter(Boolean).join(' · ')}</small></span>
              <span className="pw-tag-tick" data-on={on || undefined} aria-hidden>{on && <Check size={13} strokeWidth={3.4} />}</span>
            </button>;
          })}
      </div>
    </div>
  </BottomSheet></div>, document.body);
}
