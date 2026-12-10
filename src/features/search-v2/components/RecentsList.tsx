/**
 * Brief 151 §3 — Recent remembers what you opened. Entity rows show the
 * thing's picture and open it directly; word rows (no entity, including every
 * pre-151 stored item) show the clock and fill the field. Every row carries a
 * × that removes just that row without opening it (the mock draws × on word
 * rows too). Newest RECENTS_SHOWN only.
 */
import { useMemo } from 'react';
import { Clock, X } from 'lucide-react';
import { RECENTS_SHOWN, type RecentEntity, type RecentItem } from '../hooks/useRecentSearchesV2';
import { SearchSectionHeader, ACTION } from './SearchSectionHeader';
import { ROW_BASE, ROW_SUB, ROW_TITLE, S } from '../lib/tokens';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { BusinessName } from '@/features/pro-verification/AccountName';
import { PlayerInitialAvatar } from '@/features/tourhub/_shared/PlayerInitialAvatar';
import { resolvePlayerAvatarCandidates } from '@/features/tourhub/_shared/resolvePlayerAvatar';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { avatarFallbackFill, AVATAR_FALLBACK_INK, getInitialsFromName } from '@/lib/avatarFallback';
import { CourseTile } from './CourseTile';
import { useCourseThumbnails } from '../hooks/useCourseThumbnails';

interface Props {
  items: RecentItem[];
  onPick: (query: string) => void;
  /** Tapping an entity recent: open it (parent navigates and closes). */
  onOpen?: (entity: RecentEntity) => void;
  onRemove?: (id: string) => void;
  onClear: () => void;
}

const TILE = 40;

function EntityTile({ e, thumb }: { e: RecentEntity; thumb: string | null }) {
  if (e.kind === 'person' || e.kind === 'pro') {
    return (
      <SquircleAvatar src={e.image ?? undefined} alt={e.title} userId={e.hit.id} size={TILE} hairlineRing ringColor={DARK_HAIRLINE} />
    );
  }
  if (e.kind === 'player') {
    return (
      <PlayerInitialAvatar
        name={e.title}
        srcCandidates={resolvePlayerAvatarCandidates({ name: e.title, photoUrl: null, tourSlug: 'pga' })}
        size={TILE}
        radius="34%"
        color={{ bg: A.TRACK, fg: A.MUTE }}
      />
    );
  }
  if (e.kind === 'course') return <CourseTile url={thumb ?? e.image} size={TILE} />;
  // club / business — logo on the white plate, else the ClubRow fallback.
  return e.image ? (
    <div className="relative overflow-hidden shrink-0" style={{ width: TILE, height: TILE, borderRadius: 12, background: '#FFFFFF', border: `1px solid ${A.BORDER}` }}>
      <img src={e.image} alt="" className="w-full h-full object-cover" />
    </div>
  ) : (
    <div
      className="relative overflow-hidden shrink-0 flex items-center justify-center"
      style={{ width: TILE, height: TILE, borderRadius: 12, background: avatarFallbackFill(e.hit.id), border: `1px solid ${A.BORDER}` }}
    >
      <span style={{ fontSize: 13, fontWeight: 700, color: AVATAR_FALLBACK_INK }}>{getInitialsFromName(e.title) || '?'}</span>
    </div>
  );
}

function EntityTitle({ e }: { e: RecentEntity }) {
  const p = <p className="text-[15px] font-medium truncate" style={ROW_TITLE}>{e.title}</p>;
  if (e.kind === 'person' || e.kind === 'pro') return <ProMemberName userId={e.hit.id}>{p}</ProMemberName>;
  if (e.kind === 'club' || e.kind === 'business') return <BusinessName businessId={e.hit.id}>{p}</BusinessName>;
  return p;
}

export function RecentsList({ items, onPick, onOpen, onRemove, onClear }: Props) {
  const shown = items.slice(0, RECENTS_SHOWN);
  const courseIds = useMemo(
    () => shown.filter((i) => i.entity?.kind === 'course').map((i) => i.entity!.hit.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shown.map((i) => i.id).join('|')],
  );
  const thumbs = useCourseThumbnails(courseIds);
  if (shown.length === 0) return null;
  return (
    <div>
      <SearchSectionHeader
        label="Recent"
        right={
          <button type="button" onClick={onClear} style={ACTION}>
            Clear
          </button>
        }
      />
      {shown.map((item) => {
        const e = item.entity;
        return (
          <div key={item.id} className="relative" data-recent={e ? e.kind : 'words'}>
            <button
              type="button"
              onClick={() => (e && onOpen ? onOpen(e) : onPick(item.query))}
              className={ROW_BASE}
              style={{ paddingRight: 48 }}
            >
              {e ? (
                <EntityTile e={e} thumb={e.kind === 'course' ? thumbs?.get(e.hit.id) ?? null : null} />
              ) : (
                <div
                  data-recent-clock
                  className="rounded-full flex items-center justify-center shrink-0"
                  style={{ width: TILE, height: TILE, background: S.TILE }}
                >
                  <Clock size={16} color={S.QUIET} strokeWidth={2} />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {e ? <EntityTitle e={e} /> : <p className="text-[15px] font-medium truncate" style={ROW_TITLE}>{item.query}</p>}
                {(e ? e.sub : 'Search') && (
                  <p className="text-[13px] truncate" style={ROW_SUB}>{e ? e.sub : 'Search'}</p>
                )}
              </div>
            </button>
            {onRemove && (
              <button
                type="button"
                aria-label="Remove"
                data-recent-remove
                onClick={(ev) => { ev.stopPropagation(); onRemove(item.id); }}
                className="absolute flex items-center justify-center active:opacity-70"
                style={{ right: 8, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, color: S.FAINT, background: 'none', border: 'none' }}
              >
                <X size={14} strokeWidth={2.2} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
