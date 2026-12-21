/** Browser-only screenshot fixture for Brief 235; not imported by the app or
 * registered as a route. The runner (src/test/brief235Shots.browser.py) serves
 * its entry document locally and answers every data read with fixture data. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HonoursSection } from '@/features/honours/HonoursSection';
import { TitleSheet } from '@/features/titles/TitleSheet';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import '@/index.css';

const part = new URLSearchParams(window.location.search).get('part') ?? '1';
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const notif = (id: string, type: string, title: string, message: string, days: number, data: Record<string, unknown>): ActivityFeedRowV2 => ({
  notif_id: id, notif_type: type, created_at: ago(days), is_read: true, message, title, entity_id: null, entity_type: null, data,
  actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
  liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null,
} as ActivityFeedRowV2);
const ROWS = [
  notif('a', 'title_won', 'You won Top reviewer · Kent', '2027 · 14 Kent courses', 1, { kind: 'county', scope_key: 'kent', year: 2027 }),
  notif('b', 'title_lead', 'You took the lead · GB&I Top 100', '9 courses · Top reviewer 2027', 2, { kind: 'top100', scope_key: 'gb-i', year: 2027 }),
  notif('c', 'title_lost_lead', 'Harriet W took the lead · Kent', 'You are 1 course behind · Top reviewer 2027', 7, { kind: 'county', scope_key: 'kent', year: 2027 }),
  notif('d', 'title_entered', 'You entered the race · Surrey', '3 courses · Top reviewer 2027', 21, { kind: 'county', scope_key: 'surrey', year: 2027, position: 5 }),
];

function Shot() {
  if (part === '6') return <TitleSheet kind="top100" scope="gb-i" year={2027} onClose={() => {}} />;
  if (part === '10') return <div data-testid="shot" style={{ padding: '18px 16px' }}>{ROWS.map((row) => <LedgerRow key={row.notif_id} row={row} onMarkRead={() => {}} onLongPress={() => {}} />)}</div>;
  return <div data-testid="shot" style={{ padding: '18px 0' }}><HonoursSection userId="00000000-0000-4000-8000-000000000001" isSelf={part === '1'} onConnect={() => {}} /></div>;
}

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><MemoryRouter><div style={{ background: '#0A0A0C', minHeight: '100vh', color: '#F8FAFC' }}><Shot /></div></MemoryRouter></QueryClientProvider>,
);
