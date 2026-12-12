import { useContext, useEffect, useState } from 'react';
import { OTPInputContext } from 'input-otp';
import { toast } from '@/lib/toast';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Check } from 'lucide-react';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';

// Brief 169 §8: the existing InputOTP slots, restyled, not replaced. The
// library's own context says which box is active; the shared slot is unchanged.
function CodeSlot({ index }: { index: number }) {
  const active = useContext(OTPInputContext)?.slots[index]?.isActive === true;
  return <InputOTPSlot index={index} data-active={active} className="!rounded-[12px] !text-[22px] !font-bold" style={{ background: '#16161A', borderColor: active ? 'rgba(248,250,252,.5)' : 'rgba(255,255,255,.08)' }} />;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${'\u2022'.repeat(Math.max(2, local.length - 2))}@${domain}`;
}

type Step = 'email' | 'code' | 'success';

export default function EmailPage() {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();

  const [step, setStep] = useState<Step>('email');
  const [newEmail, setNewEmail] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const emailValid = EMAIL_RE.test(newEmail.trim().toLowerCase());

  // Countdown for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const sendCode = async (): Promise<boolean> => {
    const target = newEmail.trim().toLowerCase();
    if (!EMAIL_RE.test(target)) return false;
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: target });
      if (error) throw error;
      setResendCooldown(30);
      return true;
    } catch (err) {
      console.error('[email] send code failed', err);
      // Server text is never shown.
      const e = err as { message?: string; code?: string; status?: number } | null;
      const text = String(e?.message ?? '').toLowerCase();
      if (e?.code === 'email_exists' || text.includes('already been registered') || text.includes('email_exists')) {
        toast.error('That email is already used by another account.');
      } else if (e?.status === 429 || e?.code === 'over_email_send_rate_limit') {
        toast.error('Too many attempts. Wait a minute and try again.');
      } else {
        toast.error("Couldn't send the code. Try again.");
      }
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendInitial = async () => {
    const ok = await sendCode();
    if (ok) {
      setCode('');
      setOtpError(null);
      setStep('code');
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || submitting) return;
    setCode('');
    setOtpError(null);
    const ok = await sendCode();
    if (ok) toast.success('New code sent');
  };

  const handleVerify = async (token: string) => {
    if (token.length !== 6 || submitting) return;
    setSubmitting(true);
    setOtpError(null);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: newEmail.trim().toLowerCase(),
        token,
        type: 'email_change',
      });
      if (error) throw error;
      setStep('success');
    } catch (err) {
      console.error('[email] verify code failed', err);
      const e = err as { message?: string; code?: string; status?: number } | undefined;
      const msg = String(e?.message ?? '').toLowerCase();
      const status = e?.status;
      const badCode = e?.code === 'otp_expired' || msg.includes('expired') || status === 401 || status === 403
        || msg.includes('invalid') || msg.includes('token');
      setOtpError(badCode ? "That code didn't work. Check it and try again." : "Couldn't check the code. Try again.");
      setCode('');
    } finally {
      setSubmitting(false);
    }
  };

  const target = newEmail.trim().toLowerCase();
  return (
    <ManagePageShell title="Email">
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-email">
        {step === 'email' && (
          <>
            <div className="ep7-tile ep7-fld" data-testid="s9-current-email">
              <span className="ep7-lab">Current email</span>
              <span className="ep7-in">{user?.email ? maskEmail(user.email) : '\u2014'}</span>
            </div>
            <label className="ep7-tile ep7-fld">
              <span className="ep7-lab">New email</span>
              <span className="ep7-in">
                <input
                  type="email"
                  inputMode="email"
                  placeholder="your@email.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value.toLowerCase())}
                  autoCapitalize="none"
                  autoComplete="email"
                  spellCheck={false}
                />
              </span>
            </label>
            <button type="button" className="ep7-wbtn s9-btn" disabled={!emailValid || submitting} onClick={handleSendInitial}>
              {submitting ? 'Sending\u2026' : 'Send a code'}
            </button>
            <p className="ep7-note">We'll send a six-digit code to your new address. Your email only changes once you enter it.</p>
          </>
        )}

        {step === 'code' && (
          <>
            <div className="ep7-tile ep7-fld" data-testid="s9-new-email">
              <span className="ep7-lab">New email</span>
              <span className="ep7-in" style={{ overflowWrap: 'anywhere' }}>{target}</span>
            </div>
            <div className="ep7-seb">Enter the code</div>
            <div className="s9-otp">
              <InputOTP
                value={code}
                onChange={(v) => { setCode(v); if (otpError) setOtpError(null); }}
                maxLength={6}
                onComplete={handleVerify}
                disabled={submitting}
              >
                <InputOTPGroup className="s9-otp-group">
                  {[0, 1, 2, 3, 4, 5].map((n) => <CodeSlot key={n} index={n} />)}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <p className="ep7-note" data-testid="s9-resend" style={{ overflowWrap: 'anywhere' }}>
              Sent to {target}.{' '}
              {resendCooldown > 0
                ? `Send another in ${resendCooldown}s.`
                : <button type="button" className="s9-link" onClick={handleResend} disabled={submitting}>Send another</button>}
            </p>
            {otpError && (
              <p className="ep7-note" data-kind="bad" role="alert"><AlertCircle size={15} aria-hidden="true" /><span>{otpError}</span></p>
            )}
            <button type="button" className="ep7-cancel" disabled={submitting} onClick={() => { setStep('email'); setCode(''); setOtpError(null); }}>
              Use a different email
            </button>
          </>
        )}

        {step === 'success' && (
          <div className="ep7-tile s9-sent">
            <div className="s9-tick"><Check size={13} strokeWidth={3} aria-hidden="true" /></div>
            <b>Email updated</b>
            <p>Your account email is now {target}. Use it next time you sign in.</p>
            <button type="button" className="ep7-wbtn" onClick={() => navigate(-1)}>Done</button>
          </div>
        )}
      </div>
    </ManagePageShell>
  );
}
