/** Brief 69: PlayerSection is the hybrid section — HybridHead (eyebrow = title,
 * title = finding, note or action on the right), optional .ov-lede, then cards.
 * Sections not yet converted (69A–69F) omit `finding` and keep the legacy
 * pv-head markup until their brief gives them a finding. */
import type { ReactNode } from 'react';
import { HybridHead } from '../../components/overview-v3/OverviewHybridSections';
type Hybrid = { id: string; title: string; finding: string; note?: string; action?: { label: string; onClick: () => void }; lede?: ReactNode; children: ReactNode };
type Legacy = { id: string; title: string; finding?: undefined; right?: ReactNode; children: ReactNode; divided?: boolean };
const isHybrid = (p: Hybrid | Legacy): p is Hybrid => typeof p.finding === 'string';
export function PlayerSection(props: Hybrid | Legacy) {
  if (isHybrid(props)) {
    const { id, title, finding, note, action, lede, children } = props;
    return <section className="pv9-sec" data-player-section={id}><HybridHead eyebrow={title} title={finding} note={note} action={action?.label} onAction={action?.onClick} />{lede ? <p className="ov-lede">{lede}</p> : null}{children}</section>;
  }
  const { id, title, right, children, divided = true } = props as Legacy;
  return <>{divided && <div className="pv-divider" />}<section className="pv-sec" data-player-section={id}><header className="pv-head"><h2>{title}</h2>{right != null && <span>{right}</span>}</header>{children}</section></>;
}
export function PlayerLine({ line, className = 'pv-lead' }: { line: { bold: string; rest: string } | null; className?: string }) {
  if (!line) return null;
  return <p className={className}>{line.bold && <b>{line.bold}</b>}{line.bold && !line.rest.startsWith(':') && !line.rest.startsWith(',') ? ' ' : ''}{line.rest}</p>;
}
