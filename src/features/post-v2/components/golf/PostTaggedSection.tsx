/** Post-only Tagged presentation. Review PlayedWithSection remains untouched.
 * Inline search retains PF4's pointer-up selection, outside/Escape dismissal,
 * caption offers and active-field footer handoff; it never edits the caption. */
import { useEffect, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { MAX_PLAYED_WITH, type WithCandidate } from '../../lib/golfPostRules';
import { sameDayLead, taggedOrder } from '../../lib/wizardPresentation';
import { getScrollAncestor } from '@/lib/getScrollParent';

export function PostTaggedSection({ suggestions, tagged, onToggle, search, selfId, mentioned = [], onActiveChange, kicker = 'Tagged', lead: leadOverride, placeholder = 'Tag someone else', offerWhere = 'is in your caption', inputLabel = 'Tag someone else' }: {
  suggestions: WithCandidate[]; tagged: WithCandidate[]; onToggle: (p: WithCandidate) => void;
  search: (q: string) => Promise<WithCandidate[]>; selfId: string | null;
  mentioned?: WithCandidate[]; onActiveChange?: (active: boolean) => void;
  /** Opt-in review labels (Brief 130 §2.3); defaults keep the post's Tagged unchanged. */
  kicker?: string; lead?: string; placeholder?: string; offerWhere?: string; inputLabel?: string;
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<WithCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pointerPicked = useRef(false);
  const fieldRef = useRef<HTMLLabelElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const swallowClick = useRef(false);
  const [pin, setPin] = useState({ top: 106, maxHeight: 120, fixed: false, left: 0, width: 0, height: 46 });
  const close = () => { setFocused(false); setQuery(''); inputRef.current?.blur(); };
  const limited = tagged.length >= MAX_PLAYED_WITH;
  const activeRef = useRef(onActiveChange); activeRef.current = onActiveChange;
  useEffect(() => { activeRef.current?.(focused); }, [focused]);
  useEffect(() => () => activeRef.current?.(false), []);
  useEffect(() => {
    if (!focused) return;
    // Brief 134 §8: anything outside the field and the results card closes the
    // list, the avatars row included; that first tap never toggles a person.
    const outside = (e: Event) => {
      const t = e.target as Node;
      if (fieldRef.current?.contains(t) || resultsRef.current?.contains(t)) return;
      if (sectionRef.current?.contains(t)) swallowClick.current = true;
      close();
    };
    document.addEventListener('pointerdown', outside, true);
    return () => { document.removeEventListener('pointerdown', outside, true); };
  }, [focused]);
  // Brief 160: the focused field and independent results viewport share one
  // measured island edge. Fixed fallback leaves a same-height flow placeholder.
  useEffect(() => {
    if (!focused) return;
    const align = () => {
      const field = fieldRef.current;
      if (!field) return;
      const top = (document.querySelector('[data-island-back]')?.getBoundingClientRect().bottom ?? 98) + 8;
      const scroller = getScrollAncestor(field);
      if (scroller && getComputedStyle(field).position !== 'fixed') {
        scroller.scrollTop = Math.max(0, scroller.scrollTop + field.getBoundingClientRect().top - top);
      }
    };
    const measure = () => {
      const field = fieldRef.current;
      if (!field) return;
      const top = (document.querySelector('[data-island-back]')?.getBoundingClientRect().bottom ?? 98) + 8;
      const rect = field.getBoundingClientRect();
      let fixed = false;
      for (let parent = field.parentElement; parent && parent.id !== 'root'; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (/hidden|clip/.test(style.overflowY) && style.overflowX !== 'auto' && style.overflowY !== 'auto') { fixed = true; break; }
        if (/auto|scroll/.test(style.overflowY)) break;
      }
      setPin({ top, fixed, left: rect.left, width: rect.width, height: rect.height || 46,
        maxHeight: Math.max(120, (window.visualViewport?.height ?? window.innerHeight) - (fixed ? top + (rect.height || 46) : rect.bottom) - 12) });
    };
    const realign = () => { align(); measure(); };
    realign();
    const frame = requestAnimationFrame(measure);
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', realign);
    viewport?.addEventListener('scroll', measure);
    return () => { cancelAnimationFrame(frame); viewport?.removeEventListener('resize', realign); viewport?.removeEventListener('scroll', measure); };
  }, [focused]);
  useEffect(() => {
    if (!focused || !query.trim() || limited) { setResults([]); setLoading(false); return; }
    let cancelled = false; setLoading(true); setResults([]);
    const timer = setTimeout(() => { void search(query).then(rows => { if (!cancelled) setResults(rows); }).catch(() => { if (!cancelled) setResults([]); }).finally(() => { if (!cancelled) setLoading(false); }); }, 180);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, focused, limited, search]);
  const isAdded = (id: string) => tagged.some(t => t.id === id);
  const shown = (query.trim() ? results : suggestions).filter(p => p.id !== selfId);
  const offers = mentioned.filter(p => p.id !== selfId && !isAdded(p.id));
  const add = (p: WithCandidate) => { if (isAdded(p.id) || limited) return; onToggle(p); setQuery(''); inputRef.current?.focus(); };
  const avatar = (p: WithCandidate, size: number, selected = false) => <SquircleAvatar src={p.avatarUrl} alt={p.name} fallback={getInitialsFromName(p.name)} userId={p.id} surface="canvas" size={size} hairlineRing ringColor={selected ? 'var(--pw-ink)' : undefined} />;
  const others = suggestions.filter(p => p.id !== selfId);
  // An override lead shows only while there are suggestions to tap.
  const lead = leadOverride !== undefined ? (others.length ? leadOverride : null) : sameDayLead(others, tagged.length);
  return <section ref={sectionRef} className="pw-section" data-testid="post-tagged" style={{ scrollMarginTop: 72 }} onKeyDown={e => { if (e.key === 'Escape') setFocused(false); }}>
    <div className="pw-head"><span className="pw-kicker">{kicker}</span><span className="pw-meta">{tagged.length ? `${tagged.length} of 8` : 'Up to 8'}</span></div>
    {lead && <p className="pw-lead">{lead}</p>}
    <div className="pw-tagged-avatars">{taggedOrder(tagged, suggestions, selfId).map(p => {
      const selected = isAdded(p.id);
      return <button type="button" className="pw-tagged-person" key={p.id} data-tag-person={p.id} aria-label={`Tag ${p.name}`} aria-pressed={selected} disabled={limited && !selected} onClick={() => { if (swallowClick.current) { swallowClick.current = false; return; } onToggle(p); }}>
        <span className="pw-tagged-face">{avatar(p, 56, selected)}{selected && <i className="pw-tagged-tick"><Check size={9} strokeWidth={3} /></i>}</span>
        <span className="pw-tagged-person-name">{p.name.trim().split(/\s+/)[0]}</span>
      </button>;
    })}</div>
    <div aria-hidden style={{ height: focused && pin.fixed ? pin.height + 14 : 0 }} />
    <label ref={fieldRef} className={`pw-field${focused ? ' pw-tagged-field-active' : ''}`} style={focused ? { position: pin.fixed ? 'fixed' : 'sticky', top: pin.top, zIndex: 5, ...(pin.fixed ? { left: pin.left, width: pin.width, margin: 0 } : {}) } : undefined}><Search size={17} /><input ref={inputRef} aria-label={inputLabel} placeholder={limited ? '8 people tagged' : placeholder} disabled={limited} value={query} onFocus={() => { swallowClick.current = false; setFocused(true); }} onBlur={() => { setFocused(false); setQuery(''); }} onChange={e => setQuery(e.target.value)} />
      {focused && <button type="button" className="pw-tagged-done" data-testid="tagged-done" onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()} onClick={close}>Done</button>}</label>
    {focused && !limited && (shown.length > 0 || loading || !!query.trim()) && <div ref={resultsRef} className="pw-card pw-tagged-results" style={{ maxHeight: pin.maxHeight, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', willChange: 'transform' }} aria-busy={loading} onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()}>
      {loading ? <p role="status" className="pw-sharing-copy">Searching…</p> : !shown.length ? <p role="status" className="pw-sharing-copy">No golfers match “{query}”</p> : shown.map(p => <button type="button" className="pw-tagged-result" key={p.id} aria-disabled={isAdded(p.id)}
        onPointerUp={() => { pointerPicked.current = true; add(p); }} onClick={() => { if (pointerPicked.current) { pointerPicked.current = false; return; } add(p); }}>
        {avatar(p, 40)}<span className="pw-tagged-result-main"><b>{p.name}</b><small>{[p.username ? `@${p.username}` : null, p.homeClub].filter(Boolean).join(' · ')}</small></span><span className="pw-tagged-command">{isAdded(p.id) ? '✓ Added' : 'Add'}</span>
      </button>)}
    </div>}
    {!limited && offers.map(p => <button type="button" className="pw-tagged-offer" key={p.id} data-offer={p.id} onClick={() => add(p)}>{avatar(p, 28)}<span><b>{p.name}</b> {offerWhere}</span><strong>+ Add</strong></button>)}
  </section>;
}