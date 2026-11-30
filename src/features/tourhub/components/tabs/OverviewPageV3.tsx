/**
 * OverviewPageV3 - Tour Hub Overview
 *
 * Hero: the self-contained Hero River carousel. Sections are independently absent.
 * Story selection lives here (band, slot, then News, unchanged); Brief 65 renders
 * them as one News section (lead card, pair, rows) above World rankings.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { PageLoadGate, settled, useSectionReady } from '@/components/courses/browse/PageLoadGate';
import { TOUR_OVERVIEW_GATE_IDS, TourOverviewShell, readOverviewShape, ShapeAfterReveal } from '../overview-v3/overviewShells';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ComingUpSlot } from '../overview-v3/ComingUpSlot';
import { AlsoThisWeek } from '../../overview/sections/AlsoThisWeek';
import { WorldRankings } from '../../overview/sections/WorldRankings';
import { OverviewNewsSection, buildOverviewNewsItems, selectOverviewNews } from '../../overview/sections/OverviewNews';
import { useOverviewNewsData } from '../../overview/sections/useOverviewNewsData';
import { selectOverviewBandStory, selectOverviewSlotStory } from '../../overview/sections/StoryBand';
import { useTourStories } from '../../news/useTourStories';

import { OverviewHero } from '../overview-v3/OverviewHero';
import { useTourSelection } from '@/features/tourhub/context/TourSelectionContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { WifiOff } from 'lucide-react';
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import { StickySafeAreaScrim, useStickySafeAreaState } from '@/components/chrome/StickySafeAreaScrim';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';



export function OverviewPageV3() {
  const { t } = useTranslation('tourhub');
  const { isOnline } = useNetworkStatus();
  const { selectedTourSlug, viewingTournamentId, setAppliedTourSlug } = useTourSelection();
  /* T1 — safe-area scrim. The route stays immersive after the hero scrolls
     away, so the fixed var(--sat) strip is painted by the shared scrim once
     the sentinel below the hero passes the notch. It never owns inset
     spacing: at rest the hero stays full-bleed. */
  const { sentinelRef, stuck } = useStickySafeAreaState();
  // The hero river crosses tours, so its tournament match and the explicit
  // "any story" 48-hour fallback must read the unfiltered feed. News retains
  // the overview's selected-tour lens from its previous implementation.
  const storiesQuery = useTourStories(null);
  const { stories } = storiesQuery;
  const [shape] = useState(() => readOverviewShape(selectedTourSlug));
  const contentRef = useRef<HTMLDivElement>(null);
  const newsStories = selectedTourSlug && selectedTourSlug !== 'all'
    ? stories.filter((story) => story.tour_slug == null || story.tour_slug === selectedTourSlug)
    : stories;
  const bandStory = selectOverviewBandStory(stories, viewingTournamentId);
  const slotStory = selectOverviewSlotStory(newsStories, bandStory ? [bandStory.id] : [], bandStory?.tour_slug);
  const excludedStoryIds = [bandStory, slotStory].flatMap(story => story ? [story.id] : []);
  const newsSelection = selectOverviewNews(newsStories, excludedStoryIds);
  // Brief 65: band, slot and News selection now render as one News section.
  const newsItems = buildOverviewNewsItems(bandStory, slotStory, newsSelection);
  const newsPresentation = useOverviewNewsData(newsItems.lead ? [newsItems.lead, ...newsItems.pair, ...newsItems.rows] : []);
  // The lead card's photo takes the retired band's place in the stories gate:
  // ready once it has loaded or failed (a 4s ceiling keeps a stalled image
  // from holding the page).
  const [leadSettledId, setLeadSettledId] = useState<string | null>(null);
  const onLeadSettled = useCallback((id: string) => setLeadSettledId(id), []);
  const leadId = newsItems.lead?.id ?? null;
  useEffect(() => {
    if (!leadId) return;
    const timer = window.setTimeout(() => setLeadSettledId(leadId), 4000);
    return () => window.clearTimeout(timer);
  }, [leadId]);
  const leadReady = leadId == null || leadSettledId === leadId;

  // Stories remain inside the shared gate context via the readiness child below.

  // The overview's island label describes the lens used by its sections, not
  // the tour of whichever tournament happens to be visible in the hero.
  useEffect(() => {
    setAppliedTourSlug(selectedTourSlug ?? 'all');
    return () => setAppliedTourSlug(null);
  }, [selectedTourSlug, setAppliedTourSlug]);


  return (
    <>
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 py-2 px-4 bg-muted/95 backdrop-blur-sm border-b border-border/10"
            style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}
          >
            <WifiOff className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">
              {t('overview.page.offlineBanner')}
            </span>

          </motion.div>
        )}
      </AnimatePresence>

      {/*
        ONE CANVAS (device-walk-2 A). The hero bands and the board band paint
        A.CANVAS === PAGE_CANVAS (#0A0A0C, the Explore page's canvas). This page
        once used a mismatched Tailwind `bg-background` value, which read as two
        surfaces stitched together. The semantic background and page canvas now
        both resolve to #0A0A0C, while the shared token remains the owner here.
      */}
      <motion.div
        className="min-h-screen"
        style={{ marginTop: 0, paddingTop: 0, background: PAGE_CANVAS }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Tour Hub Hero River — self-contained carousel crossing all tours.
            See OverviewHero.tsx. */}
        <PageLoadGate expect={TOUR_OVERVIEW_GATE_IDS} fallback={<TourOverviewShell shape={shape} />}>
        <div ref={contentRef}>
        <StoriesReady ready={settled(storiesQuery) && leadReady && (leadId == null || newsPresentation.ready)} />
        <ShapeAfterReveal lens={selectedTourSlug} root={contentRef} />
        <OverviewHero />

        {/* T1 sentinel — first ordinary content, immediately below the hero.
            Full-bleed is acceptable above this point only; once it passes the
            notch the scrim paints var(--sat) in the page canvas. */}
        <div ref={sentinelRef} style={{ height: 0 }} aria-hidden />
        <StickySafeAreaScrim visible={stuck} background={PAGE_CANVAS} />

        <div
          id="content-below-hero"
          className="relative z-10"
        >
          <div style={{ background: PAGE_CANVAS }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32, paddingTop: 32 }}>
              <AlsoThisWeek />
              <ComingUpSlot />
              <OverviewNewsSection items={newsItems} presentations={newsPresentation} onLeadSettled={onLeadSettled} />
              <WorldRankings />

              {/* The shared page shell reserves the measured bottom-nav clearance. */}
            </div>
          </div>
        </div>
        </div>
        </PageLoadGate>
        <ScrollToTopGlass />
      </motion.div>
    </>
  );
}

function StoriesReady({ ready }: { ready: boolean }) { useSectionReady('stories', ready); return null; }
