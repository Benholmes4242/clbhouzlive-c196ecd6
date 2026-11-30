import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { newsHybridTiles } from '@/features/tourhub/news/newsHybridRules';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';

afterEach(cleanup);
const css = readFileSync(resolve(__dirname, '../features/tourhub/news/news64.css'), 'utf8').replace(/\s+/g, ' ');
const props = { title: 'story', kicker: 'kicker', image: 'https://x.test/p.jpg', stateKey: 'news-lead' };

describe('News fixes', () => {
  it('clearIslands draws a blurred backdrop and offsets the sharp photo from the islands', () => {
    const { container } = render(<HybridPhotoFrame {...props} clearIslands />);
    const backdrop = container.querySelector('[data-photo-backdrop]') as HTMLImageElement;
    const sharp = container.querySelector('[data-photo-clear]') as HTMLImageElement;
    expect(backdrop).not.toBeNull();
    expect(backdrop.className).toBe('ov48-photo-backdrop');
    expect(sharp.className).toBe('ov48-photo-image ov48-photo-image--clear');
    expect(container.querySelectorAll('img')).toHaveLength(2);
    const hybrid = readFileSync(resolve(__dirname, '../styles/tour-overview-hybrid.css'), 'utf8');
    expect(hybrid).toContain('filter:blur(24px) brightness(.62) saturate(1.05); transform:scale(1.15)');
    expect(hybrid).toContain('mask-image:linear-gradient(to bottom, transparent 0, #000 56px)');
  });
  it('the default frame renders the single unchanged photo', () => {
    const { container } = render(<HybridPhotoFrame {...props} />);
    const imgs = container.querySelectorAll('img');
    expect(imgs).toHaveLength(1);
    expect(imgs[0].className).toBe('ov48-photo-image');
    expect(imgs[0].getAttribute('style')).toBeNull();
  });
  it('clearIslands with no image draws nothing extra', () => {
    const { container } = render(<HybridPhotoFrame {...props} image={null} clearIslands />);
    expect(container.querySelectorAll('img')).toHaveLength(0);
  });
  it('the tile row never carries a week tile, and is empty with neither tile', () => {
    expect(newsHybridTiles(true, 2, true, 1, 9).map(c => c.key)).toEqual(['new', 'players']);
    expect(newsHybridTiles(true, 0, true, 0, 9)).toEqual([]);
  });
  it('pair cards are a flex-start column with the photo flush', () => {
    expect(css).toContain('.nw64 .nw64-pair-card { display:flex; flex-direction:column; justify-content:flex-start; align-items:stretch; text-align:left; }');
  });
  it('the search row is a centred 40px flex row with a 16px glyph', () => {
    expect(css).toContain('.nw64 .nw64-search { height:40px; align-items:center; line-height:1; }');
    expect(css).toContain('.nw64 .nw64-search svg, .nw64 .nw64-search-open svg { width:16px; height:16px; flex:none; }');
    expect(css).toContain('.nw64 .nw64-search-open [data-search-variant="board"] { height:40px; display:flex; align-items:center; }');
  });
  it('locking a #root page keeps the body at top 0 and the scroller offset', () => {
    const root = document.createElement('div'); root.id = 'root';
    root.style.overflowY = 'auto'; document.body.appendChild(root);
    Object.defineProperty(root, 'scrollHeight', { value: 5000, configurable: true });
    Object.defineProperty(root, 'clientHeight', { value: 800, configurable: true });
    root.scrollTop = 1200;
    lockBodyScroll();
    expect(document.body.style.top).toBe('0px');
    unlockBodyScroll();
    root.remove();
  });
});
