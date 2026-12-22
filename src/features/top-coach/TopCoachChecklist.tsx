/** Brief 245 §7 — the owner's Top coach checklist, drawn inside the Honours
 *  section between the tiles and Closest next. Own only: the page passes it
 *  to HonoursSection, which never imports this folder. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import type { CoachStatus } from './coachStatusTypes';
import { ADD_GOLFERS_NOTE, checklistEyebrow, checksOf, needsGolfers, trackNote } from './topCoachRules';
import '@/features/honours/honours.css';
import './topCoach.css';

const Met = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0A0A0C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
const Unmet = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(248,250,252,0.42)" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M7 12h10" /></svg>
);

export const TopCoachChecklist: React.FC<{ status: CoachStatus; onAddGolfer: () => void }> = ({ status, onAddGolfer }) => {
  const note = trackNote(status);
  const add = needsGolfers(status);
  return (
    <div data-top-coach-checklist data-held={status.held ? 'true' : 'false'}>
      <span className="ov48-kicker">{checklistEyebrow(status)}</span>
      <div className="tc-chk">
        {checksOf(status).map((check) => (
          <div key={check.key} data-top-coach-check={check.key} data-met={check.met ? 'true' : 'false'}>
            <span className="tc-ic" data-met={check.met ? 'true' : 'false'}>{check.met ? <Met /> : <Unmet />}</span>
            <div className="tc-grow">{check.label}<span>{check.need}</span></div>
            <em className="tc-own">{check.value_text}</em>
          </div>
        ))}
      </div>
      {note && <p className="tc-note" data-top-coach-track>{note}</p>}
      {add && <>
        <p className="tc-note" data-top-coach-add-note>{ADD_GOLFERS_NOTE}</p>
        <div className="tc-add">
          <Pressable as="button" className="hon-btn ghost wide" innerClassName="hon-btn-in" data-top-coach-add onPress={onAddGolfer}>Add a golfer</Pressable>
        </div>
      </>}
    </div>
  );
};

export default TopCoachChecklist;
