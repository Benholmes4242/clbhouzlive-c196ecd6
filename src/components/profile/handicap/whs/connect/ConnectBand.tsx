/** Brief 77A: shared connect-flow band. Immersive host paints the tour wash from the
 * physical top and starts content at CHROME_CLEARANCE; embedded hosts render the
 * kicker/title/sub on their own canvas with no wash or top padding. */
import React from 'react';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { CONNECT_BAND_WASH } from './designTokens';

/* The immersive host draws no ChromeIsland, so CHROME_CLEARANCE resolves to 0px there.
   The floor clears the floating back island (safe area + 6 + 44) with an 18px gap. */
export const CONNECT_BAND_TOP = `max(${CHROME_CLEARANCE}, calc(max(env(safe-area-inset-top, 0px), 12px) + 6px + 44px + 18px))`;
import '@/styles/tour-overview-hybrid.css';
import './connect-seat.css';

export interface ConnectBandProps {
  kicker: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  children?: React.ReactNode;
  lead?: React.ReactNode;
  embedded?: boolean;
  titleAttrs?: Record<string, string | number | undefined>;
}

export const ConnectBand: React.FC<ConnectBandProps> = ({ kicker, title, sub, children, lead, embedded = false, titleAttrs }) => (
  <div
    data-connect-band={embedded ? 'embedded' : 'immersive'}
    className="connect-band"
    style={embedded ? { padding: '0 0 18px' } : { background: CONNECT_BAND_WASH, padding: `${CONNECT_BAND_TOP} 16px 18px` }}
  >
    {lead}
    <div className="ov48-kicker">{kicker}</div>
    <h1 className="ov48-title connect-band-title" {...titleAttrs}>{title}</h1>
    {sub ? <p className="ov48-venue connect-band-sub">{sub}</p> : null}
    {children}
  </div>
);
export default ConnectBand;
