/**
 * BRIEF_YOU_TAB_1 Phases 2-4, restyled by Brief 89 (mock91) into the Course
 * tab's ov48/cp86 grammar. Every figure arrives derived
 * (lib/courseYou/youDerivations); every decision about which title, figure,
 * state or tone to draw is in ../you89Rules. Nothing here queries. A section
 * whose population is missing returns null. Colour rules: see you89.css.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { A, RAMP_TOPAR } from '@/features/courses/components/holes/analytical/tokens';
import { formatDate, formatNumber } from '@/i18n/format';
import {
  GOOD_ROUND_GROSS, SEASON_MIN_ROUNDS, round1,
  type Aggregate, type EdgeSummary, type GoodRounds, type HoleEdge, type OpenHolesState, type Season,
} from '@/lib/courseYou/youDerivations';
import { ordinal } from '../youBits';
import { Words, plural, signed1, signed2, words } from './manyBits';
import { Big89, Card89, Lede89, Ladder89, Link89, Quiet89, Said89, Sec89, Tiles89, type LadderItem89 } from '../you89Bits';
import {
  edgeState, edgeTitle, holeRoundsOf, ladderWidth, reachMarkTone, verdictFigure, verdictLadder, verdictTitle, wholeOr1,
} from '../you89Rules';

const f1 = (v: number) => round1(v).toFixed(1);

/* ================= 2.1 verdict ================= */

export interface VerdictProps {
  year: number;
  season: Season | null;
  bestSeason: boolean;
  seasonCount: number;
  lifetime: Aggregate;
  lifetimeRounds: number;
  fieldOverPar: number | null;
  bestThisYear: number | null;
  /** The only round, when there is exactly one. */
  oneRound: { playDate: string; gross: number | null } | null;
}

const LADDER_FILL = { field: 'rgba(248,250,252,.2)', lifetime: 'rgba(248,250,252,.55)' } as const;

export const VerdictSection: React.FC<VerdictProps> = (p) => {
  const input = { year: p.year, season: p.season, bestSeason: p.bestSeason, lifetime: p.lifetime, rounds: p.lifetimeRounds, fieldExcl: p.fieldOverPar };
  const title = verdictTitle(input);
  const fig = verdictFigure(input);
  const rows = verdictLadder(input);
  const values = rows.map((r) => r.value);
  const yearsWord = words(p.seasonCount);
  const seasonsWord = plural(p.seasonCount, 'season', 'seasons');
  const ladder: LadderItem89[] = rows.map((r) => ({
    key: r.kind,
    label: r.kind === 'field' ? <>Everyone<br />else</>
      : r.kind === 'lifetime' ? <>You, all<br />{formatNumber(p.lifetimeRounds)} rounds</>
      : r.kind === 'season' ? <>You,<br />in {p.year}</>
      : 'You',
    value: signed1(r.value),
    width: ladderWidth(r.value, values),
    fill: r.kind === 'field' ? LADDER_FILL.field : LADDER_FILL.lifetime,
    amber: r.amber ? A.AMBER : undefined,
  }));
  const one = p.lifetimeRounds === 1;
  return (
    <Sec89 kicker="Your verdict" title={title} testId="you-verdict">
      <Card89>
        {fig === 'season' && p.season?.avgOverPar != null ? (
          <Big89
            value={signed1(p.season.avgOverPar)}
            line1="over par this year"
            line2={`${formatNumber(p.season.count)} rounds${p.bestSeason ? ` \u00b7 your best of ${yearsWord} seasons here` : ''}`}
          />
        ) : fig === 'one' && p.lifetime.avgOverPar != null ? (
          <Big89 value={signed1(p.lifetime.avgOverPar)} line1="over par, your one round" line2={p.oneRound ? formatDate(p.oneRound.playDate) : undefined} />
        ) : p.lifetime.avgOverPar != null ? (
          <Big89
            value={signed1(p.lifetime.avgOverPar)}
            line1="over par, on average"
            line2={`${formatNumber(p.lifetimeRounds)} rounds \u00b7 ${yearsWord} ${seasonsWord}`}
          />
        ) : null}
        {ladder.length > 0 ? <Ladder89 rows={ladder} /> : null}
      </Card89>
      <Tiles89
        items={one
          ? [
              { value: '1', label: 'Round here' },
              ...(p.oneRound?.gross != null ? [{ value: String(p.oneRound.gross), label: 'Your gross' }] : []),
              ...(p.oneRound ? [{ value: p.oneRound.playDate.slice(0, 4), label: 'Played' }] : []),
            ]
          : [
              { value: formatNumber(p.lifetimeRounds), label: 'Rounds here' },
              ...(p.bestThisYear != null
                ? [{ value: String(p.bestThisYear), label: 'Your best, this year' }]
                : p.lifetime.best != null ? [{ value: String(p.lifetime.best), label: 'Your best' }] : []),
              { value: formatNumber(p.seasonCount), label: 'Seasons here' },
            ]}
      />
      {p.fieldOverPar != null && p.lifetime.avgOverPar != null ? (
        one ? (
          <Said89>
            Everyone else averages <b>{f1(p.fieldOverPar)} over</b> here. Your one round went <b>{wholeOr1(p.lifetime.avgOverPar)} over</b>.
          </Said89>
        ) : (
          <Said89>
            Everyone else averages <b>{f1(p.fieldOverPar)} over</b> here. You average <b>{f1(p.lifetime.avgOverPar)}</b> across {yearsWord} {seasonsWord}
            {p.season?.avgOverPar != null ? <>, and <b>{f1(p.season.avgOverPar)}</b> this one</> : null}.
          </Said89>
        )
      ) : null}
    </Sec89>
  );
};

/* ================= 2.2 years ================= */

/**
 * BRIEF_YOU_TAB_1B C2 — this chart asks "how did each SEASON THAT MEETS THE
 * MINIMUM play?" and draws only those; the Verdict's "Seasons here" tile asks
 * "in how many calendar years did you play here at all?".
 */
const listYears = (ys: number[]) => ys.length <= 1 ? ys.join('') : `${ys.slice(0, -1).join(', ')} and ${ys[ys.length - 1]}`;
const countsList = (cs: number[]) => {
  const w = cs.map((c, i) => (i === 0 ? `${words(c)} ${plural(c, 'round', 'rounds')}` : words(c)));
  return w.length <= 1 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`;
};

export const YearsSection: React.FC<{ seasons: Season[]; omitted?: Season[]; year: number; firstTwenty: number | null; lastForty: number | null; held: boolean }> = ({ seasons, omitted = [], year, firstTwenty, lastForty, held }) => {
  const drawn = seasons.filter((s) => s.avgGross != null);
  if (drawn.length < 2) return null;
  const avgs = drawn.map((s) => s.avgGross as number);
  const max = Math.max(...avgs);
  const floor = Math.floor(Math.min(...avgs)) - 2;
  const h = (v: number) => ((v - floor) / Math.max(0.0001, max - floor)) * 78 + 12;
  const gain = firstTwenty != null && lastForty != null && lastForty < firstTwenty;
  return (
    <Sec89 kicker="Your years here" title={gain ? 'Where the gain actually came' : 'Season by season'} testId="you-years">
      <Lede89>
        Average gross for each season with at least {words(SEASON_MIN_ROUNDS)} rounds.
        {omitted.length > 0
          ? ` Your ${listYears(omitted.map((o) => o.year))} ${omitted.length === 1 ? 'was' : 'were'} ${countsList(omitted.map((o) => o.count))}, so ${omitted.length === 1 ? 'it is' : 'they are'} not drawn.`
          : null}
      </Lede89>
      <Card89>
        <div className="yt89-years" role="img" aria-label="Your average gross by season">
          {drawn.map((s) => (
            <div key={s.year} className={s.year === year ? 'yt89-on' : undefined}>
              <span>{f1(s.avgGross as number)}</span>
              <i style={{ height: h(s.avgGross as number) }} />
            </div>
          ))}
        </div>
        <div className="yt89-yax">
          {drawn.map((s) => <span key={s.year} className={s.year === year ? 'yt89-on' : undefined}>{s.year}</span>)}
        </div>
      </Card89>
      {gain ? (
        <Said89>
          Your first twenty rounds here averaged <b>{f1(firstTwenty!)}</b>. Your last forty average <b>{f1(lastForty!)}</b>.
          {held ? <> The gain is real and it has held &mdash; this is not twenty lucky rounds.</> : null}
        </Said89>
      ) : null}
    </Sec89>
  );
};

/* ================= 2.3 best rounds ================= */

const NineRow: React.FC<{ name: string; v: number | null; m: number }> = ({ name, v, m }) => {
  if (v == null) return null;
  const under = v < 0;
  const fill = under
    ? { right: '80%', width: `${(Math.abs(v) / m) * 20}%`, background: A.RED }
    : { left: '20%', width: `${(v / m) * 80}%`, background: RAMP_TOPAR.double };
  return (
    <div className="yt89-nr">
      <span>{name}</span>
      <i><s /><em style={fill} /></i>
      <b style={under ? { color: A.RED } : undefined}>{signed1(v)}</b>
    </div>
  );
};

const GroupHead: React.FC<{ left: string; right: string }> = ({ left, right }) => (
  <div className="yt89-gh"><span>{left}</span><small>{right}</small></div>
);

export const GoodRoundsSection: React.FC<{ g: GoodRounds | null; seasons: number }> = ({ g, seasons }) => {
  if (!g) return null;
  const n = g.good.count; const others = g.other.count; const th = GOOD_ROUND_GROSS;
  const vals = [g.good.front, g.good.back, g.other.front, g.other.back].filter((v): v is number => v != null);
  if (vals.length === 0) return null;
  const m = Math.max(5, ...vals.map((v) => Math.abs(v)));
  const frontSwing = g.other.front != null && g.good.front != null ? g.other.front - g.good.front : null;
  const backSwing = g.other.back != null && g.good.back != null ? g.other.back - g.good.back : null;
  const swingWord = (v: number) => (Math.abs(v - Math.round(v)) < 0.05 ? `${words(Math.round(v))} shots` : f1(v));
  const thinNines = g.good.nineCount < g.good.count || g.other.nineCount < g.other.count;
  const times = plural(n, 'time', 'times');
  const title = g.everyMadeBeforeTurn
    ? `The ${words(n)} ${times} you broke ${th} ${n === 1 ? 'was' : 'were all'} made before the turn`
    : `The ${words(n)} ${times} you broke ${th}`;
  return (
    <Sec89 kicker="Your best rounds" title={title} testId="you-best">
      <Lede89>{Words(n)} {plural(n, 'round', 'rounds')} under {th} in {words(seasons)} {plural(seasons, 'season', 'seasons')}, against the other {formatNumber(others)}. Each nine to par.</Lede89>
      <Card89>
        <GroupHead left={`Your ${words(n)} under ${th}`} right={g.good.avgGross != null ? `avg ${f1(g.good.avgGross)}` : ''} />
        <NineRow name="Front" v={g.good.front} m={m} />
        <NineRow name="Back" v={g.good.back} m={m} />
        <div className="yt89-sep" />
        <GroupHead left={`The other ${formatNumber(others)}`} right={g.other.avgGross != null ? `avg ${f1(g.other.avgGross)}` : ''} />
        <NineRow name="Front" v={g.other.front} m={m} />
        <NineRow name="Back" v={g.other.back} m={m} />
      </Card89>
      {frontSwing != null && backSwing != null ? (
        <Said89>
          Your front nine swings <b>{swingWord(frontSwing)}</b> between a round under {th} and an ordinary one. Your back nine swings <b>{swingWord(backSwing)}</b>.
          {frontSwing > backSwing ? <> A good round here is <b>decided before the turn</b></> : <> A good round here is <b>decided coming home</b></>}
          {frontSwing > backSwing && g.everyTurnUnderPar ? <> &mdash; and on those {words(n)} days you made the turn <b>under par</b>.</> : '.'}
        </Said89>
      ) : null}
      {thinNines ? (
        <Quiet89>The nines rest on the {formatNumber(g.good.nineCount + g.other.nineCount)} of your {formatNumber(g.total)} rounds that recorded both.</Quiet89>
      ) : null}
    </Sec89>
  );
};

/* ================= 2.4 against the field ================= */

const EDGE_ZERO = 20;

export const EdgeSection: React.FC<{
  edges: HoleEdge[]; s: EdgeSummary; fieldRounds: number | null; mineCount: number; totalRounds: number; onAllHoles: () => void;
}> = ({ edges, s, fieldRounds, mineCount, totalRounds, onAllHoles }) => {
  const { t } = useTranslation('courses');
  const kicker = 'You against the field';
  const state = edgeState(mineCount, edges);
  if (state === 'totals') {
    if (totalRounds <= 0) return null;
    return (
      <Sec89 kicker={kicker} title="Needs hole-by-hole scores" testId="you-edge">
        <Said89>
          {totalRounds === 1
            ? 'Your round here came through as a total only. Post or sync a round with hole scores and this fills in.'
            : `Your ${formatNumber(totalRounds)} rounds here came through as totals only. Post or sync a round with hole scores and this fills in.`}
        </Said89>
      </Sec89>
    );
  }
  if (state === 'one' || state === 'thin') {
    const hr = holeRoundsOf(edges);
    return (
      <Sec89 kicker={kicker} title="Not enough rounds yet" testId="you-edge">
        <Said89>
          {state === 'one'
            ? t('courseDetail.youTab.shots.one')
            : t('courseDetail.youTab.shots.thin', { count: hr, rounds: formatNumber(hr) })}
        </Said89>
      </Sec89>
    );
  }
  if (s.measured.length === 0) return null;
  const n = edges.length;
  const maxAbs = Math.max(0.1, ...s.measured.map((e) => Math.abs(e.edge as number)));
  const allAhead = s.behind.length === 0 && s.unmeasured === 0;
  const least = s.leastEdge; const level = new Set(s.otherLevel.map((e) => e.hole_no));
  const labelHoles = new Set([1, Math.ceil(n / 2), n, ...(least ? [least.hole_no] : []), ...level]);
  const kindOf = (e: HoleEdge) => (e.edge as number) < 0 ? 'field' : least?.hole_no === e.hole_no ? 'least' : level.has(e.hole_no) ? 'level' : 'gain';
  const FILL = { gain: A.GREEN, field: A.RED, level: A.DIM, least: A.INK } as const;
  const drawn = new Set(edges.filter((e) => e.edge != null).map(kindOf));
  const keyEntries = ([
    { kind: 'gain', label: 'You gain' },
    { kind: 'field', label: 'Field gains' },
    { kind: 'level', label: 'Level' },
    { kind: 'least', label: 'Worth a look' },
  ] as const).filter((k) => drawn.has(k.kind));
  const worst = s.behind.length > 0 ? s.behind.reduce((m, e) => ((e.edge as number) < (m.edge as number) ? e : m), s.behind[0]) : null;
  const cols = { gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` };
  return (
    <Sec89 kicker={kicker} title={edgeTitle(n, s)} testId="you-edge">
      <Lede89>
        Shots you gain on each hole against {fieldRounds != null ? `the ${formatNumber(fieldRounds)} rounds here` : 'the rounds here'} that are not yours.
        {s.behind.length === 0 ? ' The deeper the bar, the more you gain.' : ''}
        {s.unmeasured > 0 ? ` ${Words(s.unmeasured)} ${plural(s.unmeasured, 'hole', 'holes')} could not be measured.` : ''}
      </Lede89>
      <Card89>
        <div className="yt89-edge" style={cols} role="img" aria-label="Your edge on the field, hole by hole">
          {edges.map((e) => {
            if (e.edge == null) return <span key={e.hole_no} />;
            const d = Math.max(3, (Math.abs(e.edge) / maxAbs) * 46);
            const behind = e.edge < 0;
            return (
              <span key={e.hole_no} data-edge-kind={kindOf(e)}>
                <i style={{ height: d, background: FILL[kindOf(e)], ...(behind ? { bottom: 70 - EDGE_ZERO } : { top: EDGE_ZERO }) }} />
              </span>
            );
          })}
        </div>
        <div className="yt89-eax" style={cols}>
          {edges.map((e) => (
            <span key={e.hole_no} className={least?.hole_no === e.hole_no ? 'yt89-on' : undefined}>{labelHoles.has(e.hole_no) ? e.hole_no : ''}</span>
          ))}
        </div>
        {keyEntries.length > 0 ? (
          <div className="cp86-key" aria-label="Chart key" style={{ flexWrap: 'wrap' }}>
            {keyEntries.map((k) => <span key={k.kind}><i style={{ background: FILL[k.kind] }} />{k.label}</span>)}
          </div>
        ) : null}
      </Card89>
      <Tiles89
        items={[
          ...(s.front != null ? [{ value: s.front.toFixed(2), label: 'Your edge, front' }] : []),
          ...(s.back != null ? [{ value: s.back.toFixed(2), label: 'Your edge, back' }] : []),
          ...(least ? [{ value: ordinal(least.hole_no), label: 'Level with the field' }] : []),
        ]}
      />
      {worst ? (
        <Said89>The <b>{ordinal(worst.hole_no)}</b> costs you most: <b>{Math.abs(worst.edge as number).toFixed(2)} a round</b> more than the field drops there.</Said89>
      ) : (
        <Said89>No hole here costs you shots &mdash; you are ahead of the field on {allAhead ? `all ${words(n)}` : 'every hole measured'}.</Said89>
      )}
      {least && least.field != null && least.you != null ? (
        <Quiet89>
          The <b>{ordinal(least.hole_no)}</b> is the one to look at. The field drops <b>{least.field.toFixed(2)}</b> there and {Math.abs(least.edge as number) <= 0.05 ? 'so do you' : `you drop ${least.you.toFixed(2)}`} &mdash; a hard hole where you play like everybody else.
          {s.otherLevel.map((o) => (
            <React.Fragment key={o.hole_no}>
              {' '}The {ordinal(o.hole_no)} is level too, but {s.fieldEasiest?.hole_no === o.hole_no ? 'it is the easiest hole on the course' : `the field only drops ${(o.field as number).toFixed(2)} there`}, so there is nothing to win.
            </React.Fragment>
          ))}
        </Quiet89>
      ) : null}
      <Link89 label={`All ${n} holes`} onPress={onAllHoles} />
    </Sec89>
  );
};

/* ================= 2.5 the set ================= */

export const OneHoleLeftSection: React.FC<{ state: OpenHolesState; hardest: HoleEdge | null }> = ({ state, hardest }) => {
  if (state.kind === 'none') return null;
  const total = state.total;
  const open = state.kind === 'open' ? state.open : [];
  const openSet = new Set(open.map((h) => h.hole_no));
  const done = total - open.length;
  const names = open.map((h) => `the ${ordinal(h.hole_no)}`);
  const joined = names.length <= 1 ? names[0] ?? '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  const kicker = state.kind === 'complete' ? 'The set' : `${Words(open.length)} ${plural(open.length, 'hole', 'holes')} left`;
  const title = state.kind === 'complete'
    ? `You have birdied all ${words(total)} holes here`
    : `${joined.charAt(0).toUpperCase()}${joined.slice(1)} ${open.length === 1 ? 'is all that stands' : 'are all that stand'} between you and the set`;
  const one = open.length === 1 ? open[0] : null;
  return (
    <Sec89 kicker={kicker} title={title} testId="you-set">
      <Card89 className="yt89-card44">
        <Big89 value={String(done)} line1={`of ${total} holes`} line2="birdied here" />
        <div className="yt89-pips" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${total}, minmax(0,1fr))` }}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} data-pip={openSet.has(i + 1) ? 'open' : 'birdied'}
              style={openSet.has(i + 1) ? { background: 'transparent', boxShadow: 'inset 0 0 0 1px rgba(248,250,252,.28)' } : { background: A.RED }} />
          ))}
        </div>
        {one ? (
          <div className="yt89-hs">
            {[
              [`Par ${one.par}`, `The ${ordinal(one.hole_no)}`],
              ...(one.field != null ? [[signed2(one.field), one.field >= 0 ? 'Field loses' : 'Field gains']] : []),
              ...(one.you != null ? [[signed2(one.you), one.you >= 0 ? 'You lose' : 'You gain']] : []),
              [formatNumber(one.timesPlayed), 'Your rounds'],
            ].map(([v, l]) => (
              <div key={l}><b>{v}</b><span>{l}</span></div>
            ))}
          </div>
        ) : null}
      </Card89>
      {one && one.edge != null ? (
        <Said89>
          {hardest?.hole_no === one.hole_no ? 'The hardest hole on the course, and you' : `On the ${ordinal(one.hole_no)} you`}
          {one.edge > 0
            ? <> still play it <b>{Math.abs(one.edge - 0.1) < 0.025 ? 'a tenth' : `${one.edge.toFixed(2)} a round`} better than the field</b>.</>
            : <> play it <b>{Math.abs(one.edge).toFixed(2)} a round worse than the field</b>.</>}
          {one.timesPlayed > 0 ? <> You have just never birdied it &mdash; in <b>{formatNumber(one.timesPlayed)} attempts</b>.</> : null}
        </Said89>
      ) : null}
    </Sec89>
  );
};

/* ================= 2.7 within reach ================= */

export interface ReachRow { key: string; name: string; sub: string; value: string; mark: string; held?: boolean; rank?: number | null }

const MARK_COLOUR = { amber: A.AMBER, ink: A.INK, label: 'var(--ov48-label)' } as const;

export const WithinReachSection: React.FC<{ rows: ReachRow[]; unclaimed: number; boards: number; onAllBoards: () => void }> = ({ rows, unclaimed, boards, onAllBoards }) => {
  if (rows.length === 0) return null;
  return (
    <Sec89 kicker="Within reach" title="What you could take" testId="you-reach">
      <div className="cp86-rbk">
        {rows.map((r) => {
          const tone = reachMarkTone(r);
          return (
            <div key={r.key} className="yt89-li" data-reach-tone={tone}>
              <div>
                <div className="yt89-nm">{r.name}</div>
                <div className="yt89-sub">{r.sub}</div>
              </div>
              <div className="yt89-rv">
                <b>{r.value}</b>
                <span style={{ color: MARK_COLOUR[tone] }}>{r.mark}</span>
              </div>
            </div>
          );
        })}
      </div>
      {unclaimed > 0 ? (
        <Quiet89>
          <b>{Words(unclaimed)} of the {words(boards)} boards here {unclaimed === 1 ? 'has' : 'have'} no visible holder.</b> Some may be held by members who keep their records private.
        </Quiet89>
      ) : null}
      <Link89 label={`All ${boards} boards`} onPress={onAllBoards} />
    </Sec89>
  );
};

/* ================= 2.8 record ================= */

export interface RecordThumb { id: string; url: string | null }

export const RecordSection: React.FC<{
  rating: number | null; moments: number; birdies: number | null; eagles: number | null; rounds: number;
  thumbs: RecordThumb[];
  onRounds: () => void; onRating: () => void; onMoments: (index: number) => void;
}> = ({ rating, moments, birdies, eagles, rounds, thumbs, onRounds, onRating, onMoments }) => {
  const shown = thumbs.slice(0, 3);
  const extra = thumbs.length - 3;
  return (
    <Sec89 kicker="Your record here" title="Everything else you have put in" testId="you-record">
      <div className="yt89-rec">
        <button type="button" className="yt89-row" onClick={onRating}>
          <span>{rating != null ? 'Your rating' : 'Rate this course'}</span>
          {rating != null ? <b>{rating.toFixed(1)}</b> : null}
          <i aria-hidden="true">›</i>
        </button>
        {moments > 0 ? (
          <button type="button" className="yt89-row" onClick={() => onMoments(0)}>
            <span>Your moments</span><b>{formatNumber(moments)}</b><i aria-hidden="true">›</i>
          </button>
        ) : null}
        {birdies != null ? <div className="yt89-row"><span>Birdies here</span><b>{formatNumber(birdies)}</b></div> : null}
        {eagles != null ? <div className="yt89-row"><span>Eagles here</span><b>{formatNumber(eagles)}</b></div> : null}
        <button type="button" className="yt89-row" onClick={onRounds}>
          <span className="yt89-strong">{rounds === 1 ? 'Your round' : `All ${formatNumber(rounds)} rounds`}</span>
          <i aria-hidden="true">›</i>
        </button>
      </div>
      {shown.length > 0 ? (
        <div className="yt89-thumbs">
          {shown.map((th, i) => (
            <button key={th.id} type="button" className="yt89-thumb" onClick={() => onMoments(i)} aria-label={`Open moment ${i + 1}`}>
              {th.url ? <img src={th.url} alt="" style={{ opacity: i === 2 && extra > 0 ? 0.35 : 1 }} /> : null}
              {i === 2 && extra > 0 ? <span>+{extra}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </Sec89>
  );
};
