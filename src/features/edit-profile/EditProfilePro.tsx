/**
 * BRIEF 1 §5 — the Golf professional row under the Creator row. Four pill
 * states (Not requested / Being checked / Verified / Not verified); tapping
 * opens ProDetailsSheet except when verified. Status comes from
 * useMyProStatus; the sheet saves through the pro RPCs, not the editor's
 * profile partials.
 */
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ProDetailsSheet } from '@/features/pro-verification/ProDetailsSheet';
import { ProStatusSheet } from '@/features/pro-verification/ProStatusSheet';
import { useMyProStatus } from '@/features/pro-verification/useMyProStatus';
import { proDeclineReasonText, proStatusLine } from '@/features/pro-verification/proRules';

export function EditProfilePro({ userId }: { userId: string }) {
  const pro = useMyProStatus(userId);
  const [sheetOpen, setSheetOpen] = useState(false);

  const pill = pro.verified ? 'Verified' : pro.pending ? 'Being checked' : pro.declined ? 'Not verified' : 'Not requested';
  const sub = pro.verified || pro.pending
    ? proStatusLine(pro.kind, pro.tour, pro.club)
    : pro.declined
      ? `${proDeclineReasonText(pro.reviewReason, pro.tour)} Tap to send it again.`
      : 'Tour player or PGA professional. A PRO label, no handicap needed.';

  return <>
    {/* Brief 167b §1: a row only; EditProfile owns the card shared with the Creator row. */}
    <button type="button" className="ep-row ep7-row" data-testid="ep-pro" onClick={() => setSheetOpen(true)}>
      <span className="ep7-tw">
        <span className="ep7-tw-b">Golf professional</span>
        <span className="ep7-tw-s">{sub}</span>
      </span>
      <span className="ep-pro-pill ep7-pill" data-state={pill} data-ok={pro.verified}>{pill}</span>
      <ChevronRight size={16} className="ep-row-chev ep7-cv" />
    </button>
    {sheetOpen && (pro.verified ? <ProStatusSheet userId={userId} open={sheetOpen} onClose={() => setSheetOpen(false)} /> : <ProDetailsSheet userId={userId} open={sheetOpen} onClose={() => setSheetOpen(false)} />)}
  </>;
}
