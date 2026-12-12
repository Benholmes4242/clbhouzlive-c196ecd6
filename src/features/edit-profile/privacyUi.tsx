/** Brief 167 §4/§5: the privacy line under a row and the "Who can see it"
 * card inside a sheet. Presentation only: each caller owns its writer. */
import { Globe, Lock, UserCheck, Users } from 'lucide-react';

export function PrivacyIcon({ value, size = 12 }: { value: string; size?: number }) {
  const Icon = value === 'followers' ? Users : value === 'friends' ? UserCheck : value === 'private' ? Lock : Globe;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}

export function PrivacyLine({ value, label, testId }: { value: string; label: string; testId: string }) {
  return <span className="ep7-pv" data-testid={testId} data-privacy={value}><PrivacyIcon value={value} />{label}</span>;
}

export function WhoCanSee<V extends string>({ options, value, disabled, onChoose }: { options: readonly { value: V; label: string }[]; value: string; disabled?: boolean; onChoose: (value: V) => void }) {
  return <>
    <div className="ep7-seb">Who can see it</div>
    <div className="ep7-tile" role="radiogroup" aria-label="Who can see it" data-testid="ep7-who">
      {options.map(o => <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className="ep7-o" disabled={disabled} onClick={() => { if (o.value !== value) onChoose(o.value); }}>
        <span className="ep7-o-ic"><PrivacyIcon value={o.value} /></span><span className="ep7-o-lb">{o.label}</span><i className="ep7-rad" aria-hidden="true" />
      </button>)}
    </div>
  </>;
}
