/** Brief 225 §3 — Honours on a golfer's Overview, between Form and the Top 10.
 *  Six states, from the signed-off mock: yours with honours, someone else's,
 *  yours with none yet, yours not connected, nothing to show, and loading.
 *  The read decides who sees what; this file never widens it. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from './HonourMedal';
import { HonourSheet } from './HonourSheet';
import { useMemberHonours } from './useHonours';
import { closestBar, closestLine, closestNextWithFill, earnedInOrder, grouped, honourKey, lowerIsBetter, proClosestNext, tileLabel, type ClosestRow, type HonourTarget, type ProHonourKind } from './honourRules';
import type { HonourRow } from './honourTypes';
import { somethingElseIsOpen } from './honourSheetAvailability';
import { useMemberTitles } from './useTitles';
import { TitlesBlock, TitlesShell } from '@/features/titles/TitlesBlock';
import { Top100Courses, Top100CoursesLive, Top100CoursesShell, top100CourseTiles, top100ShortLabel } from '@/features/top100-collection/Top100Courses';
import { useTop100ListCounts } from '@/features/top100-collection/useTop100Card';
import { TitleSheet } from '@/features/titles/TitleSheet';
import { titlesPlan, type TitleTarget } from '@/features/titles/titleRules';
import Top100CollectionPage from '@/features/top100-collection/Top100CollectionPage';
import { QueryClientContext } from '@tanstack/react-query';
import { isCollectionTop100Honour } from '@/features/top100-collection/collectionRules';
import './honours.css';

/** Not connected and nothing earned: the four the mock shows, figure "?". */
const LOCKED_TILES: Array<{ kind: string; label: string }> = [
  { kind: 'course_records', label: 'Course records' },
  { kind: 'courses_played', label: 'Courses played' },
  { kind: 'eagles', label: 'Eagles' },
  { kind: 'crowns', label: 'Crowns' },
];
const SHELLS = [0, 1, 2, 3, 4, 5, 6, 7];

interface Props {
  userId: string;
  isSelf: boolean;
  /** Opens the same connect flow the Handicap tab uses when unconnected. */
  onConnect: () => void;
  /** `?honour=` deep link, already parsed; consumed once the section is up. */
  intent?: HonourTarget | null;
  onIntentConsumed?: () => void;
  /** Brief 235: `?title=` deep link, already parsed; anyone's profile. */
  titleIntent?: TitleTarget | null;
  onTitleIntentConsumed?: () => void;
  /** Brief 245: a verified pro's kind. A pro is never shown the connect state. */
  pro?: ProHonourKind | null;
  /** Brief 245: the owner's Top coach checklist, drawn between the tiles and Closest next. */
  checklist?: React.ReactNode;
  /** Brief 245: where a pro honour's sheet button goes. */
  onOpenResults?: () => void;
  onOpenRanking?: () => void;
  onOpenCoaching?: () => void;
}

const scopeOf = (row: { scope_key?: string | null }) => row.scope_key ?? '';

const Grid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="hon-grid" data-honours-grid>{children}</div>
);

const ClosestRows: React.FC<{ rows: ClosestRow[]; first: boolean; onOpen: (row: HonourRow) => void }> = ({ rows, first, onOpen }) => (
  <div className={`hon-next${first ? '' : ' nofirst'}`} data-honours-closest>
    {first && <span className="ov48-kicker">Closest next</span>}
    {rows.map((c) => (
      <Pressable as="button" key={honourKey(c.row)} className="hon-nrow" innerClassName="hon-nrow-in" innerStyle={{ display: 'flex' }}
        data-honour-closest={honourKey(c.row)} aria-label={`${c.row.label}, ${closestLine(c)}`}
        onPress={() => { void analyticsEvents.track('honour_closest_tap', { kind: c.row.kind, scope: scopeOf(c.row) }); onOpen(c.row); }}>
        <HonourMedal kind={c.row.kind} tier={c.nextTier} size={34} locked />
        <span className="hon-grow">
          <b>{c.row.label}</b>
          <span className="hon-nline">{closestLine(c)}</span>
          <span className="hon-bar" aria-hidden="true"><i style={{ width: closestBar(c) }} /></span>
        </span>
      </Pressable>
    ))}
  </div>
);

export const HonoursSection: React.FC<Props> = ({ userId, isSelf, onConnect, intent, onIntentConsumed, titleIntent, onTitleIntentConsumed, pro = null, checklist, onOpenResults, onOpenRanking, onOpenCoaching }) => {
  const query = useMemberHonours(userId);
  /* Brief 235 §1c: started with the honours read, so the section settles once. */
  const titlesQuery = useMemberTitles(userId);
  const [titleOpen, setTitleOpen] = React.useState<TitleTarget | null>(null);
  const [open, setOpen] = React.useState<{ kind: string; scope: string; seed?: HonourRow } | null>(null);
  const [collectionSlug, setCollectionSlug] = React.useState<string | null>(null);
  /* Brief 267: your own row reads whether you have opened a collection yet, for its "New" label. */
  const hasQueryClient = React.useContext(QueryClientContext) != null;
  /* Brief 272: someone else's lists show from one stamp, read here so a member with stamps
     but no honours still gets the section. */
  const listCounts = useTop100ListCounts(userId, !isSelf);
  const data = query.data;
  const openTop100 = (scope: string) => openHonour('top100', scope, data?.honours.find((row) => row.kind === 'top100' && scopeOf(row) === scope));
  const openHonour = (kind: string, scope: string, seed?: HonourRow) => {
    if (isCollectionTop100Honour(kind, scope)) {
      setOpen(null);
      setCollectionSlug(scope);
    } else {
      setOpen({ kind, scope, seed });
    }
  };

  /* The deep link opens its sheet once the section has something to stand on. */
  const intentKey = intent ? `${intent.kind}:${intent.scope}` : null;
  React.useEffect(() => {
    // Brief 277: a Top 100 passport link opens on anyone's profile; every other honour link stays the owner's.
    if (!intent || !(isSelf || isCollectionTop100Honour(intent.kind, intent.scope)) || !data?.visible) return;
    let timer: number;
    const tryOpen = () => {
      if (somethingElseIsOpen()) {
        timer = window.setTimeout(tryOpen, 800);
        return;
      }
      const seed = data.honours.find((row) => row.kind === intent.kind && scopeOf(row) === intent.scope);
      openHonour(intent.kind, intent.scope, seed);
      onIntentConsumed?.();
    };
    /* Let a same-render earned moment commit before inspecting sheet state. */
    timer = window.setTimeout(tryOpen, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intentKey, isSelf, data?.visible]);

  /* Brief 235 §6: `?title=` opens its sheet once Honours is up, on anyone's profile. */
  const titleIntentKey = titleIntent ? `${titleIntent.kind}:${titleIntent.scope}:${titleIntent.year}` : null;
  const settled = !query.isPending && !titlesQuery.isPending;
  React.useEffect(() => {
    if (!titleIntent || !settled || !data?.visible) return;
    let timer: number;
    const tryOpen = () => {
      if (somethingElseIsOpen()) {
        timer = window.setTimeout(tryOpen, 800);
        return;
      }
      setTitleOpen(titleIntent);
      onTitleIntentConsumed?.();
    };
    timer = window.setTimeout(tryOpen, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titleIntentKey, settled, data?.visible]);

  if (query.isPending || titlesQuery.isPending) {
    return (<>
      <Section86 testId="honours">
        <div data-honours="loading" aria-hidden="true">
          <Head86 kicker="Honours" title="" />
          <div className="hon-sec"><Grid>{SHELLS.map((i) => (
            <div className="hon-shell" key={i} data-honour-shell><span className="hon-sk sq" /><span className="hon-sk ln" /><span className="hon-sk ln2" /></div>
          ))}</Grid><TitlesShell year={new Date().getFullYear()} /></div>
        </div>
      </Section86>
      <Top100CoursesShell />
    </>);
  }
  if (!data || !data.visible) return null;

  const own = isSelf && data.own !== false;
  /* Brief 266: the Top 100 lists leave the grid for their own section underneath. */
  const earned = earnedInOrder(data.honours).filter((row) => row.kind !== 'top100');
  /* Brief 245: a pro has no handicap to connect, so never the connect state. */
  const connected = !!pro || data.connected !== false;
  const titles = titlesQuery.data ?? null;
  const titlesOwn = own && titles?.own !== false;
  const plan = titlesPlan(titles, titlesOwn);
  /* Brief 266: own profile, every list the titles read sends; someone else's, only the lists they have earned. */
  const visitorLists = !own && listCounts.data ? listCounts.data.map((row) => ({ scope: row.scope_key, label: top100ShortLabel(row.scope_key, row.label), value: Number(row.value) || 0, tier: null })) : null;
  const top100Tiles = visitorLists ?? top100CourseTiles(data.honours, titlesOwn && titles ? titles.top100_progress : null, own);
  /* Someone else with nothing earned, held or led: no section at all. */
  if (!own && earned.length === 0 && !plan && top100Tiles.length === 0) return null;

  const openRow = (row: HonourRow) => openHonour(row.kind, scopeOf(row), row);
  const tiles = earned.map((row) => (
    <Pressable as="button" key={honourKey(row)} className="hon-tile" innerClassName="hon-tile-in" innerStyle={{ display: 'flex' }}
      data-honour-tile={honourKey(row)} aria-label={`${row.label}, ${row.value}, ${row.tier}`}
      onPress={() => { void analyticsEvents.track('honour_tile_tap', { kind: row.kind, scope: scopeOf(row), own }); openRow(row); }}>
      <HonourMedal kind={row.kind} tier={row.tier} size={60} />
      <b className="hon-fig">{lowerIsBetter(row) ? grouped(Number(row.value) || 0) : row.value}</b>
      <span className="hon-lab">{tileLabel(row)}</span>
    </Pressable>
  ));

  let state: 'earned' | 'visitor' | 'none' | 'unconnected';
  let body: React.ReactNode;
  if (!own) {
    state = 'visitor';
    body = tiles.length > 0 ? <Grid>{tiles}</Grid> : null;
  } else if (!connected) {
    state = 'unconnected';
    body = <>
      <Grid>{earned.length > 0 ? tiles : LOCKED_TILES.map((tile) => (
        <div className="hon-tile-in" key={tile.kind} data-honour-locked={tile.kind}>
          <HonourMedal kind={tile.kind} tier={null} size={60} locked />
          <b className="hon-fig">?</b>
          <span className="hon-lab">{tile.label}</span>
        </div>
      ))}</Grid>
      <div className="hon-unlock" data-honours-unlock>
        <b>You've probably earned some already</b>
        <p>Connect your handicap and we go through every round you've played: courses, eagles, holes in one, course records and crowns. Reviews and hole photos count straight away.</p>
        <Pressable as="button" className="hon-btn solid wide" innerClassName="hon-btn-in" data-honours-connect
          onPress={() => { void analyticsEvents.track('honour_connect_tap'); onConnect(); }}>Connect handicap</Pressable>
      </div>
    </>;
  } else if (earned.length === 0 && pro) {
    state = 'none';
    /* Brief 245: a pro keeps their own Closest next (Brief 266 leaves pros as they are). */
    const rows = proClosestNext(data.honours, pro);
    body = checklist ? <>
      <p className="hon-none" data-honours-none>None yet. Here is where you stand.</p>
      <div className="hon-next nofirst" data-honours-checklist>{checklist}</div>
      {rows.length > 0 && <ClosestRows rows={rows} first onOpen={openRow} />}
    </> : <>
      <p className="hon-none" data-honours-none>None yet. These are the closest.</p>
      {rows.length > 0 && <ClosestRows rows={rows} first={false} onOpen={openRow} />}
    </>;
  } else if (earned.length === 0) {
    state = 'none';
    /* Brief 266: no Closest next list; the nearest four show as locked tiles with where the member stands. */
    const rows = closestNextWithFill(data.honours.filter((row) => row.kind !== 'top100'), 4);
    body = <>
      {rows.length > 0 && <Grid>{rows.map((c) => (
        <Pressable as="button" key={honourKey(c.row)} className="hon-tile" innerClassName="hon-tile-in" innerStyle={{ display: 'flex' }}
          data-honour-locked-tile={honourKey(c.row)} aria-label={`${c.row.label}, ${lowerIsBetter(c.row) ? grouped(c.value) : c.value}`}
          onPress={() => { void analyticsEvents.track('honour_closest_tap', { kind: c.row.kind, scope: scopeOf(c.row) }); openRow(c.row); }}>
          <HonourMedal kind={c.row.kind} tier={c.nextTier} size={60} locked />
          <b className="hon-fig">{lowerIsBetter(c.row) ? grouped(c.value) : c.value}</b>
          <span className="hon-lab">{tileLabel(c.row)}</span>
        </Pressable>
      ))}</Grid>}
      <p className="hon-none" data-honours-none>None yet. Tap one to see what it takes.</p>
    </>;
  } else {
    state = 'earned';
    /* Brief 266: golfers lose Closest next; a pro keeps their own three (Brief 245 ruling). */
    const rows = pro ? proClosestNext(data.honours, pro) : [];
    body = <>
      <Grid>{tiles}</Grid>
      {checklist && <div className="hon-next" data-honours-checklist>{checklist}</div>}
      {rows.length > 0 && <ClosestRows rows={rows} first onOpen={openRow} />}
    </>;
  }

  /* Someone else with only Top 100 lists earned: no Honours heading, just the lists. */
  const showHonoursBlock = own || earned.length > 0 || !!plan;
  return (
    <>
    {showHonoursBlock && <Section86 testId="honours">
      <div data-honours={state}>
        <Head86 kicker="Honours" title="" meta={earned.length > 0 ? <span className="hon-count" data-honours-count>{earned.length} earned</span> : undefined} />
        <div className="hon-sec">
          {body}
          {plan && <TitlesBlock titles={titles} own={titlesOwn} onOpen={setTitleOpen} />}
        </div>
      </div>
    </Section86>}
    {own && hasQueryClient
      ? <Top100CoursesLive userId={userId} tiles={top100Tiles} own={own} onOpen={openTop100} />
      : <Top100Courses tiles={top100Tiles} own={own} onOpen={openTop100} />}
      {collectionSlug && <Top100CollectionPage userId={userId} own={own} slug={collectionSlug} onClose={() => setCollectionSlug(null)} />}
      {titleOpen && <TitleSheet kind={titleOpen.kind} scope={titleOpen.scope} year={titleOpen.year} onClose={() => setTitleOpen(null)} />}
      {open && <HonourSheet userId={userId} kind={open.kind} scope={open.scope} seed={open.seed} isSelf={own} onClose={() => setOpen(null)}
        onOpenResults={onOpenResults} onOpenRanking={onOpenRanking} onOpenCoaching={onOpenCoaching} />}
    </>
  );
};

export default HonoursSection;
