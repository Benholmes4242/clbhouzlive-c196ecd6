/** Inline post-only audience/actor controls reuse existing state callbacks.
 * No sheet owns a second choice, and edit actor identity stays read-only. */
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import type { ActiveActor } from '@/types/actor';
import { VISIBILITY_OPTIONS, type PostVisibility } from '../../lib/golfPostRules';
import { WIZARD_VISIBILITY_COPY } from '../../lib/wizardPresentation';

export function ComposerSharing({ personal, visibility, onVisibility, actors, actor, authorName, edit, onActor, showSchedule, scheduledAt, onSchedule, drafts, onDrafts }: {
  personal: boolean; visibility: PostVisibility; onVisibility: (v: PostVisibility) => void;
  actors: readonly ActiveActor[]; actor: ActiveActor | null; authorName: string; edit: boolean; onActor: (a: ActiveActor) => void;
  showSchedule: boolean; scheduledAt: Date | null; onSchedule: () => void; drafts: number; onDrafts: () => void;
}) {
  return <section className="pw-section" data-testid="composer-sharing"><div className="pw-head"><span className="pw-kicker">Sharing</span></div><div className="pw-card pw-sharing" data-testid="meta-panel">
    {personal && <div><span className="pw-sharing-label">Who can see this</span><div className="pw-visibility" role="radiogroup" aria-label="Who can see this">{VISIBILITY_OPTIONS.map(o => <button type="button" key={o.value} role="radio" aria-checked={visibility === o.value} onClick={() => onVisibility(o.value)}>{o.label}</button>)}</div><p className="pw-sharing-copy">{WIZARD_VISIBILITY_COPY[visibility]}</p></div>}
    {edit ? <div className="pw-sharing-row"><span>Posting as</span><span>{authorName}</span></div> : actors.length > 1 && <div><span className="pw-sharing-label">Posting as</span><div className="pw-actors">{actors.map(a => <button type="button" className="pw-actor" key={`${a.type}:${a.id}`} aria-pressed={a.type === actor?.type && a.id === actor.id} onClick={() => onActor(a)}><SquircleAvatar src={a.avatarUrl} alt={a.name} fallback={getInitialsFromName(a.name)} userId={a.id} size={32} hairlineRing surface="canvas" /><span>{a.name}</span></button>)}</div></div>}
    {showSchedule && <button type="button" className="pw-sharing-row" onClick={onSchedule}><span>Schedule for later</span><span data-off={!scheduledAt}>{scheduledAt ? scheduledAt.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Off'} ›</span></button>}
    {!edit && drafts > 0 && <button type="button" className="pw-sharing-row" onClick={onDrafts}><span>Drafts</span><span>{drafts} ›</span></button>}
  </div></section>;
}