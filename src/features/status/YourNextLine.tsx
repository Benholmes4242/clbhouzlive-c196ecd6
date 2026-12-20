/** Brief 227 §5 — Your next line: the owner's Handicap tab only, directly
 *  under the index section. One card in exactly one state (a–e), a loading
 *  shell (g), or nothing at all (f, a failed read, or someone else's status). */
import React from 'react';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { useMemberStatus } from '@/features/honours/useStatus';
import type { MemberStatus, StatusTier } from '@/features/honours/statusTypes';
import {
  RISK_BODY, SCALE_LEFT, SCALE_RIGHT, SCALE_UNHELD, distance, lineText, nextLineState, ordinal, poolBar, rankLine,
  scalePosition, sinceText, statusEdge, statusPct, type NextLineState,
} from './statusRules';
import './status.css';

const Top: React.FC<{ plate?: React.ReactNode; title: string; sub: string; figure?: string; unit?: string }> = ({ plate, title, sub, figure, unit }) => (
  <div className="st-nl-top">
    {plate}
    <div className="st-nl-mid"><b data-status-next-title>{title}</b><span data-status-next-sub>{sub}</span></div>
    {figure != null && <div className="st-nl-fig"><b className="st-own" data-status-own-figure>{figure}</b><span data-status-next-unit>{unit}</span></div>}
  </div>
);

const Label: React.FC<{ at: number; text: string; under: string; you?: boolean; end?: 'right' }> = ({ at, text, under, you, end }) => (
  <span className={`st-sl${you ? ' st-own' : ''}`} data-status-scale-label={you ? 'you' : under} data-end={end} style={{ left: `${at}%` }}>{text}<em>{under}</em></span>
);

const Body: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="st-body sm" data-status-next-body>{children}</p>;

function card(s: MemberStatus, state: NextLineState): React.ReactNode {
  const tier = s.tier as StatusTier;
  if (state === 'a') {
    const min = Number(s.pool_min) || 0;
    return <>
      <Top title={`Coming when ${min} women have a handicap`} sub={`${Number(s.pool_count) || 0} so far on clbhouz`} />
      <span className="st-bar" data-status-pool-bar aria-hidden="true"><i style={{ width: poolBar(s.pool_count, s.pool_min) }} /></span>
      <Body>Women are ranked against women. The Top 1%, 5% and 10% switch on by themselves the day the {ordinal(min)} woman connects a handicap, and you'll get a push if you're in.</Body>
    </>;
  }
  if (state === 'b') {
    return <>
      <Top plate={<StatusPlate tier={tier} pct={s.pct} size="large" />} title={`Top ${statusPct(tier, s.pct)} · at risk`}
        sub={`Your index ${s.index_text ?? ''} · the line is ${s.risk_line_text ?? ''}`} figure={distance(s.margin)} unit="inside the line" />
      <Body>{RISK_BODY}</Body>
    </>;
  }
  if (state === 'c') {
    const first = Number(s.rank) === 1;
    const since = sinceText(s.tier_since);
    return <>
      <Top plate={<StatusPlate tier="top1" pct={s.pct} size="large" />} title="Top 1%" sub={rankLine(s)}
        figure={distance(s.margin)} unit={first ? 'clear of 2nd' : 'inside the line'} />
      {first
        ? <Body>You hold the top line.{s.second_index_text ? <> Next best is <b>{s.second_index_text}</b>.</> : null}{since ? ` Nobody has passed you since you took it in ${since}.` : null}</Body>
        : <Body>{RISK_BODY}</Body>}
    </>;
  }
  if (state === 'd') {
    const nextPct = s.next_pct ?? (s.next_tier ? statusPct(s.next_tier) : '');
    const held = s.lines?.[tier] ?? s.risk_line;
    const heldText = lineText(s, tier) || s.risk_line_text || '';
    const you = scalePosition(s.index, held, s.next_line);
    return <>
      <Top plate={<StatusPlate tier={tier} pct={s.pct} size="large" />} title={`Top ${nextPct} next`}
        sub={`You hold Top ${statusPct(tier, s.pct)} · ${rankLine(s)}`} figure={distance(s.gap)} unit="to go" />
      <div className="st-scale" data-status-scale>
        <span className="st-track" />
        <span className="st-tick" data-status-tick="held" style={{ left: `${SCALE_LEFT}%` }} />
        <span className="st-tick" data-status-tick="next" style={{ left: `${SCALE_RIGHT}%` }} />
        <span className="st-you st-own" data-status-you style={{ left: `${you}%` }} />
        <Label at={SCALE_LEFT} text={heldText} under={`Top ${statusPct(tier, s.pct)}`} />
        <Label at={you} text={s.index_text ?? ''} under="you" you />
        <Label at={SCALE_RIGHT} text={s.next_line_text ?? ''} under={`Top ${nextPct}`} end="right" />
      </div>
      <Body>Your index has to reach <b>{s.next_line_text}</b> to make Top {nextPct}. The line moves as other members play, so it can come to you too.</Body>
    </>;
  }
  return <>
    <Top plate={<StatusPlate tier="top10" size="large" dim />} title="Top 10% next" sub={rankLine(s)} figure={distance(s.gap)} unit="to go" />
    <div className="st-scale" data-status-scale>
      <span className="st-track" />
      {/* Ben's ruling: both ticks as the mock draws them; the left one carries no label. */}
      <span className="st-tick" data-status-tick="held" style={{ left: `${SCALE_LEFT}%` }} />
      <span className="st-tick" data-status-tick="next" style={{ left: `${SCALE_RIGHT}%` }} />
      <span className="st-you st-own" data-status-you style={{ left: `${SCALE_UNHELD}%` }} />
      <Label at={SCALE_UNHELD} text={s.index_text ?? ''} under="you" you />
      <Label at={SCALE_RIGHT} text={s.next_line_text ?? ''} under="Top 10%" end="right" />
    </div>
    <Body>Get your index to <b>{s.next_line_text}</b> and you hold Top 10%. The line moves as other members play.</Body>
  </>;
}

export const YourNextLine: React.FC<{ userId: string }> = ({ userId }) => {
  const query = useMemberStatus(userId);
  const state = query.isPending ? null : nextLineState(query.data);
  React.useEffect(() => {
    if (state) void analyticsEvents.track('status_next_line_viewed', { state });
  }, [state]);

  if (!query.isPending && !state) return null;
  const s = query.data as MemberStatus;
  return (
    <Section86 testId="status-next">
      <div data-status-next={state ?? 'loading'} aria-hidden={state ? undefined : 'true'}>
        <Head86 kicker="Your next line" title="" />
        <div className="st-sec">
          {state ? (
            <div className="st-next" data-status-next-card data-risk={state === 'b' ? 'true' : undefined}
              style={state === 'b' ? { ['--st-edge' as string]: statusEdge(s.tier as StatusTier) } : undefined}>
              {card(s, state)}
            </div>
          ) : (
            <div className="st-next" data-status-next-card>
              <div className="st-nl-top"><span className="st-sk pl" /><div className="st-nl-mid"><span className="st-sk ln3" /><span className="st-sk ln4" /></div><div className="st-nl-fig"><span className="st-sk fig" /></div></div>
              <span className="st-sk bar" />
            </div>
          )}
        </div>
      </div>
    </Section86>
  );
};

export default YourNextLine;
