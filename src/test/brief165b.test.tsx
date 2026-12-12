import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async () => ({ data: [], error: null }),
  from: () => { const q: Record<string, unknown> = {}; for (const k of ['select', 'or', 'ilike', 'eq', 'in', 'order']) q[k] = () => q; q.limit = async () => ({ data: [], error: null }); return q; },
  auth: { getUser: async () => ({ data: { user: null } }), getSession: async () => ({ data: { session: null } }) },
} }));

import { VideoTitleDescription } from '@/features/post-v2/components/video/VideoComposerFields';
import { emptyVideoDetails, type VideoDetails } from '@/features/post-v2/lib/videoDetails';

const TITLE = "A Crappy Golfer's Guide to Breaking 80";
afterEach(cleanup);

function mount(title: string) {
  const onChange = vi.fn<(patch: Partial<VideoDetails>) => void>();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<MemoryRouter><QueryClientProvider client={client}><VideoTitleDescription details={{ ...emptyVideoDetails(), title }} description="" long={false} currentUserId="me" onChange={onChange} onDetails={() => {}} /></QueryClientProvider></MemoryRouter>);
  const input = screen.getByRole('textbox', { name: 'Video title' }) as HTMLTextAreaElement;
  input.focus();
  input.setSelectionRange(title.length, title.length);
  return { onChange, input };
}
const paste = (input: HTMLElement, text: string) => fireEvent.paste(input, { clipboardData: { getData: (type: string) => (type === 'text/plain' ? text : ''), types: ['text/plain'] } });
const titles = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls.map(c => (c[0] as Partial<VideoDetails>).title).filter(t => t !== undefined);

describe('Brief 165b title paste', () => {
  it('a paste with a line break into an empty title inserts it once', () => {
    const { onChange, input } = mount('');
    paste(input, `${TITLE}\n`);
    expect(titles(onChange).at(-1)).toBe(TITLE);
  });
  it('a paste with a line break at the end of an existing title appends it once', () => {
    const { onChange, input } = mount('Round at ');
    paste(input, `${TITLE}\n`);
    expect(titles(onChange).at(-1)).toBe(`Round at ${TITLE}`);
  });
  it('a paste with no line break still updates the title exactly once', () => {
    const { onChange, input } = mount('');
    paste(input, TITLE);
    expect(titles(onChange)).toEqual([TITLE]);
  });
});
