/** Brief 279: logos on the Complete sheet, the round strip in the scorecard's colours, and a Played with panel
 *  that shows everyone. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CollectionLogo } from '@/features/top100-collection/CollectionLogo';
import { NationCompleteSheet } from '@/features/top100-collection/CollectionExtras';
import type { CollectionCourse } from '@/features/top100-collection/collectionRules';
import { FeedRoundRow, barStyle } from '@/components/feed/PostGolfContext';
import { PLAYED_WITH_PANEL_MAX, PLAYED_WITH_VIEWER_MAX, PlayedWithPanel, PlayedWithViewerChip, type PlayedWithPerson } from '@/components/feed/PostGolfTags';
import { SC_FILL_BIRDIE_DK, SC_FILL_BOGEY_DK, SC_FILL_DOUBLE_DK, SC_FILL_DOUBLE_GROUND_DK, SC_FILL_GOLD, SC_FILL_TRIPLE_DK } from '@/features/courses/components/holes/_constants';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function sized(img: HTMLImageElement, w: number, h: number, complete = true) {
  Object.defineProperty(img, 'naturalWidth', { configurable: true, get: () => w });
  Object.defineProperty(img, 'naturalHeight', { configurable: true, get: () => h });
  Object.defineProperty(img, 'complete', { configurable: true, get: () => complete });
}
const logoImg = (root: ParentNode = document) => root.querySelector('img.tp100-logo-image') as HTMLImageElement;

describe('Brief 279 logos (the Complete sheet)', () => {
  it('T1 a logo measured on load stays shown through re-renders of the same logo', () => {
    const { rerender, container } = render(<CollectionLogo src="https://x.test/a.webp" shortName="A" size={84} />);
    const img = logoImg(container);
    expect(img.style.visibility).toBe('hidden');
    sized(img, 200, 100);
    fireEvent.load(img);
    expect(logoImg(container).style.visibility).toBe('visible');
    expect(logoImg(container).style.width).not.toBe('0px');
    rerender(<CollectionLogo src="https://x.test/a.webp" shortName="A" size={84} />);
    expect(logoImg(container).style.visibility).toBe('visible');
  });

  it('T2 a cached logo, already complete when it mounts, shows without waiting for a load event', () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const w = vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(300);
    const h = vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(150);
    const { container } = render(<CollectionLogo src="https://x.test/cached.webp" shortName="Cached" size={84} />);
    expect(logoImg(container).style.visibility).toBe('visible');
    complete.mockRestore(); w.mockRestore(); h.mockRestore();
  });

  it('T3 a new logo hides until it is measured; a failed one falls back to the name', () => {
    const { rerender, container } = render(<CollectionLogo src="https://x.test/a.webp" shortName="Alpha Links" size={84} />);
    sized(logoImg(container), 200, 100);
    fireEvent.load(logoImg(container));
    rerender(<CollectionLogo src="https://x.test/b.webp" shortName="Beta Links" size={84} />);
    sized(logoImg(container), 0, 0, false);
    expect(logoImg(container).style.visibility).toBe('hidden');
    fireEvent.error(logoImg(container));
    expect(container.querySelector('.tp100-logo-fallback')!.textContent).toBe('BETA LINKS');
  });

  it('T4 the Complete sheet shows every course logo once loaded', () => {
    const course = (id: string, name: string, rank: number): CollectionCourse => ({ course_id: id, rank, name, short_name: name, logo_url: `https://x.test/${id}.webp`, lat: null, lng: null, nation: 'Northern Ireland', collected: true, date: '2026-12-01', how: 'played' });
    render(<MemoryRouter><NationCompleteSheet nation={{ nation: 'Northern Ireland', total: 2, collected: 2 }} courses={[course('rcd', 'Royal County Down', 4), course('rp', 'Royal Portrush', 9)]} listName="Worldwide Top 100" onClose={() => {}} /></MemoryRouter>);
    const imgs = Array.from(document.querySelectorAll('.tx-complete-logo img.tp100-logo-image')) as HTMLImageElement[];
    expect(imgs.map(i => i.getAttribute('src'))).toEqual(['https://x.test/rcd.webp', 'https://x.test/rp.webp']);
    for (const i of imgs) { sized(i, 240, 120); fireEvent.load(i); }
    const after = Array.from(document.querySelectorAll('.tx-complete-logo img.tp100-logo-image')) as HTMLImageElement[];
    expect(after.every(i => i.style.visibility === 'visible')).toBe(true);
  });

  it('T5 no logo effect can undo a measurement any more', () => {
    const src = readFileSync(resolve(__dirname, '../features/top100-collection/CollectionLogo.tsx'), 'utf8');
    expect(src).not.toMatch(/useEffect/);
    expect(src).toContain('measured.src === (src ?? \'\')');
  });
});

describe('Brief 279 the round strip speaks the scorecard', () => {
  it('T6 every outcome takes its scorecard colour', () => {
    expect(barStyle(-3)).toEqual({ background: SC_FILL_GOLD });
    expect(barStyle(-2)).toEqual({ background: SC_FILL_GOLD });
    expect(barStyle(-1)).toEqual({ background: SC_FILL_BIRDIE_DK });
    expect(barStyle(0)).toEqual({ background: 'rgba(255,255,255,0.22)' });
    expect(barStyle(1)).toEqual({ background: 'transparent', boxShadow: `inset 0 0 0 1px ${SC_FILL_BOGEY_DK}` });
    // Brief 290 — the bright marks: a bright blue edge over a 22% / 45% ground.
    expect(barStyle(2)).toEqual({ background: SC_FILL_DOUBLE_GROUND_DK, boxShadow: `inset 0 0 0 1px ${SC_FILL_DOUBLE_DK}` });
    expect(barStyle(3)).toEqual({ background: SC_FILL_TRIPLE_DK, boxShadow: `inset 0 0 0 1px ${SC_FILL_DOUBLE_DK}` });
    expect(barStyle(5)).toEqual({ background: SC_FILL_TRIPLE_DK, boxShadow: `inset 0 0 0 1px ${SC_FILL_DOUBLE_DK}` });
    expect(barStyle(null)).toEqual({ background: 'rgba(255,255,255,0.08)' });
  });

  it('T7 the feed card strip draws them', () => {
    const strokes = [2, 3, 4, 5, 6, 7, null, 4, 4]; // eagle, birdie, par, bogey, double, triple, unplayed
    const shape = { holes: strokes.map((s, i) => ({ holeNo: i + 1, par: 4, strokes: s })) } as never;
    render(<FeedRoundRow gross={39} toPar={3} shape={shape} roundHoles={9} activeHole={null} onOpen={() => {}} />);
    const bars = Array.from(screen.getByTestId('post-round-strip').children) as HTMLElement[];
    const norm = (c: string) => { const d = document.createElement('i'); d.style.background = c; return d.style.background; };
    expect(bars[0].style.background).toBe(norm(SC_FILL_GOLD));
    expect(bars[1].style.background).toBe(norm(SC_FILL_BIRDIE_DK));
    expect(bars[2].style.background).toBe(norm('rgba(255,255,255,0.22)'));
    expect(bars[3].style.background).toBe('transparent');
    expect(bars[3].style.boxShadow).toContain('inset');
    expect(bars[4].style.background).toBe(norm(SC_FILL_DOUBLE_GROUND_DK));
    expect(bars[5].style.background).toBe(norm(SC_FILL_TRIPLE_DK));
    expect(bars[6].style.background).toBe(norm('rgba(255,255,255,0.08)'));
  });
});

describe('Brief 279 Played with shows everyone', () => {
  const people: PlayedWithPerson[] = Array.from({ length: 8 }, (_, i) => ({ userId: `u${i}`, name: `Player ${i + 1}`, username: `p${i + 1}` }));

  it('T8 all eight rows, a panel that grows up the photo, and a list that only scrolls past that', () => {
    render(<PlayedWithPanel people={people} onClose={() => {}} onOpenProfile={() => {}} offset="media" />);
    const panel = screen.getByTestId('played-with-panel');
    expect(panel.querySelectorAll('[data-played-with-row]').length).toBe(8);
    expect(PLAYED_WITH_PANEL_MAX).toBe('calc(100% - 56px)');
    expect(panel.style.maxHeight).toBe('calc(100% - 56px)');
    expect(panel.style.display).toBe('flex');
    const list = panel.querySelector('[data-played-with-list]') as HTMLElement;
    expect(list.style.maxHeight).toBe('');
    expect(list.style.overflowY).toBe('auto');
    expect(['0', '0px']).toContain(list.style.minHeight);
  });

  it('T9 the full-screen viewer\'s panel, opening above its chip, is capped by the screen instead', () => {
    render(<PlayedWithViewerChip people={people} onOpenProfile={() => {}} />);
    act(() => { fireEvent.click(screen.getByTestId('played-with-chip')); });
    expect(PLAYED_WITH_VIEWER_MAX).toBe('60vh');
    expect(screen.getByTestId('played-with-panel').style.maxHeight).toBe('60vh');
    expect(screen.getAllByRole('listitem').length).toBe(8);
  });

  it('T10 a Top 100 stamp on the photo steps aside while the panel is open', () => {
    const css = readFileSync(resolve(__dirname, '../components/feed/feedPostStamp.css'), 'utf8');
    expect(css).toContain("[data-review-media]:has([data-testid='played-with-panel']) .fs277-tile-wrap { visibility: hidden; }");
  });
});
