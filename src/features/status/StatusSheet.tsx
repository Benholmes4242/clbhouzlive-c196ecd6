/** Brief 227 §4 — the status sheet, opened from the hero line. Someone else's
 *  reads in their name; your own carries your index in amber and the way to
 *  your next line. Painted on the app's sheet canon. */
import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import Pressable from '@/components/ui/Pressable';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { MemberStatus, StatusTier } from '@/features/honours/statusTypes';
import { SOURCE_LINE, STATUS_TIERS, lineText, poolLabel, pronoun, sheetTitle } from './statusRules';
import '@/features/honours/honours.css';
import './status.css';

interface Props {
  status: MemberStatus & { tier: StatusTier };
  own: boolean;
  firstName: string;
  onClose: () => void;
  onNext: () => void;
}

export const StatusSheet: React.FC<Props> = ({ status, own, firstName, onClose, onNext }) => {
  const titleId = React.useId();
  const pool = poolLabel(status);
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="st-sheet" data-status-sheet={status.tier} data-own={own ? 'true' : 'false'}>
        <div className="st-top"><StatusPlate tier={status.tier} pct={status.pct} size="large" /></div>
        <h3 className="st-tt" id={titleId}>{sheetTitle(status, own)}</h3>
        {own
          ? <p className="st-body" data-status-body>Your Handicap Index is <b className="st-own" data-status-own-figure>{status.index_text}</b>. You're {status.rank_text} of the {status.pool_size} {pool} with a handicap on clbhouz.</p>
          : <p className="st-body" data-status-body>{firstName}'s Handicap Index is <b>{status.index_text}</b>. That makes {pronoun(status.pool_label)} {status.rank_text} of the {status.pool_size} {pool} with a handicap on clbhouz.</p>}
        <div className="st-ladder" data-status-ladder>
          {STATUS_TIERS.map((tier) => (
            <div key={tier} data-status-rung={tier} data-on={tier === status.tier ? 'true' : 'false'}>
              <span className="st-pw"><StatusPlate tier={tier} size="small" /></span>
              <span>Top {tier === 'top1' ? '1%' : tier === 'top5' ? '5%' : '10%'}</span>
              <em>{lineText(status, tier)} or better</em>
            </div>
          ))}
        </div>
        <p className="st-src">{SOURCE_LINE}</p>
        <div className="hon-btns">
          {own
            ? <Pressable as="button" className="hon-btn solid wide" innerClassName="hon-btn-in" data-status-sheet-next onPress={onNext}>See your next line</Pressable>
            : <Pressable as="button" className="hon-btn ghost wide" innerClassName="hon-btn-in" data-status-sheet-close onPress={onClose}>Close</Pressable>}
        </div>
      </div>
    </BottomSheet>
  );
};

export default StatusSheet;
