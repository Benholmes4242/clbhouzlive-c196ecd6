import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import courses from '@/locales/en/courses.json';

const state = vi.hoisted(() => ({ pct: 50 as number | null, holes: [] as unknown[] }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { avg_over_par: 15.6, rounds_tracked: 186, harder_than_pct: state.pct } }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => ({ data: { total_rounds: 186, holes: state.holes } }) }));

import TheVerdict, { VERDICT_EASIER_CLAIM_MAX, VERDICT_HARDER_CLAIM_MIN, verdictAvgSub, verdictHoleSub } from '@/components/courses/course-detail/about/TheVerdict';

const hole = (hole_no: number, par: number | null, avg_to_par: number) => ({ hole_no, par, avg_to_par, rounds: 10, dist: {} });
const withPars = [hole(1, 4, 0.93), hole(2, 3, -0.2), hole(18, 4, 1.3), hole(11, 5, 0.21)];
const noPars = [hole(1, null, 0.5), hole(2, null, -0.12)];

async function mount(pct: number | null, holes: unknown[] = withPars) {
  state.pct = pct; state.holes = holes;
  const i18n = createInstance();
  await i18n.init({ lng: 'en', resources: { en: { courses } }, interpolation: { escapeValue: false } });
  return render(<I18nextProvider i18n={i18n}><TheVerdict courseId="c" courseName="Sundridge Park" /></I18nextProvider>);
}
const css = readFileSync('src/components/courses/course-detail/about/verdict83.css', 'utf8');
const source = readFileSync('src/components/courses/course-detail/about/TheVerdict.tsx', 'utf8');

afterEach(cleanup);

describe('Brief 83 The verdict', () => {
  it('puts no amber anywhere on the scale', async () => {
    const { container } = await mount(77);
    const scale = container.querySelector('[data-testid=verdict-placing]') as HTMLElement;
    expect(scale.innerHTML.toLowerCase()).not.toMatch(/f7931e|amber/);
    expect(css.toLowerCase()).not.toMatch(/f7931e|amber\)|--amber/);
    expect(source).not.toContain('A.AMBER');
    expect(container.querySelector('[data-verdict-fill]')).toHaveStyle({ width: '77%' });
  });

  it('claims Harder than at and above the threshold, not just below it', async () => {
    for (const [pct, shown] of [[VERDICT_HARDER_CLAIM_MIN, true], [VERDICT_HARDER_CLAIM_MIN + 5, true], [VERDICT_HARDER_CLAIM_MIN - 1, false]] as const) {
      const { container, unmount } = await mount(pct);
      const claim = container.querySelector('[data-verdict-claim]');
      expect(Boolean(claim)).toBe(shown);
      if (shown) { expect(claim).toHaveAttribute('data-verdict-claim', 'harder'); expect(claim?.querySelector('b')).toHaveTextContent(`${pct}%`); }
      unmount();
    }
  });

  it('claims Easier than at and below the threshold, not just above it', async () => {
    for (const [pct, shown] of [[VERDICT_EASIER_CLAIM_MAX, true], [VERDICT_EASIER_CLAIM_MAX - 5, true], [VERDICT_EASIER_CLAIM_MAX + 1, false]] as const) {
      const { container, unmount } = await mount(pct);
      const claim = container.querySelector('[data-verdict-claim]');
      expect(Boolean(claim)).toBe(shown);
      if (shown) { expect(claim).toHaveAttribute('data-verdict-claim', 'easier'); expect(claim?.querySelector('b')).toHaveTextContent(`${100 - pct}%`); }
      unmount();
    }
  });

  it('prints no claim line in the middle band, with the end labels kept', async () => {
    const { container } = await mount(50);
    expect(container.querySelector('[data-verdict-claim]')).toBeNull();
    expect(container.querySelectorAll('.cp83-ends span')).toHaveLength(2);
  });

  it('renders no scale, labels or line when pct is null', async () => {
    const { container } = await mount(null);
    expect(container.querySelector('[data-testid=verdict-placing]')).toBeNull();
    expect(container.querySelector('.cp83-ends')).toBeNull();
    expect(container.querySelector('[data-verdict-claim]')).toBeNull();
  });

  it('formats tile sub-lines with sign, two decimals and a true minus', async () => {
    expect(verdictAvgSub(1.3)).toBe('+1.30 avg');
    expect(verdictAvgSub(-0.2)).toBe('\u22120.20 avg');
    expect(verdictHoleSub(0.925)).toBe('+0.93 a hole');
    const { container } = await mount(50);
    expect(container.querySelector('[data-verdict-tile=hardest] small')).toHaveTextContent('+1.30 avg');
    expect(container.querySelector('[data-verdict-tile=easiest] small')).toHaveTextContent('\u22120.20 avg');
    expect(container.querySelector('[data-verdict-tile=defender] small')).toHaveTextContent('+1.12 a hole');
  });

  it('labels the defender tile DEFENDS IT', async () => {
    const { container } = await mount(50);
    const label = container.querySelector('[data-verdict-tile=defender] .ov48-tile-label') as HTMLElement;
    expect(label.textContent?.toUpperCase()).toBe('DEFENDS IT');
  });

  it('shows two tiles when there is no defender', async () => {
    const { container } = await mount(50, noPars);
    expect(container.querySelectorAll('[data-verdict-tiles] .ov48-tile')).toHaveLength(2);
    expect(container.querySelector('[data-verdict-tile=defender]')).toBeNull();
  });

  it('sets the summary as a plain caption with no amber bar', async () => {
    const { container } = await mount(50);
    const said = container.querySelector('[data-verdict-summary]') as HTMLElement;
    expect(said.style.borderLeft).toBe('');
    expect(css).toMatch(/\.cp83-said \{[^}]*margin:12px 20px 0/);
    expect(css).not.toMatch(/\.cp83-said[^}]*border/);
  });
});
