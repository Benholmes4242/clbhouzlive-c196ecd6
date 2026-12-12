import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { formatDayMonthShortGB } from '@/i18n/format';
import { LifeBuoy, Trash2 } from 'lucide-react';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useMyRequestsList, useHideMyRequest, type MyRequestStatus } from '@/hooks/useMyRequests';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';


const CATEGORY_LABELS: Record<string, string> = {
  bug: 'Bug',
  account: 'Account',
  handicap: 'Handicap',
  billing: 'Billing',
  report: 'Report',
  other: 'Other',
};

/* Brief 169 §11: status is a pill; Open carries the brighter rim and Resolved
   or Closed dims its text (settings-169.css keys off data-status). */
function statusLabel(s: MyRequestStatus): string {
  if (s === 'open') return 'Open';
  if (s === 'in_progress') return 'In progress';
  if (s === 'resolved') return 'Resolved';
  return 'Closed';
}

function shortDate(iso: string): string {
  try { return formatDayMonthShortGB(iso); } catch { return ''; }
}

export default function MyRequestsPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useMyRequestsList();
  const hide = useHideMyRequest();
  const tickets = data ?? [];
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
  }, []);

  const handleRemoveClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (confirmId !== id) {
      setConfirmId(id);
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
      confirmTimer.current = setTimeout(() => setConfirmId((cur) => (cur === id ? null : cur)), 3000);
      return;
    }
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirmId(null);
    hide.mutate(id, {
      onSuccess: () => toast.success('Request removed'),
      onError: () => toast.error("Couldn't remove. Try again."),
    });
  };

  return (
    <ManagePageShell title="Your requests">
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-requests">
        {isLoading && (
          <div aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="ep7-sk" style={{ height: 64, borderRadius: 16, marginTop: i ? 8 : 0 }} />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="s9-card">
            <b>Couldn't load your requests</b>
            <p>Check your connection and try again.</p>
            <button type="button" className="s9-link" onClick={() => refetch()}>Retry</button>
          </div>
        )}

        {!isLoading && !isError && tickets.length === 0 && (
          <div className="s9-empty">
            <div className="s9-empty-ic"><LifeBuoy size={15} strokeWidth={2} aria-hidden="true" /></div>
            <b>No requests yet</b>
            <span>Need help? Contact us and we'll reply here.</span>
            <button type="button" className="ep7-gbtn" onClick={() => navigate('/manage/contact')}>Contact us</button>
          </div>
        )}

        {!isLoading && tickets.length > 0 && (
          <div className="ep7-tile">
            {tickets.map((t) => {
              const cat = CATEGORY_LABELS[t.category] ?? t.category;
              const unread = t.last_sender === 'admin';
              const confirming = confirmId === t.id;
              const date = shortDate(t.created_at);
              return (
                <div
                  key={t.id}
                  role="button"
                  tabIndex={0}
                  className="s9-req"
                  onClick={() => navigate(`/support/thread/${t.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/support/thread/${t.id}`);
                    }
                  }}
                >
                  {unread && <span className="s9-dot" aria-label="New reply" />}
                  <span className="s9-req-lb"><b>{t.subject}</b><small>{cat}{date ? ` \u00B7 ${date}` : ''}</small></span>
                  <span className="s9-st" data-status={t.status}>{statusLabel(t.status)}</span>
                  <button
                    type="button"
                    className="s9-rm"
                    data-confirm={confirming}
                    onClick={(e) => handleRemoveClick(e, t.id)}
                    aria-label={confirming ? 'Confirm remove request' : 'Remove request'}
                  >
                    {confirming ? 'Remove?' : <Trash2 size={15} aria-hidden="true" />}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ManagePageShell>
  );
}
