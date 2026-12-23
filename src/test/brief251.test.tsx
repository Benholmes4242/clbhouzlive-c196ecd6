/** Brief 251: the honour medal in liquid glass (M1). The glyphs, sizes,
 *  shape and padlock are unchanged; only the material moved. */
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { HonourMedal } from '@/features/honours/HonourMedal';
import type { HonourTier } from '@/features/honours/honourTypes';

afterEach(cleanup);

const css = readFileSync('src/features/honours/honours.css', 'utf8');
const SIZES = [30, 34, 40, 60, 64, 88, 104] as const;
const TIERS: Array<[HonourTier | null, string]> = [['gold', 'gold'], ['silver', 'silver'], ['bronze', 'bronze'], [null, 'none']];
const CASES = SIZES.flatMap((size) => TIERS.map(([tier, name]) => [size, name, tier] as const));
const medalRules = css.split('\n').filter((l) => /^\.hon-m(edal|text|lock)\b/.test(l));

describe('Brief 251: the medal carries its size and tier for the glass', () => {
  it.each(CASES)('%ipx %s', (size, name, tier) => {
    const { container } = render(<HonourMedal kind="eagles" tier={tier} size={size} />);
    const medal = container.querySelector<HTMLElement>('[data-honour-medal]')!;
    expect(medal.style.getPropertyValue('--lg-h')).toBe(`${size}px`);
    expect(medal.style.width).toBe(`${size}px`);
    expect(medal.style.height).toBe(`${size}px`);
    expect(medal.getAttribute('data-tier')).toBe(name);
  });
});

describe('Brief 251: figures and locked medals', () => {
  it('a medal with text has no inline colour on the figure', () => {
    const { container } = render(<HonourMedal kind="title" tier="gold" size={64} text="2nd" />);
    const t = container.querySelector<HTMLElement>('[data-honour-medal-text]')!;
    expect(t.textContent).toBe('2nd');
    expect(t.style.color).toBe('');
    expect(t.getAttribute('style') ?? '').not.toMatch(/color/);
  });
  it('a locked medal keeps is-locked and the padlock', () => {
    const { container } = render(<HonourMedal kind="eagles" tier="silver" size={34} locked />);
    const medal = container.querySelector<HTMLElement>('[data-honour-medal]')!;
    expect(medal.classList.contains('is-locked')).toBe(true);
    expect(medal.querySelector('.hon-mlock')).not.toBeNull();
  });
  it('a locked text medal keeps is-locked and has no padlock', () => {
    const { container } = render(<HonourMedal kind="title" tier="gold" size={40} locked text="2" />);
    const medal = container.querySelector<HTMLElement>('[data-honour-medal]')!;
    expect(medal.classList.contains('is-locked')).toBe(true);
    expect(medal.querySelector('.hon-mlock')).toBeNull();
  });
  it('an unlocked medal has neither', () => {
    const { container } = render(<HonourMedal kind="eagles" tier="gold" size={60} />);
    const medal = container.querySelector<HTMLElement>('[data-honour-medal]')!;
    expect(medal.classList.contains('is-locked')).toBe(false);
    expect(medal.querySelector('.hon-mlock')).toBeNull();
  });
});

describe('Brief 251: honours.css', () => {
  it('has the three tier rules with their exact tints', () => {
    expect(css).toContain('.hon-medal[data-tier="gold"] { --lg-t:255,204,96; --lg-tx:255,236,190; }');
    expect(css).toContain('.hon-medal[data-tier="silver"] { --lg-t:205,214,226; --lg-tx:240,244,250; }');
    expect(css).toContain('.hon-medal[data-tier="bronze"] { --lg-t:226,140,82; --lg-tx:255,214,184; }');
  });
  it('locked stays at 55% and the padlock bubble at 22px', () => {
    expect(css).toContain('.hon-medal.is-locked { opacity:.55; }');
    expect(css).toMatch(/\.hon-mlock \{[^}]*width:22px; height:22px;/);
    expect(css).toMatch(/\.hon-mlock \{[^}]*right:-5px; bottom:-5px;/);
  });
  it('has no old plate and nothing that moves or changes size', () => {
    expect(css).not.toContain('#26272B');
    expect(css).not.toContain(':active');
    expect(css).not.toContain('scale(');
    expect(css).not.toContain('transition');
    expect(css).not.toContain('animation');
  });
  it('the medal rules use font-weight 700 only', () => {
    expect(medalRules).toHaveLength(13);
    const weights = medalRules.flatMap((l) => [...l.matchAll(/font-weight:\s*([^;}]+)/g)].map((m) => m[1].trim()));
    expect(weights).toEqual(['700']);
  });
});
