/**
 * Brief 290 — the bright score marks app-wide, and the award without its
 * laurel (signed off 2 Jan 2027, score_colours_mock.html).
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { ScoreMark } from '@/features/courses/_shared/ScoreMark';
import { HoleMarks } from '@/features/tourhub/leaderboard/BoardRound';
import {
  SC_FILL_BIRDIE_DK, SC_FILL_BOGEY_DK, SC_FILL_DOUBLE_DK, SC_FILL_DOUBLE_GROUND_DK, SC_FILL_GOLD, SC_FILL_TRIPLE_DK,
} from '@/features/courses/components/holes/_constants';

const css = readFileSync('src/index.css', 'utf8');
const read = (p: string) => readFileSync(p, 'utf8');
const color = (v: string) => { const n = document.createElement('i'); n.style.color = v; return n.style.color; };
const edge = (v: string) => { const n = document.createElement('i'); n.style.border = `1px solid ${v}`; return n.style.borderColor; };

describe('Brief 290 — one set of bright marks', () => {
  it('the TS tokens and the CSS variables carry the same values', () => {
    expect(SC_FILL_BIRDIE_DK).toBe('#E5484D');
    expect(SC_FILL_DOUBLE_DK).toBe('#3B82F6');
    expect(SC_FILL_DOUBLE_GROUND_DK).toBe('rgba(59,130,246,0.22)');
    expect(SC_FILL_TRIPLE_DK).toBe('rgba(59,130,246,0.45)');
    expect(SC_FILL_BOGEY_DK).toBe('rgba(248,250,252,0.55)');
    expect(SC_FILL_GOLD).toBe('#FFD200');
    expect(css).toContain('--score-mark-birdie: #E5484D;');
    expect(css).toContain('--score-mark-double: #3B82F6;');
    expect(css).toContain('--score-mark-double-fill: rgba(59,130,246,.22);');
    expect(css).toContain('--score-mark-triple-fill: rgba(59,130,246,.45);');
    expect(css).toContain('--score-mark-bogey: rgba(248,250,252,.55);');
    expect(css).toContain('--score-mark-eagle: #FFD200;');
    expect(css).not.toMatch(/--featured-award-(birdie|bogey|double|triple)/);
  });

  it('the old dark mark colours are gone from every mark file', () => {
    for (const p of [
      'src/features/tourhub/leaderboard/leaderboard.css',
      'src/features/explore-magazine/watch/lately-tile.css',
      'src/features/courses/components/holes/_constants.ts',
      'src/features/explore-magazine/RoundOfTheWeekAward.tsx',
    ]) expect(read(p)).not.toMatch(/#C8372B|#2F63A8|#1E4577/i);
  });

  it('ScoreMark on dark: a double is ONE bright box over a 22% ground with a white numeral, glass or not', () => {
    for (const glass of [false, true]) {
      const { container, unmount } = render(<ScoreMark strokes={6} par={4} size={24} surface="dark" glassDoubleRings={glass} />);
      const box = container.querySelector('[data-score-outline="doub"]') as HTMLElement;
      expect(box).not.toBeNull();
      expect(box.style.borderColor).toBe(edge(SC_FILL_DOUBLE_DK));
      expect(box.style.background).toBe(color(SC_FILL_DOUBLE_GROUND_DK));
      expect(box.style.borderRadius).toBe('3px');
      expect(container.querySelectorAll('[data-score-ring]')).toHaveLength(0);
      expect((container.querySelector('span > span:not([aria-hidden])') as HTMLElement).style.color).toBe(color('#F8FAFC'));
      unmount();
    }
  });

  it('ScoreMark on dark: triple or worse is the same box over a 45% ground; eagles stay gold', () => {
    const triple = render(<ScoreMark strokes={8} par={4} size={24} surface="dark" glassDoubleRings />);
    const box = triple.container.querySelector('[data-score-outline="triple"]') as HTMLElement;
    expect(box.style.background).toBe(color(SC_FILL_TRIPLE_DK));
    expect(triple.container.querySelectorAll('[data-score-ring]')).toHaveLength(0);
    triple.unmount();
    const eagle = render(<ScoreMark strokes={2} par={4} size={24} surface="dark" glassDoubleRings />);
    const rings = [...eagle.container.querySelectorAll<HTMLElement>('[data-score-ring]')];
    expect(rings).toHaveLength(2);
    for (const r of rings) expect(r.style.borderColor).toBe(edge(SC_FILL_GOLD));
    expect((eagle.container.querySelector('span > span:not([aria-hidden])') as HTMLElement).style.color).toBe(color('#F8FAFC'));
  });

  it('the hole-mark strip (score posts, tour board) draws from the shared variables', () => {
    const lb = read('src/features/tourhub/leaderboard/leaderboard.css');
    expect(lb).toContain('.tour-hole-marks > i[data-grade=birdie] .hm-shape { display:block; width:min(17px, calc(100% + 1px)); border:1.3px solid var(--score-mark-birdie); border-radius:50%; }');
    expect(lb).toContain('.tour-hole-marks > i[data-grade=double] .hm-shape { display:block; width:min(16px, 100%); border:1.3px solid var(--score-mark-double); border-radius:2px; background:var(--score-mark-double-fill); }');
    expect(lb).toContain('.tour-hole-marks > i[data-grade=triple] .hm-shape { display:block; width:min(16px, 100%); background:var(--score-mark-triple-fill); border:1.3px solid var(--score-mark-double); border-radius:2px; }');
    const { container } = render(<HoleMarks holes={[{ strokes: 3, par: 4 }, { strokes: 6, par: 4 }, { strokes: 8, par: 4 }]} />);
    expect([...container.querySelectorAll('[data-grade]')].map(n => n.getAttribute('data-grade'))).toEqual(['birdie', 'double', 'triple']);
  });

  it('the Discover tile marks and the hole bars use the bright edge over a soft ground', () => {
    const shape = read('src/components/explore-tab-new/courseled/RoundShape.tsx');
    expect(shape).toContain("return { ...base, border: `1px solid ${SC_FILL_DOUBLE_DK}`, background: SC_FILL_DOUBLE_GROUND_DK, color: A.INK };");
    expect(shape).toContain("return { ...base, border: `1px solid ${SC_FILL_DOUBLE_DK}`, background: SC_FILL_TRIPLE_DK, color: A.INK };");
  });

  it('the scorecard key names Eagle, in all six locales', () => {
    expect(read('src/features/courses/_shared/scorecard/scorecardParts.tsx')).toContain("{ key: 'eagle', strokes: 2 },");
    for (const l of ['en', 'de', 'es', 'ja', 'ko', 'en-XA']) {
      const j = JSON.parse(read(`src/locales/${l}/courses.json`));
      expect(typeof j.scorecard.key.eagle).toBe('string');
    }
  });

  it('the award: no laurel, kicker first, eagle in gold', () => {
    const src = read('src/features/explore-magazine/RoundOfTheWeekAward.tsx');
    expect(src).not.toMatch(/function Laurel|<Laurel|data-featured-laurel/);
    expect(src).toContain("case 'eagle': return { ...box, width: 20, height: 20, border: '1.5px solid var(--score-mark-eagle)'");
  });
});
