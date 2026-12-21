import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { toast } from '@/lib/toast';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { scrollPageToTop } from '@/lib/getScrollParent';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';


const CATEGORIES = [
  { value: 'bug', label: 'Bug' },
  { value: 'account', label: 'Account' },
  { value: 'handicap', label: 'Handicap' },
  { value: 'report', label: 'Report a problem' },
  { value: 'other', label: 'Other' },
] as const;

type CategoryValue = (typeof CATEGORIES)[number]['value'];

export default function ContactPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useSupabaseSession();

  const initialCategory: CategoryValue = (() => {
    const raw = searchParams.get('category');
    const match = CATEGORIES.find((c) => c.value === raw);
    return match ? match.value : 'bug';
  })();
  const initialSubject = searchParams.get('subject') ?? '';

  const [category, setCategory] = useState<CategoryValue>(initialCategory);
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    scrollPageToTop('auto');
  }, []);

  const canSubmit =
    !submitting && subject.trim().length > 0 && message.trim().length > 0 && !!user?.id;

  const handleSubmit = async () => {
    if (!canSubmit || !user?.id) return;
    setSubmitting(true);
    try {
      // Brief 168: one call saves the ticket and its first message together.
      const { data: ticketId, error: ticketErr } = await supabase.rpc('create_support_ticket', {
        p_category: category,
        p_subject: subject.trim(),
        p_body: message.trim(),
      });
      if (ticketErr || !ticketId) throw ticketErr ?? new Error('Failed to create ticket');

      // Fire-and-forget notify email
      supabase.functions.invoke('support-ticket-notify', {
        body: { ticketId },
      }).catch((e) => console.warn('support-ticket-notify failed', e));

      setSubmittedId(ticketId);
    } catch (e) {
      console.error('support submit failed', e);
      // Server text is never shown.
      const raw = String((e as { message?: unknown } | null)?.message ?? '');
      toast.error(
        raw.includes('too_many_requests')
          ? "You've sent a few requests in the last hour. Try again a little later."
          : "Couldn't send your request. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <ManagePageShell title="Contact us">
        <div className="s9 s9-page" data-ep-settings="" data-testid="s9-contact-sent">
          <div className="ep7-tile s9-sent">
            <div className="s9-tick"><Check size={13} strokeWidth={3} aria-hidden="true" /></div>
            <b>Request sent</b>
            <p>We'll reply in your requests and let you know when we do.</p>
            <button type="button" className="ep7-wbtn" onClick={() => navigate('/manage/requests')}>Go to your requests</button>
            <button type="button" className="ep7-cancel" onClick={() => { setSubmittedId(null); setSubject(''); setMessage(''); }}>Send another</button>
          </div>
        </div>
      </ManagePageShell>
    );
  }

  return (
    <ManagePageShell title="Contact us">
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-contact">
        <p className="s9-intro">Tell us what's going on and we'll reply in your requests. Include as much detail as you can.</p>

        <div className="ep-group ep7-eb">What it's about</div>
        <div className="s9-cats" role="group" aria-label="What it's about">
          {CATEGORIES.map((c) => (
            <button key={c.value} type="button" className="s9-cat" aria-pressed={c.value === category} onClick={() => setCategory(c.value)}>{c.label}</button>
          ))}
        </div>

        <label className="ep7-tile ep7-fld" style={{ marginTop: 14 }}>
          <span className="ep7-lab">Subject</span>
          <span className="ep7-in"><input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={140} placeholder="Short summary" /></span>
        </label>
        <label className="ep7-tile ep7-fld">
          <span className="ep7-lab">Message</span>
          <textarea className="s9-area" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What happened? Include steps, device and anything else that helps us see it." />
        </label>

        <button type="button" className="ep7-wbtn s9-btn" onClick={handleSubmit} disabled={!canSubmit}>
          {submitting ? 'Sending\u2026' : 'Send'}
        </button>
      </div>
    </ManagePageShell>
  );
}
