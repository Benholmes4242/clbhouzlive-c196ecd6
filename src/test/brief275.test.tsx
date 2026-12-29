/** Brief 275: passport covers age with the stamp count - the leather stays, the finish changes at 10, 25, 50 and 100. */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { Top100Courses, coverStage, top100CourseTiles } from '@/features/top100-collection/Top100Courses';

afterEach(cleanup);
const prog = (scope: string, label: string, value: number) => ({ scope_key: scope, label, value, tier: null, bronze: 25 });
const mount = (vals: [number, number, number, number]) => {
  const tiles = top100CourseTiles([], [prog('gb-i', 'GB&I', vals[0]), prog('global', 'Worldwide', vals[1]), prog('europe', 'Europe', vals[2]), prog('usa', 'USA', vals[3])], true);
  render(<Top100Courses tiles={tiles} own onOpen={vi.fn()} />);
  return [...document.querySelectorAll<HTMLElement>('[data-top100-course-tile]')];
};
const css = readFileSync('src/features/top100-collection/top100Courses.css', 'utf8');

describe('Brief 275 cover stages', () => {
  it('T1 coverStage thresholds', () => {
    expect([0, 1, 9, 10, 24, 25, 49, 50, 99, 100, 120].map(coverStage)).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect(coverStage(NaN)).toBe(1);
  });
  it('T2 each cover carries its stage; the leather never changes', () => {
    const covers = mount([9, 10, 25, 50]);
    expect(covers.map((c) => c.getAttribute('data-cover-stage'))).toEqual(['1', '2', '3', '4']);
    expect(covers.map((c) => c.querySelector('.t100c-cover-in')!.className.split(' ').filter((k) => k.startsWith('t100c-s')))).toEqual([['t100c-s1'], ['t100c-s2'], ['t100c-s3'], ['t100c-s4']]);
    expect(covers.map((c) => c.style.getPropertyValue('--t100c-leather'))).toEqual(['#4A1E27', '#1B2740', '#1D3427', '#2A2E3A']);
  });
  it('T3 the crest is gilt from 10; the rule appears from 50', () => {
    const covers = mount([9, 10, 49, 50]);
    expect(covers.map((c) => !!c.querySelector('.t100c-crest-foil'))).toEqual([false, true, true, true]);
    expect(covers.map((c) => !!c.querySelector('[data-cover-rule]'))).toEqual([false, false, false, true]);
    const stroke = covers[1].querySelector('.t100c-crest circle')!.getAttribute('stroke')!;
    const id = stroke.slice(5, -1); expect(covers[1].querySelector(`linearGradient[id="${id}"]`)).not.toBeNull();
    expect(covers[0].querySelector('.t100c-crest circle')!.getAttribute('stroke')).toBe('currentColor');
    const ids = covers.slice(1).map((c) => c.querySelector('linearGradient')!.id); expect(new Set(ids).size).toBe(3);
  });
  it('T4 complete: "Complete", the count alone, gilt lettering; below 100 unchanged', () => {
    const covers = mount([100, 99, 3, 0]);
    expect(covers[0].querySelector('.t100c-sub')!.textContent).toBe('Complete');
    expect(covers[0].querySelector('.t100c-n')!.textContent).toBe('100');
    expect(['.t100c-name', '.t100c-sub', '.t100c-n'].every((s) => covers[0].querySelector(s)!.classList.contains('t100c-foil'))).toBe(true);
    expect(covers[1].querySelector('.t100c-sub')!.textContent).toBe('Top 100'); expect(covers[1].querySelector('.t100c-n')!.textContent).toBe('99/100');
    expect(covers[1].querySelector('.t100c-foil')).toBeNull();
    expect(covers[0].getAttribute('aria-label')).toBe('GB&I Top 100, 100 of 100');
  });
  it('T5 CSS: the page block, the rule, the small-phone fit, weights 400-700, nothing scales', () => {
    const block = css.slice(css.indexOf('/* Brief 275'));
    expect(block).toContain('.t100c-cover-in.t100c-s3 { box-shadow:inset 3px 0 0 rgba(0,0,0,.28), inset 4px 0 0 rgba(255,255,255,.05), 1.5px 1.5px 0 #D8CDAF, 0 6px 16px rgba(0,0,0,.35); }');
    expect(block).toContain('3px 3px 0 #B9AE90');
    expect(block).toContain('.t100c-rule { position:absolute; inset:3px 3px 3px 6px;');
    expect(block).toContain('@media (max-width:360px) { .t100c-s4 .t100c-name, .t100c-s5 .t100c-name { font-size:10px; }');
    for (const m of block.matchAll(/font-weight:(\d+)/g)) expect([400, 500, 600, 700]).toContain(Number(m[1]));
    expect(block).not.toMatch(/scale\(|#F5A524|amber/i);
  });
});
