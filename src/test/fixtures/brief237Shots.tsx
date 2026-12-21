/** Browser-only screenshot fixture for Brief 237; not imported by the app or
 * registered as a route. The runner (src/test/brief237Shots.browser.py) serves
 * its entry document locally and answers every data read with fixture data. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HonoursSection } from '@/features/honours/HonoursSection';
import DashboardPage from '@/features/admin/pages/DashboardPage';
import { adminTheme } from '@/features/admin/theme';
import '@/index.css';

const part = new URLSearchParams(window.location.search).get('part') ?? 'lists';
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><MemoryRouter>
    {part === 'cc'
      ? <div style={{ background: adminTheme.canvas, minHeight: '100vh', padding: 16 }}><DashboardPage /></div>
      : <div style={{ background: '#0A0A0C', minHeight: '100vh', color: '#F8FAFC', padding: '18px 0' }}><HonoursSection userId="00000000-0000-4000-8000-000000000001" isSelf onConnect={() => {}} /></div>}
  </MemoryRouter></QueryClientProvider>,
);
