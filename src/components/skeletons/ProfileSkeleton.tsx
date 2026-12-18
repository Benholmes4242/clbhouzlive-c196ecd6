/** Brief 98 loading silhouette; business profiles keep ProfileSurfaceSkeleton. */
import React from 'react';
import { HERO_CONTENT_TOP, HERO_PHOTO_OVERHANG, HERO_BAND_ATTR } from '@/lib/heroHeights';
import '@/styles/tour-overview-hybrid.css';
import '../profile/overview/profile98.css';

export * from './ProfileSkeletonHelpers';

const Bone = ({ dark = false, style }: { dark?: boolean; style?: React.CSSProperties }) => <span className={`pf98-bone${dark ? ' pf98-bone-dark' : ''}`} style={style} />;

export const ProfileSkeleton = () => (
  <div className="pf98" aria-hidden="true" style={{ minHeight: '100vh', background: 'var(--ov48-canvas)', ['--pf98-hero-top' as string]: HERO_CONTENT_TOP, ['--pf98-hero-overhang' as string]: HERO_PHOTO_OVERHANG }}>
    <section className="pf98-skeleton-hero" {...HERO_BAND_ATTR}>
      <div className="pf98-cover-content">
        <Bone dark style={{ width: '44%', height: 11 }} />
        <div className="pf98-identity">
          <Bone dark style={{ width: 56, height: 56, borderRadius: 18, flex: 'none' }} />
          <div style={{ flex: 1 }}><Bone dark style={{ width: '70%', height: 24 }} /><Bone style={{ width: '46%', height: 12, marginTop: 8 }} /></div>
        </div>
        <div className="ov48-glass pf98-skeleton-glass" />
      </div>
    </section>
    <div className="pf98-actions" style={{ gridTemplateColumns: '1fr 1fr 44px' }}><Bone style={{ height: 44, borderRadius: 14 }} /><Bone style={{ height: 44, borderRadius: 14 }} /><Bone style={{ height: 44, borderRadius: 14 }} /></div>
    <div style={{ margin: '14px 20px 0' }}><Bone style={{ height: 11, width: '96%' }} /><Bone style={{ height: 11, width: '88%', marginTop: 7 }} /><Bone style={{ height: 11, width: '52%', marginTop: 7 }} /></div>
    <div className="ov48-tiles pf98-tiles">{[0, 1, 2].map((i) => <Bone key={i} style={{ height: 78, borderRadius: 18 }} />)}</div>
    <div className="ov48-switcher pf98-skeleton-switcher">{[0, 1, 2, 3, 4].map((i) => <Bone key={i} style={{ margin: 4 }} />)}</div>
    <div style={{ margin: '34px 20px 0' }}><Bone style={{ width: '22%', height: 10 }} /><Bone style={{ width: '70%', height: 20, marginTop: 9 }} /></div>
    <div className="pf98-chart-card" style={{ height: 120 }} />
  </div>
);
