import React from 'react';
import { NAV_CLEARANCE } from '@/lib/navClearance';

import { NewsTab } from './NewsTab';
import { FONT, TOUR_CANVAS } from '../_shared/tokens';

/** Standalone hybrid Wire index at /tour/news. Unlike the hub's
 * NewsTab, this has no PageRoot: this shell owns its one nav clearance. */
export function WireNewsPage() {
  return (
    <div style={{ background: TOUR_CANVAS, minHeight: '100dvh', fontFamily: FONT, paddingBottom: `var(--bottom-nav-height, ${NAV_CLEARANCE})` }}>
      <NewsTab immersiveHero={false} islands />
    </div>
  );
}

export default WireNewsPage;