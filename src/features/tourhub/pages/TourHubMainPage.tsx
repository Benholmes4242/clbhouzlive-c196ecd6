import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { TourHubShell } from '../components/TourHubShell';
import type { TourHubTab } from '../components/types';
import { OverviewTab } from '../components/tabs';
import { legacyTabRedirect } from '@/features/tourhub/players-v2/playersRules';
import { PlayersTab as PlayersTabV2 } from '@/features/tourhub/players-v2/PlayersTab';
import { ScheduleTab as ScheduleTabV2 } from '@/features/tourhub/schedule-v2/ScheduleTab';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { useTournamentStatusRealtime } from '../hooks/useTournamentStatusRealtime';
import { useLiveTournaments } from '../hooks/useLiveTournaments';
import { TourSelectionProvider } from '../context/TourSelectionContext';
import { TourIsland, useTourIslandDescriptor } from '../components/TourIsland';
import { TourGlance } from '@/features/chrome-v2/TourGlance';
import { useSetChromeLeftSlot } from '@/features/chrome-v2/leftOverride';
import { scrollPageToTop } from '@/lib/getScrollParent';
import { safeGoBack } from '@/utils/navigation';
import { useGuestScrollGate } from '@/features/guest/useGuestSurfaceGate';
import { setGuestTourContext } from '@/features/guest/guestGateStore';
import { useRetiredTourRedirect } from '../hooks/useRetiredTourRedirect';

/**
 * TourHubChromeBridge — registers the ChromeIsland left-capsule slot with the
 * ONE tour control (BRIEF_TOUR_ISLAND): the TourIsland showing the tour in
 * view plus one line of context, opening TourGlance. The burger drawer and
 * the picker sheet are no longer rendered by this page; Profile, Settings and
 * Sign out live in the account tile. SeasonStatsIndex and
 * TourSwitcherAffordance still open TourPickerSheet, and NewsChromeBridge
 * still opens TourSideMenu — those surfaces are unchanged.
 */
function TourHubChromeBridge({
  activeTab,
  onSelectTab,
  backMode,
  onBack,
  glanceAnchor,
  glanceOpen,
  openGlance,
  closeGlance,
}: {
  activeTab: TourHubTab;
  onSelectTab: (tabId: string) => void;
  backMode: boolean;
  onBack: () => void;
  glanceAnchor: HTMLElement | null;
  glanceOpen: boolean;
  openGlance: (anchor: HTMLElement) => void;
  closeGlance: () => void;
}) {
  const d = useTourIslandDescriptor(activeTab);

  const slot = useMemo(
    () => (
      <TourIsland
        data-island-flush={true}
        label={d.label}
        caption={d.caption}
        captionLive={d.captionLive}
        logoSlug={d.logoSlug}
        glyph={d.glyph}
        mode={backMode ? 'back' : 'menu'}
        onBackTap={onBack}
        onOpen={openGlance}
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [d.label, d.caption, d.captionLive, d.logoSlug, d.glyph, backMode, onBack, openGlance],
  );
  useSetChromeLeftSlot(slot);

  if (!glanceOpen || !glanceAnchor) return null;
  return (
    <TourGlance
      onClose={closeGlance}
      anchorRef={{ current: glanceAnchor }}
      activeTab={activeTab}
      onSelectTab={onSelectTab}
      sectionsOnly={activeTab === 'live'}
    />
  );
}

export function TourHubMainPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  useRetiredTourRedirect(searchParams, searchParams.get('event'));
  /* The left capsule on the hub is ALWAYS the burger. The hub is a bottom-nav destination, so a back chevron there is wrong regardless of how the member arrived. */
  const backMode = false;
  const rawTab = searchParams.get('tab');
  const tabParam = ['overview', 'live', 'schedule', 'players'].includes(rawTab ?? '') ? rawTab as TourHubTab : null;
  const [activeTab, setActiveTab] = useState<TourHubTab>(legacyTabRedirect(searchParams) ? 'players' : tabParam || 'overview');
  /* Owned here, not in the bridge: the sub-page shell suppresses the island, so
     its own header carries the tour control and needs the same tile state. */
  const [glanceOpen, setGlanceOpen] = useState(false);
  const [glanceAnchor, setGlanceAnchor] = useState<HTMLElement | null>(null);
  const openGlance = useCallback((anchor: HTMLElement) => {
    setGlanceAnchor(anchor);
    setGlanceOpen(true);
  }, []);
  const closeGlance = useCallback(() => setGlanceOpen(false), []);

  useTournamentStatusRealtime();

  const { data: liveTournaments, isFetched: liveFetched, isError: liveError } = useLiveTournaments();
  const showLive = (liveTournaments?.length ?? 0) > 0;

  // GUEST BROWSING §4: the Tour locks for a guest 1.5 viewport heights down;
  // the live event name feeds the guest card's headline.
  useGuestScrollGate('tour');
  useEffect(() => {
    setGuestTourContext({ liveEventName: liveTournaments?.[0]?.name ?? null });
  }, [liveTournaments]);

  useEffect(() => {
    /* Players build 1: Leaders is gone. Old Leaders links (and the older
       player-stats alias) land on the full field's Stats lens, replacing
       history so Back does not bounce through the dead tab. */
    const legacy = legacyTabRedirect(searchParams);
    if (legacy) {
      setSearchParams(legacy, { replace: true });
      setActiveTab('players');
      return;
    }

    if (rawTab && !tabParam) {
      setActiveTab('overview');
      setSearchParams(previous => { const next = new URLSearchParams(previous); next.delete('tab'); return next; }, { replace: true });
      return;
    }
    if ((tabParam ?? 'overview') !== activeTab) {
      setActiveTab(tabParam ?? 'overview');
      scrollPageToTop('auto');
    }
  }, [rawTab, tabParam]);

  useEffect(() => {
    if (activeTab === 'live' && liveFetched && !liveError && !showLive) {
      setSearchParams({ tab: 'overview' }, { replace: true });
      setActiveTab('overview');
    }
  }, [activeTab, liveFetched, liveError, showLive, setSearchParams]);

  useEffect(() => {
    const onRetap = (e: Event) => {
      if ((e as CustomEvent).detail?.tabId !== 'tourhub') return;
      setActiveTab('overview');
      setSearchParams({}, { replace: true });
      scrollPageToTop('smooth');
    };
    window.addEventListener('clbhouz-active-tab-retap', onRetap);
    return () => window.removeEventListener('clbhouz-active-tab-retap', onRetap);
  }, [setSearchParams]);

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'live':
        return <LeaderboardTab />;
      case 'schedule':
        return <ScheduleTabV2 />;
      case 'players':
        return <PlayersTabV2 />;
      default:
        return <OverviewTab />;
    }
  };


  /**
   * TOUR HUB TAB MEASUREMENT (7 Sep 2026). `?tab=` is written with replace:true,
   * so every section collapsed into one /tourhub page_view and the six sections
   * could not be ranked against each other. Same two-event shape as Discover:
   *  - `tourhub_tab_viewed` on arrival (default or deep link) and on each switch.
   *  - `tourhub_tab_changed` with destination and origin.
   * Deliberately NOT instrumented beneath this: the Leaders tour lens, the
   * Players lens and the live event switcher stay silent until we know these
   * sections are opened at all.
   */
  const tourArrivalTracked = useRef(false);
  useEffect(() => {
    if (tourArrivalTracked.current) return;
    tourArrivalTracked.current = true;
    analyticsEvents.track('tourhub_tab_viewed', {
      tab: activeTab,
      source: tabParam ? 'deep_link' : 'arrival',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectTab = (id: string) => {
    const tab = id as TourHubTab;
    if (tab !== activeTab) {
      analyticsEvents.track('tourhub_tab_changed', { tab, from: activeTab });
      analyticsEvents.track('tourhub_tab_viewed', { tab, source: 'switch' });
    }
    setActiveTab(tab);
    setSearchParams({ tab: id }, { replace: true });
    scrollPageToTop('auto');
  };

  /* Overview IS the hub: its status bar stays immersive. */
  const isHubRoot = activeTab === 'overview';

  return (
    <TourSelectionProvider>
      <TourHubShell showBack={false} immersiveStatusBar={isHubRoot}>
        <TourHubChromeBridge
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          backMode={backMode}
          onBack={() => safeGoBack(navigate, '/tourhub')}
          glanceAnchor={glanceAnchor}
          glanceOpen={glanceOpen}
          openGlance={openGlance}
          closeGlance={closeGlance}
        />
        {/* Every hub tab renders directly under the shared islands — the
            TourIsland (per-tab label, live caption, same TourGlance tile) is
            registered by TourHubChromeBridge above for every tab, and without
            TourPageShell nothing suppresses the chrome. LEADERBOARDS PAGE
            (8 Nov 2026), SCHEDULE TAB and PLAYERS TAB (10 Nov 2026), NEWS TAB
            (10 Nov 2026): with the News conversion the hub no longer renders
            TourPageShell at all; the old measured-header wrapper branch and
            the sub-tab tour control are gone. TourPageShell itself stays for
            the tournament/player sub-pages. */}
        {renderTab()}
      </TourHubShell>
    </TourSelectionProvider>

  );
}
