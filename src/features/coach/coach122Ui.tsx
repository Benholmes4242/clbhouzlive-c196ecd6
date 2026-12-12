/** Brief 122: picker/finder rows and identity cards share one geometry; server statuses decide whether rows can open.
 * Coach UI additions use these shared panel/row/identity primitives and dedicated server reads, so entrypoints cannot independently restyle or reconstruct eligibility. */
import type { ReactNode } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Search, X } from 'lucide-react';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { formatHcp } from '@/lib/formatHcp';
import type { CoachTarget, CoachFinderCard, CoachPickerGolfer, FormerGolfer } from './contracts';
import { c122 } from './coach122Copy';
import { rich121 } from './coach121Copy';
import { shortMonth } from './coachPeriodRules';

export function CoachPanel({ children, onClose, label, tall = false, busy = false }: { children: ReactNode; onClose: () => void; label: string; tall?: boolean; busy?: boolean }) {
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className={`coach109-sheet coach122-panel${tall ? ' coach122-tall' : ''}`} ariaLabelledBy={label}><div className="coach109-sheet-body coach122-body">{children}</div></BottomSheet>;
}
export function CoachSearchField({ value, onChange, placeholder, label, testId, clear = false }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; testId?: string; clear?: boolean }) {
  return <div className="coach122-search" data-filled={!!value.trim()}><Search size={clear ? 17 : 16} aria-hidden /><input data-coach-search={testId} aria-label={label} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />{clear && !!value && <button type="button" className="coach171-clear" aria-label="Clear search" onClick={() => onChange('')}><X size={14}/></button>}</div>;
}
export function CoachIdentity({ name, photo, size = 38 }: { name: string; photo?: string | null; size?: 34 | 38 | 40 | 44 }) {
  return <span className={`coach122-avatar coach122-avatar-${size}`}>{photo ? <img src={photo} alt="" /> : getInitialsFromName(name)}</span>;
}
export function CoachGroup({ title, count, children, marker, card = false }: { title: string; count: number; children: ReactNode; marker: string; card?: boolean }) {
  if (!count) return null;
  return <div data-coach-group={marker}><div className="coach122-group"><span>{title}</span><span>{count}</span></div>{card ? <div className="coach171-group-card" data-coach-group-card={marker}>{children}</div> : children}</div>;
}
export function CoachPickerRow({ name, photo, sub, action, onClick, disabled, marker, proId, statusText, size }: { name: string; photo?: string | null; sub: ReactNode; action: 'add' | 'back' | 'withdraw' | 'again' | 'chevron' | 'golfer' | 'invited' | 'asked' | 'current'; onClick?: () => void; disabled?: boolean; marker: string; proId?: string; statusText?: string; size?: 40 }) {
  const status = ['golfer', 'invited', 'asked', 'current'].includes(action);
  const label = action === 'add' ? c122('add') : action === 'back' ? c122('addBack') : action === 'withdraw' ? c122('withdraw') : action === 'again' ? c122('nameAgain') : action === 'golfer' ? c122('yourGolfer') : action === 'invited' ? c122('inviteSent') : action === 'asked' ? c122('askedYou') : action === 'current' ? c122('yourCoach') : '›';
  return <button type="button" className="coach122-row" data-coach-picker-row={marker} data-coach-status={action} disabled={disabled || status} onClick={onClick}><CoachIdentity name={name} photo={photo} size={size}/><span className="coach122-row-text"><b>{proId ? <InlineProMemberName userId={proId}>{name}</InlineProMemberName> : name}</b><small>{sub}</small></span><span className={status || statusText ? 'coach122-status' : action === 'withdraw' ? 'coach122-withdraw' : action === 'chevron' ? 'coach122-chevron' : 'coach122-add'}>{statusText ?? label}</span></button>;
}
export function GolferIndex({ value }: { value?: number | null }) { return typeof value === 'number' && Number.isFinite(value) ? <><strong>{formatHcp(value)}</strong> {c122('official')}</> : <>{c122('noHandicap')}</>; }
export function golferPickerSub(g: CoachPickerGolfer) {
  if (g.status === 'golfer') return c122('golferSince', { month: shortMonth(g.started_at) });
  if (g.status === 'invited') return c122('invitedOn', { date: dateDay(g.requested_at) });
  if (g.status === 'asked') return c122('askedOn', { date: dateDay(g.requested_at) });
  if (g.official_index == null) return <GolferIndex value={null} />;
  return <>{g.status === 'former' ? c122('formerGolfer') : g.home_club || ''}{g.status === 'former' || g.home_club ? ' · ' : ''}<GolferIndex value={g.official_index} /></>;
}
export const dateDay = (value?: string | null) => value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
export function formerPickerSub(g: FormerGolfer) { return <>{shortMonth(g.started_at)} – {shortMonth(g.ended_at)} · <GolferIndex value={g.official_index} /></>; }
export function coachCardSub(c: CoachTarget | CoachFinderCard, average = false) {
  const kind = c.kind === 'pro' ? c122('teachingPro') : ('category' in c ? c.category : c.subtitle) === 'Golf Academy' ? c122('academy') : c122('coachKind');
  const subtitle = c.kind === 'pro' ? c.subtitle : null;
  return <>{kind}{subtitle ? ` · ${subtitle}` : ''}{c.results_hidden ? ` · ${c122('resultsHidden')}` : c.golfers != null ? <> · {rich121(c122('cardGolfers', { n: c.golfers }))}{c.avg_change != null ? <>, {Math.abs(c.avg_change) < .05 ? c122('cardLevel') : rich121(c122('cardChange', { direction: c.avg_change < 0 ? 'down' : 'up', x: Math.abs(c.avg_change).toFixed(1) }))}{average ? ` ${c122('onAverage')}` : ''}</> : null}</> : null}</>;
}
export function CoachCard({ coach, figures = true }: { coach: CoachTarget; figures?: boolean }) {
  return <div className="coach122-card" data-coach-identity-card><CoachIdentity size={44} name={coach.name} photo={coach.logo_url} /><span><b>{coach.kind === 'pro' ? <InlineProMemberName userId={coach.id}>{coach.name}</InlineProMemberName> : coach.name}</b><small>{coachCardSub(figures ? coach : { ...coach, golfers: null, avg_change: null, results_hidden: false }, true)}</small></span></div>;
}
