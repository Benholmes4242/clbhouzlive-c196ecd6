/** Brief 64: News and story event glass reuses overviewStrokeCard, never its
 * own score/winner rules. Reads remain those of NewsEventCard; no followed rows.
 * Child pointer and keyboard events stop at this tournament door. */
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useTourTournament } from '../hooks/useTourHubData';
import type { HeroTournament } from '../hooks/useHeroCarouselData';
import { deriveHeroState, type HeroState } from '../components/overview-v3/HybridHero.utils';
import { HybridGlassCard, type HybridCardData } from '../components/overview-v3/HybridPhotoFrame';
import { overviewStrokeCard } from '../components/overview-v3/OverviewHybridPhoto';
import type { BoardEntry } from '../leaderboard/BoardTable';
import { displayEventName } from '../overview/sections/ComingUp';
import { eventStartLine, storyGlassSub } from './newsPageRules';
import { useNewsEventBoard } from './newsPageData';

export function newsGlassTournament(row: Record<string, unknown>): HeroTournament {
  // Same state shape as NewsEventCard, plus the canonical card's winner/par fields.
  return {
    id: row.id, name: row.name, status: row.status,
    startDate: row.start_date, endDate: row.end_date,
    currentRound: row.current_round ?? null, currentRoundStatus: row.current_round_status ?? null,
    tourSlug: String(row.tour_code ?? '').toLowerCase(),
    winnerId: row.winner_id ?? null, eventType: row.event_type ?? null, venuePar: row.venue_par ?? null,
  } as unknown as HeroTournament;
}

export function newsEventGlassCard(tm: HeroTournament, state: HeroState, rows: BoardEntry[]): HybridCardData | null {
  if (state.kind === 'results' && state.variant === 'cancelled') return null;
  const event = displayEventName(tm.name);
  if (state.kind === 'upcoming') {
    const start = eventStartLine(tm.startDate);
    if (!start) return null;
    return { label: event, name: `Starts ${start.date}`, sub: `${start.countdown[0].toUpperCase()}${start.countdown.slice(1)}${rows.length ? '' : ' · field not out yet'}` };
  }
  const round = state.kind === 'live' || state.kind === 'suspended' ? state.round : tm.currentRound ?? Math.max(1, ...rows.flatMap(e => [e.round_1, e.round_2, e.round_3, e.round_4].map((v, i) => v != null ? i + 1 : 0)));
  const card = overviewStrokeCard(tm, rows, state.kind === 'results', round);
  if (!card) return null;
  return { ...card, label: `${event} · ${state.kind === 'results' ? 'FINAL' : state.kind === 'suspended' ? 'SUSPENDED' : `ROUND ${round}`}` };
}

export function NewsEventGlass({ tournamentId, variant }: { tournamentId: string; variant: 'news' | 'story' }) {
  const navigate = useNavigate();
  const { data: tournament, isPending } = useTourTournament(tournamentId);
  const tm = tournament ? newsGlassTournament(tournament as unknown as Record<string, unknown>) : null;
  const state = tm ? deriveHeroState(tm) : null;
  const board = useNewsEventBoard(tournamentId, !!state);
  if (isPending || board.isPending || !tm || !state) return null;
  const card = newsEventGlassCard(tm, state, board.data ?? []);
  if (!card) return null;
  return <Button type="button" variant={null} size={null} className="nw64-glass" data-news-event-glass={variant} aria-label={`${displayEventName(tm.name)} leaderboard`}
    onClick={e => { e.stopPropagation(); navigate(`/tourhub/tournament/${tournamentId}`); }}
    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); navigate(`/tourhub/tournament/${tournamentId}`); } }}>
    <HybridGlassCard card={variant === 'story' ? { ...card, sub: storyGlassSub(card, state.kind === 'results') } : card} />
  </Button>;
}