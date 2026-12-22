/** Brief 247 §1 and §4 — the status line under a course's venue line and on a
 *  club's hero: exactly a golfer's StatusLine (small plate, words, chevron).
 *  Rendered only when a tier is held; the caller owns the read. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { StatusTier } from '@/features/honours/statusTypes';
import { courseLineText } from './courseStatusRules';
import '@/features/status/status.css';
import './courseStatus.css';

export const CourseStatusLine: React.FC<{ tier: StatusTier; pct?: string | null; courseName?: string | null; onOpen: () => void }> = ({ tier, pct, courseName, onOpen }) => {
  const text = courseLineText({ tier, pct });
  return (
    <Pressable as="button" className="st-line" innerClassName="st-line-in" innerStyle={{ display: 'flex' }}
      data-course-status-line={tier} aria-label={`${courseName ? `${courseName} · ` : ''}${text}. What this means`} onPress={onOpen}>
      <StatusPlate tier={tier} pct={pct} size="small" />
      <span className="st-line-text">{courseName ? <span className="cs-cn" data-course-status-line-name>{courseName} · </span> : null}{text}</span>
      <span className="st-chev" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(248,250,252,0.42)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </span>
    </Pressable>
  );
};

export default CourseStatusLine;
