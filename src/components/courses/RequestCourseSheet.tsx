import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, Clock3, Loader2, X } from 'lucide-react';
import { FIELD_PAINT_CLASS, FIELD_PLACEHOLDER_CLASS } from '@/lib/tokens/field';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { DiscardDraftDialog } from '@/components/ui/DiscardDraftDialog';
import { useDraftDismissGuard } from '@/components/ui/useDraftDismissGuard';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface RequestCourseSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefillName?: string;
  /** Records the request as a home-club request for the signed-in member. */
  homeClub?: boolean;
  zIndexBase?: number;
}

type Status = 'form' | 'submitting' | 'success';
type Outcome = 'sent' | 'duplicate';
type Receipt = { name: string; location: string; note: string };

const INK = '#F8FAFC';
const CANVAS_INK = '#0A0A0C';
const BODY = 'rgba(248,250,252,0.62)';
const FAILURE = '#F0616D';

/** visualViewport is the only reliable measurement of the iOS keyboard. */
function useKeyboardInset(open: boolean) {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    if (!open || typeof window === 'undefined') {
      setInset(0);
      return;
    }
    const vv = window.visualViewport;
    if (!vv) {
      setInset(0);
      return;
    }
    const update = () => {
      const covered = window.innerHeight - vv.height - vv.offsetTop;
      setInset(covered > 40 ? Math.max(0, Math.round(covered)) : 0);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [open]);
  return inset;
}

export function RequestCourseSheet({ open, onOpenChange, prefillName, homeClub = false, zIndexBase = 10300 }: RequestCourseSheetProps) {
  const queryClient = useQueryClient();
  const { t } = useTranslation('courses');
  const [status, setStatus] = useState<Status>('form');
  const [outcome, setOutcome] = useState<Outcome>('sent');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');
  const [failed, setFailed] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>({ name: '', location: '', note: '' });
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const fieldsRef = useRef<HTMLDivElement>(null);
  const keyboardInset = useKeyboardInset(open);
  const submitting = status === 'submitting';

  // Reset on open. The typed request is retained after a failure, never after reopening.
  useEffect(() => {
    if (open) {
      setStatus('form');
      setOutcome('sent');
      setName(prefillName ?? '');
      setLocation('');
      setNote('');
      setFailed(false);
      setReceipt({ name: '', location: '', note: '' });
    }
  }, [open, prefillName]);

  // Grow the note to five lines, then let the note itself scroll.
  useEffect(() => {
    const el = noteRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(131, Math.max(96, el.scrollHeight))}px`;
    el.style.overflowY = el.scrollHeight > 131 ? 'auto' : 'hidden';
  }, [note, open, status]);

  const revealFocusedField = useCallback(() => {
    const active = fieldsRef.current?.contains(document.activeElement)
      ? document.activeElement as HTMLElement
      : null;
    if (active && typeof active.scrollIntoView === 'function') {
      active.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (!open || !keyboardInset) return;
    const frame = window.requestAnimationFrame(revealFocusedField);
    return () => window.cancelAnimationFrame(frame);
  }, [keyboardInset, open, revealFocusedField]);

  const ready = name.trim().length > 0 && location.trim().length > 0;
  const canSubmit = ready && !submitting;
  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    if (failed) setFailed(false);
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const sent = { name: name.trim(), location: location.trim(), note: note.trim() };
    setStatus('submitting');
    setFailed(false);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('request-course', {
        body: {
          course_name: sent.name,
          location: sent.location,
          note: sent.note || undefined,
          home_club: homeClub || undefined,
        },
      });
      if (invokeError || !data?.ok) throw new Error('Request failed');
      if (homeClub) {
        // The pending club is visible immediately on the member's profile.
        queryClient.invalidateQueries({ queryKey: ['home-club-status'] });
        queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      }
      setReceipt(sent);
      setOutcome(data.duplicate ? 'duplicate' : 'sent');
      setStatus('success');
    } catch {
      setFailed(true);
      setStatus('form');
    }
  };

  /* BRIEF_SHEET_BACK_BEHAVIOUR_02 §3 — DRAFT-HOLDING SHEET.
     Every ordinary dismiss path uses the same guard. A successful request has
     nothing left to discard; an in-flight request cannot be dismissed at all. */
  const dirty =
    status === 'form' &&
    (name !== (prefillName ?? '') || location.trim().length > 0 || note.trim().length > 0);
  const closeNow = () => onOpenChange(false);
  const { requestClose, confirmOpen, discard, keepEditing } = useDraftDismissGuard(dirty, closeNow);
  const close = submitting ? () => {} : requestClose;

  const inputCls = `${FIELD_PAINT_CLASS} ${FIELD_PLACEHOLDER_CLASS} w-full h-11 px-3.5 text-[15px] text-[rgba(255,255,255,0.96)] focus:outline-none`;
  const title = homeClub ? t('request.sheet.homeClubTitle') : t('request.sheet.title');
  const success = status === 'success';
  const duplicate = success && outcome === 'duplicate';

  const closeButton = (
    <button
      type="button"
      aria-label={t('request.sheet.close')}
      data-request-course-close
      disabled={submitting}
      onClick={close}
      style={{
        width: 32, height: 32, borderRadius: '50%', flex: 'none', marginLeft: 'auto',
        display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', padding: 0, border: 0,
        background: 'rgba(255,255,255,0.08)', color: INK,
      }}
    >
      <X size={14} strokeWidth={2.6} aria-hidden="true" />
    </button>
  );

  const primaryLabel = submitting
    ? t('request.sheet.sending')
    : success
      ? t('request.sheet.done')
      : failed
        ? t('request.sheet.tryAgain')
        : homeClub ? t('request.sheet.homeClubSubmit') : t('request.sheet.submit');

  return (
    <BottomSheet
      open={open}
      onClose={close}
      ariaLabelledBy="request-course-title"
      zIndexBase={zIndexBase}
      topRadius={24}
      dismissDisabled={submitting}
      style={{
        bottom: keyboardInset,
        maxHeight: `calc(85dvh - ${keyboardInset}px)`,
        paddingBottom: 0,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}
    >
      <div style={{ padding: '8px 16px 0', display: 'flex', alignItems: 'flex-start', gap: 12, flex: 'none' }}>
        {!success && (
          <h2
            id="request-course-title"
            style={{ flex: 1, minWidth: 0, paddingTop: 6, color: INK, fontSize: 21, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.05, overflowWrap: 'anywhere' }}
          >
            {title}
          </h2>
        )}
        {closeButton}
      </div>

      {success ? (
        <div data-request-course-outcome={outcome} style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', background: duplicate ? 'rgba(255,255,255,0.08)' : 'rgba(61,220,151,0.14)' }}>
              {duplicate
                ? <Clock3 size={24} color={INK} strokeWidth={2.2} aria-hidden="true" />
                : <Check size={26} color="#3DDC97" strokeWidth={2.6} aria-hidden="true" />}
            </div>
            <h2 id="request-course-title" style={{ marginTop: 16, color: INK, fontSize: 21, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.05 }}>
              {duplicate ? t('request.sheet.duplicateTitle') : t('request.sheet.successTitle')}
            </h2>
            <p style={{ marginTop: 8, maxWidth: 300, color: BODY, fontSize: 14, lineHeight: 1.45 }}>
              {duplicate
                ? homeClub
                  ? t('request.sheet.homeClubDuplicateBody')
                  : t('request.sheet.duplicateBody', { name: receipt.name })
                : homeClub
                  ? t('request.sheet.homeClubSuccessBody', { name: receipt.name })
                  : t('request.sheet.successBody')}
            </p>
          </div>
          {!duplicate && (
            <div data-request-course-receipt style={{ margin: '20px 16px 0', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '12px 14px', textAlign: 'left' }}>
              <div style={{ color: 'rgba(248,250,252,0.42)', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                {homeClub ? t('request.sheet.homeClubReceiptKicker') : t('request.sheet.receiptKicker')}
              </div>
              <div style={{ marginTop: 6, color: INK, fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere' }}>{receipt.name}</div>
              <div style={{ marginTop: 2, color: BODY, fontSize: 13, overflowWrap: 'anywhere' }}>{receipt.location}</div>
              {receipt.note && <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.08)', color: BODY, fontSize: 13, lineHeight: 1.4, overflowWrap: 'anywhere' }}>{receipt.note}</div>}
            </div>
          )}
        </div>
      ) : (
        <>
          <p style={{ padding: '8px 16px 0', flex: 'none', color: BODY, fontSize: 14, lineHeight: 1.45 }}>
            {homeClub ? t('request.sheet.homeClubSubtitle') : t('request.sheet.subtitle')}
          </p>
          <div
            ref={fieldsRef}
            data-request-course-fields
            style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', padding: '20px 16px 0' }}
          >
            <div>
              <label htmlFor="rc-name" style={{ display: 'block', marginBottom: 6, color: BODY, fontSize: 13, fontWeight: 600 }}>
                {homeClub ? t('request.sheet.homeClubNameLabel') : t('request.sheet.nameLabel')}
              </label>
              <input
                id="rc-name" type="text" value={name}
                onChange={(e) => edit(setName)(e.target.value)}
                onFocus={() => window.requestAnimationFrame(revealFocusedField)}
                className={inputCls} autoComplete="off" autoCapitalize="words" enterKeyHint="next"
                maxLength={200} readOnly={submitting}
                style={{ textOverflow: 'ellipsis' }}
              />
            </div>
            <div style={{ marginTop: 14 }}>
              <label htmlFor="rc-location" style={{ display: 'block', marginBottom: 6, color: BODY, fontSize: 13, fontWeight: 600 }}>{t('request.sheet.locationLabel')}</label>
              <input
                id="rc-location" type="text" value={location}
                onChange={(e) => edit(setLocation)(e.target.value)}
                onFocus={() => window.requestAnimationFrame(revealFocusedField)}
                placeholder={t('request.sheet.locationPlaceholder')}
                className={inputCls} autoComplete="off" autoCapitalize="words" enterKeyHint="next"
                maxLength={300} readOnly={submitting}
                style={{ textOverflow: 'ellipsis' }}
              />
            </div>
            <div style={{ marginTop: 14 }}>
              <label htmlFor="rc-note" style={{ display: 'block', marginBottom: 6, color: BODY, fontSize: 13, fontWeight: 600 }}>
                {t('request.sheet.noteLabel')}{' '}<span style={{ color: 'rgba(248,250,252,0.38)', fontWeight: 400 }}>{t('request.sheet.optional')}</span>
              </label>
              <textarea
                ref={noteRef} id="rc-note" value={note}
                onChange={(e) => edit(setNote)(e.target.value)}
                onFocus={() => window.requestAnimationFrame(revealFocusedField)}
                placeholder={homeClub ? t('request.sheet.homeClubNotePlaceholder') : t('request.sheet.notePlaceholder')}
                rows={3} className={`${inputCls} resize-none`}
                maxLength={500} readOnly={submitting}
                style={{ minHeight: 96, maxHeight: 131, padding: '12px 14px', lineHeight: 1.4, resize: 'none' }}
              />
              {note.length >= 450 && <div data-request-course-note-count style={{ marginTop: 6, color: 'rgba(248,250,252,0.42)', fontSize: 12, fontWeight: 600, textAlign: 'right' }}>{note.length} / 500</div>}
            </div>
          </div>
        </>
      )}

      <div data-request-course-footer style={{ flex: 'none', paddingTop: success ? 20 : 16, paddingRight: 16, paddingLeft: 16, paddingBottom: keyboardInset ? 12 : 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
        {failed && !success && (
          <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 12, color: FAILURE, fontSize: 13, lineHeight: 1.4 }}>
            <AlertCircle size={16} strokeWidth={2.4} style={{ flex: 'none', marginTop: 1 }} aria-hidden="true" />
            <span>{t('request.sheet.error')}</span>
          </div>
        )}
        <button
          type="button"
          data-request-course-primary
          onClick={success ? close : handleSubmit}
          disabled={success ? false : !canSubmit}
          style={{
            width: '100%', height: 54, borderRadius: 999, border: 0, padding: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            background: success || ready ? INK : 'rgba(248,250,252,0.1)',
            color: success || ready ? CANVAS_INK : 'rgba(248,250,252,0.42)',
            fontSize: 15, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
          }}
        >
          {submitting && <Loader2 size={18} color={CANVAS_INK} strokeWidth={2.6} className="animate-spin" aria-hidden="true" />}
          {primaryLabel}
        </button>
      </div>
      {/* Above this sheet's own z base so the question is never painted under it. */}
      <DiscardDraftDialog open={confirmOpen} onKeepEditing={keepEditing} onDiscard={discard} zIndex={zIndexBase + 100} />
    </BottomSheet>
  );
}

export default RequestCourseSheet;
