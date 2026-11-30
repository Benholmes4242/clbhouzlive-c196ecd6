/**
 * YouAndTourCard — Players build 3; Brief 67B hybrid section (head tone 'you',
 * lede, one tappable card). Sits after the race section, before In form. Renders nothing unless isVisible holds.
 * All arithmetic lives in youAndTourRules; amber is "you" only.
 */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HybridHead } from '../../components/overview-v3/OverviewHybridSections';
import type { PageData } from '../pageModel';
import { surname } from '../playersRules';
import { useMyHoleScoring, useTourHoleAverages } from './useYouAndTour';
import { breakdown, footLine, HOLE_NAME, HOLE_TYPES, isVisible, mine, segmentColours, signed, tours } from './youAndTourRules';

export function YouAndTourCard({ data }: { data: PageData }) {
  const { user } = useSupabaseSession();
  const navigate = useNavigate();
  const { data: tour } = useTourHoleAverages(data.tour, data.season);
  const { data: me } = useMyHoleScoring(user?.id);
  const shown = isVisible({ signedIn: !!user, mine: me, tour });
  const viewed = useRef(false);
  useEffect(() => {
    if (shown && me && !viewed.current) {
      viewed.current = true;
      analyticsEvents.track('tour_you_card_viewed', { tour: data.tour, rounds: me.rounds });
    }
  }, [shown, me, data.tour]);
  if (!shown || !me || !tour) return null;

  const b = breakdown(me, tour);
  const colours = segmentColours(b.lost, b.costliest);
  const leader = data.players[0];
  const lstat = leader?.playerId ? data.scorecard?.get(leader.playerId) : undefined;
  const foot = footLine({ leaderName: leader?.name, leaderBogey: lstat?.bogey_rate, leaderRounds: lstat?.rounds, tourBogey: tour.bogey_rate, myBogey: me.bogey_rate }, surname);
  const go = () => { analyticsEvents.track('tour_you_card_tapped', { tour: data.tour }); navigate('/profile?tab=handicap'); };

  return (
    <section data-front-card="you_and_tour">
      <HybridHead tone="you" eyebrow="You and the tour" title={`You give away ${b.total.toFixed(1)} shots a round`} note={`Your last ${me.rounds} rounds`} />
      <p className="pl67-lede" data-you-line>{HOLE_NAME[b.costliest]} cost you the most: {b.lost[b.costliest].toFixed(1)} a round.</p>
      <div
        className="ov48-card pl67-you"
        data-you-card
        role="button"
        tabIndex={0}
        onClick={go}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}
      >
        <div className="pl67-stack">
          {HOLE_TYPES.map((k) => <i key={k} data-seg={k} data-seg-colour={colours[k]} style={{ flexGrow: b.lost[k], background: colours[k] }} />)}
        </div>
        <div className="pl67-stl">
          {HOLE_TYPES.map((k) => <span key={k}>{HOLE_NAME[k]} {b.lost[k].toFixed(1)}</span>)}
        </div>
        {HOLE_TYPES.map((k, i) => (
          <div key={k} data-you-row={k} className="pl67-yr" style={i === 0 ? { marginTop: 12 } : undefined}>
            <span className="pl67-yl">{HOLE_NAME[k]}</span>
            <span className="pl67-yv">{signed(mine(me, k))}<small>YOU</small></span>
            <span className="pl67-yv">{signed(tours(tour, k))}<small>TOUR</small></span>
            <span className="pl67-yv pl67-yr-right">{b.lost[k].toFixed(1)}<small>a round</small></span>
          </div>
        ))}
        <div data-you-foot className="pl67-foot">
          {foot.map((s, i) => (s.bold ? <b key={i} style={{ color: '#F8FAFC', fontWeight: 700 }}>{s.text}</b> : <span key={i}>{s.text}</span>))}
        </div>
      </div>
    </section>
  );
}
