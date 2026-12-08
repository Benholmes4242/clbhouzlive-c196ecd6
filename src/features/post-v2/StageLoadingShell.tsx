/** The only route/edit-hydration silhouette. Fresh local compose never waits.
 * Brief 128 bones match the hero, 92x116 strip and two visible caption lines. */
import { WizardIslands } from './components/WizardIslands';
import { POST_COMPOSER_Z } from '@/lib/zLayers';
const bone = 'pw-bone clb-shimmer-dark';
export function StageLoadingShell({ title, onClose }: { title?: string; onClose?: () => void }) {
  return <div className="pw128 pw128-root" aria-busy="true" style={{ zIndex: POST_COMPOSER_Z }}>
    <WizardIslands name={title ?? 'New post'} folded={false} leading="close" onLeading={() => onClose?.()} canPreview={false} onPreview={() => {}}/>
    <div className="pw-scroll" aria-hidden="true"><div className="pw-hero"><div className="pw-hero-shade"/><div className="pw-hero-copy"><div className={bone} style={{ width: 80, height: 11 }}/><div className={bone} style={{ width: 200, height: 21, marginTop: 5 }}/></div></div>
      <div className="pw-loading-strip">{[0,1,2].map(i => <div key={i} className={`${bone} pw-loading-tile`}/>)}</div>
      <div className="pw-loading-caption"><div className={bone} style={{ width: '86%', height: 17 }}/><div className={bone} style={{ width: '54%', height: 17 }}/></div>
      <div className="pw-loading-head"><div className={bone} style={{ width: 80, height: 11 }}/><div className={bone} style={{ width: 180, height: 21 }}/></div><div className={`pw-card ${bone}`} style={{ height: 150 }}/>
    </div><div className="pw-loading-footer"><button type="button" className="pw-pill" disabled aria-label="Share" style={{ height: 54 }}><span className={bone} style={{ width: 80, height: 15 }}/></button></div>
  </div>;
}
export default StageLoadingShell;
