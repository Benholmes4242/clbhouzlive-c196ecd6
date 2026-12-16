/**
 * MomentsSection — TD1 event moments horizontal rail.
 * 108x148 rounded cards with member avatar + handle overlay.
 * 'All moments >' opens a full sheet listing everything.
 * Self-hides on empty.
 */
import { useRetiredOnlyPlayerIds } from '@/features/tourhub/_shared/retiredPlayers';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { MeasuredTournamentHead } from './MeasuredTournamentHead';
import { momentsTitle, momentsRecordHeadForm, momentsPlainHeadForm } from '../data/tournamentHeadRules';
import type { Phase } from '../data/tournamentRules';
import { useEventMoments, MOMENT_TYPE_CONFIG, type MomentType, type EventMoment } from '../../hooks/useEventMoments';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { HybridHead } from '../../components/overview-v3/OverviewHybridSections';
import { resolvePlayerAvatarCandidates } from '../../_shared/resolvePlayerAvatar';
import {
  FONT, INK, INK_MUTE, INK_FAINT, SURFACE, HAIRLINE_INK_8,
} from '../../_shared/tokens';
import { A, KICKER } from '@/features/courses/components/holes/analytical/tokens';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { SECTION_TITLE, SECTION_EYEBROW, SECTION_TITLE_GAP } from '@/lib/tokens/type';

interface Props {
  tournamentId: string;
  tourCode: string;
  phase?: Phase;
  /** Brief 57: live hybrid page — HybridHead and 150×190 photo cards. */
  hybrid?: boolean;
}

export function MomentsSection({ tournamentId, tourCode, phase = 'live', hybrid = false }: Props) {
  const { t } = useTranslation('tourhub');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: moments, isLoading } = useEventMoments(tournamentId);

  const list = moments ?? [];
  if(isLoading || list.length===0)return null;
  const fullTitle = momentsTitle(t,list,phase);
  const recordsTitle = momentsTitle(t,list,phase,'records');

  return (
    <section className={hybrid ? undefined : 'tv-section'} data-hybrid-moments={hybrid ? '' : undefined}>
      {hybrid ? <HybridHead eyebrow={t('tournament.moments.eyebrow')} title={fullTitle} action={list.length > 4 ? t('tournament.moments.allAction') : undefined} onAction={list.length > 4 ? () => setOpen(true) : undefined} /> : <MeasuredTournamentHead
        eyebrow={t('tournament.moments.eyebrow')}
        title={fullTitle}
        fallbackTitle={recordsTitle !== fullTitle ? recordsTitle : undefined}
        finalTitle={momentsTitle(t,list,phase,'plain')}
        chooseFallback={momentsRecordHeadForm}
        chooseFinal={momentsPlainHeadForm}
        action={list.length > 4 ? t('tournament.moments.allAction') : undefined}
        onAction={list.length > 4 ? () => setOpen(true) : undefined}
      />}
      {hybrid ? <div className="tv57-moments" data-hybrid-moments-rail>{list.map((m) => <HybridMomentCard key={m.id} moment={m} tourCode={tourCode} />)}</div> : <div
        style={{
          display: 'flex', gap: 12, overflowX: 'auto',
          padding: '0 16px 8px', scrollSnapType: 'x mandatory',
          marginLeft: -20, marginRight: -20,
          fontFamily: FONT,
        }}
      >
        {list.map((m) => (
          <MomentCard key={m.id} moment={m} tourCode={tourCode} />
        ))}
      </div>}
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        ariaLabelledBy="tournament-moments-sheet-title"
        style={{ height: 'auto', maxHeight: '85dvh' }}
      >
        <div style={{ fontFamily: FONT, height: 'auto', maxHeight: '85dvh', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '0 16px 12px' }}>
            <div style={{ ...KICKER, ...SECTION_EYEBROW }}>{t('tournament.moments.eyebrow')}</div>
            <h2
              id="tournament-moments-sheet-title"
              style={{ ...SECTION_TITLE, margin: 0, marginTop: SECTION_TITLE_GAP, color: A.INK }}
            >
              {t('tournament.moments.sheetTitle')}
            </h2>
          </div>
          <div style={{ overflowY: 'auto', flex: 1, minHeight: 0, borderTop: `1px solid ${HAIRLINE_INK_8}`, borderBottom: `1px solid ${HAIRLINE_INK_8}` }}>
            {list.map((m, i) => {
              const cfg = MOMENT_TYPE_CONFIG[m.moment_type as MomentType] ?? MOMENT_TYPE_CONFIG.highlight;
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '12px 16px',
                    borderBottom: i === list.length - 1 ? 'none' : `0.5px solid ${HAIRLINE_INK_8}`,
                  }}
                >
                  <div style={{ width: 30, height: 30, borderRadius: 10, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 15 }}>
                    {cfg.icon ?? '⛳'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {m.player && (
                      <div style={{ fontSize: 12, fontWeight: 700, color: INK }}>
                        {m.player.full_name}
                      </div>
                    )}
                    <div style={{ fontSize: 12, fontWeight: 600, color: INK, marginTop: 1, lineHeight: 1.4 }}>
                      {m.headline}
                    </div>
                    {m.description && (
                      <div style={{ fontSize: 11, color: INK_MUTE, marginTop: 2, lineHeight: 1.45 }}>
                        {m.description}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </BottomSheet>
    </section>
  );
}

function MomentCard({ moment, tourCode }: { moment: ReturnType<typeof useEventMoments>['data'] extends (infer T)[] | undefined ? T : never; tourCode: string }) {
  const navigate = useNavigate();
  const retiredOnly = useRetiredOnlyPlayerIds();
  const cfg = MOMENT_TYPE_CONFIG[moment!.moment_type as MomentType] ?? MOMENT_TYPE_CONFIG.highlight;
  const player = (moment as unknown as { player?: { id?: string; full_name?: string | null; photo_url?: string | null; headshot_override?: string | null } | null }).player;
  return (
    <button
      type="button"
      onClick={() => { if (player?.id && !retiredOnly.has(player.id)) navigate(`/tourhub/player/${player.id}`); }}
      disabled={!player?.id || retiredOnly.has(player.id)}
      style={{
        minWidth: 108, width: 108, height: 148, flexShrink: 0,
        scrollSnapAlign: 'start', border: `0.5px solid ${HAIRLINE_INK_8}`,
        borderRadius: 12, background: SURFACE, padding: 10,
        display: 'flex', flexDirection: 'column', gap: 8,
        cursor: player?.id ? 'pointer' : 'default', textAlign: 'left',
        fontFamily: FONT,
      }}
    >
      <div style={{ fontSize: 20 }}>{cfg.icon}</div>
      {player && (
        <PlayerAvatar
          playerId={player.id}
          playerName={player.full_name}
          photoUrl={player.photo_url ?? null}
          headshotOverride={player.headshot_override ?? null}
          tourCode={tourCode}
          size="sm"
        />
      )}
      <div style={{ fontSize: 11, fontWeight: 700, color: INK, lineHeight: 1.25, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
        {moment!.headline}
      </div>
      {player && (
        <div style={{ fontSize: 11, fontWeight: 700, color: INK_FAINT, marginTop: 'auto', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {player.full_name}
        </div>
      )}
    </button>
  );
}

/** Brief 57: 150×190 cover card. The moment carries no photo of its own, so
 * the cover is the player's canonical headshot; text pins bottom-left. */
function HybridMomentCard({ moment, tourCode }: { moment: EventMoment; tourCode: string }) {
  const navigate = useNavigate();
  const retiredOnly = useRetiredOnlyPlayerIds();
  const player = moment.player;
  const [failed, setFailed] = useState(0);
  const candidates = player ? resolvePlayerAvatarCandidates({ name: player.full_name, photoUrl: player.photo_url ?? null, tourSlug: tourCode, headshotOverride: player.headshot_override ?? null }) : [];
  const src = candidates[failed] ?? null;
  return (
    <button type="button" className="tv57-moment" data-hybrid-moment={moment.id} disabled={!player?.id || retiredOnly.has(player.id)} onClick={() => { if (player?.id && !retiredOnly.has(player.id)) navigate(`/tourhub/player/${player.id}`); }}>
      {src ? <img src={src} alt="" onError={() => setFailed((n) => n + 1)} /> : null}
      <i className="tv57-moment-fade" aria-hidden />
      <span className="tv57-moment-text">
        <span className="tv57-moment-line1" data-moment-line="1">{moment.headline}</span>
        {player ? <b className="tv57-moment-line2" data-moment-line="2">{player.full_name}</b> : null}
      </span>
    </button>
  );
}
