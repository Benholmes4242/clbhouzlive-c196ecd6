/** Launch-safe IslandBackCapsule markup; overlay observation stays local,
 * without changing route name stores or importing media/header read hooks. */
import type { ReactNode } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { DARK_CHROME_GLASS_MATERIAL } from '@/lib/tokens/glass';
import '@/features/chrome-v2/island-back.css';
export function WizardIslands({ name, folded, leading, onLeading, canPreview, onPreview, showPreview = true, trailing }: {
  name: string; folded: boolean; leading: 'back' | 'close'; onLeading: () => void;
  canPreview: boolean; onPreview: () => void;
  /** Opt-in (Brief 130 review wizard): false hides Preview; the post default is unchanged. */
  showPreview?: boolean;
  /** Opt-in right island drawn in Preview's place (the review's edit bin). */
  trailing?: ReactNode;
}) {
  return <>
    {folded && <div data-chrome="island-scrim-soft" style={{ position: 'absolute', zIndex: 4 }} />}
    <div className="pw-islands">
      <button type="button" className="island-back" data-island-back data-named={folded} data-condensed={false} aria-label={leading === 'back' ? 'Back' : 'Close'} onClick={onLeading}>
        {leading === 'back' ? <ArrowLeft className="island-back-arrow" size={30} strokeWidth={2.4} /> : <X className="island-back-arrow" size={26} strokeWidth={2.2} />}
        <span className="island-back-fold" aria-hidden={!folded}><span className="island-back-name">{name}</span></span>
      </button>
      {showPreview && <button type="button" className="pw-preview" style={{ ...DARK_CHROME_GLASS_MATERIAL, border: '1px solid var(--pw-glass-edge)' }} disabled={!canPreview} onClick={onPreview}>Preview</button>}
      {trailing}
    </div>
  </>;
}