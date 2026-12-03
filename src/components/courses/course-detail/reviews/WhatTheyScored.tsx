/**
 * Brief 91 — WHAT THEY SCORED. Kicker and title, then the four AGGREGATE
 * category scores (viewer-excluding means) in the shared 2×2 CategoryBarGrid
 * with its opt-in viewerTicks: an amber tick and "You 9.8" only where you scored.
 */
import React from 'react';
import { CategoryBarGrid } from '@/components/shared/CategoryBarGrid';
import { Head86, Section86 } from '../about/lower86Bits';
import type { CategoryScoreValues } from '../CategoryScores';

export type CategoryAggregates = CategoryScoreValues;

export const WhatTheyScored: React.FC<{ aggregates: CategoryAggregates; you?: CategoryAggregates | null }> = ({ aggregates, you }) => {
  if ([aggregates.design, aggregates.condition, aggregates.clubhouse, aggregates.facilities].every((v) => v == null)) return null;
  return (
    <Section86 testId="reviews-cats">
      <Head86 kicker="What they scored" title="Where the score comes from" />
      <div className="cp86-card">
        <CategoryBarGrid viewerTicks items={[
          { key: 'design', label: 'Design', value: aggregates.design ?? null, you: you?.design ?? null },
          { key: 'condition', label: 'Condition', value: aggregates.condition ?? null, you: you?.condition ?? null },
          { key: 'clubhouse', label: 'Clubhouse', value: aggregates.clubhouse ?? null, you: you?.clubhouse ?? null },
          { key: 'facilities', label: 'Facilities', value: aggregates.facilities ?? null, you: you?.facilities ?? null },
        ]} />
      </div>
    </Section86>
  );
};

export default WhatTheyScored;
