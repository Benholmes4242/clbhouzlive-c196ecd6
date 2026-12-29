/** Brief 274: the Europe Top 100 map with soft edges - wider land that fades into the page, so the outline never ends on a straight line. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { EUROPE_VIEW, projectEuropePoint } from '@/features/top100-collection/collectionRules';

const svg = readFileSync('public/maps/top100-europe.svg', 'utf8');
const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
const page = readFileSync('src/features/top100-collection/Top100CollectionPage.tsx', 'utf8');

describe('Brief 274 Europe map', () => {
  it('T1 the outline is 100 x 77.8 and fades through a radial mask over the whole drawing', () => {
    expect(EUROPE_VIEW).toEqual({ width: 100, height: 77.8 });
    expect(svg).toContain('viewBox="0 0 100.0 77.8"');
    expect(svg).toContain('<radialGradient id="f" cx="50%" cy="48%" r="56%"><stop offset="48%" stop-color="#fff"/><stop offset="100%" stop-color="#000"/></radialGradient>');
    expect(svg).toContain('<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="77.8">');
    expect(svg).toContain('<g mask="url(#m)"><path d="M');
    expect((svg.match(/<path /g) ?? []).length).toBe(1);
    expect(svg).toContain('fill="rgba(29,37,51,0.07)" stroke="rgba(29,37,51,0.32)" stroke-width="0.26"');
    expect(svg.length).toBeLessThan(90000);
  });
  it('T2 projection: 32°W to 62°E, 73°N down, the cos 52° stretch', () => {
    const at = (lat: number, lng: number) => projectEuropePoint(lat, lng)!;
    expect(at(73, -32)).toEqual({ x: 0, y: 0 });
    expect(at(28, 62).x).toBeCloseTo(100); expect(at(28, 62).y).toBeCloseTo(77.76, 1);
    const belek = at(36.86, 31.05); expect(belek.x).toBeCloseTo(67.07); expect(belek.y).toBeCloseTo(62.45);
    for (const [lat, lng] of [[64.13, -21.9], [38.72, -9.14], [59.33, 18.07], [36.86, 31.05]]) {
      const p = at(lat, lng); expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(100); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(77.8);
    }
    expect(projectEuropePoint(null, 1)).toBeNull(); expect(projectEuropePoint(1, null)).toBeNull();
  });
  it('T3 page: the map runs to the screen edge, the svg and image match the outline, the skeleton keeps the shape', () => {
    expect(css).toContain('.tp100-map-europe{height:auto;margin-right:-20px}');
    expect(css).toContain('.tp100-map.tp100-map-europe svg{width:100%;height:auto;aspect-ratio:100/77.8}');
    expect(css).not.toContain('aspect-ratio:100/83.6');
    expect(page).toContain('europe ? "0 0 100 77.8"'); expect(page).toContain('world ? 120 : europe ? 77.8 : 91');
    expect(page).toContain('style={europe ? { width: 220, height: 171 } : undefined}');
    expect(page).not.toContain('83.6');
  });
});
