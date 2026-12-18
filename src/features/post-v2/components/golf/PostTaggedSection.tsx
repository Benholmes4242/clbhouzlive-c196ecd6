/** Tagged presentation for the post composer and, with its opt-in labels, the
 * review composer.
 * Brief 220: the search field is a button that opens TagPeopleSheet. Nothing
 * on the page moves, sticks or floats: there is no inline dropdown, no pinning
 * or measuring, no outside-pointerdown close and no in-field Done. The faces
 * row and the caption offers stay here, unchanged, and never edit the caption.
 * onActiveChange reports the sheet being open, so the composer hides its share
 * footer and the KeyboardDonePill for exactly that long. */
import { useEffect, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { MAX_PLAYED_WITH, type WithCandidate } from '../../lib/golfPostRules';
import { sameDayLead, taggedOrder } from '../../lib/wizardPresentation';
import { joinFirstNames } from '../../lib/wizardOutcome';
import { TagPeopleSheet } from './TagPeopleSheet';

/** T8: who is told. One name is told, several are told. */
export function toldWhenItPosts(names: readonly string[]): string | null {
  const joined = joinFirstNames(names);
  return joined ? `${joined} ${names.length === 1 ? 'is' : 'are'} told when it posts.` : null;
}

export function PostTaggedSection({ suggestions, tagged, onToggle, search, selfId, mentioned = [], onActiveChange, kicker = 'Tagged', lead: leadOverride, placeholder = 'Tag someone else', offerWhere = 'is in your caption', inputLabel = 'Tag someone else', context = 'post' }: {
  suggestions: WithCandidate[]; tagged: WithCandidate[]; onToggle: (p: WithCandidate) => void;
  search: (q: string) => Promise<WithCandidate[]>; selfId: string | null;
  mentioned?: WithCandidate[]; onActiveChange?: (active: boolean) => void;
  /** Opt-in review labels (Brief 130 §2.3); defaults keep the post's Tagged unchanged. */
  kicker?: string; lead?: string; placeholder?: string; offerWhere?: string; inputLabel?: string;
  /** Brief 220: the review composer titles the sheet with its kicker and
   *  carries no "told when it posts" lines; those belong to the post. */
  context?: 'post' | 'review';
}) {
  const [open, setOpen] = useState(false);
  const limited = tagged.length >= MAX_PLAYED_WITH;
  const activeRef = useRef(onActiveChange); activeRef.current = onActiveChange;
  useEffect(() => { activeRef.current?.(open); }, [open]);
  useEffect(() => () => activeRef.current?.(false), []);
  const isAdded = (id: string) => tagged.some(t => t.id === id);
  const offers = mentioned.filter(p => p.id !== selfId && !isAdded(p.id));
  const add = (p: WithCandidate) => { if (isAdded(p.id) || limited) return; onToggle(p); };
  const avatar = (p: WithCandidate, size: number, selected = false) => <SquircleAvatar src={p.avatarUrl} alt={p.name} fallback={getInitialsFromName(p.name)} userId={p.id} surface="canvas" size={size} hairlineRing ringColor={selected ? 'var(--pw-ink)' : undefined} />;
  const others = suggestions.filter(p => p.id !== selfId);
  // An override lead shows only while there are suggestions to tap.
  const lead = leadOverride !== undefined ? (others.length ? leadOverride : null) : sameDayLead(others, tagged.length);
  const post = context === 'post';
  const told = post ? toldWhenItPosts(tagged.map(p => p.name)) : null;
  return <section className="pw-section" data-testid="post-tagged" style={{ scrollMarginTop: 72 }}>
    <div className="pw-head"><span className="pw-kicker">{kicker}</span><span className="pw-meta">{tagged.length ? `${tagged.length} of 8` : 'Up to 8'}</span></div>
    {lead && <p className="pw-lead">{lead}</p>}
    <div className="pw-tagged-avatars">{taggedOrder(tagged, suggestions, selfId).map(p => {
      const selected = isAdded(p.id);
      return <button type="button" className="pw-tagged-person" key={p.id} data-tag-person={p.id} aria-label={`Tag ${p.name}`} aria-pressed={selected} disabled={limited && !selected} onClick={() => onToggle(p)}>
        <span className="pw-tagged-face">{avatar(p, 56, selected)}{selected && <i className="pw-tagged-tick"><Check size={9} strokeWidth={3} /></i>}</span>
        <span className="pw-tagged-person-name">{p.name.trim().split(/\s+/)[0]}</span>
      </button>;
    })}</div>
    <button type="button" className="pw-field pw-tagged-opener" data-testid="tagged-open" aria-label={inputLabel} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Search size={17} /><span>{placeholder}</span></button>
    {told && <p className="pw-tagged-told" data-testid="tagged-told">{told}</p>}
    {!limited && offers.map(p => <button type="button" className="pw-tagged-offer" key={p.id} data-offer={p.id} onClick={() => add(p)}>{avatar(p, 28)}<span><b>{p.name}</b> {offerWhere}</span><strong>+ Add</strong></button>)}
    <TagPeopleSheet open={open} onClose={() => setOpen(false)} title={post ? 'Tag people' : kicker}
      subLine={post ? `${tagged.length} of 8 · they’re told when it posts` : null}
      suggestions={suggestions} tagged={tagged} onToggle={onToggle} search={search} selfId={selfId} />
  </section>;
}
