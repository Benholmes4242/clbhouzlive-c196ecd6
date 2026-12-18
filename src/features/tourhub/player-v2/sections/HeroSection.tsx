/** Brief 69 hybrid player hero: HybridPhotoFrame with a gradient backdrop and the
 * cutout, the next-start or live glass card in the card slot, HybridTiles from
 * the unchanged heroFigures, then Follow. Header season owns figures; Follow
 * never submits on mount. The band itself is inert (no onOpen). Outside a router
 * (standalone renders) the next-start card is a plain div; in the app it is a Link. */
import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useInRouterContext } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import CollegeStamp from '@/components/profile/CollegeStamp';
import { Button } from '@/components/ui/button';
import { HybridPhotoFrame } from '../../components/overview-v3/HybridPhotoFrame';
import { HybridTiles } from '../../components/overview-v3/OverviewHybridSections';
import { countryCodeToFlag, titleCaseCountry } from '../../utils/countryFlags';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { tournamentRoute } from '../../routes';
import type { TourPlayer } from '../../hooks/useTourHubData';
import type { PlayerHeader, PlayerResult } from '../data/usePlayerData';
import { heroLine, heroFigures, playerTourLabel, nextStartLabel } from '../playerRules';
import { PlayerLine } from './PlayerSection';
import { PlayerCutout } from './PlayerCutout';
export interface HeroSectionProps { nameRef?: RefObject<HTMLHeadingElement>; player: TourPlayer; header: PlayerHeader | null; results: PlayerResult[]; tour: string; race: number | null; following: boolean; busy: boolean; onFollow: () => void; nextStartDate?: string | null; /** Brief 69: live glass card; replaces next start while live. */ liveCard?: ReactNode; /** Brief 69: player is in usePlayerNextEvent's picks. */ inPicks?: boolean }
export const PLAYER_BACKDROP = 'linear-gradient(180deg,#59606B 0%,#2A2D33 55%,#0A0A0C 100%)';
function NextStart({ id, name, sub, label }: { id: string; name: string | null; sub: string | null; label: string }) {
  const inRouter = useInRouterContext();
  const body = <><div className="pv9-next-copy"><div className="pv9-next-label">{label}</div><b className="ov48-glass-name">{name}</b>{sub ? <span className="ov48-glass-sub" style={{ display: 'block' }}>{sub}</span> : null}</div><ChevronRight aria-hidden size={22} color="rgba(248,250,252,.4)" style={{ flex: 'none' }} /></>;
  if (!inRouter) return <div className="ov48-glass pv9-next" data-next-start>{body}</div>;
  const target = tournamentRoute(id);
  return <Link to={target.to} state={target.state} className="ov48-glass pv9-next" data-next-start>{body}</Link>;
}
export function HeroSection({ player, header, results, tour, race, following, busy, onFollow, nextStartDate, nameRef, liveCard, inPicks = false }: HeroSectionProps) {
  const { t } = useTranslation('tourhub'); const figures = heroFigures(results, header?.world_rank ?? null, race, tour);
  const copy = (key: string, opts: Record<string, unknown> = {}) => t(`player.v3.${key}`, opts);
  const nextDate = header?.next_tee_time ? new Date(header.next_tee_time) : null;
  const nextTime = nextDate && !Number.isNaN(nextDate.getTime()) ? new Intl.DateTimeFormat('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).format(nextDate).replace(' at ', ' ').replace(',', '') : null;
  const sub = nextTime ? copy('next.tees', { time: nextTime }) : nextStartDate ? copy('next.starts', { day: new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(new Date(nextStartDate)) }) : null;
  const kicker = `${playerTourLabel(tour)}${player.country ? ` · ${countryCodeToFlag(player.country_code || player.country)} ${titleCaseCountry(player.country)}` : ''}`;
  const college = player.college ? <CollegeStamp normalizedName={player.college_normalized ?? ''} fallbackName={player.college} variant="player" tone="dark" onActivate={mode => void analyticsEvents.track('tour_player_college_stamp_activated', { player_id: player.id, college: player.college, college_slug: player.college_normalized, mode })} /> : undefined;
  const card = liveCard ?? (header?.next_tournament_id ? <NextStart id={header.next_tournament_id} name={header.next_name} sub={sub} label={nextStartLabel(inPicks)} /> : undefined);
  return <>
    <section data-player-hero data-hero-wrap="">
      <HybridPhotoFrame stateKey="player" title={player.full_name} titleRef={nameRef} kicker={kicker} kickerExtra={college} tone="dim" image={null}
        venueNode={heroLine(results, header?.world_rank ?? null, race, tour) ? <PlayerLine className="pv9-line" line={heroLine(results, header?.world_rank ?? null, race, tour)} /> : undefined}
        backdrop={<div data-player-backdrop style={{ position: 'absolute', inset: 0, background: PLAYER_BACKDROP, overflow: 'hidden' }}><PlayerCutout name={player.full_name} photoUrl={player.photo_url} headshotOverride={player.headshot_override} tour={tour} /></div>}
        card={card} />
    </section>
    {figures.length > 0 && <HybridTiles tileAttr="data-player-figure" cells={figures.map(f => ({ key: f.key, value: f.value, label: copy(`figures.${f.key}`, { label: f.label }) }))} />}
    <div className="pv9-act"><Button variant="ghost" className="pv-pill" data-following={following} disabled={busy} onClick={onFollow}>{copy(following ? 'following' : 'follow')}</Button></div>
  </>;
}
