/**
 * TourIsland — the Tour hub's left island content (BRIEF_TOUR_ISLAND §1,
 * tour-island-signed-off.html). ONE control: the tour you are viewing plus
 * one line of context, opening TourGlance. Replaces TourIslandLeft's
 * burger + picker pair; Profile/Settings/Sign out live in the account tile.
 *
 * The glass capsule comes from ChromeIsland's LeftCapsule; this component
 * carries data-island-flush so the capsule adds no padding of its own and the
 * signed-off padding (0 16px 0 8px) is the whole story. Height 46 = ISLAND_H.
 *
 * Back mode: sub-pages that show a back chevron keep it as a separate leading
 * control in place of the chip, with the same behaviour; the label still
 * opens the tile.
 */
import { useEffectiveRounds } from '@/features/tourhub/hooks/useEffectiveRound';
import React from 'react';
import { UNSAFE_LocationContext } from 'react-router-dom';
import { resolveChrome } from '@/features/chrome-v2/registry';
import { useIslandsCondensed } from '@/features/chrome-v2/useIslandsCondensed';
import { ChevronLeft } from 'lucide-react';
import { getTourLogo } from '../utils/tourLogos';
import { TourIcon, TourLiveDot } from './tourIslandIcons';
import { islandDescriptor, type IslandDescriptor } from './tourIslandRules';
import { useTourPickerRows } from '../hooks/useTourPickerRows';
import { useThisWeekCount } from '../schedule-v2/useThisWeekCount';
import { useActiveMensMajor } from '../hooks/useActiveMensMajor';
import { useLiveTournaments } from '../hooks/useLiveTournaments';
import { useTourSelection } from '../context/TourSelectionContext';
import { TOUR_LIVE_GREEN } from '../_shared/tokens';
import { MEMBER_CELL } from '@/lib/tokens/surfaces';
import { settled } from '@/components/courses/browse/PageLoadGate';

const INK = '#F8FAFC';
const DIM = 'rgba(248,250,252,0.42)';
const GREEN = TOUR_LIVE_GREEN;

/**
 * What the island shows for the current tab and tour in view. Shared by the
 * ChromeIsland slot (TourHubChromeBridge) and the sub-tab header control, so
 * both surfaces of the same page never disagree.
 */
export function useTourIslandDescriptor(activeTab: string): IslandDescriptor {
  const { rows, ready: rowsReady } = useTourPickerRows();
  const { selectedTourSlug, viewingTourSlug, appliedTourSlug } = useTourSelection();
  const activeMajor = useActiveMensMajor();
  const liveQuery = useLiveTournaments();
  const { data: liveTournaments } = liveQuery;
  const liveRows = Array.isArray(liveTournaments)
    ? liveTournaments.filter((tt) => (tt.status || '').toLowerCase() === 'inprogress')
    : [];
  const liveRoundById = useEffectiveRounds(liveRows.map((tt) => ({ id: tt.id, currentRound: tt.currentRound, live: true })));
  const activeTourSlug = appliedTourSlug ?? selectedTourSlug ?? viewingTourSlug ?? 'all';
  // Brief 66 §5: one shared "this week" count. All tours on every tab; a single
  // tour only on the Schedule (other tabs keep their live/starts captions).
  const countTour = activeTourSlug === 'all' ? null : activeTourSlug;
  const wantsCount = activeTab !== 'live' && activeTourSlug !== 'major' && (activeTourSlug === 'all' || activeTab === 'schedule');
  const weekCount = useThisWeekCount(countTour, wantsCount);
  return islandDescriptor({
    activeTab,
    activeTourSlug,
    rows,
    liveCount: liveRows.length,
    major: activeMajor,
    liveRound: (id) => (id ? liveRoundById.get(id) ?? null : null),
    rowsReady,
    liveReady: settled(liveQuery),
    weekCount: wantsCount ? weekCount : null,
  });
}

export interface TourIslandProps {
  label: string;
  /** Sentence case; rendered uppercase via textTransform. */
  caption: string;
  captionLive: boolean;
  /** Tour slug for the white logo chip; null when a glyph chip shows. */
  logoSlug?: string | null;
  glyph?: 'globe' | 'trophy' | null;
  mode?: 'menu' | 'back';
  onBackTap?: () => void;
  /** Opens TourGlance; receives the anchor element the tile aligns to. */
  onOpen: (anchor: HTMLElement) => void;
  /**
   * Read by ChromeIsland's LeftCapsule from the slot ELEMENT's props (the
   * inner div's attribute is invisible to it): the capsule adds no padding.
   */
  'data-island-flush'?: boolean;
}

function Chip({ logoSlug, glyph, folded = false }: { logoSlug?: string | null; glyph?: 'globe' | 'trophy' | null; folded?: boolean }) {
  // ISLAND_SQUIRCLE_1 §2: folded the tile grows to 32px (radius 11) so the left
  // island measures exactly 46 × 46 — 32 tile + 6 padding + 1 border each side.
  const size = folded ? 32 : 30;
  return (
    <span
      aria-hidden="true"
      style={{
        width: size, height: size, borderRadius: folded ? 11 : 9, flexShrink: 0, overflow: 'hidden',
        background: logoSlug ? '#FFFFFF' : 'rgba(255,255,255,0.10)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {logoSlug
        ? <img src={getTourLogo(logoSlug)} alt="" style={{ width: 25, height: 25, objectFit: 'contain' }} />
        : <TourIcon n={glyph ?? 'globe'} s={18.6} c={INK} w={1.7} />}
    </span>
  );
}

export const TourIsland: React.FC<TourIslandProps> = ({
  label,
  caption,
  captionLive,
  logoSlug,
  glyph,
  mode = 'menu',
  onBackTap,
  onOpen,
}) => {
  const condensed = useIslandsCondensed();
  const location = React.useContext(UNSAFE_LocationContext)?.location;
  const foldRoute = location ? resolveChrome(location.pathname, new URLSearchParams(location.search)).condense === true : false;
  const folded = foldRoute && condensed;
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const labelAndCaption = (
    <>
      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: INK, whiteSpace: 'nowrap' }}>{label}</span>
        <TourIcon n="down" s={13} c={DIM} w={2.4} />
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4, minWidth: 0 }}>
        {caption === '' ? (
          /* Not settled yet: a fixed shimmer bar, so nothing moves when the
             real caption arrives. 8.5px matches the caption's line height. */
          <span data-testid="tour-island-caption-loading" className="clb-shimmer-dark" style={{ display: 'inline-block', width: 64, height: 8.5, borderRadius: 6, background: MEMBER_CELL }} />
        ) : (
          <>
            {captionLive && <TourLiveDot s={5} />}
            <span
              data-testid="tour-island-caption"
              style={{
                fontSize: 8.5, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
                color: captionLive ? GREEN : DIM, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}
            >
              {caption}
            </span>
          </>
        )}
      </span>
    </>
  );

  return (
    <div data-island-flush={true} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 46, minWidth: 0, overflow: 'hidden' }}>
      {mode === 'back' && (
        <button
          type="button"
          aria-label="Back"
          onClick={onBackTap}
          className="active:opacity-70"
          style={{
            background: 'none', border: 'none', padding: '0 0 0 8px', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch',
          }}
        >
          <ChevronLeft size={17} color={INK} strokeWidth={2.2} />
        </button>
      )}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label}, ${caption} — open tour menu`}
        onClick={(e) => onOpen(e.currentTarget)}
        className="active:opacity-70"
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 10, alignSelf: 'stretch',
          minWidth: 0, overflow: 'hidden',
          padding: folded ? '0 6px' : mode === 'back' ? '0 16px 0 0' : '0 16px 0 8px',
          ...(foldRoute ? { gap: condensed ? 0 : 10, transition: reducedMotion ? 'none' : 'var(--island-fold-transition)' } : {}),
          fontFamily: 'inherit',
        }}
      >
        {mode !== 'back' && <Chip logoSlug={logoSlug} glyph={glyph} folded={folded} />}
        {/* Compensating padding moves only the fold clip edge, never the live
            dot or text. Folded zero spacing preserves the zero-width column. */}
        <span aria-hidden={condensed ? true : undefined} data-tour-island-fold style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1, textAlign: 'left', ...(foldRoute ? { maxWidth: condensed ? 0 : 240, opacity: condensed ? 0 : 1, overflow: 'hidden', padding: condensed ? 0 : 3, margin: condensed ? 0 : -3, transition: reducedMotion ? 'none' : 'var(--island-fold-transition), margin 300ms var(--island-fold-ease)' } : {}) }}>
          {labelAndCaption}
        </span>
      </button>
    </div>
  );
};

export default TourIsland;
