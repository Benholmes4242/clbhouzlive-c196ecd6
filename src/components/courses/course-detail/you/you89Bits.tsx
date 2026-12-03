/**
 * Brief 89 — the You tab's shared grammar, built only from the Course tab's
 * Brief 86/87 primitives (Section86, Head86, cp86-*, cp83-*). Nothing here is
 * forked: the classes are the Course tab's, yt89 adds only what it lacks.
 */
import React from 'react';
import { Head86, Section86 } from '../about/lower86Bits';
import '../about/lower86.css';
import '../about/verdict83.css';
import './you89.css';

export { Head86, Section86 };

export const Sec89: React.FC<{ kicker: string; title: string; testId?: string; children?: React.ReactNode }> = ({ kicker, title, testId, children }) => (
  <Section86 testId={testId}>
    <Head86 kicker={kicker} title={title} />
    {children}
  </Section86>
);

export const Lede89: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="cp86-lede">{children}</p>;
export const Card89: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={`cp86-card${className ? ` ${className}` : ''}`}>{children}</div>
);
export const Said89: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="cp86-said">{children}</p>;
export const Quiet89: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="yt89-quiet">{children}</p>;
export const Link89: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => (
  <button type="button" className="cp86-link" onClick={onPress}>{label} ›</button>
);

export const Big89: React.FC<{ value: string; line1: string; line2?: React.ReactNode; color?: string }> = ({ value, line1, line2, color }) => (
  <div className="cp83-big">
    <b style={color ? { color } : undefined}>{value}</b>
    <div>
      <span>{line1}</span>
      {line2 ? <small>{line2}</small> : null}
    </div>
  </div>
);

export interface Tile89 { value: string; label: string; color?: string }
export const Tiles89: React.FC<{ items: Tile89[] }> = ({ items }) =>
  items.length === 0 ? null : (
    <div className="cp86-tiles yt89-tiles" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
      {items.map((t) => (
        <div key={t.label} className="cp86-tile">
          <b style={t.color ? { color: t.color } : undefined}>{t.value}</b>
          <span>{t.label}</span>
        </div>
      ))}
    </div>
  );

export interface LadderItem89 { key: string; label: React.ReactNode; value: string; width: number; fill: string; amber?: string }
export const Ladder89: React.FC<{ rows: LadderItem89[] }> = ({ rows }) => (
  <div className="yt89-lad">
    {rows.map((r) => (
      <div key={r.key} className="yt89-lr" data-yt89-amber={r.amber ? 'true' : undefined}>
        <span style={r.amber ? { color: r.amber } : undefined}>{r.label}</span>
        <i><em style={{ width: `${r.width}%`, background: r.amber ?? r.fill }} /></i>
        <b style={r.amber ? { color: r.amber } : undefined}>{r.value}</b>
      </div>
    ))}
  </div>
);

export const Btn89: React.FC<{ label: string; tone: 'solid' | 'dark'; icon?: React.ReactNode; onPress: () => void; disabled?: boolean; pressed?: boolean }> = ({ label, tone, icon, onPress, disabled, pressed }) => (
  <button type="button" className={`yt89-btn yt89-${tone}`} onClick={onPress} disabled={disabled} aria-pressed={pressed}>
    {icon}
    {label}
  </button>
);

export const Cta89: React.FC<{ title: string; body: string; children: React.ReactNode; testId?: string }> = ({ title, body, children, testId }) => (
  <div className="yt89-cta" data-yt89-cta={testId}>
    <h3>{title}</h3>
    <p>{body}</p>
    <div className="yt89-btns">{children}</div>
  </div>
);

export const BookmarkIcon: React.FC<{ filled?: boolean }> = ({ filled }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
    <path d="M6 3h12v18l-6-4.5L6 21z" />
  </svg>
);
