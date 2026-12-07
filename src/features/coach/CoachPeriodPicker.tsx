/** Brief 113: the one month/year picker. Native selects keep the phone's own wheel; the rules live in coachPeriodRules. */
import { useId } from 'react';
import { Switch } from '@/components/ui/switch';
import { clampMonth, latestMonth, monthDisabled, monthNames, parseMonth, yearOptions } from './coachPeriodRules';
import './coach.css';

export function CoachMonthPicker({ label, value, onChange, now = new Date(), name }: { label: string; value: string; onChange: (month: string) => void; now?: Date; name: string }) {
  const id = useId(); const p = parseMonth(value) ?? parseMonth(latestMonth(now));
  if (!p) return null;
  return <div className="coach113-picker" data-coach-picker={name}>
    <div className="coach113-plab" id={`${id}-label`}>{label}</div>
    <div className="coach113-pick">
      <span className="coach113-select"><select aria-label={`${label} month`} data-coach-picker-month={name} value={p.month} onChange={e => onChange(clampMonth(p.year, +e.target.value, now))}>{monthNames.map((m, i) => <option key={m} value={i} disabled={monthDisabled(p.year, i, now)}>{m}</option>)}</select><i aria-hidden>⌄</i></span>
      <span className="coach113-select"><select aria-label={`${label} year`} data-coach-picker-year={name} value={p.year} onChange={e => onChange(clampMonth(+e.target.value, p.month, now))}>{yearOptions(now).map(y => <option key={y} value={y}>{y}</option>)}</select><i aria-hidden>⌄</i></span>
    </div>
  </div>;
}
export function CoachFloorNote() {
  return <p className="coach113-info" data-coach-floor-note>Handicap Index history starts when the World Handicap System began in Great Britain and Ireland, in <b>November 2020</b>, so that’s the earliest start you can choose.</p>;
}
/** Since picker, the "still coaches" switch (off reveals Until), then the floor note. */
export function CoachPeriodPicker({ start, end, still, onStart, onEnd, onStill, stillLabel, startLabel = 'Since', showSwitch = true, now = new Date(), endNote, showFloor = true }: { start: string; end: string; still: boolean; onStart: (v: string) => void; onEnd: (v: string) => void; onStill: (v: boolean) => void; stillLabel: string; startLabel?: string; showSwitch?: boolean; now?: Date; endNote?: React.ReactNode; showFloor?: boolean }) {
  return <div data-coach-period>
    <CoachMonthPicker label={startLabel} name="start" value={start} onChange={onStart} now={now} />
    {showSwitch && <label className="coach113-tog"><span>{stillLabel}</span><Switch variant="slate" data-coach-still aria-label={stillLabel} checked={still} onCheckedChange={onStill} /></label>}
    {showSwitch && !still && <CoachMonthPicker label="Until" name="end" value={end} onChange={onEnd} now={now} />}
    {/* Brief 121: an optional end note replaces the floor note once Until shows. */}
    {showSwitch && !still && endNote ? <p className="coach113-info" data-coach-end-note>{endNote}</p> : showFloor ? <CoachFloorNote /> : null}
  </div>;
}
