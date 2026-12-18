/**
 * TournamentPageSkeleton — Suspense fallback for /tourhub/tournament/:id AND
 * the in-page meta-loading hold (imported by TournamentPage). Hero bone uses
 * the exact HERO_MIN_H formula from tournament-v2 HeroSection so the swap is
 * jump-free.
 */
import { Skeleton } from '@/components/ui/skeleton';
import { TOUR_HERO_BAND_H } from '@/features/tourhub/_shared/tokens';
import { MEMBER_PANEL, PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { HERO_PHOTO_HEIGHT, HERO_CONTENT_TOP, HERO_PHOTO_OVERHANG, HERO_NEXT_SECTION, HERO_BAND_ATTR } from '@/lib/heroHeights';

const SLATE_50 = PAGE_CANVAS;
const HAIRLINE_INK_8 = 'rgba(255,255,255,0.10)';

/** Brief 57: the live hybrid page's geometry — photo with glass card, tiles,
 * board card, mover tiles, chart card, picks rail, tee card, course card and
 * moments rail. Other phases keep the original bones. */
const CARD = { margin: '0 16px', borderRadius: 22, border: `1px solid ${HAIRLINE_INK_8}`, background: 'rgba(255,255,255,0.03)' } as const;
function Head() {
  return <div style={{ padding: '28px 20px 12px' }}><Skeleton style={{ width: 90, height: 10, borderRadius: 4 }} /><Skeleton style={{ width: '60%', height: 20, borderRadius: 6, marginTop: 8 }} /></div>;
}
function LiveSkeleton() {
  return (
    <div data-tournament-skeleton="live" style={{ background: SLATE_50, minHeight: '100dvh' }}>
      {/* Brief 217: the band keeps its height; the text starts on the shared
          island-anchored line and the tiles sit over the band's lower edge. */}
      <div data-tournament-skeleton-band {...HERO_BAND_ATTR} style={{ height: HERO_PHOTO_HEIGHT, background: MEMBER_PANEL, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', padding: '0 16px', paddingTop: HERO_CONTENT_TOP, marginBottom: `calc(-1 * ${HERO_PHOTO_OVERHANG})`, gap: 8 }}>
        <Skeleton variant="dark" style={{ width: 150, height: 10, borderRadius: 4 }} />
        <Skeleton variant="dark" style={{ width: '75%', height: 28, borderRadius: 6 }} />
        <Skeleton variant="dark" style={{ width: 180, height: 12, borderRadius: 4 }} />
        <Skeleton variant="dark" style={{ width: '100%', height: 76, borderRadius: 20, marginTop: 6 }} />
      </div>
      <div style={{ ...HERO_NEXT_SECTION, display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 8, padding: '16px 16px 0' }}>{[0, 1, 2].map(i => <Skeleton key={i} style={{ height: 64, borderRadius: 18 }} />)}</div>
      <Head /><div style={{ ...CARD, padding: '4px 14px' }}>{Array.from({ length: 6 }, (_, i) => <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '11px 0' }}><Skeleton style={{ width: 22, height: 12, borderRadius: 4 }} /><Skeleton style={{ flex: 1, height: 12, borderRadius: 4 }} /><Skeleton style={{ width: 34, height: 12, borderRadius: 4 }} /></div>)}</div>
      <Head /><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8, padding: '0 16px' }}>{[0, 1, 2].map(i => <Skeleton key={i} style={{ height: 84, borderRadius: 18 }} />)}</div>
      <Head /><div style={{ ...CARD, height: 280 }} />
      <Head /><div style={{ display: 'flex', gap: 10, padding: '0 16px', overflow: 'hidden' }}>{[0, 1, 2].map(i => <Skeleton key={i} style={{ flex: 'none', width: 140, height: 150, borderRadius: 18 }} />)}</div>
      <Head /><div style={{ ...CARD, height: 200 }} />
      <Head /><div style={{ ...CARD, height: 230 }} />
      <Head /><div style={{ display: 'flex', gap: 10, padding: '0 16px', overflow: 'hidden' }}>{[0, 1, 2].map(i => <Skeleton key={i} style={{ flex: 'none', width: 150, height: 190, borderRadius: 18 }} />)}</div>
    </div>
  );
}

export const TournamentPageSkeleton = ({ live = false }: { live?: boolean } = {}) => {
  if (live) return <LiveSkeleton />;
  return (
    <div style={{ background: SLATE_50, minHeight: '100dvh' }}>
      {/* Hero bone — dark hold at the real hero height; Brief 217: the text
          starts on the shared island-anchored line, like the real masthead. */}
      <div
        {...HERO_BAND_ATTR}
        style={{
          minHeight: TOUR_HERO_BAND_H,
          background: MEMBER_PANEL,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          padding: '0 16px',
          paddingTop: HERO_CONTENT_TOP,
          marginBottom: `calc(-1 * ${HERO_PHOTO_OVERHANG})`,
          gap: 10,
        }}
      >
        <Skeleton variant="dark" style={{ width: 90, height: 10, borderRadius: 4 }} />
        <Skeleton variant="dark" style={{ width: '70%', height: 26, borderRadius: 6 }} />
        <Skeleton variant="dark" style={{ width: 140, height: 12, borderRadius: 4 }} />
      </div>

      {/* Body bones — eyebrow + four board-ish rows */}
      <div style={{ ...HERO_NEXT_SECTION, padding: 16 }}>
        <Skeleton style={{ width: 90, height: 10, borderRadius: 4, marginBottom: 10 }} />
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 0',
              borderBottom: `0.5px solid ${HAIRLINE_INK_8}`,
            }}
          >
            <Skeleton style={{ width: 28, height: 12, borderRadius: 4 }} />
            <Skeleton style={{ flex: 1, height: 12, borderRadius: 4 }} />
            <Skeleton style={{ width: 40, height: 12, borderRadius: 4 }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TournamentPageSkeleton;
