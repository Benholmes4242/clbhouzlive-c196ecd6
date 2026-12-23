/** Browser-only screenshot fixture for Brief 248; not imported by the app or
 * registered as a route. The runner (src/test/brief248Shots.browser.py) serves
 * its entry document locally; nothing here reads data. The coach read still
 * carries its quarter fields, as the live read does, and none is printed. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/i18n';
import { TopCoachLine } from '@/features/top-coach/TopCoachLine';
import { TopCoachCard } from '@/features/top-coach/TopCoachCard';
import { TopCoachChecklist } from '@/features/top-coach/TopCoachChecklist';
import type { CoachStatus } from '@/features/top-coach/coachStatusTypes';
import { StatusSheet } from '@/features/status/StatusSheet';
import type { MemberStatus, StatusTier } from '@/features/honours/statusTypes';
import { CourseStatusMoment } from '@/features/course-status/CourseStatusMoment';
import type { UnseenCourseStatus } from '@/features/course-status/courseStatusTypes';
import '@/index.css';

const part = new URLSearchParams(window.location.search).get('part') ?? 'line';
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const noop = () => {};

const HELD: CoachStatus = {
  visible: true, own: true, coach: true, held: true, quarter: '2027-Q1', quarter_label: 'January to March 2027', next_check: '2027-04-01',
  measured: 13, improved: 12, improved_pct: 92.3, average_change: -5.4, next_quarter_label: 'April to June', on_track: true,
  checks: [
    { key: 'measured', label: 'Golfers with a measured change', need: '5 needed', value_text: '13', met: true },
    { key: 'improved', label: 'Improved', need: '60% needed', value_text: '12 of 13', met: true },
  ],
};
const LINES = { top1: -3.7, top5: -2.6, top10: -0.2, top1_text: '+3.7', top5_text: '+2.6', top10_text: '+0.2' };
const GOLFER = {
  visible: true, ranked: true, own: true, tier: 'top10', pct: '10%', pool: 'men', pool_label: 'men',
  index: -1.4, index_text: '+1.4', rank: 7, rank_text: '7th', pool_size: 82, lines: LINES,
} as MemberStatus & { tier: StatusTier };
const EVENT: UnseenCourseStatus = { event_id: 'ev-1', course_id: 'c-rsg', course_name: "Royal St George's Golf Club", business_id: 'b-rsg', club_name: "Royal St George's", tier: 'top5', pct: '5%', place: 14, pool: 285, window_months: 12 };

const shell: React.CSSProperties = { background: '#0A0A0C', color: '#F8FAFC', padding: '18px 0' };

function Body() {
  if (part === 'line') return <div style={{ padding: '0 20px' }}><TopCoachLine status={HELD} onOpen={noop} /></div>;
  if (part === 'card-own') return <TopCoachCard status={HELD} own firstName="Tom" onClose={noop} onSeeResults={noop} />;
  if (part === 'card-visitor') return <TopCoachCard status={{ ...HELD, own: false }} own={false} firstName="Tom" onClose={noop} onSeeResults={noop} />;
  if (part === 'checklist') return <div style={{ padding: '0 20px' }}><TopCoachChecklist status={HELD} onAddGolfer={noop} /></div>;
  if (part === 'status') return <StatusSheet status={GOLFER} own firstName="Danny" onClose={noop} onNext={noop} />;
  if (part === 'welcome-claimed') return <CourseStatusMoment event={{ ...EVENT, reason: 'claimed' }} onClose={noop} onSee={noop} />;
  return <CourseStatusMoment event={{ ...EVENT, reason: 'moved' }} onClose={noop} onSee={noop} />;
}

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><MemoryRouter><div style={shell} data-shot={part}><Body /></div></MemoryRouter></QueryClientProvider>,
);
