import React from 'react';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const f = vi.hoisted(() => ({
  rows: [] as Array<Record<string, unknown>>,
  calls: [] as string[],
  shapes: new Map<string, unknown>(),
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => (typeof o === 'string' ? o : o?.defaultValue ?? ''), i18n: { language: 'en' } }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (name: string, args: Record<string, unknown>) => {
      f.calls.push(name);
      const off = Number(args.p_offset ?? 0);
      return Promise.resolve({ data: f.rows.slice(off, off + Number(args.p_limit ?? 10)), error: null });
    },
  },
}));
vi.mock('@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes', () => ({ useRoundHoleShapes: () => f.shapes }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => null }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/explore-tab-new/useScorecardOpener', () => ({
  useScorecardOpener: () => ({ target: null, openByScore: vi.fn(), openProfile: vi.fn(), close: vi.fn() }),
}));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));

import CourseLatelySection from '@/components/courses/course-detail/about/CourseLatelySection';
import { LATELY_AVG_SAME_POPULATION, latelyAvgCompare } from '@/components/courses/course-detail/about/latelyRules';

function row(i: number, extra: Record<string, unknown> = {}) {
  return {
    pos: i, user_id: `u${i}`, display_name: `Golfer ${i}`, profile_photo_url: null, whs_score_id: `s${i}`,
    play_date: '2026-11-21', course_id: 'c1', course_name: 'Sundridge Park', gross_score: 82, course_par: 71,
    net_score: 66, course_handicap: 16, is_competition: false, prior_n: 0, avg_topar: null, best_topar: null,
    last_better: null, delta: null, in_circle: false, total_count: 24, golfers: 15, window_avg_topar: 13.2,
    best_gross: 73, best_gross_date: '2026-11-18', ...extra,
  };
}

const mount = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><CourseLatelySection courseId="c1" userId="me" /></MemoryRouter>
  </QueryClientProvider>,
);
const ready = () => waitFor(() => expect(document.querySelector('[data-course-lately="ready"]')).not.toBeNull());

beforeEach(() => { f.rows = []; f.calls = []; f.shapes = new Map(); });
afterEach(cleanup);

describe('Brief 84 Lately', () => {
  it('has the ov48 head and no sentence', async () => {
    f.rows = [row(1)];
    mount();
    await ready();
    expect(document.querySelector('.cp84-head .ov48-kicker')).not.toBeNull();
    expect(document.querySelector('.cp84-title')).not.toBeNull();
    expect(document.querySelector('[data-course-lately-lede]')).toBeNull();
  });

  it('renders four tiles with their sub-lines; golfers keeps an empty line', async () => {
    f.rows = [row(1)];
    mount();
    await ready();
    const tiles = document.querySelectorAll('[data-course-lately-facts] .ov48-tile');
    expect(tiles).toHaveLength(4);
    tiles.forEach((tile) => expect(tile.querySelector('small')).not.toBeNull());
    expect(document.querySelector('[data-lately-fact=rounds] b')).toHaveTextContent('24');
    expect(document.querySelector('[data-lately-fact=golfers] b')).toHaveTextContent('15');
    expect(document.querySelector('[data-lately-fact=avg] b')).toHaveTextContent('+13.2');
    expect(document.querySelector('[data-lately-fact=best] b')).toHaveTextContent('73');
    expect(document.querySelector('[data-lately-fact=best] small')).toHaveTextContent('18 Nov');
  });

  it('keeps the under-minimum behaviour: no tiles below four rounds', async () => {
    f.rows = [row(1, { total_count: 2, golfers: 2 })];
    mount();
    await ready();
    expect(document.querySelector('[data-course-lately-facts]')).toBeNull();
  });

  it('better / worse / as usual at the ±0.5 edges, one decimal, no sign', () => {
    expect(latelyAvgCompare(13.0, 13.5)).toEqual({ kind: 'better', d: '0.5' });
    expect(latelyAvgCompare(13.1, 13.5)).toEqual({ kind: 'usual', d: '0.4' });
    expect(latelyAvgCompare(13.9, 13.5)).toEqual({ kind: 'usual', d: '0.4' });
    expect(latelyAvgCompare(14.0, 13.5)).toEqual({ kind: 'worse', d: '0.5' });
    expect(latelyAvgCompare(13.2, 15.6)).toEqual({ kind: 'better', d: '2.4' });
    expect(latelyAvgCompare(null, 15.6)).toBeNull();
  });

  it('prints no comparison on a null baseline and never reads the verdict (Brief 87 L2/L3)', async () => {
    expect(LATELY_AVG_SAME_POPULATION).toBe(true);
    f.rows = [row(1)];
    mount();
    await ready();
    expect(document.querySelector('[data-lately-avg-compare]')).toBeNull();
    expect(f.calls.every((n) => n === 'get_course_lately' || n === 'get_course_lately_baseline')).toBe(true);
  });

  it('says "In your circle · {date}" for circle golfers and just the date otherwise', async () => {
    f.rows = [row(1, { in_circle: true }), row(2, { play_date: '2026-11-14' })];
    mount();
    await ready();
    const metas = document.querySelectorAll('[data-round-card-meta]');
    expect(metas[0]).toHaveTextContent(/^In your circle · 21 Nov$/);
    expect(metas[1]).toHaveTextContent(/^14 Nov$/);
  });

  it('uses "their" in the insight line', async () => {
    f.rows = [row(1, { prior_n: 5, avg_topar: 19, delta: -8 })];
    mount();
    await ready();
    const line = document.querySelector('[data-lately-line]');
    expect(line?.textContent).toMatch(/\btheir\b/);
    expect(line?.textContent).not.toMatch(/\b(his|her)\b/);
  });

  it('marks each scorecard band and totals OUT and IN', async () => {
    const strokes = [3, 4, 5, 6, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
    f.shapes = new Map([['s1', { holes: strokes.map((s, i) => ({ holeNo: i + 1, par: 4, strokes: s, sheetStrokes: s })) }]]);
    f.rows = [row(1)];
    mount();
    await ready();
    const out = document.querySelector('[data-lately-nine=OUT]')!;
    const marks = Array.from(out.querySelectorAll('i')).map((i) => i.getAttribute('data-mark'));
    expect(marks.slice(0, 5)).toEqual(['birdie', 'par', 'bogey', 'double', 'triple']);
    expect(out.querySelector('[data-lately-nine-total]')).toHaveTextContent('42');
    expect(document.querySelector('[data-lately-nine=IN] [data-lately-nine-total]')).toHaveTextContent('36');
  });

  it('shows the four figures with gross leading and no divider', async () => {
    f.rows = [row(1)];
    mount();
    await ready();
    const cells = Array.from(document.querySelectorAll('[data-lately-score-row] [data-score-cell]')).map((c) => c.getAttribute('data-score-cell'));
    expect(cells[0]).toBe('gross');
    expect(cells).toContain('topar');
    expect(cells).toContain('net');
    expect(document.querySelector('[data-score-divider]')).toBeNull();
  });

  it('the footnote is "Newest first." even with circle rounds', async () => {
    f.rows = [row(1, { in_circle: true })];
    mount();
    await ready();
    expect(document.querySelector('[data-course-lately-foot]')?.textContent).toBe('Newest first.');
  });
});
