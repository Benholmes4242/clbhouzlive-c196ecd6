/**
 * FullBoardSheet — full-height house sheet that mounts the existing
 * BoardTable with the event's rows + meta. No new row renderer; cut state
 * is derived inline from the same fields LeaderboardTab uses.
 *
 * Row taps open the SAME inline expand as the tour overview hero board
 * (HeroRoundPanel: hole marks, round chips, nine totals, "Full scorecard"
 * button) — one row open at a time, tapping it again closes it. The
 * panel's "Full scorecard" and rows with no started round still forward
 * to the ONE ScorecardSheet.
 *
 * Brief 117 owns the sheet-only head, search and aggregate figures. Every
 * figure derives from entries/meta/todayFromEntry already supplied here;
 * no query or table read is added. Other LiveBoard callers keep their head.
 */
import { SHEET_CANVAS, SHEET_CARD, SHEET_CARD_EDGE, SHEET_EDGE, SHEET_FIELD } from '@/lib/tokens/surfaces';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X } from 'lucide-react';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Skeleton } from '@/components/ui/skeleton';
import { SearchFieldBox } from '@/features/search-v2/components/SearchField';
import { LiveBoard } from '../../leaderboard/LiveBoard';
import { boardGridTemplate, computeBoardColumns, todayFromEntry, type BoardEntry, type CutState } from '../../leaderboard/BoardTable';
import { ScorecardSheet, type ScorecardSheetTarget } from '../../leaderboard/ScorecardSheet';
import type { TournamentMeta } from '../../leaderboard/useTournamentMeta';
import { resolveCutDisplay, tournamentIsFinished } from '../../_shared/cutDisplay';
import { FONT, INK, TOPAR_UNDER_DARK } from '../../_shared/tokens';
import { resolveBoardEntity, teamNamesNeedInitials } from '../../_shared/boardEntity';
import { HeroRoundPanel } from './HeroRoundPanel';
import { heroDefaultRound, heroStartedRounds } from './heroRoundRules';
import {
  filterFullBoard,
  fullBoardFieldAverage,
  fullBoardFinished,
  fullBoardKicker,
  fullBoardMetaLine,
  fullBoardTiles,
} from './fullBoardRules';

interface Props {
  open: boolean;
  onClose: () => void;
  tournamentId: string;
  meta: TournamentMeta | null;
  entries: BoardEntry[];
}

const FB117_LIVE = '#3DDC97';
const NONE_CUT: CutState = { kind: 'none', cutline: null, extraCount: 0 };

function isDemoted(s?: string | null): boolean {
  const u = (s || '').toUpperCase();
  return u === 'MC' || u === 'CUT' || u === 'WD' || u === 'DQ' || u === 'MDF' || u === 'DNS';
}

export function FullBoardSheet({ open, onClose, tournamentId, meta, entries }: Props) {
  const { t } = useTranslation('tourhub');
  const [target, setTarget] = useState<ScorecardSheetTarget | null>(null);
  const [expanded, setExpanded] = useState<{ playerId: string; round: number } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    setExpanded(null);
    setTarget(null);
    setSearchOpen(false);
    setSearchQuery('');
  }, [tournamentId, open]);
  useEffect(() => { if (searchOpen) searchInputRef.current?.focus(); }, [searchOpen]);
  const needsInitials = useMemo(() => teamNamesNeedInitials(entries), [entries]);
  const finished = !!meta && fullBoardFinished(meta);
  const currentRound = meta?.current_round ?? null;
  const columns = useMemo(
    () => computeBoardColumns(entries, currentRound, finished),
    [entries, currentRound, finished],
  );
  const kicker = meta ? fullBoardKicker(meta, columns) : null;
  const tiles = useMemo(
    () => meta ? fullBoardTiles(entries, meta, columns) : [],
    [entries, meta, columns],
  );
  const fieldAverage = useMemo(
    () => fullBoardFieldAverage(entries, columns, currentRound),
    [entries, columns, currentRound],
  );
  const filteredEntries = useMemo(() => filterFullBoard(entries, searchQuery), [entries, searchQuery]);
  const searchActive = searchQuery.trim().length > 0;

  const cutState: CutState = useMemo(() => {
    const extra = entries.filter((e) => {
      const u = (e.status || '').toUpperCase();
      return u === 'CUT' || u === 'MC' || u === 'MDF';
    }).length;
    // Shared guard: a stale projected_cutline is never shown after the cut lands.
    const cut = resolveCutDisplay({
      status: meta?.status ?? null,
      currentRound: meta?.current_round ?? null,
      cutRound: meta?.cut_round ?? null,
      cutline: meta?.cutline ?? null,
      projectedCutline: meta?.projected_cutline ?? null,
    });
    if (cut.kind === 'actual') return { kind: 'actual', cutline: cut.cutline as number, extraCount: extra };
    if (cut.kind === 'projected') return { kind: 'projected', cutline: cut.cutline as number, extraCount: 0 };
    return { kind: 'none', cutline: null, extraCount: 0 };
  }, [meta, entries]);

  const openScorecard = (e: BoardEntry) => {
    if (!e.player?.id) return;
    setTarget({
      playerId: e.player.id,
      playerName: resolveBoardEntity(e, needsInitials).lines.join(' / '),
      countryCode: e.player?.country_code ?? e.player?.country ?? null,
      position: e.position ?? null,
      positionTied: e.position_tied ?? null,
      total: e.score ?? null,
      today: todayFromEntry(e, meta?.current_round ?? null),
      thru: e.thru ?? null,
      status: e.status ?? null,
    });
  };

  /* Row tap = the hero board's inline expand. One row open at a time;
     tapping the open row closes it. A row with no started round goes
     straight to the ScorecardSheet, exactly as the hero board does. */
  const handleRow = (e: BoardEntry) => {
    const pid = e.player?.id;
    if (!pid) return;
    if (expanded?.playerId === pid) { setExpanded(null); return; }
    const started = heroStartedRounds(e, meta?.current_round ?? null);
    const defaultRound = heroDefaultRound(started, meta?.current_round ?? null);
    if (defaultRound == null) { openScorecard(e); return; }
    setExpanded({ playerId: pid, round: defaultRound });
  };

  const panelRounds = useMemo(() => {
    const cols = computeBoardColumns(entries, meta?.current_round ?? null, tournamentIsFinished(meta?.status));
    return Math.max(...cols.rounds, meta?.current_round ?? 1);
  }, [entries, meta]);

  const renderExpandedRow = (e: BoardEntry) => {
    const pid = e.player?.id;
    if (!pid || !expanded || expanded.playerId !== pid) return null;
    return (
      <HeroRoundPanel
        key={pid}
        tournamentId={tournamentId}
        playerId={pid}
        round={expanded.round}
        rounds={panelRounds}
        startedRounds={heroStartedRounds(e, meta?.current_round ?? null)}
        boardUpdatedAt={0}
        onRound={(round) => setExpanded({ playerId: pid, round })}
        onFull={() => openScorecard(e)}
      />
    );
  };

  const headerLead = (
    <button
      type="button"
      data-fb117-search
      aria-label={searchOpen ? t('board.search.closeAria') : t('board.search.openAria')}
      onClick={() => {
        if (searchOpen) setSearchQuery('');
        setSearchOpen(value => !value);
      }}
      style={{
        width: 28,
        height: 28,
        borderRadius: 9,
        border: '1px solid rgba(255,255,255,0.14)',
        background: 'transparent',
        color: 'rgba(248,250,252,0.75)',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        placeItems: 'center',
        padding: 0,
        cursor: 'pointer',
      }}
    >
      {searchOpen ? <X size={13} /> : <Search size={13} />}
    </button>
  );

  const aboveHeader = searchOpen ? (
    <div style={{ margin: '12px 16px 0', display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
      <SearchFieldBox
        ref={searchInputRef}
        variant="board"
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder={t('board.search.placeholder')}
      />
      <span data-fb117-count style={{ flex: '0 0 auto', color: 'rgba(248,250,252,0.4)', fontSize: 12, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
        {filteredEntries.length} of {entries.length}
      </span>
    </div>
  ) : null;

  const loadingTemplate = boardGridTemplate(columns);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabelledBy="tournament-full-board-sheet-title"
      style={{ height: 'auto', maxHeight: '85dvh' }}
    >
      <div
        className="full-board-sheet"
        style={{
          fontFamily: FONT,
          height: 'auto', maxHeight: '85dvh',
          display: 'flex', flexDirection: 'column',
          /* ONE surface for the whole sheet: rows, the sticky column head
             and the hole-mark rings all read these variables. */
          ['--tour-board-canvas' as string]: SHEET_CANVAS,
          ['--tour-board-head' as string]: 'rgba(10,10,12,.94)',
          ['--hero-round-surface' as string]: SHEET_CANVAS,
          ['--hero-board-side' as string]: '20px',
        }}
      >
        <div style={{ padding: '0 20px 14px' }}>
          {meta && kicker ? (
            <>
              <div
                data-fb117-kicker={kicker.kind}
                style={{ display: 'flex', alignItems: 'center', gap: 7, color: kicker.kind === 'live' ? FB117_LIVE : 'rgba(248,250,252,0.7)', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', lineHeight: 1.2, textTransform: 'uppercase' }}
              >
                {kicker.kind === 'live' && <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: '50%', background: FB117_LIVE, flex: '0 0 auto' }} />}
                <span>{kicker.text}</span>
              </div>
              <h2
                id="tournament-full-board-sheet-title"
                style={{ margin: '6px 0 0', color: INK, fontSize: 22, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.12, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', whiteSpace: 'normal' }}
              >
                {meta.name}
              </h2>
              <div data-fb117-meta style={{ marginTop: 5, fontSize: 12.5, lineHeight: 1.3, color: 'rgba(248,250,252,0.55)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {fullBoardMetaLine(meta, t('overview.fieldStrength.playersCount', { count: entries.length }))}
              </div>
            </>
          ) : (
            <div data-fb117-loading-head>
              <Skeleton style={{ width: 90, height: 11 }} />
              <h2 id="tournament-full-board-sheet-title" style={{ margin: '6px 0 0', lineHeight: 1 }}><Skeleton style={{ width: '86%', height: 22 }} /></h2>
              <Skeleton style={{ width: '60%', height: 12, marginTop: 5 }} />
            </div>
          )}
        </div>

        {meta && tiles.length > 0 ? (
          <div data-fb117-tiles style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, padding: '0 16px' }}>
            {tiles.map(tile => (
              <div key={tile.key} data-fb117-tile={tile.key} style={{ minWidth: 0, borderRadius: 16, background: SHEET_CARD, border: `1px solid ${SHEET_CARD_EDGE}`, padding: '11px 10px' }}>
                <span style={{ display: 'block', color: 'rgba(248,250,252,0.5)', fontSize: 9, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase' }}>{tile.label}</span>
                <b style={{ display: 'block', marginTop: 4, color: tile.underPar ? TOPAR_UNDER_DARK : INK, fontSize: 21, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{tile.value}</b>
                <small style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', marginTop: 5, color: 'rgba(248,250,252,0.55)', fontSize: 11, lineHeight: 1.3 }}>{tile.caption}</small>
              </div>
            ))}
          </div>
        ) : !meta ? (
          <div data-fb117-tile-bones style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, padding: '0 16px' }}>
            {[0, 1, 2].map(index => <Skeleton key={index} style={{ height: 64, borderRadius: 16 }} />)}
          </div>
        ) : null}

        {/* Column header stays inside BoardTable in lockstep with every row. */}
        <div style={{ overflowY: 'auto', flex: 1, minHeight: 0, willChange: 'transform', background: SHEET_CANVAS }}>
          <LiveBoard
            tournamentId={tournamentId}
            enabled={open}
            tourSlug={meta?.tour_code}
            entries={filteredEntries}
            fullEntries={entries}
            cutState={searchActive ? NONE_CUT : cutState}
            currentRound={meta?.current_round ?? null}
            complete={finished}
            onFull={handleRow}
            headerTop={0}
            expandedId={expanded?.playerId ?? null}
            renderExpanded={renderExpandedRow}
            hideKicker
            hideYourPlayers={searchActive}
            fieldAverage={searchActive ? null : fieldAverage}
            headerLead={headerLead}
            aboveHeader={aboveHeader}
          />
          {entries.length === 0 ? (
            <div data-fb117-row-bones>
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} data-fb117-row-bone style={{ display: 'grid', gridTemplateColumns: loadingTemplate, columnGap: columns.gap, alignItems: 'center', minHeight: 31, padding: '4px 16px' }}>
                  <Skeleton style={{ width: '65%', maxWidth: 110, height: 10, minWidth: 0 }} />
                  {columns.rounds.map(round => <Skeleton key={round} style={{ width: 18, height: 10, justifySelf: 'center' }} />)}
                  {columns.showThru && <Skeleton style={{ width: 18, height: 10, justifySelf: 'center' }} />}
                  <Skeleton style={{ width: 20, height: 10, justifySelf: 'center' }} />
                  {columns.showPrize && <Skeleton style={{ width: 24, height: 10, justifySelf: 'center' }} />}
                </div>
              ))}
            </div>
          ) : searchActive && filteredEntries.length === 0 ? (
            <div data-fb117-no-match style={{ padding: '16px 20px', color: 'rgba(248,250,252,0.55)', fontSize: 13, lineHeight: 1.45 }}>
              No players match &quot;{searchQuery.trim()}&quot;
            </div>
          ) : null}
        </div>
      </div>

      <ScorecardSheet
        open={!!target}
        onClose={() => setTarget(null)}
        tournamentId={tournamentId}
        target={target}
      />
    </BottomSheet>
  );
}
