import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { PrimaryButton, FooterBar, Stage } from './Primitives';
import { formatNumber } from '@/i18n/format';
import { ConnectBand } from './ConnectBand';
import { EyebrowHead } from './CountryScreen';
import { HybridHead } from '@/features/tourhub/components/overview-v3/OverviewHybridSections';
import './connect-seat.css';
import { useImportedCounts } from './useImportedCounts';
import {
  useHandicapHistory,
  useScoringBreakdownAllCourses,
  useNemesisHoles,
} from '@/lib/whs/hooks';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { stripClubSuffix } from './useConnectIntroCourse';
import { bodyNameForProvider } from '@/lib/whs/whsCountries';

interface Props {
  firstName: string;
  handicapIndex: number | null;
  homeClub: string | null;
  /** Legacy server figures - retained for API compatibility, not displayed. */
  scoresImported?: number;
  friendsImported?: number;
  connectionId?: string | null;
  provider?: string | null;
  onContinue: () => void;
}

const YEAR = 365 * 86400_000;

/**
 * Ceiling on the pending state. useImportedCounts polls forever, so the screen
 * owns the end of waiting: after this the counters settle to the em dash (the
 * honest "we cannot read a figure" state) rather than shimmering indefinitely.
 */
const PENDING_CEILING_MS = 45_000;

/**
 * THE BREAKDOWN IS NOT READY WHEN THIS SCREEN MOUNTS.
 *
 * get_my_scoring_breakdown_all_courses only counts scores with
 * hole_by_hole_fetched = true. The hole rows themselves are written inside
 * connect-whs (within ~4s of the connection row), but the FLAG flips in a later
 * pass: on the most recent real connection the earliest flagged score was
 * +2m25s after connect-whs returned. So for a couple of minutes the RPC
 * honestly reports 0 complete rounds.
 *
 * That is a LAG, not a thin record - so the screen polls for it and says it is
 * still reading, and only falls back to the record-is-thin line once the poll
 * ceiling passes. It never shows empty rings or a zeroed figure.
 */
const BREAKDOWN_POLL_MS = 5_000;
const BREAKDOWN_CEILING_MS = 180_000;

/**
 * THE FLOOR. Derived from the connected population, not invented: the smallest
 * record in the base today is 55 complete 18-hole rounds and nothing sits under
 * 20, so this floor never fires for a real newly connected member. Eight
 * complete rounds is ~144 holes (~32 par 3s) - the point at which avg_over per
 * par type stops moving with a single bad hole.
 */
const RINGS_MIN_COMPLETE_ROUNDS = 8;
/** A par split also needs its own holes behind it, not just the round count. */
const RINGS_MIN_HOLES_PER_PAR = 20;

const MINUS = '\u2212';

const DASH = '\u2014';
/** Brief 77D: signed one-decimal figure with a true minus. */
function signed1(v: number): string {
  if (v > 0) return `+${v.toFixed(1)}`;
  if (v < 0) return `${MINUS}${Math.abs(v).toFixed(1)}`;
  return v.toFixed(1);
}

const fmtIndex = (h: number | null) => {
  if (h === null || h === undefined) return DASH;
  return h < 0 ? `+${Math.abs(h).toFixed(1)}` : h.toFixed(1);
};

/**
 * STAGE 5 - THE PAYOFF (Brief 77D). Band, record tiles, par-type tiles under the
 * floor, then the most damaging holes in one card. Delta display retired with the hero figure.
 */
export const WelcomeAboardScreen: React.FC<Props> = ({
  handicapIndex,
  connectionId,
  provider,
  onContinue,
}) => {
  const { t } = useTranslation('handicap');
  const { user } = useSupabaseSession();
  const queryClient = useQueryClient();
  const { data: counts, isFetching: countsFetching } = useImportedCounts(connectionId, { allowZero: true });
  const { data: history, isFetching: historyFetching } = useHandicapHistory(
    connectionId ?? undefined,
    'all',
  );
  /* Both READ-ONLY, and this screen only ever mounts on stage 'done'. */
  const { data: breakdown } = useScoringBreakdownAllCourses(true);
  const { data: nemesis } = useNemesisHoles(user?.id, 3, true);

  const [ceilingHit, setCeilingHit] = useState(false);
  useEffect(() => {
    if (counts) return;
    const timer = setTimeout(() => setCeilingHit(true), PENDING_CEILING_MS);
    return () => clearTimeout(timer);
  }, [counts]);

  /* UNRESOLVED IS NOT ABSENT: pending while the source has not settled - the
     connection id is not known yet, or the counts query is still polling. */
  const countersPending =
    !ceilingHit && !counts && (!connectionId || countsFetching || historyFetching || !history);

  /* The hole-by-hole flag lands after this screen does. Poll for it, bounded. */
  const completeRounds = breakdown?.complete_rounds ?? 0;
  const [breakdownCeilingHit, setBreakdownCeilingHit] = useState(false);
  /* Brief 77 ruling 9: keep the bounded wait running until the floor is reached, not the first round. */
  const breakdownWaiting = completeRounds < RINGS_MIN_COMPLETE_ROUNDS;
  useEffect(() => {
    if (!breakdownWaiting) return;
    const stop = setTimeout(() => setBreakdownCeilingHit(true), BREAKDOWN_CEILING_MS);
    const poll = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['scoring-breakdown-all-courses'] });
      queryClient.invalidateQueries({ queryKey: ['whs-nemesis-holes'] });
    }, BREAKDOWN_POLL_MS);
    return () => {
      clearTimeout(stop);
      clearInterval(poll);
    };
  }, [breakdownWaiting, queryClient]);

  const { years, sinceYear } = useMemo(() => {
    const pts = (history ?? []).filter((p) => Number.isFinite(p.handicap_index));
    if (pts.length === 0) {
      return { delta: null as number | null, years: null as number | null, sinceYear: null as number | null };
    }

    const first = new Date(pts[0].observed_at).getTime();
    const last = new Date(pts[pts.length - 1].observed_at).getTime();
    const spanYears = Math.max(1, Math.round((last - first) / YEAR));

    // Delta only exists with a full 12 months behind the member.
    const cutoff = Date.now() - YEAR;
    const hasYear = first <= cutoff;
    const oldest = pts.find((p) => new Date(p.observed_at).getTime() >= cutoff) ?? pts[0];
    const current = handicapIndex ?? pts[pts.length - 1].handicap_index;
    const d = hasYear ? Number((current - oldest.handicap_index).toFixed(1)) : null;

    return { delta: d, years: spanYears, sinceYear: new Date(first).getFullYear() };
  }, [history, handicapIndex]);


  /* The copy must not assert completion the member cannot see. While the
     figures are still landing the headline states what is happening. */
  const rounds = counts?.rounds ?? null;
  const emptyRecord = rounds === 0;
  const headline = countersPending
    ? t('whsConnect.done.headlinePending')
    : emptyRecord
    ? t(handicapIndex == null ? 'whsConnect.done.headlineConnectedEmpty' : 'whsConnect.done.headlineIndexOnly')
    : rounds
    ? t('whsConnect.done.headlineRounds', { rounds })
    : years && years > 1
    ? t('whsConnect.done.headlineYears', { years })
    : t('whsConnect.done.headline');

  const lead = countersPending ? t('whsConnect.done.subPending') : emptyRecord
    ? t(handicapIndex == null ? 'whsConnect.done.subConnectedEmpty' : 'whsConnect.done.subIndexOnly', { provider: bodyNameForProvider(provider) })
    : t('whsConnect.done.sub');

  const par3 = breakdown?.par3 ?? null;
  const par4 = breakdown?.par4 ?? null;
  const par5 = breakdown?.par5 ?? null;

  const ringsReady =
    !!breakdown &&
    completeRounds >= RINGS_MIN_COMPLETE_ROUNDS &&
    !!par3 && !!par4 && !!par5 &&
    par3.holes_played >= RINGS_MIN_HOLES_PER_PAR &&
    par4.holes_played >= RINGS_MIN_HOLES_PER_PAR &&
    par5.holes_played >= RINGS_MIN_HOLES_PER_PAR;

  const holes = (nemesis ?? []).filter((h) => Number.isFinite(h.my_avg_over));
  const holesReady = holes.length > 0;

  /* Still arriving vs genuinely thin. Only the second gets the floor line. */
  /* Brief 77 ruling 9: the floor line is for a genuinely thin record — the imported
     total itself under the floor. A big record whose complete rounds are still under
     the floor keeps "still reading" until the existing ceiling, then the floor line. */
  const genuinelyThin = counts?.rounds != null && counts.rounds < RINGS_MIN_COMPLETE_ROUNDS;
  const breakdownSettled = genuinelyThin || breakdownCeilingHit;
  const breakdownLanding = !ringsReady && !breakdownSettled;
  const belowFloor = !ringsReady && breakdownSettled;

  const providerName = bodyNameForProvider(provider);
  const sub = !countersPending && !emptyRecord && sinceYear
    ? `${t('whsConnect.done.since', { year: sinceYear, defaultValue: `On your record since ${sinceYear}.` })} ${lead}`
    : lead;

  /* Brief 77D: a figure not known yet is left out, never a dash. */
  const indexKnown = handicapIndex != null;
  const recordTiles: ConnectTile[] = [
    indexKnown ? { key: 'index', value: fmtIndex(handicapIndex), label: t('whsConnect.done.tileIndex', { defaultValue: 'Handicap index' }) } : null,
    counts?.rounds != null && !emptyRecord ? { key: 'rounds', value: formatNumber(counts.rounds), label: t('whsConnect.done.tileRounds', { defaultValue: 'Rounds' }) } : null,
    counts?.courses != null && !emptyRecord ? { key: 'courses', value: formatNumber(counts.courses), label: t('whsConnect.done.tileCourses', { defaultValue: 'Courses' }) } : null,
  ].filter(Boolean) as ConnectTile[];

  const parTiles: ConnectTile[] = ringsReady
    ? ([['par3', par3!], ['par4', par4!], ['par5', par5!]] as const).map(([k, v]) => ({
        key: k,
        value: signed1(v.avg_over),
        label: t(`whsConnect.rings.${k}`),
        sub: t('whsConnect.done.holesCount', { n: formatNumber(v.holes_played), defaultValue: `${formatNumber(v.holes_played)} holes` }),
      }))
    : [];

  return (
    <>
      <Stage style={{ padding: 0 }}>
        <ConnectBand
          kicker={t('whsConnect.done.kicker77', { provider: providerName, defaultValue: `Connected · ${providerName}` })}
          title={headline}
          sub={sub}
        />

        <ConnectTiles tiles={recordTiles} attr="data-done-index" />

        {!emptyRecord && (ringsReady || breakdownLanding || belowFloor) ? (
          <section data-done-shots>
            <HybridHead eyebrow={t('whsConnect.done.shotsLabel')} title={t('whsConnect.done.shotsTitle', { defaultValue: 'Over par, on average' })} />
            {ringsReady ? <ConnectTiles tiles={parTiles} attr="data-done-par-tiles" /> : null}
            {breakdownLanding ? <p className="connect-done-line">{t('whsConnect.done.shotsLanding')}</p> : null}
            {belowFloor ? <p className="connect-done-line" data-done-floor>{t('whsConnect.done.floor')}</p> : null}
          </section>
        ) : null}

        {!emptyRecord && holesReady ? (
          <section data-done-holes>
            <EyebrowHead eyebrow={t('whsConnect.done.damagingLabel')} note={t('whsConnect.done.damagingAside')} />
            <div className="ov48-card connect-holes-card">
              {holes.slice(0, 3).map((h) => {
                const plays = t('whsConnect.done.plays', { count: h.times_played });
                const stat = h.field_avg_over == null
                  ? t('whsConnect.done.holeStatNoField', { you: signed1(h.my_avg_over), plays })
                  : t('whsConnect.done.holeStat', { you: signed1(h.my_avg_over), field: signed1(h.field_avg_over), plays });
                const course = h.course_name ? stripClubSuffix(h.course_name) : t('whsConnect.done.courseUnknown');
                return (
                  <div key={`${h.course_id}-${h.hole_no}`} className="connect-hole-row" data-done-hole>
                    <span className="connect-hole-no">{h.hole_no}</span>
                    <div className="connect-hole-copy">
                      <b>{t('whsConnect.done.holeTitle', { n: h.hole_no, course, defaultValue: `Hole ${h.hole_no} · ${course}` })}</b>
                      <span>{`Par ${h.par} · ${stat}`}</span>
                    </div>
                    <span className="connect-hole-you">{signed1(h.my_avg_over)}</span>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
        <div style={{ height: 28 }} />
      </Stage>

      <FooterBar>
        <PrimaryButton onClick={onContinue}>{t('whsConnect.done.cta')}</PrimaryButton>
      </FooterBar>
    </>
  );
};

interface ConnectTile { key: string; value: string; label: string; sub?: string }
/** Brief 77D: hybrid tile look with an optional third line; plain ink values, no colour classes. */
const ConnectTiles: React.FC<{ tiles: ConnectTile[]; attr: string }> = ({ tiles, attr }) =>
  tiles.length ? (
    <div className="ov48-tiles connect-done-tiles" {...{ [attr]: '' }} style={{ gridTemplateColumns: `repeat(${tiles.length},minmax(0,1fr))` }}>
      {tiles.map((c) => (
        <div key={c.key} className="ov48-tile" data-hybrid-tile={c.key}>
          <div>
            <b>{c.value}</b>
            <div className="ov48-tile-label">{c.label}</div>
            {c.sub ? <div className="connect-tile-sub">{c.sub}</div> : null}
          </div>
        </div>
      ))}
    </div>
  ) : null;

export default WelcomeAboardScreen;
