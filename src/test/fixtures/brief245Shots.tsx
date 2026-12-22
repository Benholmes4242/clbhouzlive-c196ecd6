/** Browser-only screenshot fixture for Brief 245; not imported by the app or
 * registered as a route. The runner (src/test/brief245Shots.browser.py) serves
 * its entry document locally and answers every data read with fixture data.
 * The profile hero and page wiring are not drawn here: they wait on a ruling. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/i18n';
import { HonoursSection } from '@/features/honours/HonoursSection';
import { HonourSheet } from '@/features/honours/HonourSheet';
import { TopCoachLine } from '@/features/top-coach/TopCoachLine';
import { TopCoachCard } from '@/features/top-coach/TopCoachCard';
import { TopCoachChecklist } from '@/features/top-coach/TopCoachChecklist';
import type { CoachStatus } from '@/features/top-coach/coachStatusTypes';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import '@/index.css';

const part = new URLSearchParams(window.location.search).get('part') ?? 's1';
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
const STARTING: CoachStatus = {
  ...HELD, held: false, measured: 1, improved: 1, improved_pct: 100, on_track: false,
  checks: [
    { key: 'measured', label: 'Golfers with a measured change', need: '5 needed', value_text: '1', met: false },
    { key: 'improved', label: 'Improved', need: '60% needed', value_text: '1 of 1', met: true },
  ],
};

const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const notif = (id: string, title: string, message: string, data: Record<string, unknown>, hours: number): ActivityFeedRowV2 => ({
  notif_id: id, notif_type: 'honour_earned', created_at: ago(hours), is_read: true, message, title, entity_id: null, entity_type: null, data,
  actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
  liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null,
} as ActivityFeedRowV2);
const ROWS = [
  notif('a', 'Silver · Best world ranking', "Inside 1,000 for the first time. You're 667th", { kind: 'world_rank', tier: 'silver' }, 2),
  notif('b', 'Bronze · Wins', 'Your first win, at the Gosser Open', { kind: 'wins', tier: 'bronze' }, 24),
  notif('c', 'Bronze · Top 10s', '3 top 10s. Silver is at 10', { kind: 'top10s', tier: 'bronze' }, 72),
  notif('d', "You're a Top coach", 'For January to March 2027', { kind: 'top_coach' }, 96),
  notif('e', 'Silver · Golfers improved', '10 golfers improved while you coached them', { kind: 'golfers_improved', tier: 'silver' }, 120),
];

const shell: React.CSSProperties = { background: '#0A0A0C', color: '#F8FAFC', padding: '18px 0' };

function Body() {
  if (part === 's1') return <HonoursSection userId="pro" isSelf onConnect={noop} pro="tour_pro" />;
  if (part === 's3') return <HonoursSection userId="pro" isSelf onConnect={noop} pro="tour_pro" />;
  if (part === 's4') return <>
    <div style={{ padding: '0 20px 14px' }} data-shot-line><TopCoachLine status={HELD} onOpen={noop} /></div>
    <HonoursSection userId="pro" isSelf onConnect={noop} pro="teaching_pro" checklist={<TopCoachChecklist status={HELD} onAddGolfer={noop} />} />
  </>;
  if (part === 's6') return <HonoursSection userId="pro" isSelf onConnect={noop} pro="teaching_pro" checklist={<TopCoachChecklist status={STARTING} onAddGolfer={noop} />} />;
  if (part === 's7') return <TopCoachCard status={{ ...HELD, own: false }} own={false} firstName="Tom" onClose={noop} onSeeResults={noop} />;
  if (part === 's8') return <TopCoachCard status={HELD} own firstName="Tom" onClose={noop} onSeeResults={noop} />;
  if (part === 's9') return <HonourSheet userId="pro" kind="world_rank" scope="" isSelf onClose={noop} onOpenRanking={noop} />;
  if (part === 's11') return <HonourSheet userId="pro" kind="golfers_improved" scope="" isSelf onClose={noop} onOpenCoaching={noop} />;
  return <div data-shot-activity>{ROWS.map((row) => <LedgerRow key={row.notif_id} row={row} onMarkRead={noop} onLongPress={noop} />)}</div>;
}

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><MemoryRouter><div style={shell} data-shot={part}><Body /></div></MemoryRouter></QueryClientProvider>,
);
