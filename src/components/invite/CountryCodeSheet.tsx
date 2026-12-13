/** Brief 178: the country-code picker for the Invite friends Mobile field.
 * It only reports the picked ISO code; the invite sheet owns the chosen country and the number.
 * Rows come from the shared COUNTRIES list, so codes never drift from the other phone fields.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Search, X } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { COUNTRIES, type Country } from '@/constants/countries';
import { isoFlag } from './memberInviteRules';
import './memberInvites.css';
interface Props { open: boolean; selectedIso: string; onPick: (iso: string) => void; onClose: () => void }
/** A word in the name starts with the query (Ben's ruling: "sau" is Saudi Arabia, not Guinea-Bissau),
 * the two-letter code equals it, or the dial code's digits start with its digits. */
export function countryMatches(country: Country, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/[+\s]/g, '');
  const name = country.name.toLowerCase();
  let at = name.indexOf(q); let wordStart = false;
  while (at !== -1 && !wordStart) { wordStart = at === 0 || !/[a-z]/.test(name[at - 1]); at = name.indexOf(q, at + 1); }
  return wordStart || country.code.toLowerCase() === q
    || (/^\d+$/.test(digits) && country.dialCode.slice(1).startsWith(digits));
}
/** The selected country first, then every other country A to Z by name. */
export function orderedCountries(selectedIso: string): Country[] {
  const rest = COUNTRIES.filter(c => c.code !== selectedIso).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const selected = COUNTRIES.find(c => c.code === selectedIso);
  return selected ? [selected, ...rest] : rest;
}
export function CountryCodeSheet({ open, selectedIso, onPick, onClose }: Props) {
  const { t } = useTranslation('common');
  const say = (key: string) => t(`invite.${key}`);
  const [query, setQuery] = useState('');
  useEffect(() => { if (open) setQuery(''); }, [open]);
  const ordered = useMemo(() => orderedCountries(selectedIso), [selectedIso]);
  const rows = useMemo(() => ordered.filter(c => countryMatches(c, query)), [ordered, query]);
  return <BottomSheet open={open} onClose={onClose} zIndexBase={10010} topRadius={24} maxHeight="85dvh" ariaLabelledBy="country-code-title" style={{ height: 640, maxHeight: '85dvh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#0A0A0C', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
    <div className="mi-sheet"><header className="mi-head"><div><h2 id="country-code-title">{say('countryCode')}</h2></div><button type="button" className="mi-close" onClick={onClose} aria-label="Close"><X size={14} strokeWidth={2.6} /></button></header>
      <div className="mi-field mi-cc-search"><Search size={16} strokeWidth={2.2} aria-hidden /><input type="search" value={query} placeholder={say('countrySearch')} aria-label={say('countrySearch')} autoCapitalize="none" autoCorrect="off" onChange={e => setQuery(e.target.value)} /></div>
      <div className="mi-scroll">
        {rows.length === 0 ? <p className="mi-cc-none">{say('countryNone')}</p> : <div className="mi-cc-list">{rows.map(c => <button type="button" className="mi-cc-row" key={c.code} data-country={c.code} aria-pressed={c.code === selectedIso} onClick={() => { onPick(c.code); onClose(); }}>
          <span className="mi-cc-flag" aria-hidden="true">{isoFlag(c.code)}</span><span className="mi-cc-name">{c.name}</span><span className="mi-cc-code">{c.dialCode}</span><span className="mi-cc-tick">{c.code === selectedIso && <Check size={18} strokeWidth={2.6} aria-hidden />}</span>
        </button>)}</div>}
      </div>
    </div>
  </BottomSheet>;
}
export default CountryCodeSheet;
