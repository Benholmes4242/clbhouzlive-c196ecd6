import type { CSSProperties, Ref } from 'react';
import '@/styles/clbhouz-ten.css';
import './coursesTab118.css';

/** The chart's pending shell. Brief 206 lifted it out UNCHANGED so the signed-out page fallback
 * (sectionShells.ClbhouzTenShell) shows this same markup instead of a second copy. */
export function ClbhouzTenPendingShell({ sectionRef, size }: { sectionRef?: Ref<HTMLElement>; size: { width: number; height: number } }) {
  const styles = { '--ten-card-w': `${size.width}px`, '--ten-card-h': `${size.height}px` } as CSSProperties;
  return <section ref={sectionRef} className="clb-ten ct118-section" style={styles} aria-busy="true" data-clb-ten-shell>
    <div style={{ padding: '0 20px' }} aria-hidden="true">
      <div className="clb-ten-shell-line clb-shimmer-dark" style={{ width: 72 }} />
      <div className="clb-ten-shell-line clb-shimmer-dark" style={{ width: 180, maxWidth: '70%', height: 22, marginTop: 6, borderRadius: 6 }} />
    </div>
    <div className="clb-ten-rail">{[0, 1].map(i => <div key={i} className="clb-ten-shell-card clb-shimmer-dark" />)}</div>
    <div className="clb-ten-ticks">{Array.from({ length: 10 }, (_, i) => <span key={i} className="clb-ten-tick clb-shimmer-dark flex-1 h-[3px]" />)}</div>
    <div className="clb-ten-hint"><span className="clb-ten-shell-line clb-shimmer-dark w-28" /><span className="clb-ten-shell-line clb-shimmer-dark w-20" /></div>
  </section>;
}
