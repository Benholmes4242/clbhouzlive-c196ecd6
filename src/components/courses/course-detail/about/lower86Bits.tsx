/** Brief 86 — the shared ov48 section head for the lower Course tab
 *  (kicker 11/700/.16em, title 22/700/−.035em, optional right meta). */
import React from 'react';
import '@/styles/tour-overview-hybrid.css';
import './lower86.css';

export const Head86: React.FC<{ kicker: string; title: string; meta?: React.ReactNode; id?: string }> = ({
  kicker,
  title,
  meta,
  id,
}) => (
  <div className="cp86-head" data-ov48-head>
    <div>
      <span className="ov48-kicker">{kicker}</span>
      <h2 id={id} className="cp86-title">{title}</h2>
    </div>
    {meta ? <span className="cp86-meta" data-cp86-meta>{meta}</span> : null}
  </div>
);

/** 34px above each section, as AboutSection gives the rest of the tab. */
export const Section86: React.FC<{ children: React.ReactNode; testId?: string }> = ({ children, testId }) => (
  <section data-cp86-section={testId} style={{ marginTop: 34, minWidth: 0 }}>
    {children}
  </section>
);

/** Brief 87 S17 — a section shell in its final shape: head bones then one card
 *  bone. Heights are each section's SMALLEST settled shape, so the shell is
 *  never taller than what replaces it and the page only grows. */
export const SHELL87_HEAD = 39;
export const Shell87: React.FC<{ testId: string; card: number }> = ({ testId, card }) => (
  <section data-cp86-section={testId} data-shell87={testId} aria-hidden="true" style={{ marginTop: 34, minWidth: 0 }}>
    <div style={{ padding: '0 20px', height: SHELL87_HEAD }}>
      <div style={{ width: 72, height: 11, borderRadius: 4, background: 'var(--ov48-shell-bar)' }} />
      <div style={{ width: 180, maxWidth: '70%', height: 22, borderRadius: 6, marginTop: 6, background: 'var(--ov48-shell-bar)' }} />
    </div>
    <div data-shell87-card style={{ margin: '14px 16px 0', height: card, borderRadius: 22, background: 'var(--ov48-tile)' }} />
  </section>
);
