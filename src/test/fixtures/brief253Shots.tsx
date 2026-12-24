/* eslint-disable react-refresh/only-export-components -- a browser-only screenshot entry, never hot-reloaded. */
/** Browser-only screenshot fixture for Brief 253; not imported by the app or
 * registered as a route. The runner (src/test/brief253Shots.browser.py) serves
 * its entry document locally at 375px with a stand-in session and stubbed
 * reads. The screen is the app's own "What do you do?" step. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BottomNavigationProvider } from '@/contexts/BottomNavigationContext';
import BusinessCreate from '@/pages/BusinessCreate';
import '@/index.css';

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={['/business/create']}>
      <BottomNavigationProvider>
      <Routes>
        <Route path="/business/create" element={<BusinessCreate />} />
        <Route path="*" element={<p data-left-flow>left the flow</p>} />
      </Routes>
      </BottomNavigationProvider>
    </MemoryRouter>
  </QueryClientProvider>,
);
