import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { gender: 'male' } }) }));

const state = vi.hoisted(() => ({
  user: { id: 'u1' } as { id: string } | null,
  hcp: { connected: true, noHandicap: false, trend: { current: 1.9 } as { current: number } | null },
  tees: [] as unknown[],
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: state.user, loading: false }) }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => state.hcp }));
vi.mock('@/features/courses/hooks/useCourseTeeSets', () => ({ useCourseTeeSets: () => ({ data: state.tees }) }));

import { CourseFactsAndTees } from '@/components/courses/course-detail/about/CourseFactsAndTees';
import { courseHandicap, whsRound, signedOne, signedInt, teePhrase } from '@/components/courses/course-detail/about/teesRules';
import { AboutSection } from '@/components/courses/course-detail/about/AboutSection';
import { storageKey } from '@/features/courses/components/holes/teePreference';

const tee = (tee_label: string, slope: number, rating: number, par: number, yards: number) => ({
  tee_label, label_kind: 'colour', gender_scope: 'mens', course_rating: rating, slope_rating: slope, par_total: par, total_yards: yards, holes: [],
});
const SUNDRIDGE = [tee('Black', 136, 73.4, 71, 6597), tee('White', 134, 72.8, 71, 6476), tee('Yellow', 128, 70.9, 71, 6172)];

const css = readFileSync(resolve(__dirname, '../components/courses/course-detail/about/tees85.css'), 'utf8');
const pressed = () => screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'true');
const sub = (k: string) => document.querySelector(`[data-tee-sub="${k}"]`)?.getAttribute('data-tee-sub-value');
const chValue = () => document.querySelector('[data-course-handicap-value]')?.textContent;

beforeEach(() => {
  cleanup();
  window.localStorage.clear();
  state.user = { id: 'u1' };
  state.hcp = { connected: true, noHandicap: false, trend: { current: 1.9 } };
  state.tees = SUNDRIDGE;
});

describe('Brief 85 — The tees', () => {
  it('renders a segmented switcher and remembers the picked tee per course', () => {
    window.localStorage.setItem(storageKey('c1'), 'White');
    render(<CourseFactsAndTees courseId="c1" />);
    expect(document.querySelector('.cp85-tees[data-tee-switcher]')).not.toBeNull();
    expect(pressed()).toHaveLength(1);
    expect(pressed()[0].textContent).toContain('White');
    fireEvent.click(screen.getByRole('button', { name: /Yellow/ }));
    expect(pressed()[0].textContent).toContain('Yellow');
    expect(window.localStorage.getItem(storageKey('c1'))).toBe('Yellow');
  });

  it('gives the black tee dot a ring so it shows', () => {
    render(<CourseFactsAndTees courseId="c1" />);
    const dot = screen.getByRole('button', { name: /Black/ }).querySelector('[data-tee-dot]') as HTMLElement;
    expect(dot.style.boxShadow).toMatch(/1px rgba\(255, ?255, ?255, ?0?\.5\)/);
    const yellow = screen.getByRole('button', { name: /Yellow/ }).querySelector('[data-tee-dot]') as HTMLElement;
    expect(yellow.style.boxShadow).toBe('');
  });

  it('scrolls rather than wraps with more than four tees', () => {
    state.tees = [...SUNDRIDGE, tee('Red', 120, 69, 71, 5600), tee('Blue', 130, 72, 71, 6300)];
    render(<CourseFactsAndTees courseId="c1" />);
    expect(document.querySelector('.cp85-tees')?.hasAttribute('data-scroll')).toBe(true);
  });

  it('shows rating and slope sub-lines, with a true minus for negatives', () => {
    window.localStorage.setItem(storageKey('c1'), 'White');
    render(<CourseFactsAndTees courseId="c1" />);
    expect(sub('rating')).toBe('+1.8');
    expect(sub('slope')).toBe('+21');
    expect(sub('par')).toBeUndefined();
    expect(sub('yards')).toBeUndefined();
    cleanup();
    state.tees = [tee('Red', 104, 69.6, 71, 5400)];
    render(<CourseFactsAndTees courseId="c2" />);
    expect(sub('rating')).toBe('\u22121.4');
    expect(sub('slope')).toBe('\u22129');
    expect(signedOne(-0.4)).toBe('\u22120.4');
    expect(signedInt(-8)).toBe('\u22128');
  });

  it('computes course handicap 4 for a 1.9 index on 134 / 72.8 / 71', () => {
    expect(courseHandicap(1.9, 134, 72.8, 71)).toBe(4);
    window.localStorage.setItem(storageKey('c1'), 'White');
    render(<CourseFactsAndTees courseId="c1" />);
    expect(chValue()).toBe('4');
    const card = document.querySelector('[data-course-handicap]')!;
    expect(card.getAttribute('data-course-handicap-mode')).toBe('get');
    expect(card.getAttribute('data-course-handicap-tee')).toBe('white');
    expect(card.getAttribute('data-course-handicap-index')).toBe('1.9');
  });

  it('says a colour tee in the plural: off the whites', () => {
    expect(teePhrase('White')).toBe('whites');
    window.localStorage.setItem(storageKey('c1'), 'White');
    render(<CourseFactsAndTees courseId="c1" />);
    expect(document.querySelector('[data-course-handicap]')?.getAttribute('data-course-handicap-phrase')).toBe('whites');
  });

  it('says any other tee name with tees, also in the plus line: off the Championship tees', () => {
    expect(teePhrase('Championship')).toBe('Championship tees');
    state.hcp = { connected: true, noHandicap: false, trend: { current: -3 } };
    state.tees = [tee('Championship', 113, 70, 71, 6000)];
    render(<CourseFactsAndTees courseId="c5" />);
    const card = document.querySelector('[data-course-handicap]')!;
    expect(card.getAttribute('data-course-handicap-mode')).toBe('give');
    expect(card.getAttribute('data-course-handicap-phrase')).toBe('Championship tees');
  });

  it('rounds .5 up', () => {
    expect(whsRound(4.5)).toBe(5);
    expect(whsRound(-0.5)).toBe(0);
    expect(whsRound(4.49)).toBe(4);
    // 0 × 113/113 + (71.5 − 71) = 0.5 → 1
    expect(courseHandicap(0, 113, 71.5, 71)).toBe(1);
  });

  it('shows a plus index and a plus course handicap', () => {
    state.hcp = { connected: true, noHandicap: false, trend: { current: -3 } };
    state.tees = [tee('White', 113, 70, 71, 6000)];
    render(<CourseFactsAndTees courseId="c3" />);
    expect(chValue()).toBe('+4');
    const card = document.querySelector('[data-course-handicap]')!;
    expect(card.getAttribute('data-course-handicap-mode')).toBe('give');
    expect(card.getAttribute('data-course-handicap-index')).toBe('+3.0');
  });

  it('updates the value when the tee is switched', () => {
    window.localStorage.setItem(storageKey('c1'), 'White');
    render(<CourseFactsAndTees courseId="c1" />);
    expect(chValue()).toBe('4');
    fireEvent.click(screen.getByRole('button', { name: /Yellow/ }));
    // 1.9 × 128/113 + (70.9 − 71) = 2.05 → 2
    expect(chValue()).toBe('2');
  });

  it('is hidden when signed out, without an index, or with missing tee data', () => {
    state.user = null;
    render(<CourseFactsAndTees courseId="c1" />);
    expect(document.querySelector('[data-course-handicap]')).toBeNull();
    cleanup();
    state.user = { id: 'u1' };
    state.hcp = { connected: false, noHandicap: false, trend: null };
    render(<CourseFactsAndTees courseId="c1" />);
    expect(document.querySelector('[data-course-handicap]')).toBeNull();
    cleanup();
    state.hcp = { connected: true, noHandicap: false, trend: { current: 1.9 } };
    state.tees = [tee('White', 0, 72.8, 71, 6476)];
    render(<CourseFactsAndTees courseId="c4" />);
    expect(document.querySelector('[data-course-handicap]')).toBeNull();
    expect(courseHandicap(1.9, 134, null, 71)).toBeNull();
    expect(courseHandicap(1.9, 134, 72.8, null)).toBeNull();
  });

  it('uses amber only on the handicap number', () => {
    const amber = css.split('}').filter((rule) => /#F7931E/i.test(rule));
    expect(amber).toHaveLength(1);
    expect(amber[0]).toContain('.cp85-you > b');
  });

  it('gives the About and Tees heads the ov48 sizes', () => {
    expect(css).toMatch(/\.cp85-title \{[^}]*font-size:22px[^}]*font-weight:700[^}]*letter-spacing:-\.035em/);
    render(<AboutSection ov48Head kicker="k" title="t"><p /></AboutSection>);
    const head = document.querySelector('[data-ov48-head]')!;
    expect(head.querySelector('.ov48-kicker')).not.toBeNull();
    expect(head.querySelector('h2.cp85-title')).not.toBeNull();
  });
});
