/**
 * RateCoursePageSkeleton (Brief 130 §2.6, group 2 Loading)
 * Mirrors the review wizard's step 1: a 300 hero bone with the masthead bones
 * at its foot, the heading bones, the words card shape, five 56 face bones,
 * the fixed footer with an empty quiet button, and the close island.
 * Bones only grow outwards from where content lands.
 * Used as BOTH the route Suspense fallback and the in-component data hold
 * so chunk-load and data-load read as one continuous state.
 */

import React from 'react';
import { MEMBER_CELL } from '@/lib/tokens/surfaces';
import { WizardIslands } from '@/features/post-v2/components/WizardIslands';

const TILE = MEMBER_CELL;

function Block({ style }: { style?: React.CSSProperties }) {
  return <div className="clb-shimmer-dark" style={{ backgroundColor: TILE, borderRadius: 6, ...style }} />;
}

export const RateCoursePageSkeleton = () => (
  <div className="pw128 rw130" data-testid="rate-course-skeleton" aria-busy="true" style={{ paddingBottom: 120 }}>
    <WizardIslands name="" folded={false} leading="close" onLeading={() => window.history.back()} canPreview={false} onPreview={() => {}} showPreview={false} />
    <div className="rw-hero" style={{ height: 300, background: '#121216', position: 'relative' }}>
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 14 }}>
        <Block style={{ width: 120, height: 11 }} />
        <Block style={{ width: '72%', height: 30, marginTop: 10, borderRadius: 8 }} />
        <Block style={{ width: 160, height: 13, marginTop: 10 }} />
      </div>
    </div>
    <div className="rw-heading">
      <Block style={{ width: 70, height: 11 }} />
      <Block style={{ width: 190, height: 21, marginTop: 5 }} />
      <Block style={{ width: '80%', height: 13.5, marginTop: 8 }} />
    </div>
    <div className="rw-words-section" style={{ padding: '0 20px' }}><Block style={{ width: 84, height: 11 }} /></div>
    <Block style={{ margin: '12px 16px 0', height: 160, borderRadius: 22 }} />
    <div className="pw-section" style={{ padding: '0 20px' }}><Block style={{ width: 90, height: 11 }} /></div>
    <div style={{ display: 'flex', gap: 14, padding: '14px 20px 0', overflow: 'hidden' }}>
      {Array.from({ length: 5 }, (_, i) => <Block key={i} style={{ width: 56, height: 56, flex: 'none', borderRadius: '34%' }} />)}
    </div>
    <div className="rw-footer" aria-hidden>
      <div className="rw-btn" data-quiet="true" />
    </div>
  </div>
);

export default RateCoursePageSkeleton;
