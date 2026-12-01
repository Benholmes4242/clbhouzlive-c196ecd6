/**
 * PlayerPageSkeleton — matches the hybrid (.pv9) hero (Brief 71A) + section
 * bones. Canonical shimmer via the base Skeleton (dark variant on the hero band).
 *
 * Eager-imported (used as the Suspense route fallback and as the in-page
 * loading hold) so token values are inlined to keep this off the tourhub
 * chunk.
 */

import { Skeleton } from '@/components/ui/skeleton';
import type { CSSProperties } from 'react';
import { MEMBER_PANEL, PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { HERO_CONTENT_BOTTOM, HERO_CONTENT_TOP } from '@/lib/heroHeights';

const SLATE_50 = PAGE_CANVAS;
const SURFACE = MEMBER_PANEL;
const HAIRLINE_INK_8 = 'rgba(255,255,255,0.10)';
/* Mirrors HeroSection PLAYER_BACKDROP, PlayerCutout mask and --ov48-tile; inlined to stay off the tourhub chunk. */
const PLAYER_BACKDROP = 'linear-gradient(180deg,#59606B 0%,#2A2D33 55%,#0A0A0C 100%)';
const CUTOUT_MASK = 'linear-gradient(90deg, transparent 0%, #000 30%), linear-gradient(180deg, #000 72%, transparent 100%)';
const TILE = '#141418';
/* Measured kicker row with a flag and no college stamp (16.5px); the stamp row is 20px, so loaded names only move down. */
const KICKER_ROW = 16.5;
/* Just under four body lines (13.5 × 1.45 × 4 = 78.3) so sub-pixel rounding never puts tiles below the loaded ones. */
const BODY_H = 77;

function Bone({ w, h, radius = 6, dark = false }: { w: number | string; h: number; radius?: number; dark?: boolean }) {
  return (
    <Skeleton
      variant={dark ? 'dark' : 'light'}
      style={{ width: w, height: h, borderRadius: radius }}
    />
  );
}

export function PlayerPageSkeleton() {
  return (
    <div data-player-skeleton style={{ background: SLATE_50, minHeight: '100vh' }}>
      {/* Brief 71A — hybrid hero bone. Same boxes as HeroSection/HybridPhotoFrame:
          band from y=0 (immersive route, no chrome padding), content from
          HERO_CONTENT_TOP, cutout box at CHROME_CLEARANCE/right -14/240 tall with
          the cutout's mask. Bones are the smallest loaded shape so the page only
          grows downward when data lands: kicker row = flag line, name = 1 line. */}
      <div data-player-skeleton-band style={{ position: 'relative', overflow: 'hidden', background: PLAYER_BACKDROP, paddingTop: HERO_CONTENT_TOP, paddingBottom: HERO_CONTENT_BOTTOM }}>
        <div data-player-skeleton-cutout style={{ position: 'absolute', top: CHROME_CLEARANCE, right: -14, height: 240, width: 180, WebkitMaskImage: CUTOUT_MASK, maskImage: CUTOUT_MASK, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' } as CSSProperties}>
          <Skeleton variant="dark" style={{ width: '100%', height: '100%', borderRadius: 0 }} />
        </div>
        <div style={{ position: 'relative', margin: '0 16px', minWidth: 0 }}>
          <div data-player-skeleton-kicker style={{ height: KICKER_ROW, display: 'flex', alignItems: 'center' }}><Bone w={150} h={10} dark /></div>
          <div data-player-skeleton-name style={{ marginTop: 8, maxWidth: 200, height: 30 * 1.02, display: 'flex', alignItems: 'center' }}>
            <Bone w={170} h={24} dark />
          </div>
          {/* Brief 71A ruling: one-line name and BODY_H sized to the shortest loaded
              case (John Parry: body 255, tiles 363.2, section 481.5) so every
              later element only moves down when data lands. */}
          <div data-player-skeleton-body style={{ marginTop: 6, maxWidth: 260, height: BODY_H, display: 'flex', flexDirection: 'column', justifyContent: 'space-around' }}>
            <Bone w={250} h={11} dark />
            <Bone w={240} h={11} dark />
            <Bone w={250} h={11} dark />
            <Bone w={150} h={11} dark />
          </div>
        </div>
      </div>
      <div data-player-skeleton-tiles style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, padding: '16px 16px 0' }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 68, borderRadius: 18, background: TILE }} />)}
      </div>
      {/* Follow pill row (.pv9-act: 14px top + 36px pill). */}
      <div style={{ padding: '14px 16px 0' }}><Bone w={96} h={36} radius={999} /></div>

      {/* Season cards bone — top sits where the first loaded section starts. */}
      <div data-player-skeleton-first-section style={{ padding: '16px 16px 12px' }}>
        <Bone w={90} h={10} />
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 62,
                borderRadius: 12,
                background: SURFACE,
                border: `0.5px solid ${HAIRLINE_INK_8}`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Tournaments bone */}
      <div style={{ padding: '16px 16px 0', background: SURFACE }}>
        <Bone w={110} h={10} />
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 40 }}>
                <Bone w={28} h={18} />
                <div style={{ marginTop: 4 }}>
                  <Bone w={28} h={8} />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <Bone w={'70%'} h={12} />
              </div>
              <Bone w={30} h={14} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
