import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { InboxItem } from '@/features/admin/hooks/useInboxFeed';

const LONG = 'Woodlands Golf & Country Club Championship Course Over The Downs Tees!'; // 70 chars
const HITS = [
  { id: 'a', name: LONG, region: 'Gloucestershire', sub_country: 'England', country: 'Britain & Ireland' },
  { id: 'b', name: 'Short', region: null, sub_country: 'Scotland', country: 'Britain & Ireland' },
];

vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  const fn = () => chain;
  Object.assign(chain, {
    select: fn, eq: fn, is: fn, ilike: fn, in: fn, order: fn,
    limit: () => Promise.resolve({ data: HITS, error: null }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
    then: (r: (v: unknown) => unknown) => Promise.resolve({ data: [], count: 0, error: null }).then(r),
  });
  return {
    SUPABASE_URL: 'https://ybxkehyomcakqjvuhnna.supabase.co',
    supabase: {
      from: () => chain,
      rpc: () => Promise.resolve({ data: null, error: null }),
      functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) },
    },
  };
});
vi.mock('@/hooks/useSupabaseSession', async (orig) => ({ ...(await orig<object>()), useSupabaseSession: () => ({ user: { id: 'admin' }, session: null, loading: false }) }));
vi.mock('@/features/admin/components/AddCourseSheet', () => ({ default: () => null }));
vi.mock('@/features/admin/components/ConfirmDialog', () => ({ default: () => null }));

import CourseSearchField from '@/features/admin/components/CourseSearchField';
import InboxQueueRow from '@/features/admin/components/InboxQueueRow';

const field = (spans?: boolean) => render(
  <CourseSearchField placeholder="Find course" initialQuery="Woodlands" onPick={() => {}} popoverSpansRow={spans} />,
);

describe('Brief 152 admin course search', () => {
  it('(a) a 70-character name renders whole with no nowrap or ellipsis', async () => {
    expect(LONG.length).toBe(70);
    field();
    const name = await screen.findByText(LONG);
    expect(name.style.whiteSpace).toBe('normal');
    expect(name.style.textOverflow).toBe('');
    expect(name.style.overflow).toBe('');
  });

  it('(b) subline is region · sub_country · country and drops missing parts', async () => {
    field();
    await screen.findByText(LONG);
    const opts = screen.getAllByRole('option');
    expect(opts[0].children[1].textContent).toBe('Gloucestershire \u00b7 England \u00b7 Britain & Ireland');
    expect(opts[1].children[1].textContent).toBe('Scotland \u00b7 Britain & Ireland');
  });

  it('(c) popoverSpansRow makes the wrapper static and the listbox row-anchored', async () => {
    const { container, unmount } = field(true);
    const lb = await screen.findByRole('listbox');
    expect((container.firstChild as HTMLElement).style.position).toBe('static');
    expect(lb.style.left).toBe('0px');
    expect(lb.style.right).toBe('0px');
    expect(lb.style.top).toBe('calc(100% + 6px)');
    unmount();
    const r2 = field(false);
    const lb2 = await screen.findByRole('listbox');
    expect((r2.container.firstChild as HTMLElement).style.position).toBe('relative');
    expect(lb2.style.top).toBe('40px');
  });

  it('(d) unmatched Inbox row: relative action row, field passes popoverSpansRow', async () => {
    const it: InboxItem = {
      id: 'u1', type: 'unmatchedCourse', title: 'Woodlands', meta: '', createdAt: new Date().toISOString(), isHighPriority: false,
      payload: { whs_course_id: 'w1', whs_course_name: 'Woodlands', round_count: 1, member_count: 1, status: 'open', last_tier_tried: null, echo_suggestion: null, whs_country_name: 'England' },
    } as InboxItem;
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}><MemoryRouter>
        <InboxQueueRow item={it} first onOpen={() => {}} onResolved={() => {}} isFullAdmin catalogueTotal={1} />
      </MemoryRouter></QueryClientProvider>,
    );
    const actionRow = container.querySelector('[data-action-row]') as HTMLElement;
    expect(actionRow.style.position).toBe('relative');
    const input = actionRow.querySelector('input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Woodlands' } });
    const lb = await screen.findByRole('listbox');
    expect(lb.style.top).toBe('calc(100% + 6px)');
    expect((input.closest('label')!.parentElement as HTMLElement).style.position).toBe('static');
  });
});
