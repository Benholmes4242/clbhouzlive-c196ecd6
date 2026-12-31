/** Brief 280: the line says the member's count, never the course's rank, and rarity stays in the passport.
 *  (Brief 282 took the pin and the swing out again; their tests went with them.) */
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
    const { container } = render(<MemoryRouter><FeedStampTile stamp={stamp({ rare: true })} own={false} authorId="u9" /></MemoryRouter>);
    expect(container.textContent).toBe('DEC 2026');
    expect(container.querySelector('[data-feed-stamp-rare], .fs277-rare')).toBeNull();
    expect(css).not.toContain('fs277-rare');
  });
  it('T3 the line on the card and its spoken label use it', () => {
    const { container } = render(<MemoryRouter><FeedStampLine stamp={stamp()} own={false} authorId="u9" displayName="Danny Holmes" /></MemoryRouter>);
    expect(container.querySelector('[data-feed-stamp-line]')!.textContent).toBe('Danny earned a stampTheir 22nd GB&I Top 100 coursePassport ›');
    expect(container.querySelector('[data-feed-stamp-line] button')!.getAttribute('aria-label')).toContain('Their 22nd GB&I Top 100 course');
    expect(STAMP_COPY.line('Your', '2nd', 'USA')).toBe('Your 2nd USA Top 100 course');
  });
});
