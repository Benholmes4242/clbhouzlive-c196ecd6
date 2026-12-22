/** Brief 245 §5 — the line under a teaching pro's hero club line, in the place
 *  and shape of the golfers' status line. Rendered only when Top coach is
 *  held; the profile page owns the read and passes the status. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import type { CoachStatus } from './coachStatusTypes';
import { TopCoachPlate } from './TopCoachPlate';
import { heroLine } from './topCoachRules';
import './topCoach.css';

export const TopCoachLine: React.FC<{ status: CoachStatus; onOpen: () => void }> = ({ status, onOpen }) => (
  <Pressable as="button" className="tc-line" innerClassName="tc-line-in" innerStyle={{ display: 'flex' }}
    data-top-coach-line aria-label={`${heroLine(status)}. What this means`} onPress={onOpen}>
    <TopCoachPlate size="small" />
    <span className="tc-line-text">{heroLine(status)}</span>
    <span className="tc-chev" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(248,250,252,0.42)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
    </span>
  </Pressable>
);

export default TopCoachLine;
