/** Brief 215 §5 (mock 4d): a verified pro finds the club they are the pro at.
 * search_clubs_for_pro owns the list and each club's state for this viewer; a
 * club the viewer may ask opens the ask sheet, any other opens the club page.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useDebounce } from '@/hooks/useDebounce';
import { ClubLogoFallback } from './ClubLogoFallback';
import type { ClubProViewer, ClubSearchRow } from './api';
import { askAgainDay } from './dates';
import { useClubSearchForPro } from './hooks';
import { AskToBeListedSheet } from './AskToBeListedSheet';
import './proClub.css';

export function clubStateSuffix(viewer: ClubProViewer | null | undefined): string {
  const listing = viewer?.listing;
  if (!viewer || viewer.can_ask || !listing) return '';
  if (listing.status === 'accepted') return ' · listed';
  if (listing.status === 'pending') return listing.asked_by === 'business' ? ' · wants to list you' : ' · you asked';
  if (listing.status === 'declined' && listing.ask_again_from) return ` · ask again from ${askAgainDay(listing.ask_again_from)}`;
  return '';
}

export function FindYourClubSheet({ open, onClose, proKind }: { open: boolean; onClose: () => void; proKind: string | null | undefined }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [club, setClub] = useState<ClubSearchRow | null>(null);
  const debounced = useDebounce(query, 250);
  const search = useClubSearchForPro(debounced, open);
  /* Brief 215c §3: what the list's place shows. The typed text decides "too
     short"; the debounce still catching up counts as searching. */
  const term = query.trim();
  const state: 'idle' | 'searching' | 'failed' | 'none' | 'rows' = term.length < 2 ? 'idle'
    : debounced.trim() !== term || search.isPending ? 'searching'
      : search.isError ? 'failed' : (search.data ?? []).length ? 'rows' : 'none';
  const rows = state === 'rows' ? search.data ?? [] : [];
  const pick = (row: ClubSearchRow) => {
    if (row.viewer?.can_ask) { setClub(row); return; }
    onClose();
    navigate(`/business/${row.slug || row.business_id}`);
  };
  return <>
    <BottomSheet open={open && !club} onClose={onClose} ariaLabelledBy="pc215-find-title" maxHeight="75dvh" scrollBody>
      <div className="pc215-sheet" data-pro-find-sheet>
        <h2 id="pc215-find-title">Find your club</h2>
        <div className="pc215-sheet-sub">Golf clubs on clbhouz</div>
        <label className="pc215-search"><Search size={16} aria-hidden /><input aria-label="Search golf clubs" autoCapitalize="none" autoComplete="off" autoCorrect="off" placeholder="Club name" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {state === 'searching' && <div data-pro-find-state="searching" aria-busy="true">{[150, 120].map(width => <div className="pc215-find-bones" key={width} aria-hidden="true">
          <span className="pc215-bone" style={{ flex: 'none', width: 40, height: 40, borderRadius: 13 }} />
          <div style={{ minWidth: 0 }}><span className="pc215-bone" style={{ width, maxWidth: '100%', height: 12 }} /><span className="pc215-bone" style={{ width: 90, maxWidth: '100%', height: 10, marginTop: 7 }} /></div>
        </div>)}</div>}
        {state === 'none' && <p className="pc215-find-none" data-pro-find-state="none">No golf clubs on clbhouz match "{term}".</p>}
        {state === 'failed' && <p className="pc215-errl pc215-find-failed" role="alert" data-pro-find-state="failed">Couldn't search. Try again.</p>}
        {state === 'rows' && <div className="pc215-find-list" data-pro-find-state="rows">{rows.map(row => <button type="button" key={row.business_id} className="pc215-club-row" data-pro-club-result={row.business_id} onClick={() => pick(row)}>
          {row.logo_url ? <span className="pc215-logo"><img src={row.logo_url} alt="" /></span> : <ClubLogoFallback className="pc215-logo" businessId={row.business_id} name={row.name} />}
          <span className="pc215-club-text"><b>{row.name}</b><span>Golf club{row.city || row.region ? ` · ${row.city || row.region}` : ''}{clubStateSuffix(row.viewer)}</span></span>
          <span className="pc215-chev" aria-hidden>›</span>
        </button>)}</div>}
        <p className="pc215-note" style={{ marginBottom: 0 }}>Not here? Your club needs a club page on clbhouz before it can list you.</p>
      </div>
    </BottomSheet>
    {club && <AskToBeListedSheet open onClose={() => { setClub(null); onClose(); }} businessId={club.business_id} businessName={club.name} proKind={club.viewer?.pro_kind ?? proKind} />}
  </>;
}
