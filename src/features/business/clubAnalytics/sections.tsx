import { countInWords } from '@/features/tourhub/components/overview-v3/overviewTokens';
/**
 * Brief 198 — THE SECTIONS OF ONE COURSE BLOCK (signed-off
 * your_courses_mock.html). Every section is its own card and draws with the
 * Insights styles from Brief 194 (.ins-card, kicker row, .ins-title,
 * .ins-line2, .ins-line, .ins-fine, .ins-mini, .ins-seg/.ins-src, .ins-t,
 * .ins-hbt, .ins-wait); only what Insights lacks is drawn in .yc-* (index.css).
 *
 * ORDER (page): hero, What stands out, How it plays, Hole by hole, Card
 * against course, When they play, Who plays here, Your tees, Records, The
 * sample. Every figure comes from the one selected-course payload.
 *
 * RULES CARRIED FORWARD:
 *   - ZERO IS A FACT. The dash is reserved for "not measured".
 *   - NO INVENTED ROWS, and NO INVENTED TEE NAMES. The yardage IS the label.
 *   - TWO ROUND COUNTS. `rounds` is every measured round; `complete_rounds` is
 *     rounds carrying all 18 holes. A HOLE figure cites the second.
 *   - NO MEMBER, ROUND OR SCORE IS NAMED OR SHOWN.
 *   - SCORING COLOUR COMES FROM THE CANON (SC_* tokens). Hole difficulty bars
 *     keep the slate-to-deep-red ramp. There is no second ramp.
 *   - ONE VERDICT. Card against course, the circled stroke indexes in Hole by
 *     hole and the Card row of What stands out all read the SAME buildSiLadder
 *     result; nothing here recomputes a threshold.
 */
import { whoPlaysLead, whoPlaysWithheld } from './whoPlaysLead';
import { courseKpis } from './courseHero';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { difficultyRampColor, RAMP_TOPAR, toParParts } from '@/features/courses/components/holes/analytical/tokens';
import {
  SC_BIRDIE_DARK, SC_EAGLE_DARK, SC_ALBATROSS_DARK, SC_ACE_DARK,
  SC_PAR_DARK, SC_BOGEY_DARK, SC_DOUBLE_DARK,
} from '@/features/courses/components/holes/_constants';
import { EARLY_DATA_FLOOR } from './constants';
import { buildSiLadder, SI_PLACES_GATE } from '@/features/courses/_shared/siLadderRules';
import { ordinal } from '@/lib/text/numbers';
import { fmtToPar } from '@/features/courses/_shared/holes/formatToPar';
import type { ClubCourseAnalytics, ClubAnalyticsTee } from './types';
import { sortTees } from './tees';
import { latestRoundLabel, weekRoom } from './courseLead';
import { Kicker, splitShares } from '@/components/business/insights/insightsUi';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function dayMonthYear(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Whole years elapsed since a date, for the "has stood" phrasing. */
function yearsSince(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
}

/** ONE WAY OF FORMATTING A COUNT. A null cannot find a gap. */
const fmt = (v: number | null | undefined) => (v ?? 0).toLocaleString('en-GB');
const roundsLabel = (n: number | null | undefined) => `${fmt(n)} ${n === 1 ? 'round' : 'rounds'}`;

/** Card against course keeps its two inks: a harder hole in ink, an easier one muted. */
const INK = '#F8FAFC';
const MUTE = 'rgba(248,250,252,0.62)';

/** The Insights sub-heading (.ins-mini), kept a real heading for assistive technology. */
const SubHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => <h4 className="ins-mini" data-sub-head style={{ marginBottom: 0 }}>{children}</h4>;

/** A right-hand kicker part, in the kicker row's own dim style. */
const Aside: React.FC<{ children: React.ReactNode; testId?: string }> = ({ children, testId }) => <span data-testid={testId}>{children}</span>;

/* ─────────────────── CHARTS (one panel style) ─────────────────── */

interface ChartColumn { key: string | number; value: number; axis: string; hl?: boolean; partial?: boolean; social?: number; competition?: number }
/** §6.3 — bar height is proportional to the value, the tallest at 80% of the
 * 110px area. A stacked column carries social at the bottom and competition
 * above it; a partial column is drawn hollow. */
const ColumnChart: React.FC<{ name: string; columns: ChartColumn[]; stacked?: boolean; columnTestId?: string }> = ({ name, columns, stacked = false, columnTestId }) => {
  const max = Math.max(1, ...columns.map(c => c.value));
  return (
    <div className="yc-chart" data-testid={`${name}-chart`} data-stacked={stacked || undefined}>
      <div className="yc-cols">
        {columns.map(c => {
          const height = `${(c.value / max) * 80}%`;
          const tone = c.partial ? 'partial' : c.hl ? 'busiest' : 'ordinary';
          return (
            <div key={c.key} className="yc-col" data-testid={columnTestId} data-column={c.key} data-year={name === 'year' ? c.key : undefined} data-tone={tone} data-value={c.value}>
              <span className="yc-bn" data-hl={c.hl || undefined}>{fmt(c.value)}</span>
              {stacked ? (
                <div className="yc-stk" data-bar style={{ height, minHeight: c.value > 0 ? 3 : 0 }}>
                  {(c.competition ?? 0) > 0 && <i data-seg="competition" style={{ flexGrow: c.competition }} />}
                  {(c.social ?? 0) > 0 && <i data-seg="social" style={{ flexGrow: c.social }} />}
                </div>
              ) : (
                <i className="yc-b" data-bar data-hl={c.hl || undefined} data-part={c.partial || undefined} style={{ height, minHeight: c.value > 0 ? 3 : 0 }} />
              )}
            </div>
          );
        })}
      </div>
      <div className="yc-axis">{columns.map(c => <span key={c.key}>{c.axis}</span>)}</div>
    </div>
  );
};

/* ─────────────────── CARD AGAINST COURSE ─────────────────── */

/** CB94 / Brief 198 §8: club-only list presentation. The shared helper alone
 * owns flags and eligibility (100 full rounds; under that this renders
 * nothing); the course-detail SiLadder chart and its rule remain untouched.
 * This is a difficulty order across every handicap, never a stroke index. */
export const IndexDisagreesSection: React.FC<{ data: ClubCourseAnalytics }> = ({ data }) => {
  const { t } = useTranslation();
  const ladder = buildSiLadder(data.holes ?? [], data.complete_rounds);
  if (!ladder) return null;
  const count = ladder.flagged.length;
  // Words under 10 via the shared countInWords; plural selection stays on count.
  const words = count < 10 ? countInWords(count, (k, o) => t(k, { ...o, ns: 'tourhub' })) : String(count);
  const title = count === 0 ? 'Every hole plays close to its stroke index'
    : t('business.clubAnalytics.indexDisagrees.title', { count, words });
  const fine = 'This is a difficulty order across every handicap, not a stroke index, which ranks where a higher handicapper needs a shot.';
  return (
    <section className="ins-card" data-testid="card-against-course" data-yc-card="card">
      <Kicker left="Card against course" right={<Aside>{fmt(ladder.rounds)} full rounds</Aside>} />
      <h3 className="ins-title">{title}</h3>
      {count === 0 ? <p className="ins-line2">No hole sits {SI_PLACES_GATE} or more places, and a meaningful share of a shot, from its card.</p>
        : <>
          {(['harder', 'easier'] as const).map(direction => {
            const rows = ladder.flagged.filter(row => row.direction === direction).sort((a, b) => a.measuredRank - b.measuredRank);
            if (rows.length === 0) return null;
            return <div key={direction} data-testid={`card-group-${direction}`}>
              <SubHeading>{rows.length === 1 ? `Plays ${direction} than its card` : `Play ${direction} than their card`}</SubHeading>
              {rows.map((row, i) => <div key={row.holeNo} className="yc-crow" data-first={i === 0 || undefined} data-testid="card-against-row" data-hole={row.holeNo}>
                <div>
                  <b>Hole {row.holeNo} plays {row.measuredRank === 1 ? 'hardest' : `${ordinal(row.measuredRank)} hardest`}</b>
                  <span>Your card makes it {row.strokeIndex}</span>
                </div>
                <div data-r>
                  <strong data-testid="card-shots" style={{ color: direction === 'harder' ? INK : MUTE }}>{fmtToPar(row.shotsGap, 2)}</strong>
                  <span>shots</span>
                </div>
              </div>)}
            </div>;
          })}
          <p className="ins-fine">The shots figure is how much harder or easier the hole plays than a hole at its card position usually does here. A hole is listed when it sits {SI_PLACES_GATE} or more places from its card and at least {ladder.shotsFloor.toFixed(2)} of a shot away. {fine}</p>
        </>}
    </section>
  );
};

/* ─────────────────── THE SAMPLE ─────────────────── */

/** §12 — the fine print exists only for a year still in progress. */
export function sampleFinePrint(years: ClubCourseAnalytics['years']): string | null {
  const sorted = [...(years ?? [])].sort((a, b) => a.year - b.year);
  const partial = sorted.find(y => y.partial);
  if (!partial) return null;
  const lastComplete = sorted.filter(y => !y.partial).at(-1);
  return `${partial.year} so far, drawn hollow.${lastComplete ? ` ${lastComplete.year} is the last complete year.` : ''}`;
}

/** §12 — "grown every year" only when every complete year holds at least the
 * year before's rounds, and there are two complete years to compare. */
export function sampleTitle(years: ClubCourseAnalytics['years']): string {
  const complete = [...(years ?? [])].filter(y => !y.partial).sort((a, b) => a.year - b.year);
  const grown = complete.length >= 2 && complete.every((y, i) => i === 0 || y.rounds >= complete[i - 1].rounds);
  return grown ? `Your data has grown every year since ${complete[0].year}` : 'Rounds by year';
}

/** CB98 / Brief 198 §12: the sample closes the page. Golfers, rounds and the
 * first year now live in the hero. It reads only the selected payload. */
export const SampleSection: React.FC<{ data: ClubCourseAnalytics; now?: Date }> = ({ data, now }) => {
  const fr = data.first_round ? new Date(`${data.first_round.slice(0, 10)}T00:00:00Z`) : null;
  const since = fr && !Number.isNaN(fr.getTime()) ? `${FULL_MONTHS[fr.getUTCMonth()]} ${fr.getUTCFullYear()}` : null;
  const latest = latestRoundLabel(data.last_round, now);
  const years = [...(data.years ?? [])].sort((a, b) => a.year - b.year);
  const bars = years.length >= 2;
  const lastComplete = years.filter(y => !y.partial).at(-1) ?? null;
  const fine = bars ? sampleFinePrint(years) : null;
  const tiles = [
    { id: 'full', figure: fmt(data.complete_rounds), label: 'full 18-hole rounds, behind every hole figure' },
    ...(data.competition ? [
      { id: 'competition', figure: fmt(data.competition.competition), label: 'competition rounds' },
      { id: 'social', figure: fmt(data.competition.social), label: 'social rounds' },
    ] : []),
  ];
  return (
    <section className="ins-card" data-testid="sample">
      <Kicker left="The sample" />
      <h3 className="ins-title" data-testid="sample-title">{sampleTitle(years)}</h3>
      <p className="ins-line2" data-testid="sample-line">
        Every golfer who connects their handicap adds their rounds here{since ? `, back to ${since}` : ''}.{latest && <> Latest round <b>{latest}</b>.</>}
      </p>
      {bars && (
        <div data-testid="sample-years">
          <ColumnChart name="year" columnTestId="sample-year"
            columns={years.map(y => ({ key: y.year, value: y.rounds, axis: String(y.year).slice(2), partial: !!y.partial, hl: !y.partial && lastComplete?.year === y.year }))} />
        </div>
      )}
      <div className="yc-tiles3" data-count={tiles.length}>
        {tiles.map(tile => <div key={tile.id} className="ins-t" data-testid="sample-tile" data-tile={tile.id}><b>{tile.figure}</b><span>{tile.label}</span></div>)}
      </div>
      {fine && <p className="ins-fine" data-testid="sample-fine">{fine}</p>}
    </section>
  );
};

/* ─────────────────── HOLE BY HOLE ─────────────────── */

/** §7 — the four-way split, in scorecard colours. */
const SPLIT_TIERS = [
  { key: 'birdie_plus' as const, label: 'Birdie or better', colour: SC_BIRDIE_DARK },
  { key: 'par_count' as const, label: 'Par', colour: SC_PAR_DARK },
  { key: 'bogey' as const, label: 'Bogey', colour: SC_BOGEY_DARK },
  { key: 'double_plus' as const, label: 'Double or worse', colour: SC_DOUBLE_DARK },
];

/**
 * CB93 / Brief 198 §7: hardest-first is a measured order across ALL handicaps.
 * The table itself never audits the card: a stroke index is circled only where
 * buildSiLadder — the one rule Card against course renders — flags that hole,
 * and the fine print says the order is not what a stroke index measures.
 * Null means unmeasured; zero counts remain facts. Only observed numeric means
 * enter the ramp. The expanded hole survives sorting only while still visible.
 */
export const HoleBySection: React.FC<{ data: ClubCourseAnalytics; businessName?: string; courseCount?: number }> = ({ data }) => {
  const [order, setOrder] = React.useState<'hardest' | 'card'>('hardest');
  const [openHole, setOpenHole] = React.useState<number | null>(null);
  const holes = data.holes ?? [];
  const hasFullRounds = data.complete_rounds > 0 && holes.length > 0;
  React.useEffect(() => {
    if (!hasFullRounds || !holes.some(h => h.hole_no === openHole)) setOpenHole(null);
  }, [holes, openHole, hasFullRounds]);

  if (!hasFullRounds) {
    return (
      <section className="ins-card" data-testid="hole-by-hole" data-empty>
        <Kicker left="Hole by hole" />
        <h3 className="ins-title">No full rounds yet</h3>
        <p className="ins-line2">The hole table needs rounds with all 18 holes scored. It fills in as they arrive.</p>
      </section>
    );
  }

  const rows = [...holes].sort((a, b) => order === 'hardest'
    ? a.measured_rank - b.measured_rank || a.hole_no - b.hole_no
    : a.hole_no - b.hole_no);
  const rankRows = [...holes].sort((a, b) => a.measured_rank - b.measured_rank || a.hole_no - b.hole_no);
  const hardest = rankRows.find(h => h.measured_rank === 1);
  const easiest = rankRows.at(-1);
  const values = holes.flatMap(h => typeof h.avg_to_par === 'number' && Number.isFinite(h.avg_to_par) ? [h.avg_to_par] : []);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const tFor = (v: number) => hi === lo ? 1 : (v - lo) / (hi - lo);
  const flagged = new Set((buildSiLadder(holes, data.complete_rounds)?.flagged ?? []).map(row => row.holeNo));
  const title = hardest && easiest ? `Hole ${hardest.hole_no} plays hardest, hole ${easiest.hole_no} easiest` : 'Hole by hole';

  return (
    <section className="ins-card" data-testid="hole-by-hole">
      <Kicker left="Hole by hole" right={<Aside>{fmt(data.complete_rounds)} full rounds</Aside>} />
      <h3 className="ins-title">{title}</h3>
      <p className="ins-line2">Shots over par on each hole. Tap a hole for how it is scored.</p>
      <div className="yc-sort" role="tablist" aria-label="Hole order">
        {([['hardest', 'Hardest first'], ['card', 'Card order']] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={order === id} onClick={() => setOrder(id)}>{label}</button>
        ))}
      </div>
      <div className="yc-hhead yc-head" data-testid="hole-table-head">
        <span>Hole</span><span>Par</span><span>SI</span><span>Over par</span><span />
      </div>
      {rows.map(h => {
        const parts = toParParts(h.avg_to_par);
        const open = openHole === h.hole_no;
        const width = parts && hi > 0 ? Math.min(100, Math.max(0, (h.avg_to_par / hi) * 100)) : 0;
        const isFlagged = flagged.has(h.hole_no) && h.stroke_index != null;
        return <div key={h.hole_no}>
          <button type="button" className="yc-hrow" aria-label={`Hole ${h.hole_no}`} aria-expanded={open} data-hole={h.hole_no} onClick={() => setOpenHole(open ? null : h.hole_no)}>
            <b>{h.hole_no}</b>
            <span>{h.par ?? '—'}</span>
            <span data-si data-flag={isFlagged || undefined}>{h.stroke_index ?? '—'}</span>
            <div className="yc-htrack">{parts && <i data-bar style={{ width: `${width}%`, background: difficultyRampColor(tFor(h.avg_to_par)) }} />}</div>
            <strong>{parts?.text ?? '—'}</strong>
          </button>
          {open && <div className="yc-hexp" data-testid="hole-inset">
            <div className="ins-seg" data-testid="hole-split-bar">
              {SPLIT_TIERS.map(tier => h[tier.key] > 0 && <i key={tier.key} data-key={tier.key} style={{ flexGrow: h[tier.key], background: tier.colour }} />)}
            </div>
            <div className="yc-hgrid">
              {splitShareLabels(SPLIT_TIERS.map(tier => h[tier.key])).map((label, i) => (
                <div key={SPLIT_TIERS[i].key} data-testid="hole-split-row"><b>{label}</b><span>{SPLIT_TIERS[i].label}</span></div>
              ))}
            </div>
            <p className="yc-hnote" data-testid="hole-note">
              Plays {h.measured_rank === 1 ? 'hardest' : `${ordinal(h.measured_rank)} hardest`} of the 18{h.stroke_index == null ? '' : `; the card makes it ${h.stroke_index}`}. From {fmt(data.complete_rounds)} full rounds.
            </p>
          </div>}
        </div>;
      })}
      <p className="ins-fine" data-testid="hole-fine">From {fmt(data.complete_rounds)} full rounds, every handicap pooled. A stroke index is circled where the hole plays {SI_PLACES_GATE} or more places from it, as listed in Card against course. This orders holes by how hard they play, which is not what a stroke index measures.</p>
    </section>
  );
};

/* ─────────────────── HOW IT PLAYS ─────────────────── */

export interface HowItPlaysOutcome { key: string; label: string; count: number; colour: string }

/** Whole %; one decimal under 1%; "<0.1%" under 0.1%. Zero is a fact: "0%". */
export function howItPlaysShare(count: number, total: number): string {
  if (count <= 0 || total <= 0) return '0%';
  const pct = (count / total) * 100;
  if (pct < 0.1) return '<0.1%';
  if (pct < 1) return `${pct.toFixed(1)}%`;
  return `${Math.round(pct)}%`;
}

/**
 * Brief 196 — the labels of ONE split, worked out together so they total 100%.
 * A row under 1% keeps howItPlaysShare's label exactly ('0%', '<0.1%', or one
 * decimal). Every other row gets a whole percentage by largest remainder
 * (splitShares): floor each true share, then hand the leftover points, one
 * each, to the largest remainders (ties to the earlier row), so together they
 * total 100 minus the sub-1% rows' true shares rounded to the nearest whole.
 */
export function splitShareLabels(counts: number[]): string[] {
  const total = counts.reduce((n, c) => n + (c > 0 ? c : 0), 0);
  if (!(total > 0)) return counts.map(() => '0%');
  const small = counts.map(c => !(c > 0) || c * 100 < total);
  const smallShare = counts.reduce((n, c, i) => n + (small[i] && c > 0 ? (c / total) * 100 : 0), 0);
  const whole = splitShares(counts.filter((_, i) => !small[i]), 100 - Math.round(smallShare), total);
  let k = 0;
  return counts.map((c, i) => (small[i] ? howItPlaysShare(c, total) : `${whole[k++]}%`));
}

/** §5 — the title names the largest of Birdie, Par, Bogey, Double or worse; ties to the earlier. */
const COMMON_ORDER = ['birdie', 'par', 'bogey', 'double_plus'];

export function howItPlaysModel(data: ClubCourseAnalytics) {
  const o = data.outcomes ?? { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 0, bogey: 0, double_plus: 0 };
  const total = data.outcomes_total ?? 0;
  const all: (HowItPlaysOutcome & { optional: boolean })[] = [
    { key: 'ace', label: 'Hole in one', count: o.ace ?? 0, colour: SC_ACE_DARK, optional: true },
    { key: 'albatross', label: 'Albatross', count: o.albatross ?? 0, colour: SC_ALBATROSS_DARK, optional: true },
    { key: 'eagle', label: 'Eagle', count: o.eagle ?? 0, colour: SC_EAGLE_DARK, optional: true },
    { key: 'birdie', label: 'Birdie', count: o.birdie ?? 0, colour: SC_BIRDIE_DARK, optional: false },
    { key: 'par', label: 'Par', count: o.par ?? 0, colour: SC_PAR_DARK, optional: false },
    { key: 'bogey', label: 'Bogey', count: o.bogey ?? 0, colour: SC_BOGEY_DARK, optional: false },
    { key: 'double_plus', label: 'Double or worse', count: o.double_plus ?? 0, colour: SC_DOUBLE_DARK, optional: false },
  ];
  const rows = all.filter((r) => !r.optional || r.count > 0).map(({ optional: _o, ...r }) => r);
  const zeros = all.filter((r) => r.optional && r.count <= 0).map((r) => r.label.toLowerCase());
  const note =
    zeros.length === 0 ? null
      : zeros.length === 1 ? `No ${zeros[0]} here yet.`
      : zeros.length === 2 ? `No ${zeros[0]} or ${zeros[1]} here yet.`
      : 'No hole in one, albatross or eagle here yet.';
  const common = COMMON_ORDER.map(key => all.find(r => r.key === key)!).reduce((best, r) => (r.count > best.count ? r : best));
  return {
    total,
    // The figures that were this card's tiles; the hero draws them now (§3.4, §5).
    tiles: courseKpis(data).slice(0, 2).map(({ figure, label }) => ({ figure, label })),
    title: total > 0 ? `${common.label} is the most common score here` : null,
    rows: total > 0 ? rows : [],
    note: total > 0 ? note : null,
  };
}

export const HowItPlaysSection: React.FC<{ data: ClubCourseAnalytics }> = ({ data }) => {
  const m = howItPlaysModel(data);
  // A non-zero rare feat keeps a visible mark: the figure carries the size, the bar the presence.
  const minGrow = m.total * 0.006;
  const shares = splitShareLabels(m.rows.map(r => r.count));
  return (
    <section className="ins-card" data-testid="how-it-plays">
      <Kicker left="How it plays" right={<Aside testId="how-it-plays-total">{fmt(m.total)} holes</Aside>} />
      {m.title && (
        <>
          <h3 className="ins-title">{m.title}</h3>
          <p className="ins-line2">Every hole of every round, all handicaps together.</p>
          <div className="ins-seg" data-testid="how-it-plays-bar">
            {m.rows.filter((r) => r.count > 0).map((r) => <i key={r.key} data-key={r.key} style={{ flexGrow: Math.max(r.count, minGrow), background: r.colour }} />)}
          </div>
          <div className="ins-srcs">
            {m.rows.map((r, i) => (
              <div className="ins-src" key={r.key} data-testid="how-it-plays-row" data-key={r.key}>
                <i style={{ background: r.colour }} />
                <span>{r.label}</span>
                <b>{fmt(r.count)}</b>
                <em>{shares[i]}</em>
              </div>
            ))}
          </div>
          {m.note && <p className="ins-line" data-testid="how-it-plays-note">{m.note}</p>}
        </>
      )}
    </section>
  );
};

/* ─────────────────── RECORDS ─────────────────── */

/**
 * NO NAMES ANYWHERE IN THIS SECTION. Champions is filtered per member by
 * champions_visibility, so a named list here would be a PARTIAL list shown as a
 * complete one. We link out instead; names live there under each member's own
 * control. most_birdies IS A CAREER TOTAL, NOT A ROUND. EMPTY IS EMPTY: a null
 * figure is omitted rather than rendered as a dash or a zero.
 */
export const RecordBookSection: React.FC<{ data: ClubCourseAnalytics; onSeeChampions?: () => void }> = ({ data, onSeeChampions }) => {
  const rb = data.record_book;
  const gross = rb?.lowest_gross;
  const birdies = rb?.most_birdies;
  const stableford = rb?.best_stableford;
  const holders = rb?.holders_ever ?? gross?.changed_hands ?? null;
  const since = rb?.rounds_since_record ?? null;
  if (!rb || (gross?.value == null && birdies?.value == null && stableford?.value == null)) {
    return (
      <section className="ins-card" data-testid="records" data-empty>
        <Kicker left="Records" />
        <h3 className="ins-title">No records set here yet</h3>
        <p className="ins-line2">The lowest round, best Stableford and most birdies appear once golfers have played here.</p>
      </section>
    );
  }

  const rows: { name: string; meta: string | null; value: string }[] = [];
  if (gross?.value != null) {
    const parts: string[] = [];
    const d = dayMonthYear(gross.attained_at); if (d) parts.push(`Set ${d}`);
    if (since != null && since > 0) parts.push(`${fmt(since)} ${since === 1 ? 'round' : 'rounds'} since`);
    if (holders != null && holders > 1) parts.push(`held by ${fmt(holders)} golfers`);
    rows.push({ name: 'Lowest gross', meta: parts.length ? parts.join(' · ') : null, value: fmt(gross.value) });
  }
  if (stableford?.value != null) {
    const d = dayMonthYear(stableford.attained_at);
    const yrs = Math.floor(yearsSince(stableford.attained_at) ?? 0);
    rows.push({ name: 'Best Stableford', meta: d ? `Set ${d}${yrs >= 1 ? ` · has stood ${yrs} ${yrs === 1 ? 'year' : 'years'}` : ''}` : null, value: fmt(stableford.value) });
  }
  if (birdies?.value != null) rows.push({ name: 'Most birdies by one golfer', meta: 'A career total here, not one round', value: fmt(birdies.value) });

  return (
    <section className="ins-card" data-testid="records">
      <Kicker left="Records" />
      {rows.map((r, i) => (
        <div key={r.name} className="yc-crow" data-first={i === 0 || undefined} data-testid="record-row">
          <div>
            <b>{r.name}</b>
            {r.meta && <span data-testid="record-meta">{r.meta}</span>}
          </div>
          <strong data-testid="record-value">{r.value}</strong>
        </div>
      ))}
      {onSeeChampions && (
        <button type="button" className="ins-linkr" onClick={onSeeChampions}>
          <span>See who holds them</span><span aria-hidden>›</span>
        </button>
      )}
      <p className="ins-fine">Nobody is named here. Names live on the course's Champions tab, where each golfer decides whether they appear.</p>
    </section>
  );
};

/* ─────────────────── YOUR TEES ─────────────────── */

export function teesTitle(tees: ClubAnalyticsTee[]): string | null {
  if (tees.length === 0) return null;
  if (tees.length === 1) return `Every round we hold is played off ${fmt(tees[0].yards)} yards`;
  const sum = tees.reduce((s, t) => s + t.rounds, 0);
  const top = tees.reduce((b, t) => (t.rounds > b.rounds || (t.rounds === b.rounds && t.yards > b.yards) ? t : b));
  return `${sum > 0 ? Math.round((top.rounds / sum) * 100) : 0}% of rounds are played off ${fmt(top.yards)} yards`;
}

const TEE_MIX = [
  { key: 'low' as const, label: 'Under 9', tone: '0' },
  { key: 'mid' as const, label: '9 to 14.9', tone: '1' },
  { key: 'high' as const, label: '15 and above', tone: '2' },
];

export const TeesSection: React.FC<{ data: ClubCourseAnalytics }> = ({ data }) => {
  const tees = sortTees(data.tees ?? []);
  if (tees.length === 0) {
    return (
      <section className="ins-card" data-testid="tees" data-empty>
        <Kicker left="Your tees" />
        <h3 className="ins-title">No tee has 10 full rounds yet</h3>
        <p className="ins-line2">A tee shows here once 10 full rounds have been played from it.</p>
      </section>
    );
  }
  const sum = tees.reduce((s, t) => s + t.rounds, 0);
  const shares = splitShareLabels(tees.map(t => t.rounds));
  return (
    <section className="ins-card" data-testid="tees">
      <Kicker left="Your tees" right={<Aside>{fmt(sum)} rounds</Aside>} />
      <h3 className="ins-title" data-testid="tees-title">{teesTitle(tees)}</h3>
      <div className="yc-thead yc-head"><span>Yardage</span><span>Rounds</span><span>To par</span></div>
      {tees.map((t, i) => {
        const mi = t.mean_index == null ? null : (t.mean_index < 0 ? `+${Math.abs(t.mean_index).toFixed(1)}` : t.mean_index.toFixed(1));
        return (
          <div key={t.yards} className="yc-trow" data-testid="tee-row">
            <div className="yc-tl">
              <b>{fmt(t.yards)} yd</b>
              <span data-testid="tee-sub">{`${shares[i]} of play${mi ? ` · average index ${mi}` : ''}`}</span>
            </div>
            <b className="yc-tn">{fmt(t.rounds)}</b>
            <b className="yc-tn">{toParParts(t.avg_to_par)?.text ?? '0'}</b>
            {t.with_index > 0 && (
              <div className="yc-tmix" data-testid="tee-mix">
                {TEE_MIX.map(part => t[part.key] > 0 && <i key={part.key} data-part={part.key} data-tone={part.tone} style={{ flexGrow: t[part.key] }} />)}
              </div>
            )}
          </div>
        );
      })}
      <div className="yc-legend" data-testid="tee-legend">
        {TEE_MIX.map(part => <span key={part.key}><i className="yc-sq" data-tone={part.tone} />{part.label}</span>)}
      </div>
      <p className="ins-fine">Each bar splits that tee's rounds by the index played off. Yardages come from the rounds themselves, to the nearest hundred, so we don't name tee colours. Scores differ between tees mostly because of who picks each one.</p>
    </section>
  );
};

/* ─────────────────── WHEN THEY PLAY ─────────────────── */

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** CB95: weekday conclusions belong to weekRoom; month ties are calendar-first.
 * Both charts read only this selected payload. */
export function teeSheetModel(data: ClubCourseAnalytics) {
  const week = weekRoom(data.weekdays ?? []);
  const values = MONTHS.map((_, i) => data.months?.find(m => m.month === i + 1)?.rounds ?? 0);
  const total = values.reduce((sum, rounds) => sum + rounds, 0);
  const busiest = values.indexOf(Math.max(...values));
  const quietest = values.indexOf(Math.min(...values));
  const summer = values.slice(3, 9).reduce((sum, rounds) => sum + rounds, 0);
  return { week, values, total, busiest, quietest, monthLead: `${FULL_MONTHS[busiest]} is your busiest month`, monthRest: ` and ${FULL_MONTHS[quietest]} your quietest; ${total > 0 ? Math.round(summer / total * 100) : 0}% of play lands between April and September.` };
}

export function teeSheetWeekLine(week: NonNullable<ReturnType<typeof weekRoom>>) {
  const { quietRounds: q, total } = week;
  return { prefix: q > 0 && q * 10 < total ? 'Only ' : '', bold: q === 0 ? 'No rounds' : `${fmt(q)} of ${fmt(total)} rounds`, rest: ` ${q === 1 ? 'was' : 'were'} played on a ${week.quiet.map(day => day.name).join(' or ')}.` };
}

/**
 * Brief 198 §6 — the competition / social split of each weekday. The server
 * sends `competition` and `social` on each weekday object; the page must still
 * work when those two keys are missing, so `present` is false unless at least
 * one day carries both as numbers, and everything built on the split is then
 * left out in favour of today's single bars and line.
 */
export function weekSplit(weekdays: ClubCourseAnalytics['weekdays'], week: NonNullable<ReturnType<typeof weekRoom>>) {
  const days = DAY_NAMES.map((name, i) => {
    const day = (weekdays ?? []).find(d => d.dow === i + 1);
    return { name, dow: i + 1, rounds: day?.rounds ?? 0, competition: day?.competition, social: day?.social };
  });
  const present = days.some(d => typeof d.competition === 'number' && typeof d.social === 'number');
  if (!present) return { present: false as const, days };
  const filled = days.map(d => ({ ...d, competition: d.competition ?? 0, social: d.social ?? 0 }));
  const busiest = filled[week.busiest.dow - 1];
  const [s1, s2] = [...filled].sort((a, b) => b.social - a.social || a.dow - b.dow);
  const quietSocial = week.quiet.reduce((sum, q) => sum + filled[q.dow - 1].social, 0);
  return { present: true as const, days: filled, busiest, mostlyCompetitions: busiest.competition * 2 > busiest.rounds, social: [s1.name, s2.name] as const, quietSocial };
}

export const TeeSheetSection: React.FC<{ data: ClubCourseAnalytics }> = ({ data }) => {
  const m = teeSheetModel(data);
  const week = m.week;
  if (!week && m.total === 0) {
    return (
      <section className="ins-card" data-testid="tee-sheet" data-yc-card="when">
        <Kicker left="When they play" />
        <p className="ins-line2">We hold no dated rounds on this course yet.</p>
      </section>
    );
  }
  const split = week ? weekSplit(data.weekdays, week) : null;
  const line = week ? teeSheetWeekLine(week) : null;
  const room = week ? `${week.quiet.map(day => day.name).join(' and ')} ${week.quiet.length === 2 ? 'have' : 'has'} the most room` : '';
  return (
    <section className="ins-card" data-testid="tee-sheet" data-yc-card="when">
      <Kicker left="When they play" right={<Aside>{fmt(data.rounds)} rounds</Aside>} />
      {week && line && split && <>
        <h3 className="ins-title">{week.busiest.name} is busiest{split.present && split.mostlyCompetitions ? ', mostly competitions' : ''}. {room}</h3>
        {split.present
          ? <p className="ins-line2" data-testid="week-line" data-split><b>{fmt(split.busiest.competition)} of {week.busiest.name}'s {fmt(split.busiest.rounds)} rounds</b> are competitions. For social golf {split.social[0]} and {split.social[1]} lead, and only {fmt(split.quietSocial)} social rounds fall on a {week.quiet.map(day => day.name).join(' or ')}.</p>
          : <p className="ins-line2" data-testid="week-line">{line.prefix}<b>{line.bold}</b>{line.rest}</p>}
        <SubHeading>Across the week</SubHeading>
        <ColumnChart name="week" stacked={split.present}
          columns={split.days.map((d, i) => ({ key: d.dow, value: d.rounds, axis: 'MTWTFSS'[i], hl: d.dow === week.busiest.dow, social: d.social, competition: d.competition }))} />
        {split.present && (
          <div className="yc-legend" data-testid="week-legend">
            <span><i className="yc-sq" data-tone="0" />Social</span>
            <span><i className="yc-sq" data-tone="c" />Competition</span>
          </div>
        )}
      </>}
      {m.total > 0 && <>
        <SubHeading>Across the year</SubHeading>
        <p className="ins-line" data-testid="month-line" style={{ marginTop: 8 }}><b>{m.monthLead}</b>{m.monthRest}</p>
        <ColumnChart name="month" columns={m.values.map((rounds, i) => ({ key: i + 1, value: rounds, axis: 'JFMAMJJASOND'[i], hl: i === m.busiest }))} />
      </>}
      <p className="ins-fine">From {fmt(week?.total ?? 0)} rounds by the day they were played, from golfers who have connected their handicap. Rounds carry no time of day, so this cannot split mornings from afternoons.</p>
    </section>
  );
};

/* ─────────────────── WHO PLAYS HERE ─────────────────── */

export const WhoPlaysSection: React.FC<{ data: ClubCourseAnalytics }> = ({ data }) => {
  const bands = data.handicap_bands ?? [];
  const T = bands.reduce((s, b) => s + b.rounds, 0);
  if (whoPlaysWithheld(data)) {
    return (
      <section className="ins-card" data-testid="who-plays" data-yc-card="who" data-early>
        <Kicker left="Who plays here" />
        <h3 className="ins-title">Rounds by the handicap played off</h3>
        <div className="ins-wait" data-testid="who-plays-wait">
          <b>{fmt(data.rounds)} of {EARLY_DATA_FLOOR} rounds.</b> The handicap split shows once {EARLY_DATA_FLOOR} rounds are in, so no golfer can be picked out.
          <div className="ins-ptrack"><i data-progress style={{ width: `${Math.min(100, Math.max(0, ((data.rounds ?? 0) / EARLY_DATA_FLOOR) * 100))}%` }} /></div>
        </div>
      </section>
    );
  }
  if (bands.length === 0 || T === 0) {
    return (
      <section className="ins-card" data-testid="who-plays" data-yc-card="who" data-empty>
        <Kicker left="Who plays here" />
        <p className="ins-line2">We hold no rounds with a handicap index on this course yet.</p>
      </section>
    );
  }
  const lead = whoPlaysLead(bands);
  const few = new Set(lead.few);
  const max = bands.reduce((m, b) => Math.max(m, b.rounds), 0);
  const shares = splitShareLabels(bands.map(b => b.rounds));
  return (
    <section className="ins-card" data-testid="who-plays" data-yc-card="who">
      <Kicker left="Who plays here" right={<Aside>{fmt(data.handicap_rounds)} rounds</Aside>} />
      {lead.title && <h3 className="ins-title" data-testid="who-plays-title">{lead.title}</h3>}
      {lead.line && (
        <p className="ins-line2" data-testid="who-plays-line">
          {lead.line.kind === 'none'
            ? `No rounds yet from golfers off ${lead.line.y} and above.`
            : <>Golfers off {lead.line.y} and above play <b>{lead.line.q}%</b>: the group you see least.</>}
        </p>
      )}
      <div className="yc-bhead yc-head" data-testid="who-plays-head"><span /><span /><span>Rounds</span><span>Golfers</span></div>
      {bands.map((b, i) => (
        <div key={b.label} className="yc-brow" data-testid="who-plays-row" data-few={few.has(i) ? 'true' : 'false'}>
          <span>{b.label}</span>
          <div className="ins-hbt">{b.rounds > 0 && <i data-bar style={{ width: `${max > 0 ? Math.max(1, (b.rounds / max) * 100) : 0}%` }} />}</div>
          <b>{fmt(b.rounds)}<em data-share>{shares[i]}</em></b>
          <strong data-golfers>{fmt(b.members)}</strong>
        </div>
      ))}
      <p className="ins-fine">Each round is counted at the handicap index the golfer held that day, not today's, so a golfer whose index moved counts in every band they played from.</p>
    </section>
  );
};

/** Kept exported for the page's own copy needs. */
export { roundsLabel, RAMP_TOPAR };
