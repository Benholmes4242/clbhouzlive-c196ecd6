import React from 'react';
import { MUTE } from './designTokens';
import { PrimaryButton, Action, FooterBar, Stage } from './Primitives';
import { ConnectBand } from './ConnectBand';
import { EyebrowHead } from './CountryScreen';
import './connect-seat.css';

interface Props {
  /** Into the app. */
  onContinue: () => void;
  /** Back into the flow. */
  onReconsider: () => void;
}

const WORKS = [
  { title: 'Rate and review the courses you play', line: 'Your top 10, your verdicts' },
  { title: 'Follow players and clubs', line: 'The clubhouse, rounds and posts' },
  { title: 'Follow every tour', line: 'Round by round, live' },
] as const;

/**
 * DECLINED (Brief 77D). "I don't hold an official handicap" lands somewhere real.
 * The decline side effect itself (hiding the connect chip) is owned by the
 * caller's onDecline and is unchanged.
 */
export const DeclinedScreen: React.FC<Props> = ({ onContinue, onReconsider }) => (
  <>
    <Stage style={{ padding: 0 }}>
      <ConnectBand
        kicker="No official handicap"
        title="No handicap, no problem."
        sub="Almost none of clbhouz needs one. Connect whenever you get one; it takes a minute."
      />
      <section data-declined-works>
        <EyebrowHead eyebrow="Still yours" />
        <div className="ov48-card connect-trust-card">
          {WORKS.map((w) => (
            <div key={w.title} className="connect-trust-row connect-kv-60">
              <b>{w.title}</b>
              <span>{w.line}</span>
            </div>
          ))}
        </div>
      </section>
      <section data-declined-igolf>
        <EyebrowHead eyebrow="When you get one" />
        <div className="ov48-card connect-trust-card">
          <div className="connect-trust-row">
            <b>No club? iGolf gives you an official handicap</b>
            <span>England Golf’s handicap for golfers without a club. Connect it here once it’s issued.</span>
          </div>
        </div>
      </section>
      <div style={{ height: 28 }} />
    </Stage>

    <FooterBar>
      <PrimaryButton onClick={onContinue}>Carry on to the app</PrimaryButton>
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
        <Action onClick={onReconsider} color={MUTE}>
          Actually, I do hold one
        </Action>
      </div>
    </FooterBar>
  </>
);

export default DeclinedScreen;
