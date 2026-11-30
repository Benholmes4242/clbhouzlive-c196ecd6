/**
 * LinePicksCard — build 2 "Who keeps their card?" section (Brief 67A: hybrid head, lede and one card), rendered on the
 * Players front page straight after the LineCard of every stake with picks.
 * Three states (Open / Closed / Settled) from linePicksRules.resolvePickState;
 * all reads and the toggle live in useLinePicks. Amber means "you" only
 * (your picks, your callers row); results use no red and no green.
 */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { useGuestActionGate } from '@/features/guest/useGuestActionGate';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { AMBER } from '../../_shared/tokens';
import { RowFace, RowWho } from '../PlayersRow';
import { HeroSectionHead } from '../../components/overview-v3/HeroSectionHead';
import { fmtInt } from '../playersRules';
import type { PageData } from '../pageModel';
import type { PlayerView } from '../playersModel';
import { ordinal, type Stake } from '../playersRules';
import { useLinePicks, type LinePickCaller, type LinePickRow } from './useLinePicks';
import {
  callersList, closedFoot, closedLine, fmtDdd, keptTitle, MAX_PICKS, memberShare, openFoot, openLine,
  orderByFinal, pickWindow, resolvePickState, settledTitle, splitFirstSentence, type PickState,
} from './linePicksRules';

/** Brief 67A: the picks section takes the hybrid section grammar. */
function Section({ state, eyebrow, title, note, lede, children }: { state: PickState; eyebrow: string; title: string; note?: string; lede: ReactNode; children: ReactNode }) {
  return (
    <section data-front-card="picks" data-picks-state={state}>
      <div className="ov48-head"><HeroSectionHead eyebrow={eyebrow} title={title} note={note} titleAttrs={{ 'data-picks-title': true }} /></div>
      {lede ? <p className="pl67-lede" data-picks-line>{lede}</p> : null}
      <div className="ov48-card pl67-card">{children}</div>
    </section>
  );
}

function TheLine() {
  return <div data-drawn-line className="pl67-line"><i /><span>The line</span><i /></div>;
}

export function LinePicksCard({ stake, data, now = new Date() }: { stake: Stake; data: PageData; now?: Date }) {
  const state = resolvePickState(data.race, stake, now);
  const L = stake.after_position;
  const year = data.race?.season_year ?? 0;
  const { picks, result, callers, toggle } = useLinePicks(data.tour, year, L, { enabled: state !== 'hidden', settled: state === 'settled' });
  const gate = useGuestActionGate();
  const navigate = useNavigate();

  const rows = useMemo(() => picks.data ?? [], [picks.data]);
  const byKey = useMemo(() => new Map(rows.map((r) => [r.player_key, r])), [rows]);
  const mine = useMemo(() => new Set(rows.filter((r) => r.mine).map((r) => r.player_key)), [rows]);
  const total = result.data?.total_pickers ?? rows[0]?.total_pickers ?? 0;
  const lastEvent = data.events[data.events.length - 1];

  const viewed = useRef(false);
  useEffect(() => {
    if (state === 'hidden' || viewed.current) return;
    viewed.current = true;
    analyticsEvents.track('tour_line_picks_viewed', { state, tour: data.tour, after: L });
  }, [state, data.tour, L]);

  if (state === 'hidden') return null;
  const title = stake.picks_title ?? 'WHO KEEPS THEIR CARD?';

  if (state === 'settled') {
    const r = result.data;
    const myPicks = orderByFinal(rows.filter((x) => x.mine));
    const list = callersList(callers.data ?? []);
    const viewerPicks = r?.viewer_picks ?? 0;
    const lede = `${viewerPicks ? `You called ${r?.viewer_correct ?? 0} of ${viewerPicks}. ` : ''}Settled ${fmtDdd(stake.settled_at!)}. Ranked by correct picks, then by who picked first.`;
    return (
      <Section state="settled" eyebrow={keptTitle(title)} title={settledTitle({ all_correct: r?.all_correct ?? 0, total_pickers: r?.total_pickers ?? total })} lede={lede}>
        {myPicks.map((p) => <VerdictRow key={p.player_key} pick={p} player={data.players.find((x) => x.key === p.player_key)} L={L} />)}
        {myPicks.length && list.length ? <div className="pl67-group" data-picks-group>Who called it</div> : null}
        {list.map((c) => (
          <CallerRow key={c.user_id} c={c} onOpen={() => {
            analyticsEvents.track('tour_line_pick_caller_tapped', { tour: data.tour, after: L, viewer: c.is_viewer });
            navigate(`/profile/${c.username ?? c.user_id}`);
          }} />
        ))}
      </Section>
    );
  }

  const { window, extra } = pickWindow(data.players, L, mine);
  const open = state === 'open';
  const count = mine.size;

  const onTap = (p: PlayerView) => {
    if (gate('pick')) {
      analyticsEvents.track('tour_line_pick_blocked', { reason: 'guest', tour: data.tour, after: L });
      return;
    }
    const on = !mine.has(p.key);
    if (on && count >= MAX_PICKS) {
      analyticsEvents.track('tour_line_pick_blocked', { reason: 'max', tour: data.tour, after: L });
      return;
    }
    if (resolvePickState(data.race, stake, new Date()) !== 'open') {
      analyticsEvents.track('tour_line_pick_blocked', { reason: 'closed', tour: data.tour, after: L });
      return;
    }
    toggle.mutate(
      { playerKey: p.key, playerId: p.playerId, playerName: p.rawName, position: p.rank, on },
      {
        onSuccess: (n) => analyticsEvents.track('tour_line_pick_set', { tour: data.tour, after: L, on, count: n }),
        onError: () => {
          analyticsEvents.track('tour_line_pick_blocked', { reason: 'error', tour: data.tour, after: L });
          toast.error("Couldn't save your pick. Try again.");
        },
      },
    );
  };

  const row = (p: PlayerView) => {
    const share = memberShare(byKey.get(p.key)?.pickers, total);
    const picked = mine.has(p.key);
    const full = !picked && count >= MAX_PICKS;
    return (
      <div key={p.key} data-pick-row={p.rank} className="pl67-row pl67-pk">
        <span className="pl67-rank" {...(p.rank === 1 ? { 'data-lead': true } : {})}>{p.rank}</span>
        <RowFace rawName={p.rawName} name={p.name} tourCode={p.tourCode} country={p.country} />
        <RowWho name={p.name} followed={p.followed} sub={<span data-share={share}>{share}% of members</span>} bar={share} />
        <span className="pl67-pk-end">
          {open ? (
            <button type="button" data-pick-button aria-pressed={picked} onClick={() => onTap(p)}
              style={{ height: 30, padding: '0 12px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', fontFamily: 'inherit', cursor: full ? 'default' : 'pointer', opacity: full ? 0.4 : 1,
                background: picked ? AMBER : 'transparent', border: `1px solid ${picked ? AMBER : 'rgba(255,255,255,0.12)'}`, color: picked ? '#0A0A0C' : '#F8FAFC' }}>
              {picked ? 'Picked' : 'Keeps card'}
            </button>
          ) : picked ? (
            <span data-your-pick style={{ height: 26, padding: '0 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', background: 'rgba(247,147,30,0.14)', color: AMBER }}>Your pick</span>
          ) : null}
        </span>
      </div>
    );
  };

  const lastName = lastEvent?.name ?? 'final event';
  const [headTitle, lede] = splitFirstSentence(open ? openLine(L) : closedLine(lastName, lastEvent?.endDate, now));
  return (
    <Section state={state} eyebrow={title} title={headTitle} note={open ? `Closes ${fmtDdd(data.race!.picks_close_at!)}` : 'Picks closed'} lede={lede}>
      <div data-pick-rows style={{ display: 'contents' }}>
        {window.map((p) => (
          <div key={p.key} style={{ display: 'contents' }}>
            {row(p)}
            {p.rank === L ? <TheLine /> : null}
          </div>
        ))}
        {extra.map((p) => row(p))}
      </div>
      <div data-card-foot className="pl67-foot">{open ? openFoot(count, total, lastName) : closedFoot(total, count)}</div>
    </Section>
  );
}

function VerdictRow({ pick, player, L }: { pick: LinePickRow; player: PlayerView | undefined; L: number }) {
  const kept = pick.result ? pick.result === 'kept' : pick.final_position != null && pick.final_position <= L;
  const name = player?.name ?? pick.player_name;
  return (
    <div data-verdict-row={pick.player_key} data-verdict={kept ? 'kept' : 'missed'} className="pl67-row pl67-pk">
      <span className="pl67-rank">{pick.final_position ?? '–'}</span>
      <RowFace rawName={player?.rawName ?? pick.player_name} name={name} tourCode={player?.tourCode ?? null} country={player?.country ?? null} />
      <RowWho name={name} sub={pick.position_at_pick ? `Picked at ${ordinal(pick.position_at_pick)}` : undefined} />
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', color: kept ? '#F8FAFC' : 'rgba(248,250,252,0.42)' }}>
        <span aria-hidden style={{ width: 18, height: 18, borderRadius: '50%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', fontSize: 11, flex: 'none',
          background: kept ? '#F8FAFC' : 'transparent', border: kept ? 'none' : '1px solid rgba(255,255,255,0.12)', color: kept ? '#0A0A0C' : 'rgba(248,250,252,0.42)' }}>{kept ? '✓' : '✕'}</span>
        {kept ? 'Kept card' : 'Missed out'}
      </span>
    </div>
  );
}

function CallerRow({ c, onOpen }: { c: LinePickCaller; onOpen: () => void }) {
  const you = c.is_viewer;
  const name = you ? 'You' : (c.display_name || c.username || '');
  const initials = (c.display_name || c.username || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <button type="button" className="pl67-row pl67-caller" data-caller-row={c.rank} data-caller-viewer={you || undefined} onClick={onOpen}>
      <span className={you ? 'pl67-rank pl67-amber' : 'pl67-rank'}>{c.rank}</span>
      <SquircleAvatar size={34} src={c.profile_photo_url} userId={c.user_id} fallback={initials} alt={name} />
      <span className="pl67-who">
        <span className={you ? 'pl67-caller-name pl67-amber' : 'pl67-caller-name'}>{name}</span>
        <span data-caller-sub className="pl67-sub">Picked {fmtDdd(c.last_picked_at)}</span>
      </span>
      <span className="pl67-pts" data-caller-figure>{`${fmtInt(c.correct)}/${fmtInt(c.picks)}`}</span>
    </button>
  );
}
