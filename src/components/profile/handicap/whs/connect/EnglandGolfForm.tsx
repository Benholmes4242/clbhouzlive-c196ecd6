import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FIELD_INK } from '@/lib/tokens/field';
import { MUTE, DIM, FONT } from './designTokens';
import { PrimaryButton, FooterBar, Action, Stage } from './Primitives';
import { ConnectBand } from './ConnectBand';
import { EyebrowHead } from './CountryScreen';
import './connect-seat.css';

/** Derived from the server's error_code in WhsConnectScreen. Never from copy. */
export type FormErrorKind = 'rejected' | 'refreshing' | 'linked_elsewhere' | 'other' | null;

interface Props {
  errorKind?: FormErrorKind;
  onSubmit: (membershipNumber: string, password: string) => void;
  error: string | null;
  submitting: boolean;
  /** Governing body of the chosen country - the FIRST time it is named. */
  bodyName?: string;
  /** Kept for API compatibility. The screen names ONE thing: the federation. */
  bodyShort?: string;
  /** Kept for API compatibility - the header back control owns this now. */
  onChangeCountry?: () => void;
  /** "Sign in again": the member is already connected to England, so the
   *  "held elsewhere, choose your country" line does not apply. */
  hideFit?: boolean;
  /** OB1.5: embedded in /welcome setup. No StageHead (the host owns the one
   *  heading), the Stage drops its 24px sides so fields sit on the setup's
   *  20px edges, and the submit button is the welcome primary pill in the
   *  setup footer position. Passed only by WelcomeHandicap. */
  setupEmbedded?: boolean;
  /** Brief 77 ruling 8: prefill after a failed sign-in; the password always starts empty. */
  initialMembershipNumber?: string;
}

/**
 * FIELD CANON (lib/tokens/field.ts): a 44px box, radius 14, rest/focus paint.
 * Replaces the earlier undecorated 24px input on a hairline so a member types a
 * membership number into the same box they type into everywhere else.
 * A rejected credential turns the border BAD.
 */
const Field: React.FC<{
  label: string;
  labelAside?: React.ReactNode;
  hint?: React.ReactNode;
  hintColor?: string;
  invalid?: boolean;
  input: (handlers: { onFocus: () => void; onBlur: () => void }) => React.ReactNode;
  first?: boolean;
}> = ({ label, labelAside, hint, hintColor, invalid, input }) => (
  /* Brief 77C: 11px/700/.16em labels; 50px #141418 inputs, radius 14; red border on any error. */
  <div className="connect-field" data-connect-field>
    <div className="connect-field-label">
      <span>{label}</span>
      {labelAside}
    </div>
    <div className="connect-field-box" data-invalid={invalid ? 'true' : undefined}>
      {input({ onFocus: () => {}, onBlur: () => {} })}
    </div>
    {hint ? (
      <div style={{ fontSize: 12.5, color: hintColor ?? DIM, marginTop: 8, lineHeight: 1.5 }}>
        {hint}
      </div>
    ) : null}
  </div>
);

/* TRUST COPY. Every sentence is verified against the edge functions
   (connect-whs vault_create_secret; sync-whs-due / sync-whs-one /
   backfill-whs-holes decrypt; disconnect-whs / delete-whs-data / delete-account
   vault_delete_secret; eg-api.ts is read-only and records the single-use JWT).
   If any of that stops being true, this copy changes in the same commit. */
const trustRows = (body: string) => [
  {
    label: 'Why we need your password',
    body: `${body} issues a sign-in token that works once, so every sync has to sign in again. Yours is held in an encrypted vault and decrypted only to fetch your scores.`,
  },
  {
    label: 'We only ever read',
    body: `Your scores and your handicap record. Nothing is written back to ${body}, and a synced round is never posted anywhere.`,
  },
  {
    label: 'Disconnect and it is gone',
    body: 'One tap destroys the stored password. Deleting your account does the same.',
  },
];

const inputStyle: React.CSSProperties = {
  width: '100%',
  minWidth: 0,
  padding: 0,
  border: 'none',
  outline: 'none',
  background: 'transparent',
  fontSize: 16,
  fontWeight: 400,
  color: FIELD_INK,
  fontFamily: FONT,
  fontVariantNumeric: 'tabular-nums lining-nums',
};

/**
 * STAGE 3 - SIGN IN, and its rejected-credential state.
 *
 * CREDENTIAL TRUTH: the password IS stored. connect-whs writes it to Supabase
 * Vault against the connection row, and sync-whs-due decrypts it for each
 * scheduled sync (whs_connections.vault_secret_id). Disconnect and account
 * deletion both call vault_delete_secret. The hint says exactly that - it must
 * never imply the password is used once and discarded.
 */
export const EnglandGolfForm: React.FC<Props> = ({
  onSubmit,
  error,
  submitting,
  bodyName = 'England Golf',
  errorKind = null,
  setupEmbedded = false,
  onChangeCountry,
  hideFit = false,
  initialMembershipNumber = '',
}) => {
  const { t } = useTranslation('handicap');
  const [membershipNumber, setMembershipNumber] = useState(initialMembershipNumber);
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);

  const isValid = membershipNumber.trim().length > 0 && password.length > 0;
  const disabled = !isValid || submitting;

  /* A rejected credential is the one error that belongs on the password field.
     'refreshing' is OUR fault and never touches the fields. Driven by the
     error_code-derived errorKind, never by matching display copy. */
  const rejected = errorKind === 'rejected';
  const refreshing = errorKind === 'refreshing';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (disabled) return;
        onSubmit(membershipNumber.trim(), password);
      }}
      className="flex flex-col flex-1 min-h-0"
      style={{ fontFamily: FONT }}
    >
      <Stage fill style={setupEmbedded ? { padding: '10px 0 0', background: 'transparent', border: 'none' } : { padding: 0 }}>
        {!setupEmbedded && (
          <ConnectBand
            kicker={t('whsConnect.steps.form', { body: bodyName })}
            title={t('whsConnect.form.title77', { defaultValue: 'Sign in once.' })}
            sub={t('whsConnect.form.sub77', { defaultValue: 'The membership number and password you use for the England Golf app, iGolf or iPlay.' })}
          />
        )}
        {!setupEmbedded && !hideFit && (
          <div className="connect-fit" data-connect-fit>
            {t('whsConnect.form.fitLead', { defaultValue: 'Only for handicaps held in England. If yours is held elsewhere, ' })}
            <button type="button" className="connect-fit-link" data-connect-fit-link onClick={onChangeCountry}>{t('whsConnect.form.fitLink', { defaultValue: 'choose your country' })}</button>.
          </div>
        )}

        {refreshing ? (
          <div role="status" className="connect-error" data-connect-error="refreshing" style={{ margin: setupEmbedded ? '16px 0 0' : undefined }}>
            <b>This one is ours</b>
            <span>
              Our connection to {bodyName} is being refreshed — this is on our side, not yours. Leave
              your details exactly as they are and try again shortly.
            </span>
          </div>
        ) : null}

        <div className="connect-fields" style={setupEmbedded ? { padding: 0, marginTop: 6 } : undefined}>
          <Field
            first
            label="Membership number"
            invalid={!!error}
            hint="Ten digits, on your member card"
            input={(h) => (
              <input
                {...h}
                value={membershipNumber}
                onChange={(e) => setMembershipNumber(e.target.value)}
                inputMode="numeric"
                autoComplete="username"
                aria-label="Membership number"
                style={inputStyle}
              />
            )}
          />

          <Field
            label="Password"
            invalid={!!error}
            labelAside={
              <button
                type="button"
                onClick={() => setReveal((v) => !v)}
                aria-pressed={reveal}
                aria-label={reveal ? 'Hide password' : 'Show password'}
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: MUTE,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontFamily: FONT,
                }}
              >
                {reveal ? 'Hide' : 'Show'}
              </button>
            }
            input={(h) => (
              <input
                {...h}
                type={reveal ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-label="Password"
                aria-invalid={rejected}
                style={inputStyle}
              />
            )}
          />

        </div>
          {error && !refreshing ? (
            <div role="alert" className="connect-error" data-connect-error={errorKind ?? 'other'} style={setupEmbedded ? { margin: '16px 0 0' } : undefined}>
              <b>{error}</b>
              {rejected ? <span>{t('whsConnect.form.rejectedBody', { body: bodyName, defaultValue: `Check them in the ${bodyName} app. If your handicap is with Golf Ireland or another federation, it can\u2019t be connected here yet.` })}</span> : null}
              {errorKind === 'linked_elsewhere' ? <span>Sign in to that account to see it, or use a different membership number.</span> : null}
              {rejected && onChangeCountry ? <button type="button" className="connect-error-link" data-connect-error-link onClick={onChangeCountry}>{t('whsConnect.form.chooseCountry', { defaultValue: 'Choose your country \u203A' })}</button> : null}
            </div>
          ) : null}
        <div className={setupEmbedded ? undefined : 'connect-fields'} style={setupEmbedded ? undefined : { paddingTop: 0 }}>
          {rejected ? (
            <div style={{ marginTop: 24 }}>
              <Action
                onClick={() =>
                  window.open('https://www.englandgolf.org/forgotten-password/', '_blank', 'noopener')
                }
                color={MUTE}
              >
                Forgotten your password?
              </Action>
            </div>
          ) : null}
        </div>
        <section data-connect-trust style={setupEmbedded ? { marginTop: 'auto' } : undefined}>
          <EyebrowHead eyebrow={t('whsConnect.form.trustEyebrow', { defaultValue: 'Your password' })} />
          <div className="ov48-card connect-trust-card" style={setupEmbedded ? { margin: 0 } : undefined}>
            {trustRows(bodyName).map((row) => (
              <div key={row.label} className="connect-trust-row">
                <b>{row.label}</b>
                <span>{row.body}</span>
              </div>
            ))}
          </div>
        </section>
        <div style={{ height: 28, flexShrink: 0 }} />
      </Stage>

      {/* setupEmbedded: the host body already owns the 20px sides, so the pill spans the inputs' width (OB1.5.1). */}
      <FooterBar style={setupEmbedded ? { padding: '16px 0 8px', paddingBottom: 'calc(34px + env(safe-area-inset-bottom, 0px))' } : undefined}>
        <PrimaryButton type="submit" disabled={disabled} className={setupEmbedded ? 'welcome-primary' : undefined}>
          {rejected || refreshing ? 'Try again' : `Connect to ${bodyName}`}
        </PrimaryButton>
      </FooterBar>
    </form>
  );
};

export default EnglandGolfForm;
