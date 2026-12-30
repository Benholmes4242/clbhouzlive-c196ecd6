/** Brief 280: the feed stamp hangs from a small red map pin, with a softer shadow, and the line says the
 *  member's count, never the course's rank (pinned_stamp_mock.html, signed off). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FeedStampLine, FeedStampTile } from '@/components/feed/FeedPostStamp';
import { STAMP_COPY, stampSub, type FeedPostStamp } from '@/components/feed/feedPostStampRules';

afterEach(() => cleanup());

const stamp = (over: Partial<FeedPostStamp> = {}): FeedPostStamp => ({ post_id: 'p1', course_id: 'c1', list_slug: 'gb-i', logo_url: 'https://x.test/c1.webp', ordinal: 22, date: '2026-12-04', rare: false, ...over });
const css = readFileSync(resolve(__dirname, '../components/feed/feedPostStamp.css'), 'utf8');

describe('Brief 280 the line says the member\'s count', () => {
  it('T1 someone else\'s post, your own post, and every list', () => {
    expect(stampSub(stamp())).toBe('Their 22nd GB&I Top 100 course');
    expect(stampSub(stamp(), true)).toBe('Your 22nd GB&I Top 100 course');
    expect(stampSub(stamp({ ordinal: 1, list_slug: 'global' }))).toBe('Their 1st Global Top 100 course');
    expect(stampSub(stamp({ ordinal: 3, list_slug: 'europe' }))).toBe('Their 3rd Europe Top 100 course');
    expect(stampSub(stamp({ ordinal: 11, list_slug: 'usa' }))).toBe('Their 11th USA Top 100 course');
  });
  it('T2 rarity is the passport\'s alone: a rare course reads the same on the feed, with no band on the tile', () => {
    expect(stampSub(stamp({ rare: true }))).toBe('Their 22nd GB&I Top 100 course');
    expect(stampSub(stamp({ rare: true }), true)).toBe('Your 22nd GB&I Top 100 course');
    const { container } = render(<MemoryRouter><FeedStampTile stamp={stamp({ rare: true })} own={false} authorId="u9" phase="still" /></MemoryRouter>);
    expect(container.textContent).toBe('DEC 2026');
    expect(container.querySelector('[data-feed-stamp-rare], .fs277-rare')).toBeNull();
    expect(css).not.toContain('fs277-rare');
  });
  it('T3 the line on the card and its spoken label use it', () => {
    const { container } = render(<MemoryRouter><FeedStampLine stamp={stamp()} own={false} authorId="u9" displayName="Danny Holmes" phase="still" /></MemoryRouter>);
    expect(container.querySelector('[data-feed-stamp-line]')!.textContent).toBe('Danny earned a stampTheir 22nd GB&I Top 100 coursePassport ›');
    expect(container.querySelector('[data-feed-stamp-line] button')!.getAttribute('aria-label')).toContain('Their 22nd GB&I Top 100 course');
    expect(STAMP_COPY.line('Your', '2nd', 'USA')).toBe('Your 2nd USA Top 100 course');
  });
});

describe('Brief 280 the pin', () => {
  it('T4 the tile carries one red map pin, hidden from screen readers; the line has none', () => {
    const { container } = render(<MemoryRouter>
      <FeedStampTile stamp={stamp()} own={false} authorId="u9" phase="still" />
      <FeedStampTile stamp={stamp({ post_id: 'p2' })} own={false} authorId="u9" phase="still" />
      <FeedStampLine stamp={stamp()} own={false} authorId="u9" displayName="Danny" phase="still" />
    </MemoryRouter>);
    const pins = container.querySelectorAll('[data-feed-stamp-tile] .fs277-tile [data-feed-stamp-pin]');
    expect(pins.length).toBe(2);
    expect(pins[0].getAttribute('aria-hidden')).toBe('true');
    expect(pins[0].innerHTML).toContain('#E0322A');
    expect(container.querySelector('[data-feed-stamp-line] [data-feed-stamp-pin]')).toBeNull();
    const ids = Array.from(container.querySelectorAll('[data-feed-stamp-pin] radialGradient')).map(g => g.id);
    expect(new Set(ids).size).toBe(2);
    expect(container.querySelector('.fs277-ink')).toBeNull();
  });
  it('T5 the tile hangs from the pin: tipped 4deg about its centre, with the softer shadow', () => {
    expect(css).toContain('.fs277-tile-btn { width: 100%; height: 100%; transform: rotate(4deg); transform-origin: 11px 11px; }');
    expect(css).toContain('.fs280-pin { position: absolute; left: 3.2px; top: 3.2px; width: 18px; height: 18px; z-index: 1; pointer-events: none; overflow: visible; }');
    expect(css).toContain('box-shadow: 2px 6px 14px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.18), inset 0 0 0 1px rgba(29, 37, 51, 0.08);');
    expect(css).not.toContain('0 6px 18px rgba(0, 0, 0, 0.35)');
  });
  it('T6 it swings onto the pin once and settles at 4deg; the press and its ink ring are gone; reduced motion is still', () => {
    expect(css).toContain('.fs277-tile-btn.fs277-go { animation: fs280-swing 1.1s cubic-bezier(0.3, 0.7, 0.3, 1) both; }');
    expect(css).toMatch(/@keyframes fs280-swing \{[\s\S]*100% \{ opacity: 1; transform: rotate\(4deg\); \}/);
    expect(css).not.toMatch(/fs277-press|fs277-ink/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*\.fs277-tile-btn\.fs277-go, \.fs277-line-btn\.fs277-go \{ animation: none; \}/);
    expect(css).not.toMatch(/scale\(/);
  });
});
