/** Brief 63E: Leaderboards tab with no live events. Tab-only; Next up reads the
 * Tour overview's Coming up source (useComingUp + selectComingUpRail) so the
 * two lists cannot disagree. An empty schedule leaves the card alone. */
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { useComingUp } from '../overview/data/useComingUp';
import { displayEventName, selectComingUpRail } from '../overview/sections/ComingUp';
import { comingHeadCountdown } from '../overview/sections/comingUpRules';
import { shortTournamentToken, fullTourLabel } from '../_shared/tourOrder';
import { HybridHead } from '../components/overview-v3/OverviewHybridSections';

const fmt = (o: Intl.DateTimeFormatOptions, d: string) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(new Date(d));

export function nextUpTitle(name: string, start: string, now = new Date()): string {
  const key = comingHeadCountdown(start, now).key;
  const when = key === 'today' ? 'today' : key === 'tomorrow' ? 'tomorrow' : fmt({ weekday: 'long' }, start);
  return `${shortTournamentToken(name)} starts ${when}`;
}

export function NothingLive() {
  const navigate = useNavigate();
  const query = useComingUp(null, 12);
  const events = selectComingUpRail(query.data ?? [], []).slice(0, 3);
  const first = events[0];
  return <div className="lb63 lb63e" data-lb63e style={{ paddingTop: CHROME_CLEARANCE }}>
    <div className="ov48-card lb63e-card" data-lb63e-card>
      <div className="lb63e-eb">LIVE</div>
      <div className="lb63e-title">Nothing is live right now</div>
      <p className="lb63e-body">Live scores appear here the moment the next round tees off.</p>
    </div>
    {first ? <section data-lb63e-next>
      <HybridHead eyebrow="Next up" title={nextUpTitle(first.name, first.start_date)} />
      <div className="ov48-card ov48-list-card">
        {events.map(row => <Button key={row.id} variant={null} size={null} className="ov48-list-row" data-lb63e-row onClick={() => navigate(`/tourhub/tournament/${row.id}`)}>
          <div><div className="ov48-list-kicker">{fullTourLabel(row.tour_slug)}</div><b className="ov48-list-name">{displayEventName(row.name)}</b><small className="ov48-list-venue">{[row.venue_name, row.venue_city ?? row.venue_country].filter(Boolean).join(', ')}</small></div>
          <div className="lb63e-when"><b>{fmt({ weekday: 'short' }, row.start_date)}</b><small>{fmt({ day: 'numeric', month: 'short' }, row.start_date)}</small></div>
        </Button>)}
        <Button variant={null} size={null} className="lb63e-sched" data-lb63e-schedule onClick={() => navigate('/tourhub?tab=schedule')}>Full schedule ›</Button>
      </div>
    </section> : null}
  </div>;
}
