/**
 * CHAMPIONS_STATE_1_R: zero-row presentation only; populated boards stay separate.
 * Cabinet, headline and connect copy share the canonical active-window order.
 * Other cabinet states are reserved for later briefs, not rendered speculatively.
 */
import React from 'react';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { ChampionsLegend90, ChampionsCta90, ChampionsSignIn90, CHAMPIONS_STYLE90 } from './championsFlatBits';
import type { LegendCategory } from '@/lib/gam/types';
import { numberWord } from '@/lib/text/numbers';
import { SURFACE } from '@/lib/tokens/surface';
import { INK_ON_LIGHT, MEMBER_PANEL } from '@/lib/tokens/surfaces';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { Button } from '@/components/ui/button';
import { CHAMPIONS_CATALOGUE_TOTAL, championsCatalogueWithoutRounds } from '@/lib/gam/championsCatalogueSnapshot';
import './championsEmpty.css';
import './champions90.css';
import { cabinetHolderName } from './championsField';
import { championsBoardName } from '../_shared/championsOrder';
import { Crown } from 'lucide-react';
import { MEDAL_GOLD } from '@/lib/tokens/medals';

export type CabinetState = 'never-claimed' | 'held' | 'in-reach' | 'not-started' | 'yours';

const boardName = (category: LegendCategory) => category.startsWith('lowest_gross_women') ? "Women's" : championsBoardName(category);

function ChampionsCabinetTile90({ category, state, value, holders = [], selected = false, onSelect, gap }: {
  category: LegendCategory; state: CabinetState; value?: string; holders?: readonly string[]; selected?: boolean; onSelect?: () => void; gap?: number;
}) {
  const yours = state === 'yours';
  const held = state !== 'never-claimed';
  const projected = state === 'in-reach' || state === 'not-started';
  const contents = <>
    <div className="champions-cabinet-name ch90-name" style={{ color: SURFACE.dark.dim }}>{<span>{boardName(category)}</span>}{yours && <Crown size={11} aria-hidden style={{ display: 'inline', marginLeft: 4, color: MEDAL_GOLD }} />}</div>
    <div>
      <div className="champions-cabinet-value ch90-value" style={{ color: yours ? MEDAL_GOLD : held ? SURFACE.dark.ink : A.FAINT }}>{held ? value : '—'}</div>
      <div className="champions-cabinet-state ch90-state" style={{ color: yours ? MEDAL_GOLD : state === 'in-reach' ? A.AMBER : state === 'not-started' ? A.FAINT : SURFACE.dark.dim }}>{yours ? 'Yours' : state === 'in-reach' ? 'In reach' : state === 'not-started' ? 'Not started' : gap != null ? `${gap} off` : held ? cabinetHolderName(holders) : 'Open'}</div>
    </div>
  </>;
  const tileStyle = { color: SURFACE.dark.ink };
  if (onSelect) return <div role="listitem" data-category={category} data-state={state}>
    <Button variant="secondary" className="ch90-tile" data-state={state} aria-pressed={selected} onClick={onSelect} style={tileStyle}>{contents}</Button>
  </div>;
  return (
    <div className="ch90-tile" data-category={category} data-state={state} role="listitem" style={tileStyle}>{contents}</div>
  );
}

export function ChampionsCabinetTile({ category, state, value, holders = [], selected = false, onSelect, gap, courseTab = false }: {
  category: LegendCategory; state: CabinetState; value?: string; holders?: readonly string[]; selected?: boolean; onSelect?: () => void; gap?: number; courseTab?: boolean;
}) {
  if (courseTab) return <ChampionsCabinetTile90 category={category} state={state} value={value} holders={holders} selected={selected} onSelect={onSelect} gap={gap} />;
  const yours = state === 'yours';
  const held = state !== 'never-claimed';
  const projected = state === 'in-reach' || state === 'not-started';
  const contents = <>
    <div className="champions-cabinet-name" style={{ color: SURFACE.dark.dim }}>{championsBoardName(category)}{yours && <Crown size={10} aria-hidden style={{ display: 'inline', marginLeft: 4, color: MEDAL_GOLD }} />}</div>
    <div>
      <div className="champions-cabinet-value" style={{ color: yours ? MEDAL_GOLD : held ? SURFACE.dark.ink : A.FAINT }}>{held ? value : '—'}</div>
      <div className="champions-cabinet-state" style={{ color: yours ? MEDAL_GOLD : state === 'in-reach' ? A.AMBER : state === 'not-started' ? A.FAINT : SURFACE.dark.dim }}>{yours ? 'Yours' : state === 'in-reach' ? 'In reach' : state === 'not-started' ? 'Not started' : gap != null ? `${gap} off` : held ? cabinetHolderName(holders) : 'Open'}</div>
    </div>
  </>;
  const tileStyle = held ? { background: yours ? `linear-gradient(160deg, color-mix(in srgb, ${MEDAL_GOLD} 10%, transparent), ${MEMBER_PANEL} 62%)` : MEMBER_PANEL, color: SURFACE.dark.ink, borderColor: yours ? `color-mix(in srgb, ${MEDAL_GOLD} 45%, transparent)` : state === 'in-reach' ? `color-mix(in srgb, ${A.AMBER} 42%, transparent)` : undefined, boxShadow: selected ? `inset 0 0 0 1.5px ${SURFACE.dark.ink}` : undefined } : undefined;
  if (onSelect) return <div role="listitem" data-category={category} data-state={state}>
    <Button variant="secondary" className={`champions-cabinet-tile champions-cabinet-select${projected ? ' champions-cabinet-projected' : ''}`} data-state={state} aria-pressed={selected} onClick={onSelect} style={tileStyle}>{contents}</Button>
  </div>;
  return (
    <div className="champions-cabinet-tile" data-category={category} data-state={state} role="listitem" style={tileStyle}>{contents}</div>
  );
}

export function ChampionsCabinet({ categories, holders, activeKey, onSelect, states, courseTab = false }: {
  categories: readonly LegendCategory[];
  holders?: Map<LegendCategory, { names: string[]; value: string }>;
  activeKey?: LegendCategory;
  onSelect?: (category: LegendCategory) => void;
  states?: Map<LegendCategory, { state: CabinetState; gap?: number }>;
  courseTab?: boolean;
}) {
  return <div className={courseTab ? "ch90-cab" : "champions-cabinet"} role="list" aria-label="Open boards">
    {categories.map(category => {
      const holder = holders?.get(category);
      const presentation = states?.get(category);
      return <ChampionsCabinetTile courseTab={courseTab} key={category} category={category} state={presentation?.state ?? (holder ? 'held' : 'never-claimed')} gap={presentation?.gap} value={holder?.value} holders={holder?.names} selected={activeKey === category} onSelect={onSelect ? () => onSelect(category) : undefined} />;
    })}
  </div>;
}

export function NobodyHasPlayed({ categories, courseName, showConnect, onConnect, signedOut = false, business = false, onSignIn }: {
  categories: readonly LegendCategory[]; courseName: string; showConnect: boolean; onConnect: () => void;
  signedOut?: boolean; business?: boolean; onSignIn?: () => void;
}) {
  const spelled = numberWord(categories.length, false);
  return <div className="ch90-root champions-empty" style={CHAMPIONS_STYLE90}>
    <Section86><Head86 kicker="Nothing has been taken here" title={`All ${spelled} boards are open`} />
      <p className="cp86-lede">No member has posted a round at {courseName}. The first card takes every board at once.</p>
      <ChampionsCabinet courseTab categories={categories} /><ChampionsLegend90 states={['never-claimed']} />
      <p className="cp86-said"><b>{championsCatalogueWithoutRounds().toLocaleString('en-GB')} of the {CHAMPIONS_CATALOGUE_TOTAL.toLocaleString('en-GB')} courses</b> we track are in exactly this state. {courseName} is one of them.</p>
    </Section86>
    {!business && (signedOut ? <ChampionsSignIn90 onSignIn={onSignIn ?? onConnect} /> : showConnect ? <>
      <ChampionsCta90 kind="connect" title="Connect once and the first card is yours." body={`The rounds you have already played come with it. If you have played ${courseName} before, you take all ${spelled} the moment you connect.`} action="Connect handicap" onPress={onConnect} />
      <p className="ch90-quiet">Boards rank official WHS scores only. A round has to be on your handicap record to count.</p>
    </> : null)}
  </div>;
}
