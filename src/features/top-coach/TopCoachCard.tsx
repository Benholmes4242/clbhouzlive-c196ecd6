/** Brief 245 §6 — the Top coach card, opened from the hero line, the Activity
 *  row or `?honour=top_coach`. Someone else's reads in their name; your own
 *  carries your figures in the brand colour. Painted on the app's sheet canon. */
import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import Pressable from '@/components/ui/Pressable';
import type { CoachStatus } from './coachStatusTypes';
import { TopCoachPlate } from './TopCoachPlate';
import { CARD_ROWS, VISITOR_NOTE, averageSize, cardTitle, ownNote, pctText } from './topCoachRules';
import '@/features/honours/honours.css';
import './topCoach.css';

interface Props {
  status: CoachStatus;
  own: boolean;
  firstName: string;
  onClose: () => void;
  /** The coach's coaching results, opened by the page once the card has gone. */
  onSeeResults: () => void;
}

const Tick = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F8FAFC" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

export const TopCoachCard: React.FC<Props> = ({ status, own, firstName, onClose, onSeeResults }) => {
  const titleId = React.useId();
  const figure = own ? 'tc-own' : undefined;
  const average = averageSize(status.average_change);
  const quarter = status.quarter_label ?? '';
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="tc-sheet" data-top-coach-card data-own={own ? 'true' : 'false'}>
        <div className="tc-top"><TopCoachPlate size="large" /></div>
        <h3 className="tc-tt" id={titleId}>{cardTitle(own)}</h3>
        {own
          ? <p className="tc-body" data-top-coach-body>For {quarter}. Over the last 12 months, {status.improved} of the {status.measured} golfers you coached improved, by <b className="tc-own" data-top-coach-own-figure>{average}</b> on average.</p>
          : <p className="tc-body" data-top-coach-body>{firstName} is a <b>Top coach</b> for {quarter}. Over the last 12 months, {status.improved} of the {status.measured} golfers they coached improved, by <b>{average}</b> on average.</p>}
        <div className="tc-ladder" data-top-coach-rows>
          <div data-top-coach-row="measured"><span className="tc-pw"><Tick /></span><span>{CARD_ROWS[0]}</span><em className={figure}>{status.measured}</em></div>
          <div data-top-coach-row="improved"><span className="tc-pw"><Tick /></span><span>{CARD_ROWS[1]}</span><em className={figure}>{pctText(status.improved_pct)}</em></div>
        </div>
        <p className="tc-src" data-top-coach-note>{own ? ownNote(status) : VISITOR_NOTE}</p>
        <div className="hon-btns">
          <Pressable as="button" className={`hon-btn ${own ? 'solid' : 'ghost'} wide`} innerClassName="hon-btn-in" data-top-coach-results
            onPress={() => { onClose(); afterSheetHistorySettled(onSeeResults); }}>{own ? 'See your coaching results' : 'See coaching results'}</Pressable>
        </div>
      </div>
    </BottomSheet>
  );
};

export default TopCoachCard;
