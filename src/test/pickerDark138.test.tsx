import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { PlayGlyph } from '@/features/post-v2/components/SlideThumb';

vi.mock('@/hooks/useCourseTop100Standing', () => ({ useCourseTop100Standing: () => ({ data: null }) }));

const css = readFileSync('src/features/composer-flow/post-review-picker.css', 'utf8');
const wiz = readFileSync('src/styles/post-wizard128.css', 'utf8');

describe('Brief 138 darker picker tiles', () => {
  it('tiles state uses the .80 backdrop and .05 / .12 tiles', () => {
    expect(css).toContain('backdrop-filter:blur(26px) saturate(1.3);background:rgba(10,10,12,.80)}');
    expect(css).toContain('.prp-blur{background:rgba(10,10,12,calc(.80 * var(--prp-k)))');
    expect(css).toMatch(/\.prp-tile\{[^}]*background:rgba\(255,255,255,\.05\)[^}]*border:1px solid rgba\(255,255,255,\.12\)/);
  });
  it('expanding does not change the backdrop, tile background or border', () => {
    expect(css).not.toMatch(/\n\s*\.prp\[data-view=search\] \.prp-blur\{background/);
    const rule = css.match(/\.prp\[data-view=search\] \.prp-tile\[data-tile=review\]\{([^}]*)\}/)?.[1] ?? '';
    expect(rule).toBe('overflow:hidden;cursor:default');
    const tileTransition = css.match(/\.prp-tile\{transition:([^}]*)\}/)?.[1] ?? '';
    expect(tileTransition).not.toMatch(/background-color|border-color/);
  });
});

describe('Brief 138 round play icon', () => {
  it('PlayGlyph circle has flex none and equal width and height', () => {
    const { container } = render(<div style={{ width: 0, height: 0 }}><PlayGlyph size={44} /></div>);
    const circle = container.querySelector('span > span') as HTMLElement;
    expect(circle.style.flex).toMatch(/^none|^0 0 auto/);
    expect(circle.style.width).toBe('44px');
    expect(circle.style.height).toBe('44px');
    expect(circle.style.minWidth).toBe('44px');
  });
  it('.pw-hero-play is 44 by 44', () => {
    const rule = wiz.match(/\.pw-hero-play\{([^}]*)\}/)?.[1] ?? '';
    expect(rule).toContain('width:44px');
    expect(rule).toContain('height:44px');
  });
});

describe('Brief 138 photo layer morph', () => {
  const src = readFileSync('src/features/review-v2/components/ReviewCourseHero.tsx', 'utf8');
  it('names the layer holding photo and PhotoBandFade, never the img; masthead named', () => {
    const layer = src.slice(src.indexOf('className="rv2-photo-layer"'), src.indexOf('{children}'));
    expect(layer).toContain("viewTransitionName: 'review-course-photo'");
    expect(layer).toContain('<img');
    expect(layer).toContain('<PhotoBandFade');
    const img = layer.slice(layer.indexOf('<img'), layer.indexOf('/>', layer.indexOf('<img')));
    expect(img).not.toContain('viewTransitionName');
    expect(src.indexOf("viewTransitionName: 'review-course-masthead'")).toBeGreaterThan(src.indexOf('{children}'));
  });
  it('both names are only applied while morphing', () => {
    expect(src).toContain("...(morph ? { viewTransitionName: 'review-course-photo' } : null)");
    expect(src).toContain("...(morph ? { viewTransitionName: 'review-course-masthead' } : null)");
    expect(src.match(/viewTransitionName/g)?.length).toBe(2);
  });
});
