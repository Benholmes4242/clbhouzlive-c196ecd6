/**
 * StatBrowse — stat-led browse over the courses this community actually
 * plays. Sits in the Courses explore tab ahead of the directory sheet.
 *
 * Presentation only: rows arrive already ordered from the RPC and are
 * rendered in the order received.
 */

import { teeDisplayName } from '@/components/courses/course-detail/about/teesRules';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  Globe,
  Search,
  Star,
  X,
} from 'lucide-react';

import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,

} from '@/components/ui/select';
import CountryFlag from '@/components/ui/country-flag';
import { CHROME_ISLAND_H_FALLBACK, CHROME_ISLAND_H_VAR, CHROME_TOP_GAP } from '@/lib/chromeClearance';
import { CoursesListStuckContext } from './coursesListStuck';

/** Chip row sticks just below the measured islands (8px gap); follows condensing. */
export const CHIP_ROW_TOP = `calc(var(--sat, 0px) + var(${CHROME_ISLAND_H_VAR}, ${CHROME_ISLAND_H_FALLBACK}px) + ${CHROME_TOP_GAP + 8}px)`;
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useOwnHandicapState } from '@/lib/whs/useOwnHandicapState';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { formatNumber } from '@/i18n/format';
import {
  COURSE_BROWSE_LENSES,
  isStatLens,
  STAT_BROWSE_PAGE_SIZE,
  STAT_LENSES,
  useStatBrowseFacets,
  useStatBrowseList,
  useCourseBrowseTruth,
  type StatBrowseRow,
  type StatLens,
  type LensCounts,
  browseFiguresForScope,
} from './useStatBrowse';
import { useCourseRecordHolders } from './useCourseRecordHolders';
import { courseListPositions, RATED_RANK_MIN } from './courseListCardRules';
import { useCourseListView } from './useCourseListView';
import { CourseListViewToggle } from './CourseListViewToggle';
import { CourseListRow, CourseListColumns, CourseListRowsShell } from './CourseListRow';
import { ListScopeHeader } from './browse/ListScopeHeader';
import { RailChips } from '@/components/ui/RailChips';
import { Z } from '@/config/zIndex';
import { useSectionReady } from './browse/PageLoadGate';
import { BrowseCourseCard, PHOTO_H as BROWSE_PHOTO_H } from './BrowseCourseCard';
import { partitionRatedRows, ratedPositions } from './browse/coursesTab118Rules';
import './browse/coursesTab118.css';

/** Gap between browse cards; the list and its shell both read it. Zero because
 *  the card's fade now ends in the page colour — cards run into each other
 *  instead of stopping at an edge (BRIEF_COURSES_LIST_PHOTO_CARDS §3). */
/** Card view only: tiles sit 10px apart; list rows keep 0. */
const STAT_BROWSE_CARD_GAP = 10;
import { A, LABEL } from '@/features/courses/components/holes/analytical/tokens';
import { AMBER, HAIRLINE_INK_8, HAIRLINE_INK_10, INK, INK_FAINT, INK_MUTE, SURFACE } from '@/features/courses/_shared/tokens';
import { INK_ON_LIGHT } from '@/lib/tokens/surfaces';
import { CoursesSearchField } from '@/features/explore-magazine/CoursesSearchField';




interface StatBrowseProps {
  /** Open the course directory sheet — owned by the parent. */
  onOpenDirectory: (country: string | null) => void;
}

/** Dropdown icon geometry — mirrors Discover's quiet Everywhere control. */
const DD_ICON = { size: 12, strokeWidth: 2.4, 'aria-hidden': true } as const;

function LensIcon({ lens: _lens }: { lens: StatLens }) {
  return <Star {...DD_ICON} />;
}

/**
 * SelectTrigger's base carries `[&>span]:line-clamp-1`, which sets
 * `display:-webkit-box` on our direct child span and kills its `flex` — the
 * icon then stacks ABOVE the label. Every trigger here re-asserts the row.
 */
/**
 * The 5px band between cards. Same convention as the feed, declared locally
 * on purpose: that is a different feature and must not become a dependency of
 * this one. The locality decision survives the dark migration.
 */
const CARD_BAND = 'rgba(255,255,255,0.06)';

/** Discover's Everywhere trigger geometry, kept full-width inside the Courses
 * row so area and region remain an equal 50/50 pair. */
const WELL_TRIGGER_CLS =
  'flex h-auto w-full border-0 p-0 shadow-none focus:ring-0 disabled:opacity-100 ' +
  '[&>span]:!flex [&>svg]:hidden';

/** The lens uses the same trigger at its natural content width. */
const WELL_TRIGGER_AUTO_CLS =
  'inline-flex h-auto w-auto max-w-full border-0 p-0 shadow-none focus:ring-0 ' +
  '[&>span]:!flex [&>svg]:hidden';

/** Two states only. A default selection is still a selection and reads as active;
 *  only a control the member cannot operate is dimmed. */
/**
 * THE FILTER ROW'S RADIUS, STATED ONCE. The two dropdowns and the search
 * control beside them are one set, so they read it from here rather than each
 * typing 8. Their HEIGHT is not a number at all: the triggers are h-auto, so
 * their height is padding + border + the label's line box, and the search
 * control stretches to whatever that comes to.
 */
const WELL_RADIUS = 8;

const WELL_ENABLED: React.CSSProperties = {
  background: 'rgba(255,255,255,0.14)',
  border: `1px solid ${A.BORDER}`,
  borderRadius: WELL_RADIUS,
  padding: '8px 12px',
  color: INK,
};

const WELL_DISABLED: React.CSSProperties = {
  background: A.PANEL,
  border: `1px solid ${A.BORDER}`,
  borderRadius: WELL_RADIUS,
  padding: '8px 12px',
  color: INK_FAINT,
  cursor: 'not-allowed',
};


const triggerLabelStyle: React.CSSProperties = {
  fontSize: 12.5,
  fontWeight: 700,
  letterSpacing: '-0.01em',
};

const menuStyle: React.CSSProperties = {
  background: SURFACE,
  borderColor: HAIRLINE_INK_10,
  color: INK,
};


export const StatBrowse: React.FC<StatBrowseProps> = ({ onOpenDirectory }) => {
  const { view, changeView } = useCourseListView('courses');
  const { t } = useTranslation('courses');
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const ownHandicap = useOwnHandicapState(user?.id);
  const [searchParams, setSearchParams] = useSearchParams();
  const chipSentinelRef = useRef<HTMLDivElement | null>(null);
  const chipRowRef = useRef<HTMLDivElement | null>(null);
  const [chipStuck, setChipStuck] = useState(false);
  const reportStuck = React.useContext(CoursesListStuckContext);
  useEffect(() => {
    const measure = () => {
      const sentinel = chipSentinelRef.current;
      const row = chipRowRef.current;
      if (!sentinel || !row || sentinel.getClientRects().length === 0) { setChipStuck(false); return; }
      const top = Number.parseFloat(getComputedStyle(row).top) || 0;
      setChipStuck(sentinel.getBoundingClientRect().top <= top);
    };
    measure();
    document.addEventListener('scroll', measure, { capture: true, passive: true });
    window.addEventListener('resize', measure);
    return () => {
      document.removeEventListener('scroll', measure, { capture: true });
      window.removeEventListener('resize', measure);
    };
  }, []);
  useEffect(() => { reportStuck?.(chipStuck); }, [chipStuck, reportStuck]);
  useEffect(() => () => { reportStuck?.(false); }, [reportStuck]);
  const loadSentinelRef = useRef<HTMLDivElement | null>(null);
  const viewedRef = useRef(false);

  const { data: facets } = useStatBrowseFacets();
  const { data: browseTruth } = useCourseBrowseTruth();

  /* ── URL state: read + validate against the facets ─────────────── */
  /**
   * Lens precedence, highest first:
   *   1. ?lens= URL param (if a known lens id) — an EXPLICIT choice, never
   *      reassigned and never disabled, even when it returns no rows.
   *   2. otherwise 'rated', resolved against the facet counts for the current
   *      area so a DEFAULTED lens never lands on a dead combination. The
   *      resolution is never written to the URL: it must keep following the
   *      data as the member changes area.
   */
  const urlLens = searchParams.get('lens');
  const lensExplicit = isStatLens(urlLens);

  const urlCountry = searchParams.get('country');
  const country = useMemo(() => {
    if (!urlCountry || urlCountry === 'all') return null;
    if (!facets) return urlCountry;
    return facets.countries.some((c) => c.sub_country === urlCountry) ? urlCountry : null;
  }, [urlCountry, facets]);

  const regionsForCountry = useMemo(
    () => (country && facets ? facets.regions.filter((r) => r.sub_country === country) : []),
    [country, facets],
  );

  const urlRegion = searchParams.get('region');
  const region = useMemo(() => {
    if (!country || !urlRegion || urlRegion === 'all') return null;
    if (!facets) return urlRegion;
    return regionsForCountry.some((r) => r.region === urlRegion) ? urlRegion : null;
  }, [country, urlRegion, facets, regionsForCountry]);

  const countryEntry = facets?.countries.find((c) => c.sub_country === country) ?? null;
  const regionEntry =
    country && region
      ? facets?.regions.find((r) => r.sub_country === country && r.region === region) ?? null
      : null;

  /**
   * Lens availability for the CURRENT scope: region entry, else country entry,
   * else the platform-wide counts. Counts come from get_stat_browse_facets —
   * see the drift-trap note in useStatBrowse.ts. FAILS OPEN: unsettled facets
   * or a pre-lens_counts cached payload leave every lens selectable.
   * Derives from country/region only — never from `lens` — so the resolved
   * default below can read it without a cycle.
   */
  const scopeLensCounts: LensCounts | null = region
    ? regionEntry?.lens_counts ?? null
    : country
      ? countryEntry?.lens_counts ?? null
      : facets?.lens_counts_all ?? null;

  const lens: StatLens = lensExplicit
    ? urlLens
    : scopeLensCounts && (scopeLensCounts.rated ?? 0) === 0
      ? STAT_LENSES.find((l) => (scopeLensCounts[l] ?? 0) > 0) ?? 'rated'
      : 'rated';


  const { rows, totalCount, isLoading, isPaging, loadMore } = useStatBrowseList({
    lens,
    country,
    region,
  });

  // The list hook's manual loading flag starts true and covers its dependent reads.
  useSectionReady('list', !isLoading);

  /* Best rated is one in-memory board: ranked rows first, then the same server
     order below the two-rating divider. Positions precede name filtering. */
  const ratedPartition = useMemo(() => lens === 'rated' ? partitionRatedRows(rows) : null, [lens, rows]);
  const orderedRows = useMemo(() => ratedPartition ? [...ratedPartition.ranked, ...ratedPartition.unranked] : rows, [ratedPartition, rows]);
  const positions = useMemo(() => lens === 'rated' ? ratedPositions(rows) : courseListPositions(rows), [lens, rows]);

  /* The head's three figures, from the same stat_browse_base rows the By region
     tiles are grouped from, so a region's header equals that region's tile. */
  const scopeFigures = useMemo(
    () => browseFiguresForScope(browseTruth?.baseRows ?? [], { country, region }),
    [browseTruth, country, region],
  );

  /* Inline name search filters both rated groups without another catalogue read. */
  const [searchOpen, setSearchOpen] = useState(false);
  const [nameQuery, setNameQuery] = useState('');
  const [revealCount, setRevealCount] = useState(STAT_BROWSE_PAGE_SIZE);
  const searching = nameQuery.trim().length > 0;
  const filteredRows = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    if (!q) return orderedRows;
    return orderedRows.filter((row) => row.name.toLowerCase().includes(q));
  }, [orderedRows, nameQuery]);
  useEffect(() => { setRevealCount(STAT_BROWSE_PAGE_SIZE); }, [lens, country, region, nameQuery]);
  const visibleRows = useMemo(() => lens === 'rated' ? filteredRows.slice(0, revealCount) : filteredRows, [lens, filteredRows, revealCount]);

  /* Rated holders cover revealed rows only. Other lenses retain their loaded-page read. */
  const holderIds = useMemo(() => (lens === 'rated' ? visibleRows : rows).map((row) => row.course_id), [lens, visibleRows, rows]);
  const holders = useCourseRecordHolders(holderIds);

  /* Reviews sheet: mounted by CoursesBrowsePage (BRIEF_COURSES_PAGE_PHASE_3). */




  /* ── URL state: write ──────────────────────────────────────────── */
  const writeUrl = useCallback(
    (next: { lens?: StatLens; country?: string | null; region?: string | null }) => {
      const params = new URLSearchParams(searchParams);
      if (next.lens !== undefined) params.set('lens', next.lens);
      if (next.country !== undefined) {
        if (next.country) params.set('country', next.country);
        else params.delete('country');
        params.delete('region');
      }
      if (next.region !== undefined) {
        if (next.region) params.set('region', next.region);
        else params.delete('region');
      }
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  /* Condense on scroll: sentinel above the bar leaves the viewport top. */
  const hasMoreRows = lens === 'rated' ? visibleRows.length < filteredRows.length : rows.length < totalCount;
  const revealMore = useCallback(() => {
    if (lens === 'rated') setRevealCount((count) => count + STAT_BROWSE_PAGE_SIZE);
    else loadMore();
  }, [lens, loadMore]);

  /* Continuous scroll: rated reveals memory; every other lens keeps server paging. */
  useEffect(() => {
    const el = loadSentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isPaging) revealMore();
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [revealMore, isPaging, hasMoreRows]);

  /* Depth reached, once per lens/country the member actually browsed. */
  const depthRef = useRef({ rows: 0, total: 0, lens, country, sent: false });
  useEffect(() => {
    depthRef.current.rows = visibleRows.length;
    depthRef.current.total = lens === 'rated' ? filteredRows.length : totalCount;
  }, [visibleRows.length, filteredRows.length, lens, totalCount]);

  const flush = useCallback(() => {
    if (depthRef.current.sent) return;
    if (depthRef.current.rows === 0) return;
    depthRef.current.sent = true;
    analyticsEvents.track('stat_browse_scroll_depth', {
      lens: depthRef.current.lens,
      country: depthRef.current.country,
      rows_loaded: depthRef.current.rows,
      total_count: depthRef.current.total,
    });
  }, []);

  /* Lens or country change: flush the OUTGOING measurement, then reset. */
  const firstDepthScope = useRef(true);
  useEffect(() => {
    if (firstDepthScope.current) {
      firstDepthScope.current = false;
      return;
    }
    flush();
    depthRef.current.sent = false;
    depthRef.current.rows = 0;
    depthRef.current.total = 0;
    depthRef.current.lens = lens;
    depthRef.current.country = country;
  }, [lens, country, flush]);

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  const directoryRemaining = Math.max(
    0,
    (facets?.directory_total ?? 0) - (facets?.played_total ?? 0),
  );

  /**
   * Tracked total denominator — derived from the same filters the numerator
   * uses so the sentence compares the same population. Falls back to 0 on a
   * missing facet row rather than silently showing the global total.
   */
  const trackedTotal = (() => {
    if (!facets) return 0;
    if (country && region) {
      return (
        facets.regions.find(
          (r) => r.sub_country === country && r.region === region,
        )?.courses ?? 0
      );
    }
    if (country) {
      return (
        facets.countries.find((c) => c.sub_country === country)?.courses ?? 0
      );
    }
    return facets.played_total;
  })();




  /* ── Analytics ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (viewedRef.current) return;
    viewedRef.current = true;
    analyticsEvents.track('stat_browse_viewed', { lens, country, region });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emptyTrackedFor = useRef<string | null>(null);
  useEffect(() => {
    if (isLoading || rows.length > 0 || !country) return;
    if (emptyTrackedFor.current === country) return;
    emptyTrackedFor.current = country;
    analyticsEvents.track('stat_browse_empty_shown', { country });
  }, [isLoading, rows.length, country]);

  const onLensChange = (next: StatLens) => {
    analyticsEvents.track('stat_browse_lens_changed', { from: lens, to: next });
    writeUrl({ lens: next });
  };

  const onCountryChange = (value: string) => {
    const next = value === 'all' ? null : value;
    analyticsEvents.track('stat_browse_country_changed', { country: next });
    writeUrl({ country: next });
  };

  const onRegionChange = (value: string) => {
    const next = value === 'all' ? null : value;
    analyticsEvents.track('stat_browse_region_changed', { country, region: next });
    writeUrl({ region: next });
  };

  const openDirectory = (
    withCountry: string | null,
    entry: 'filter_bar' | 'footer' | 'empty_state',
  ) => {
    analyticsEvents.track('stat_browse_directory_opened', { lens, country, entry });
    onOpenDirectory(withCountry);
  };

  /* ── Derivations ───────────────────────────────────────────────── */
  const unitLabel = useCallback((key: string) => t(`statBrowse.unit.${key}`), [t]);

  const sampleLine = useCallback(
    (row: StatBrowseRow): { text: string } | null => {
      let text: string | null = null;
      if (lens === 'toughest' || lens === 'scoreable') {
        text = t('statBrowse.sample.rounds', { count: row.rounds });
      } else if (lens === 'played') {
        text = t('statBrowse.sample.members', { count: row.played_members });
      } else if (lens === 'longest') {
        text = row.tee_label ? t('statBrowse.sample.tees', { tee: teeDisplayName(row.tee_label, [row.name]) }) : null;
      } else if (lens === 'rated') {
        text = t('statBrowse.sample.reviews', { count: row.review_count });
      } else if (lens === 'chase' || lens === 'lowest') {
        // The record sentence, unchanged: 'lowest' ranks by that same record.
        text = row.course_record != null
          ? t('statBrowse.sample.record', { score: row.course_record })
          : null;
      }
      if (!text) return null;
      return { text };
    },
    [lens, t],
  );

  const description = useMemo(
    () => t(`statBrowse.lens.${lens}.description`),
    [t, lens],
  );




  /**
   * Count sentence appended to the lens description: location, figures and a
   * single provenance phrase. Renders nothing until facets have landed — an
   * unresolved figure is not an absent figure, so no partial or zero counts.
   * A region that facets cannot resolve falls back to the country sentence.
   */
  const countSentence = useMemo(() => {
    if (!facets) return null;
    const plural = (n: number) => (n === 1 ? '_one' : '_other');

    if (country && region && regionEntry) {
      return t(`statBrowse.countRegion${plural(regionEntry.courses)}`, {
        count: formatNumber(regionEntry.courses),
        region,
        country,
      });
    }

    if (country) {
      if (!countryEntry) return null;
      return t(`statBrowse.countCountry${plural(countryEntry.courses)}`, {
        count: formatNumber(countryEntry.courses),
        total: formatNumber(countryEntry.directory_total),
        country,
      });
    }

    return t(`statBrowse.countAll${plural(facets.played_total)}`, {
      count: formatNumber(facets.played_total),
      total: formatNumber(facets.directory_total),
    });
  }, [t, facets, country, region, countryEntry, regionEntry]);

  const regionDisabled = !country || regionsForCountry.length <= 1;
  // eslint-disable-next-line settled/no-not-loading-empty-check -- useStatBrowseList owns a manual isLoading initialised to true, so it is never false before the first fetch.
  const showEmpty = !isLoading && rows.length === 0;
  const firstUnrankedIndex = lens === 'rated' ? visibleRows.findIndex((row) => row.review_count < RATED_RANK_MIN) : -1;

  /**
   * Why the list is empty. Derived from the FACET counts, never from the row
   * list: rows can be empty because the area has nothing tracked (case a) or
   * because the area has tracked courses and none satisfies the active lens
   * (case b, e.g. Best rated needs a review). Until facets land the cause is
   * UNKNOWN and neither empty state may render — an empty state is a claim
   * about the data.
   */
  const trackedInArea = region
    ? regionEntry?.courses ?? null
    : country
      ? countryEntry?.courses ?? null
      : facets?.played_total ?? null;
  const areaHasTracked = facets == null || trackedInArea == null ? null : trackedInArea > 0;




  const lensUnavailableReason = useCallback(
    (l: StatLens): string | null => {
      // The current selection is never disabled: hiding or greying it would
      // break the Radix trigger label and silently reassign the member's view.
      if (l === lens) return null;
      if (!scopeLensCounts) return null;
      if ((scopeLensCounts[l] ?? 0) > 0) return null;
      if (l === 'rated' || l === 'longest' || l === 'chase') {
        return t(`statBrowse.lensUnavailable.${l}`);
      }
      // Scored lenses can be empty even when rated, ticked or unscored courses exist.
      return t('statBrowse.lensUnavailable.nothing');
    },
    [lens, scopeLensCounts, t],
  );



  const countryTriggerLabel = country ?? t('statBrowse.allAreas');
  const browseBoards = COURSE_BROWSE_LENSES.map((value) => ({
    id: value,
    label: value === 'rated'
      ? 'Best rated'
      : value === 'played'
        ? 'Most played'
        : value === 'toughest'
          ? 'Hardest'
          : value === 'lowest'
            ? 'Lowest rounds'
            : 'Easiest',
  }));

  /**
   * Area items grouped by macro-region (facets.countries[].country). Groups are
   * ordered by their largest member's course count DESC, never alphabetically.
   * Britain & Ireland stays first; areas within each group use course count DESC. Entries with a missing
   * country (e.g. a cached payload predating the RPC change) fall into a final
   * unlabelled group.
   */
  const countryGroups = useMemo(() => {
    type Entry = NonNullable<typeof facets>['countries'][number];
    const entries: Entry[] = facets?.countries ?? [];
    const map = new Map<string, Entry[]>();
    entries.forEach((c) => {
      const key = c.country || '';
      const list = map.get(key);
      if (list) list.push(c);
      else map.set(key, [c]);
    });
    return [...map.entries()]
      .map(([countryKey, list]) => ({
        country: countryKey,
        entries: [...list].sort((a, b) => b.courses - a.courses),
        peak: list.reduce((m, e) => Math.max(m, e.courses), 0),
      }))
      .sort((a, b) => {
        if (a.country === 'Britain & Ireland') return -1;
        if (b.country === 'Britain & Ireland') return 1;
        if (!a.country) return 1;
        if (!b.country) return -1;
        return b.peak - a.peak;
      });
  }, [facets]);

  const countrySelect = (_compact: boolean) => (
    <Select value={country ?? 'all'} onValueChange={onCountryChange}>
      <SelectTrigger
        className={WELL_TRIGGER_CLS}
        style={WELL_ENABLED}
        aria-label={t('statBrowse.selectCountryA11y')}
      >
        <span className="flex w-full items-center" style={{ gap: 6 }}>
          <Globe {...DD_ICON} />
          <span className="truncate flex-1 min-w-0" style={triggerLabelStyle}>{countryTriggerLabel}</span>
          <ChevronDown {...DD_ICON} style={{ color: INK_MUTE }} />
        </span>
      </SelectTrigger>
      <SelectContent className="z-50 max-h-[60vh] rounded-sq-sm shadow-lg" style={menuStyle}>
        <SelectItem value="all" className="[&>span:last-child]:w-full" style={{ color: INK }}>
          <span className="flex w-full items-center gap-2">
            <Globe {...DD_ICON} />
            <span className="flex-1 min-w-0 truncate">{t('statBrowse.allAreas')}</span>
          </span>
        </SelectItem>
        {countryGroups.map((g) => (
          <SelectGroup key={g.country || '__ungrouped'}>
            {g.country ? (
              <SelectLabel className="flex w-full items-center py-2 pl-8 pr-2">
                <span style={LABEL}>{g.country}</span>
              </SelectLabel>
            ) : null}
            {g.entries.map((c) => (
              <SelectItem
                key={c.sub_country}
                value={c.sub_country}
                className="[&>span:last-child]:w-full"
                style={{ color: INK }}
              >
                <span className="flex w-full items-center gap-2">
                  <span aria-hidden="true"><CountryFlag country={c.sub_country} size="sm" /></span>
                  <span className="flex-1 min-w-0 truncate">{c.sub_country}</span>
                </span>
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>

    </Select>
  );

  const regionSelect = (_compact: boolean) => (
    <Select value={region ?? 'all'} onValueChange={onRegionChange} disabled={regionDisabled}>
      <SelectTrigger
        className={WELL_TRIGGER_CLS}
        style={regionDisabled ? WELL_DISABLED : WELL_ENABLED}
        aria-label={t('statBrowse.selectRegionA11y')}
      >
        <span className="flex w-full items-center" style={{ gap: 6 }}>
          <span className="truncate flex-1 min-w-0" style={triggerLabelStyle}>
            {regionDisabled
              ? t('statBrowse.allRegions')
              : region ?? (country ? t('statBrowse.allOf', { country }) : t('statBrowse.allRegions'))}
          </span>
          <ChevronDown {...DD_ICON} style={{ color: regionDisabled ? INK_FAINT : INK_MUTE }} />
        </span>
      </SelectTrigger>
      <SelectContent className="z-50 max-h-[60vh] rounded-sq-sm shadow-lg" style={menuStyle}>
        <SelectGroup>
          <SelectLabel
            className="sticky top-0 z-10 flex w-full items-center py-2 pl-8 pr-2"
            style={{
              borderBottom: `1px solid ${HAIRLINE_INK_8}`,
              backgroundColor: 'hsl(var(--card))',
            }}
          >
            <span style={LABEL}>{t('statBrowse.colRegion')}</span>
          </SelectLabel>
          <SelectItem value="all" className="[&>span:last-child]:w-full" style={{ color: INK }}>
            <span className="flex w-full items-center gap-2">
              <span className="flex-1 min-w-0 truncate">
                {country ? t('statBrowse.allOf', { country }) : t('statBrowse.allRegions')}
              </span>
            </span>
          </SelectItem>
          {regionsForCountry.map((r) => (
            <SelectItem key={r.region} value={r.region} className="[&>span:last-child]:w-full" style={{ color: INK }}>
              <span className="flex w-full items-center gap-2">
                <span className="flex-1 min-w-0 truncate">{r.region}</span>
              </span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );

  const lensSelect = (_compact: boolean) => (
    <Select value={lens} onValueChange={(v) => onLensChange(v as StatLens)}>
      <SelectTrigger
        className={WELL_TRIGGER_AUTO_CLS}
        style={WELL_ENABLED}
        aria-label={t('statBrowse.selectLensA11y')}
      >
        <span className="flex min-w-0 items-center" style={{ gap: 6 }}>
          <LensIcon lens={lens} />
          <span className="truncate" style={triggerLabelStyle}>{t(`statBrowse.lens.${lens}.label`)}</span>
          <ChevronDown {...DD_ICON} style={{ color: INK_MUTE }} />
        </span>
      </SelectTrigger>
      <SelectContent className="z-50 max-h-[60vh] rounded-sq-sm shadow-lg" style={menuStyle}>
        {/* Fixed order, nothing hidden or reordered: a lens with no qualifying
            course in this area is disabled with the reason beside it. */}
        {STAT_LENSES.map((l) => {
          const reason = lensUnavailableReason(l);
          return (
            <SelectItem key={l} value={l} disabled={!!reason} style={{ color: INK }}>
              <span className="flex items-center gap-2 w-full">
                <LensIcon lens={l} />
                <span style={{ opacity: reason ? 0.9 : 1 }}>
                  {t(`statBrowse.lens.${l}.label`)}
                </span>
                {reason ? (
                  <span style={{ ...LABEL, marginLeft: 'auto', paddingLeft: 10 }}>{reason}</span>
                ) : null}
              </span>
            </SelectItem>
          );
        })}

      </SelectContent>

    </Select>
  );

  /* Top-of-page door into the full directory — a member whose course is
     missing should not have to exhaust the list to go looking.
   *
   * THIS BUTTON DOES NOT MATCH THE FIELD IT OPENS, AND THAT IS INTENDED.
   * The directory sheet's search field is on the canonical field treatment
   * (radius 14, 6%/10% stepping to 10%/28%). This button keeps A.PANEL at
   * radius 8 because it sits in a toolbar with three filter wells that share
   * exactly that treatment. A control's first duty is to its neighbours:
   * matching a field on another surface at the cost of breaking a row of four
   * is the wrong trade. Do not "fix" this to match the sheet. */
  const directorySearchButton = (compact: boolean) => (

    <button
      type="button"
      onClick={() => openDirectory(country, 'filter_bar')}
      aria-label={t('directorySheet.openA11y')}
      className={`${compact ? 'h-8 w-8' : 'h-10 w-10'} shrink-0 flex items-center justify-center`}
      style={{ background: A.PANEL, border: `1px solid ${A.BORDER}`, borderRadius: 8 }}
    >
      <Search className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} style={{ color: INK }} aria-hidden="true" />
    </button>
  );


  return (
    <div className="w-full">
      {/* The list's own head (BRIEF_COURSES_LIST_PHOTO_CARDS §2): caption and
          three figures for the scope the dropdowns have selected. Above the
          sticky bar, and not sticky itself. */}
      <ListScopeHeader region={region} country={country} figures={scopeFigures} lens={lens} countSentence={countSentence} baseRows={browseTruth?.baseRows ?? []} hasTracked={areaHasTracked} />
      {/* ── Applied filters (scroll away with the scope header) ──── */}
      <div className="-mx-4 px-4 pt-3.5" data-courses-list-dropdowns>
        {/* ITEMS-STRETCH IS THE DERIVATION. The search control is as tall as
            the two dropdowns because the row makes all three the same height -
            there is no matching number to go stale when the wells change. */}
        <div className="flex items-stretch gap-2">
          <div className="min-w-0 flex-1">{countrySelect(false)}</div>
          <div className="min-w-0 flex-1">{regionSelect(false)}</div>
          {/* INLINE SEARCH OVER WHAT IS ON SCREEN. The old "Edit" text opened the
              full directory sheet; that sheet keeps its three other doors (both
              empty states and the footer CTA), so nothing lost its entrance. */}
          <button
            type="button"
            onClick={() => {
              if (searchOpen) setNameQuery('');
              setSearchOpen((prev) => !prev);
            }}
            aria-label={t('statBrowse.search.open', { defaultValue: 'Search this list' })}
            aria-expanded={searchOpen}
            /* WIDTH UNCHANGED, HEIGHT INHERITED. The glyph keeps its own size
               and centres in the taller box; it is not scaled to fill it. */
            className={`w-10 shrink-0 flex items-center justify-center`}
            style={{ background: A.PANEL, border: `1px solid ${A.BORDER}`, borderRadius: WELL_RADIUS }}
          >
            {searchOpen ? (
              <X className="h-4 w-4" style={{ color: INK }} aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" style={{ color: INK }} aria-hidden="true" />
            )}
          </button>
        </div>
        {searchOpen ? (
          <div className="mt-2">
            <CoursesSearchField
              value={nameQuery}
              onChange={setNameQuery}
              padding="0"
              autoFocus
              placeholder={
                region || country
                  ? t('statBrowse.search.placeholderScope', {
                      defaultValue: 'Search {{scope}} courses',
                      scope: region ?? country,
                    })
                  : t('statBrowse.search.placeholderAll', { defaultValue: 'Search courses' })
              }
            />
          </div>
        ) : null}
      </div>

      {/* Sentinel: the chip row is stuck once this passes the row's own top. */}
      <div ref={chipSentinelRef} style={{ height: 0 }} aria-hidden="true" />
      {/* ── Board order: the ONLY sticky element, just below the islands ── */}
      <div
        ref={chipRowRef}
        className="-mx-4 px-4 sticky mt-2.5"
        data-courses-list-chips
        data-stuck={chipStuck ? 'true' : 'false'}
        style={{
          top: CHIP_ROW_TOP,
          zIndex: Z.stickyTabs,
          background: A.CANVAS,
          padding: '6px 16px 8px',
        }}
      >
        {/* Solid band up to the screen top behind the islands while stuck,
            so nothing shows above the row (replaces StickySafeAreaScrim). */}
        {chipStuck ? (
          <div aria-hidden="true" data-chip-row-band style={{ position: 'absolute', left: 0, right: 0, bottom: '100%', height: CHIP_ROW_TOP, background: A.CANVAS, pointerEvents: 'none' }} />
        ) : null}
        <RailChips
            options={browseBoards}
            value={lens}
            onChange={(value) => onLensChange(value as StatLens)}
            ariaLabel="Choose course board"
            align="center-when-fit"
            fixedTrailing
            trailing={<CourseListViewToggle view={view} onChange={changeView} />}
        />
        <div aria-hidden="true" data-chip-row-fade style={{ position: 'absolute', left: 0, right: 0, top: '100%', height: 12, background: `linear-gradient(${A.CANVAS}, transparent)`, pointerEvents: 'none' }} />
      </div>

      {/* ── List ────────────────────────────────────────────────── */}
      {isLoading ? (
        /* BRIEF_COURSES_SKELETONS 4.2-4.4: one shell per page row, the real gap,
           and the photo only — everything under the browse photo is conditional
           (plays-to line; CategoryScores returns null with no scores), so the
           photo is the card's smallest settled state. Square: the real photo is
           full-bleed with no radius. */
        <div aria-hidden className="mt-4 -mx-4">
          {view === 'list' ? <CourseListRowsShell count={STAT_BROWSE_PAGE_SIZE} /> : Array.from({ length: STAT_BROWSE_PAGE_SIZE }, (_, i) => (
            <Skeleton
              key={i}
              className="w-full"
              style={{ height: BROWSE_PHOTO_H, borderRadius: 0, marginBottom: i < STAT_BROWSE_PAGE_SIZE - 1 ? STAT_BROWSE_CARD_GAP : 0 }}
            />
          ))}
        </div>
      ) : showEmpty && areaHasTracked === null ? null : showEmpty &&
        areaHasTracked &&
        lens !== 'played' ? (

        /* Case (b): the area HAS tracked courses, none satisfies this lens.
           No Connect CTA — the handicap is what produced the tracked round. */
        <div className="mt-6 text-center">
          <h3 style={{ fontSize: 16, fontWeight: 700, color: INK }}>
            {t('statBrowse.empty.lensTitle', { lens: t(`statBrowse.lens.${lens}.label`) })}
          </h3>
          <p
            style={{
              fontSize: 13,
              color: INK_MUTE,
              marginTop: 4,
              lineHeight: 1.5,
              maxWidth: 320,
              marginLeft: 'auto',
              marginRight: 'auto',
            }}
          >
            {country && ['toughest', 'scoreable', 'lowest', 'chase'].includes(lens)
              ? `No scored rounds in ${region ?? country} yet.`
              : country
              ? t('statBrowse.empty.lensBody', {
                  count: trackedInArea ?? 0,
                  formatted: formatNumber(trackedInArea ?? 0),
                  country,
                })
              : t('statBrowse.empty.lensBodyAll', {
                  count: trackedInArea ?? 0,
                  formatted: formatNumber(trackedInArea ?? 0),
                })}
          </p>
          {/* 'played' has no eligibility filter, so it is guaranteed to have
              rows whenever the area has tracked courses. */}
          <button
            type="button"
            onClick={() => onLensChange('played')}
            className="w-full mt-4 h-11 rounded-xl text-[12px] font-bold uppercase tracking-[0.10em]"
            style={{ background: INK, color: INK_ON_LIGHT }}
          >
            {country
              ? t('statBrowse.empty.lensSwitch', { country })
              : t('statBrowse.empty.lensSwitchAll')}
          </button>
          {country ? (

            <button
              type="button"
              onClick={() => openDirectory(country, 'empty_state')}
              className="w-full mt-2 h-11 rounded-xl text-[12px] font-bold uppercase tracking-[0.10em]"
              style={{ background: SURFACE, border: `1px solid ${HAIRLINE_INK_10}`, color: INK }}
            >
              {t('statBrowse.empty.browse', { country })}
            </button>
          ) : null}
        </div>
      ) : showEmpty ? (
        country ? (

          <div
            className="mt-4 p-5"
            style={{
              background: 'rgba(247,147,30,0.10)',
              border: `1px solid rgba(247,147,30,0.42)`,
              borderRadius: 16,
            }}
          >
            <div style={{ fontSize: 28, lineHeight: 1 }}>
              <CountryFlag country={country} size="lg" />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: INK, marginTop: 10 }}>
              {t('statBrowse.empty.title', { country })}
            </h3>
            <p style={{ fontSize: 14, color: INK_MUTE, marginTop: 6, lineHeight: 1.5 }}>
              {t('statBrowse.empty.body', {
                count: countryEntry?.directory_total ?? 0,
                country,
              })}
            </p>
            {ownHandicap.settled && !ownHandicap.noHandicap && <button
              type="button"
              onClick={() => {
                analyticsEvents.track('stat_browse_connect_tapped', {
                  country,
                  source: 'stat_browse_empty',
                });
                navigate('/handicap');
              }}
              className="w-full mt-4 h-11 rounded-xl text-white text-[12px] font-bold uppercase tracking-[0.10em]"
              style={{ background: AMBER }}
            >
              {t('statBrowse.empty.connect')}
            </button>}
            <button
              type="button"
              onClick={() => openDirectory(country, 'empty_state')}
              className="w-full mt-2 h-11 rounded-xl text-[12px] font-bold uppercase tracking-[0.10em]"
              style={{ background: SURFACE, border: `1px solid ${HAIRLINE_INK_10}`, color: INK }}
            >
              {t('statBrowse.empty.browse', { country })}
            </button>
          </div>
        ) : (
          <div className="mt-6 text-center">
            <h3 style={{ fontSize: 16, fontWeight: 700, color: INK }}>
              {t('statBrowse.empty.nothingTitle')}
            </h3>
            <p style={{ fontSize: 13, color: INK_MUTE, marginTop: 4 }}>
              {t('statBrowse.empty.nothingBody')}
            </p>
          </div>
        )
      ) : (
        <div className="mt-4 -mx-4">
          {view === 'list' && visibleRows.length > 0 ? <CourseListColumns lens={lens} /> : null}
          {/* A SEARCH THAT MATCHES NOTHING IS NOT AN EMPTY AREA: it says so in
              its own words and leaves the area's empty states alone. */}
          {searching && filteredRows.length === 0 ? (
            <div className="px-4" style={{ fontSize: 13, color: INK_MUTE }}>
              {t('statBrowse.search.noMatch', {
                defaultValue: 'No course on this list matches {{query}}.',
                query: nameQuery.trim(),
              })}
            </div>
          ) : null}
          {visibleRows.map((row, i) => {
            const rank = positions.get(row.course_id) ?? null;
            const holder = holders.map.get(row.course_id) ?? null;
            const recordMine = !!user?.id && holder?.holderId === user.id;
            const onOpen = () => {
              analyticsEvents.track('stat_browse_course_opened', { course_id: row.course_id, lens, rank });
              navigate(`/courses/${row.course_id}`);
            };
            const dividerBefore = i === firstUnrankedIndex;
            const gapBelow = view !== 'list' && i < visibleRows.length - 1 && i + 1 !== firstUnrankedIndex;
            return (
              <React.Fragment key={row.course_id}>
                {dividerBefore ? <div className={`ct118-divider${view === 'list' ? ' ct118-list-divider' : ''}`} data-ct118-divider>Fewer than 2 ratings</div> : null}
                <div data-ct118-unranked={lens === 'rated' && rank == null ? '' : undefined} style={{ marginBottom: gapBelow ? STAT_BROWSE_CARD_GAP : 0 }}>
                  {view === 'list' ? <CourseListRow playedTick="courses_list" row={row} lens={lens} rank={rank} recordMine={recordMine} onClick={onOpen} /> : <BrowseCourseCard
                    playedTick="courses_list"
                    row={row}
                    lens={lens}
                    rank={rank}
                    players={holders.players?.get(row.course_id) ?? []}
                    difficultyPercentile={browseTruth?.difficultyPercentiles.get(row.course_id)}
                    holder={holder}
                    viewerId={user?.id}
                    onClick={onOpen}
                  />}
                </div>
              </React.Fragment>
            );
          })}


          {isPaging && (
            <div className="px-4" style={{ fontSize: 13, color: INK_MUTE }}>
              {t('statBrowse.loadingMore')}
            </div>
          )}

          {hasMoreRows && (
            <div ref={loadSentinelRef} style={{ height: 1 }} aria-hidden="true" />
          )}
        </div>
      )}

      {/* ── Directory floor ─────────────────────────────────────── */}
      {(lens === 'rated' ? !isLoading && visibleRows.length >= filteredRows.length : rows.length >= totalCount) && (
        <div
          className="mt-6 p-4"
          style={{ background: SURFACE, border: `1px solid ${HAIRLINE_INK_8}`, borderRadius: 14 }}
        >
          <h3 style={{ fontSize: 15, fontWeight: 700, color: INK }}>
            {t('statBrowse.directory.title')}
          </h3>
          <p style={{ fontSize: 13, color: INK_MUTE, marginTop: 4, lineHeight: 1.45 }}>
            {t('statBrowse.directory.body', {
              count: directoryRemaining,
              total: formatNumber(directoryRemaining),
            })}

          </p>
          <button
            type="button"
            onClick={() => openDirectory(null, 'footer')}
            className="w-full mt-3 h-11 rounded-xl text-[11.5px] font-bold uppercase tracking-[0.10em]"
            style={{ background: A.CANVAS, border: `1px solid ${HAIRLINE_INK_10}`, color: INK }}
          >
            {t('statBrowse.directory.cta')}
          </button>
        </div>
      )}

    </div>
  );
};

export default StatBrowse;
