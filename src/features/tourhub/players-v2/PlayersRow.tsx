/**
 * PlayersRow — Brief 67's one player row (Brief 65's World rankings row with
 * a sub line). Every player list on the Players page uses it. Styles live in
 * players67.css under .pl67; the separator rule is CSS-owned (no top rule on
 * a card's first row, after a drawn line or after a group label).
 */
import type { ReactNode } from 'react';
import CountryFlag from '@/components/ui/country-flag';
import { Headshot } from './PlayerCell';
import { fmtInt } from './playersRules';
import type { PlayerView } from './playersModel';

type Attrs = Record<string, string | number | boolean | undefined>;

export function moveTone(moved: number | null): 'up' | 'down' | 'none' {
  return moved == null || moved === 0 ? 'none' : moved > 0 ? 'up' : 'down';
}

/** Brief 67A: the face (headshot + flag) and name/sub/bar cells, shared by
 * PlayersRow and the picks rows so the two cannot drift. */
export function RowFace({ rawName, name, tourCode, country }: { rawName: string; name: string; tourCode: string | null; country: string | null }) {
  return (
    <span className="pl67-av">
      <Headshot rawName={rawName} name={name} tourCode={tourCode} size={34} radius={11} />
      {country ? <span data-flag className="pl67-flag"><CountryFlag country={country} size="sm" className="border-none" /></span> : null}
    </span>
  );
}

export function RowWho({ name, followed, sub, bar, lead }: { name: string; followed?: boolean; sub?: ReactNode; bar?: number; lead?: boolean }) {
  return (
    <span className="pl67-who">
      <span className="pl67-name"><span data-player-name>{name}</span>{followed ? <i data-followed-star className="pl67-star" style={{ fontStyle: 'normal' }}>★</i> : null}</span>
      {sub ? <span data-player-sub className="pl67-sub">{sub}</span> : null}
      {bar != null ? <span data-points-bar className="pl67-bar" {...(lead ? { 'data-lead': true } : {})}><span style={{ width: `${bar}%` }} /></span> : null}
    </span>
  );
}

export function PlayersRow({ p, sub, bar, attrs, onClick }: { p: PlayerView; sub?: ReactNode; /** barPct of the row; absent draws no bar. */ bar?: number; attrs?: Attrs; onClick: () => void }) {
  const tone = moveTone(p.moved);
  const lead = p.rank === 1;
  return (
    <button type="button" className="pl67-row" onClick={onClick} {...attrs}>
      <span className="pl67-rank" {...(lead ? { 'data-lead': true } : {})}>{p.rank}</span>
      <RowFace rawName={p.rawName} name={p.name} tourCode={p.tourCode} country={p.country} />
      <RowWho name={p.name} followed={p.followed} sub={sub} bar={bar} lead={lead} />
      <span className="pl67-mv" data-move={tone}>{tone === 'none' ? '–' : tone === 'up' ? `▲${p.moved}` : `▼${Math.abs(p.moved as number)}`}</span>
      <span className="pl67-pts">{p.points != null ? fmtInt(p.points) : ''}</span>
    </button>
  );
}
