/** Brief 167 §3: five items, the next two as rows, hidden at five of five.
 * Read failures and unsettled reads suppress the card rather than invent completion. */
import { Camera, ChevronRight, Plus } from 'lucide-react';
import { useHomeClubStatus } from '@/features/home-club/useHomeClubStatus';
import { completionItems, type CompletionInputs, type CompletionAction } from './completionRules';
export function CompletionCard({ inputs, loading, onAction }: { inputs: CompletionInputs; loading: boolean; onAction: (action: CompletionAction) => void }) {
 const items = completionItems(inputs), missing = items.filter(item => !item.done), done = items.length - missing.length;
 if (loading || !missing.length) return null;
 return <div className="ep7-cmp" data-testid="ep-completion">
 <h3 className="ep7-cmp-h">Your profile<span data-testid="ep-completion-count">{done} of {items.length}</span></h3>
 <p className="ep7-cmp-p">Golfers trust a profile they can place.</p>
 <div className="ep7-segs" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }} role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}>
 {/* The bar is a count: the first N segments are ink; data-done keeps each item's own truth. */}
 {items.map((item, index) => <i key={item.key} data-item={item.key} data-done={item.done} data-on={index < done} />)}
 </div>
 {missing.slice(0, 2).map((item, index) => <button key={item.key} type="button" className="ep7-nx" data-first={index === 0} data-action={item.key} onClick={() => onAction(item.key)}>
 <span className="ep7-nx-ic" aria-hidden="true">{item.key === 'avatar' || item.key === 'cover' ? <Camera size={15} strokeWidth={2} /> : <Plus size={15} strokeWidth={2} />}</span>
 <span className="ep7-nx-lb">{item.label}</span><span className="ep7-nx-cv" aria-hidden="true"><ChevronRight size={16} /></span>
 </button>)}
 </div>;
}
export function EditProfileCompletion({ userId, inputs, loading, onAction }: { userId: string; inputs: Omit<CompletionInputs, 'pendingClub'>; loading: boolean; onAction: (action: CompletionAction) => void }) {
 const home = useHomeClubStatus(userId);
 return <CompletionCard inputs={{ ...inputs, pendingClub: home.state === 'pending' || !!home.hasOpenRequest }} loading={loading || !!home.isLoading} onAction={onAction} />;
}
