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
