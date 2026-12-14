/** Brief 200 §11–§12: the Profile tab's own loading shapes and its failed-load
 * and not-found cards. Both sit under the real header and tabs, so the page
 * never swaps chrome while the business arrives. No spinner. */
import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/button';

const block = (width: string | number, height: number, marginTop = 0, borderRadius = 8): CSSProperties => ({ width, height, marginTop, borderRadius });
const Sk = ({ style }: { style: CSSProperties }) => <span className="be-sk" style={style} />;

export function BusinessEditLoading() {
  return <section className="be2-top-section" data-testid="be-loading" aria-busy="true" aria-label="Loading">
    <div className="ep-group"><Sk style={block('30%', 9, 0, 4)} /></div>
    <div className="be2-top">
      <div className="be-sk-cover" />
      <div className="be2-identity">
        <Sk style={block(68, 68, 0, 23)} />
        <Sk style={block('55%', 22, 10)} /><Sk style={block('35%', 13, 8)} />
        <div className="be2-preview"><Sk style={block(96, 34, 0, 17)} /><Sk style={block(80, 34, 0, 17)} /></div>
      </div>
    </div>
    <div className="be2-completion"><Sk style={block('40%', 18)} /><Sk style={block('100%', 4, 14, 2)} /><Sk style={block('85%', 12, 14)} /></div>
    <div className="ep-group"><Sk style={block('20%', 9, 0, 4)} /></div>
    <div className="ep-rows">{[0, 1, 2, 3].map(index => <div key={index} className="ep-row be-sk-row"><Sk style={block('26%', 13)} /><Sk style={block('45%', 13)} /></div>)}</div>
  </section>;
}

export function BusinessEditNotice({ notFound, onRetry, onBack }: { notFound: boolean; onRetry: () => void; onBack: () => void }) {
  return <section className="be2-top-section">
    <div className="be-notice" data-testid="be-notice" data-kind={notFound ? 'not-found' : 'failed'}>
      <h2>{notFound ? 'Business not found' : "Couldn't load this business"}</h2>
      <p>{notFound ? 'This business may have been removed.' : 'Check your connection and try again.'}</p>
      {notFound
        ? <Button type="button" variant="ghost" className="be-notice-pill ghost" onClick={onBack}>Go back</Button>
        : <Button type="button" variant="ghost" className="be-notice-pill" onClick={onRetry}>Retry</Button>}
    </div>
  </section>;
}
