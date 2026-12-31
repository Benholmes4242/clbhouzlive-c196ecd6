/** Brief 282: the feed stamp has no pin and no entry motion; it simply sits on the photo, tipped -6deg with a soft shadow. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FeedStampLine, FeedStampTile } from '@/components/feed/FeedPostStamp';
import * as rules from '@/components/feed/feedPostStampRules';
import type { FeedPostStamp } from '@/components/feed/feedPostStampRules';

afterEach(() => cleanup());

const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const css = read('components/feed/feedPostStamp.css');
const stamp: FeedPostStamp = { post_id: 'p1', course_id: 'c1', list_slug: 'gb-i', logo_url: 'https://x.test/c1.webp', ordinal: 22, date: '2026-12-04', rare: false };

describe('Brief 282 a still stamp', () => {
  it('T1 the tile and the line render without a pin or a motion phase', () => {
    const { container } = render(<MemoryRouter>
      <FeedStampTile stamp={stamp} own={false} authorId="u9" />
      <FeedStampLine stamp={stamp} own={false} authorId="u9" displayName="Danny Holmes" />
    </MemoryRouter>);
    expect(container.querySelector('[data-feed-stamp-tile] button')!.className).toBe('fs277-tile-btn');
    expect(container.querySelector('[data-feed-stamp-line] button')!.className).toBe('fs277-line-btn');
    expect(container.querySelector('[data-feed-stamp-pin], svg.fs280-pin, [data-stamp-phase]')).toBeNull();
    expect(container.querySelector('[data-feed-stamp-tile]')!.textContent).toBe('DEC 2026');
  });
  it('T2 tipped -6deg with the soft centred shadow; no pin styles', () => {
    expect(css).toContain('.fs277-tile-btn { width: 100%; height: 100%; transform: rotate(-6deg); }');
    expect(css).toContain('box-shadow: 0 6px 14px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.18), inset 0 0 0 1px rgba(29, 37, 51, 0.08);');
    expect(css).not.toMatch(/fs280|transform-origin/);
  });
  it('T3 no entry motion of any kind: no animation, no keyframes, no waiting opacity', () => {
    expect(css).not.toMatch(/animation|@keyframes|\.fs277-(tile|line)-btn\.fs277-|fs277-wait|fs277-still|opacity: 0/);
    expect(css).not.toMatch(/prefers-reduced-motion/);
  });
  it('T4 the press-once machinery is gone from the component, the card and the rules', () => {
    const component = read('components/feed/FeedPostStamp.tsx');
    expect(component).not.toMatch(/useStampPress|IntersectionObserver|StampPin|StampPhase/);
    expect(read('components/feed/ReviewPostCard.tsx')).not.toMatch(/useStampPress|stampPhase|observeStamp/);
    expect(Object.keys(rules)).not.toEqual(expect.arrayContaining(['stampPressed']));
    expect(['stampPressed', 'markStampPressed', 'resetStampPressedForTests'].filter(k => k in rules)).toEqual([]);
  });
});
