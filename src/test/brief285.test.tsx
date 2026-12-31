// Brief 285 — Courses page fixes signed off 31 Dec 2026: the hero title never hangs on "&" and drops to 24px on two
// lines; the clbhouz Ten figures sit centred over their labels; the list head has no count line or figure tiles.
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { endsOnJoiner, heroTitleIsTwoLines, heroVenueParts } from '@/components/courses/browse/coursesTab118Rules';
import { ListScopeHeader } from '@/components/courses/browse/ListScopeHeader';
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { formatRatingValue } from '@/utils/formatters';

const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const parts = (courseName: string, ratingAvg: number | null = 7.4, reviewCount: number | null = 1) =>
  heroVenueParts({ courseName, ratingAvg, reviewCount }, shareCourseName, formatRatingValue);

describe('Brief 285 — the hero title is never cut mid-name', () => {
  it('T1 a variant completes a title that would hang on "&"', () => {
    const p = parts('Portmarnock Hotel & Golf Links (Jameson)');
    expect(p.short).toBe('Portmarnock Hotel & Jameson');
    expect(p.variant).toBeNull();
    expect(p.venue).toBe(`Rated ${formatRatingValue(7.4)} by 1 golfer`);
  });

  it('T2 the same after a " - " variant', () => {
    const p = parts('Portmarnock Hotel & Golf Links - Jameson');
    expect(p.short).toBe('Portmarnock Hotel & Jameson');
    expect(p.variant).toBeNull();
  });

  it('T3 with no variant the name is shown whole', () => {
    const p = parts('Portmarnock Hotel & Golf Links', null, null);
    expect(p.short).toBe('Portmarnock Hotel & Golf Links');
    expect(p.venue).toBeNull();
  });

  it('T4 names that do not hang are split exactly as before', () => {
    expect(parts('Royal Portrush Golf Club (Dunluce)')).toMatchObject({ short: 'Royal Portrush', variant: 'Dunluce' });
    expect(parts('Sunningdale Golf Club (Old)')).toMatchObject({ short: 'Sunningdale', variant: 'Old' });
    expect(parts('Trump Turnberry Resort - Ailsa')).toMatchObject({ short: 'Trump Turnberry', variant: 'Ailsa' });
    expect(parts('Woking Golf Club', null, null)).toMatchObject({ short: 'Woking', variant: null });
  });

  it('T5 what counts as hanging', () => {
    for (const name of ['Portmarnock Hotel &', 'Hotel and', 'Spa +', 'Lodge -', 'Inn /', 'Hall,']) expect(endsOnJoiner(name)).toBe(true);
    for (const name of ['Portmarnock', 'Ireland', 'Grand', 'Sunningdale', 'A&B']) expect(endsOnJoiner(name)).toBe(false);
  });
});

describe('Brief 285 — a two-line hero title drops to 24px', () => {
  it('T6 the two-line rule', () => {
    expect(heroTitleIsTwoLines(30.6, 30.6)).toBe(false);
    expect(heroTitleIsTwoLines(45, 30.6)).toBe(false);
    expect(heroTitleIsTwoLines(61.2, 30.6)).toBe(true);
    expect(heroTitleIsTwoLines(61.2, 0)).toBe(false);
  });

  it('T7 the hero measures its title and the CSS shrinks only a two-line title', () => {
    const hero = read('components/courses/CoursesPageHero.tsx');
    expect(hero).toContain('<h1 ref={titleRef} className="ov48-title ct118-hero-title"');
    expect(hero).toContain("if (heroTitleIsTwoLines(el.scrollHeight, lineHeight)) el.setAttribute('data-two-line', '');");
    expect(hero).toContain('}, [titleText, loading]);');
    const css = read('components/courses/browse/coursesTab118.css');
    expect(css).toContain('.ov48-title.ct118-hero-title[data-two-line] { font-size:24px; line-height:1.08; }');
  });
});

describe('Brief 285 — the clbhouz Ten figures sit centred over their labels', () => {
  it('T8 the #1 card figures and every row figure are centred', () => {
    const css = read('components/courses/browse/clbhouzTenBand.css');
    expect(css).toContain('.ten222-fig { flex:none; margin-right:10px; text-align:center; }');
    expect(css).toContain('.ten222-points { flex:none; text-align:center; }');
    expect(css).not.toContain('.ten222-points { flex:none; text-align:right; }');
  });
});

describe('Brief 285 — the list head is the heading only', () => {
  it('T9 no count line and no tiles, for every scope', () => {
    const figures = { courses: 735, rounds: 10706, holes: 192708, avgToPar: 13.6 };
    const sentence = '735 of 23,391 courses tracked via WHS official handicaps.';
    for (const [region, country, kicker] of [[null, null, 'Every course played'], [null, 'England', 'Every course in England'], ['Kent', 'England', 'Every course in Kent']] as const) {
      const view = render(<ListScopeHeader region={region} country={country} figures={figures} countSentence={sentence} />);
      expect(view.container.textContent).toBe(`${kicker}Rated by golfers`);
      expect(view.container.querySelector('[data-ct118-lead]')).toBeNull();
      expect(view.container.querySelector('[data-ct118-tiles]')).toBeNull();
      view.unmount();
    }
  });
});
