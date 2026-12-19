import type { Ref } from 'react';
import '@/styles/clbhouz-ten.css';
import './coursesTab118.css';
import './clbhouzTenBand.css';

/** The chart's pending shell (lifted out by Brief 206 so the signed-out page fallback,
 * sectionShells.ClbhouzTenShell, shows this same markup). Brief 222 §2: it takes the band's
 * shape: head lines, the #1 card block and four row blocks, with no glow. */
export function ClbhouzTenPendingShell({ sectionRef }: { sectionRef?: Ref<HTMLElement> }) {
  return <section ref={sectionRef} className="clb-ten ten222 ct118-section" aria-busy="true" data-clb-ten-shell>
    <div className="ten222-in" aria-hidden="true">
      <div className="ten222-head">
        <div className="clb-ten-shell-line clb-shimmer-dark" style={{ width: 150 }} />
        <div className="clb-ten-shell-line clb-shimmer-dark" style={{ width: 200, maxWidth: '70%', height: 22, marginTop: 5, borderRadius: 6 }} />
      </div>
      <div className="ten222-shell-one clb-shimmer-dark" data-ten-shell-one />
      <div className="ten222-list">{[0, 1, 2, 3].map(i => <div key={i} className="ten222-shell-row" data-ten-shell-row>
        <span className="ten222-shell-thumb clb-shimmer-dark" />
        <span className="clb-ten-shell-line clb-shimmer-dark" style={{ flex: 1, maxWidth: 180, height: 14 }} />
      </div>)}</div>
    </div>
  </section>;
}
