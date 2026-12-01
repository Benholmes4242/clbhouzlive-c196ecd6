import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { TheArgumentSection } from '../TheArgumentSection';
import type { ArgumentRow } from '../theArgument';

const row = (over: Partial<ArgumentRow>): ArgumentRow => ({
  id: 'c1',
  name: 'Course One',
  imageUrl: null,
  publishedRank: 1,
  rating: 8,
  ratingCount: 5,
  memberRank: 1,
  listRank: 1,
  divergence: 1,
  ...over,
});

const renderSection = (props: Partial<React.ComponentProps<typeof TheArgumentSection>> = {}) =>
  render(
    <TheArgumentSection
      rows={[]}
      onOpenCourse={vi.fn()}
      {...props}

    />,
  );

afterEach(cleanup);

describe('TheArgumentSection', () => {
  it('the head prints no sub-line under the headline', () => {
    const { container } = renderSection({ rows: [row({})], listLabel:'GB&I' });
    expect(container.querySelector('.t100b-sub')).toBeNull();
  });


  it('renders nothing when both groups are empty', () => {
    const { container } = renderSection({ rows: [] });
    expect(container.firstChild).toBeNull();
  });

  it('renders no golfers-list link', () => {
    const { container } = renderSection({
      rows: [row({}), row({ id: 'c2', memberRank: 5, listRank: 2, divergence: -3 })],
    });
    expect(container.textContent).not.toContain("See the golfers' list");
  });
});

/* BRIEF_TOP100_MONTHLY_MOVE — the four-week trend line under each arrow. */
describe('TheArgumentSection — monthly move', () => {
  it('an empty baseline renders no trend line (today’s output)', () => {
    renderSection({ rows: [row({ memberRank: 2, listRank: 11, divergence: 9 })], baseline: new Map() });
    expect(screen.queryByText(/this month/)).toBeNull();
    expect(screen.queryByText('No change')).toBeNull();
  });

  it('no baseline prop at all renders no trend line', () => {
    renderSection({ rows: [row({})] });
    expect(screen.queryByText(/this month/)).toBeNull();
    expect(screen.queryByText('No change')).toBeNull();
  });

  it('a course missing from the baseline shows nothing', () => {
    renderSection({ rows: [row({ id: 'c1', memberRank: 2, listRank: 11, divergence: 9 })], baseline: new Map([['other', 5]]) });
    expect(screen.queryByText(/this month/)).toBeNull();
    expect(screen.queryByText('No change')).toBeNull();
  });

});
