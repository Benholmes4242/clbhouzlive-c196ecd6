/**
 * MS1 §3 — THE HEAD-TO-HEAD CARD (mock: ms1-head-to-head.html, signed off).
 *
 * Sits above the shared round cards, only when there are shared rounds.
 * Brief 58 §4: gross is the record between two golfers; points are gone. One
 * left-aligned column: the gross figure, one sentence, then the last five as 22px tiles (W filled ink, L and H outlined),
 * newest first. Brief 158 §3: your wins (gross.w) are AMBER; theirs INK.
 *
 * The record comes from headToHead() on the DEDUPED rounds, so it can disagree
 * with the server count until MS2 — the brief accepts that.
 *
 * TAPPABLE: the thread already has a route to the compare sheet
 * (ConversationSettingsSheet → compareRouteFor), so the card opens it.
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { MSG } from '@/features/messaging-dark/tokens';
import type { HeadToHeadRecord } from '@/hooks/messaging/useSharedGround';

// Brief 158 §3 — card tokens; amber is your wins figure only.
const CARD_BG = MSG.CARD;
const CARD_EDGE = MSG.EDGE;
const DIM = MSG.INK_3;
const MUTE = MSG.INK_2;

const LABEL: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: DIM,
};

interface Props {
  record: HeadToHeadRecord;
  rivalFirstName: string;
  onOpen?: () => void;
  /** Viewer fixes §3: optional foot inside the card (the rounds toggle). The
   * card then becomes a container and only its body opens the compare route,
   * so the toggle is never a button inside a button. */
  foot?: React.ReactNode;
}

export const HeadToHeadCard: React.FC<Props> = ({ record, rivalFirstName, onOpen, foot }) => {
  const { t } = useTranslation('messaging');
  const { gross, lastFive } = record;

  const lead =
    gross.w > gross.l
      ? t('h2h.youLead', { defaultValue: 'You lead on gross' })
      : gross.l > gross.w
        ? t('h2h.rivalLeads', {
            name: rivalFirstName,
            defaultValue: `${rivalFirstName} leads on gross`,
          })
        : t('h2h.allSquare', { defaultValue: 'All square on gross' });

  const formLabel =
    lastFive.length >= 5
      ? t('h2h.lastFive', { defaultValue: 'Your last five together:' })
      : t('h2h.lastK', { count: lastFive.length, defaultValue: `Your last ${lastFive.length} together:` });

  const body = (
    <>
      <div style={LABEL}>{t('h2h.labelGross', { defaultValue: 'Head to head · gross' })}</div>
      <div
        data-testid="h2h-gross"
        style={{
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          fontVariantNumeric: 'tabular-nums',
          color: MSG.INK,
        }}
      >
        <span data-testid="h2h-you" style={{ color: MSG.AMBER }}>{gross.w}</span>
        <span style={{ color: DIM, fontWeight: 600, margin: '0 4px' }}>–</span>
        {gross.l}
      </div>

      <p style={{ fontSize: 13.5, color: MUTE, margin: '4px 0 0', lineHeight: 1.45 }}>
        {lead}
        {gross.h > 0 ? (
          <>
            ,{' '}
            <b style={{ color: MSG.INK, fontWeight: 600 }}>
              {t('h2h.halved', { count: gross.h, defaultValue: `${gross.h} halved` })}
            </b>
          </>
        ) : null}
        . {formLabel}
      </p>

      <div style={{ display: 'flex', gap: 4, marginTop: 10, alignItems: 'center' }}>
        {lastFive.map((r, i) => (
          <span
            key={i}
            data-testid={`h2h-form-${i}`}
            style={{
              width: 22,
              height: 22,
              borderRadius: 7,
              fontSize: 11,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: r === 'W' ? 'none' : '1px solid #33333B',
              background: r === 'W' ? MSG.INK : 'transparent',
              color: r === 'W' ? MSG.BLACK : MUTE,
            }}
          >
            {r}
          </span>
        ))}
        <span style={{ fontSize: 11.5, color: DIM, marginLeft: 6 }}>
          {t('h2h.newestFirst', { defaultValue: 'newest first' })}
        </span>
      </div>
    </>
  );

  const style: React.CSSProperties = {
    margin: '4px 16px 10px',
    background: CARD_BG,
    border: `1px solid ${CARD_EDGE}`,
    borderRadius: 18,
    padding: '14px 16px',
    textAlign: 'left',
    width: 'auto',
    display: 'block',
  };

  if (foot != null) {
    const bodyStyle: React.CSSProperties = { display: 'block', width: '100%', textAlign: 'left', background: 'transparent', border: 'none', padding: 0, color: 'inherit' };
    return (
      <div style={style} data-testid="h2h-card">
        {onOpen
          ? <button type="button" onClick={onOpen} className="active:opacity-60" style={bodyStyle}>{body}</button>
          : <div>{body}</div>}
        {foot}
      </div>
    );
  }
  if (!onOpen) return <div style={style}>{body}</div>;
  return (
    <button type="button" onClick={onOpen} className="active:opacity-60" style={style}>
      {body}
    </button>
  );
};

export default HeadToHeadCard;
