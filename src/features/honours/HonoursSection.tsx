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
import { closestBar, closestLine, closestNext, closestNextWithFill, earnedInOrder, grouped, honourKey, lowerIsBetter, proClosestNext, tileLabel, top100ListRow, type ClosestRow, type HonourTarget, type ProHonourKind } from './honourRules';
import type { HonourRow } from './honourTypes';
import { somethingElseIsOpen } from './honourSheetAvailability';
import { useMemberTitles } from './useTitles';
import { TitlesBlock, TitlesShell, Top100Lists } from '@/features/titles/TitlesBlock';
import { TitleSheet } from '@/features/titles/TitleSheet';
import { titlesPlan, type TitleTarget } from '@/features/titles/titleRules';
import Top100CollectionPage from '@/features/top100-collection/Top100CollectionPage';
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
  const data = query.data;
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
    if (!intent || !isSelf || !data?.visible) return;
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
    return (
      <Section86 testId="honours">
        <div data-honours="loading" aria-hidden="true">
          <Head86 kicker="Honours" title="" />
          <div className="hon-sec"><Grid>{SHELLS.map((i) => (
            <div className="hon-shell" key={i} data-honour-shell><span className="hon-sk sq" /><span className="hon-sk ln" /><span className="hon-sk ln2" /></div>
          ))}</Grid><TitlesShell year={new Date().getFullYear()} /></div>
        </div>
      </Section86>
    );
  }
  if (!data || !data.visible) return null;

  const own = isSelf && data.own !== false;
  const earned = earnedInOrder(data.honours);
  /* Brief 245: a pro has no handicap to connect, so never the connect state. */
  const connected = !!pro || data.connected !== false;
  const titles = titlesQuery.data ?? null;
  const titlesOwn = own && titles?.own !== false;
  const plan = titlesPlan(titles, titlesOwn);
  /* Brief 237: every list the read sends, in its order; earned ones also stay as tiles in the grid. */
  const lists = titlesOwn && titles ? titles.top100_progress.filter((p) => top100ListRow(p) != null) : [];
  /* Someone else with nothing earned, held or led: no section at all. */
  if (!own && earned.length === 0 && !plan) return null;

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
  } else if (earned.length === 0) {
    state = 'none';
    const rows = pro ? proClosestNext(data.honours, pro) : closestNextWithFill(data.honours);
    body = checklist ? <>
      <p className="hon-none" data-honours-none>None yet. Here is where you stand.</p>
      <div className="hon-next nofirst" data-honours-checklist>{checklist}</div>
      {rows.length > 0 && <ClosestRows rows={rows} first onOpen={openRow} />}
    </> : <>
      <p className="hon-none" data-honours-none>None yet. These are the closest.</p>
      {rows.length > 0 && <ClosestRows rows={rows} first={false} onOpen={openRow} />}
    </>;
  } else {
    state = 'earned';
    /* Brief 245 ruling: a pro's list is their own three kinds, in their fixed order. */
    const rows = pro ? proClosestNext(data.honours, pro) : closestNext(data.honours);
    body = <>
      <Grid>{tiles}</Grid>
      {checklist && <div className="hon-next" data-honours-checklist>{checklist}</div>}
      {rows.length > 0 && <ClosestRows rows={rows} first onOpen={openRow} />}
    </>;
  }

  return (
    <Section86 testId="honours">
      <div data-honours={state}>
        <Head86 kicker="Honours" title="" meta={earned.length > 0 ? <span className="hon-count" data-honours-count>{earned.length} earned</span> : undefined} />
        <div className="hon-sec">
          {body}
          {lists.length > 0 && <Top100Lists rows={lists} onOpen={(p) => openHonour('top100', p.scope_key,
            data.honours.find((row) => row.kind === 'top100' && scopeOf(row) === p.scope_key))} />}
          {plan && <TitlesBlock titles={titles} own={titlesOwn} onOpen={setTitleOpen} />}
        </div>
      </div>
      {collectionSlug && <Top100CollectionPage userId={userId} own={own} slug={collectionSlug} onClose={() => setCollectionSlug(null)} />}
      {titleOpen && <TitleSheet kind={titleOpen.kind} scope={titleOpen.scope} year={titleOpen.year} onClose={() => setTitleOpen(null)} />}
      {open && <HonourSheet userId={userId} kind={open.kind} scope={open.scope} seed={open.seed} isSelf={own} onClose={() => setOpen(null)}
        onOpenResults={onOpenResults} onOpenRanking={onOpenRanking} onOpenCoaching={onOpenCoaching} />}
    </Section86>
  );
};

export default HonoursSection;
