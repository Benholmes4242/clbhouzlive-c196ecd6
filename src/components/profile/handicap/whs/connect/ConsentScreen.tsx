/**
 * CONSENT. Its own screen, after the member chooses England and before any
 * credential is typed. Built to Ben's signed-off mock (17 Dec 2026): four rows,
 * one qualifier, one sentence, two buttons. No reassurance, no icons, no step
 * counter, and no confirmation afterwards.
 *
 * Rules this screen owns:
 * - The box is empty on arrival, always. Its state lives in this component
 *   only, so nothing can restore it from a previous visit or a draft.
 * - Connect is visibly inert until the box is ticked. Tapping it while inert
 *   does nothing and shows nothing.
 * - Tapping Connect records the consent row at once (whs-record-consent),
 *   before any connection is attempted, then hands the row's id to the host.
 *   The server reads the document versions itself at that moment.
 * - Not now and the host's back control leave without recording anything.
 *
 * This screen owns no wording: every string comes from consentCopy.ts, which
 * is Ben's and legally operative. Press feedback is opacity only (the app-wide
 * rule: nothing changes size when touched).
 */
import React, { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useLegalDocument } from '@/hooks/useLegalDocuments';
import LegalBodyRenderer from '@/components/legal/LegalBodyRenderer';
import { SHEET_CANVAS } from '@/lib/tokens/surfaces';
import { recordConsent, type ConnectConsent } from '@/lib/whs/api';
import { FONT, INK } from './designTokens';
import { CONSENT_COPY } from './consentCopy';
import './connect-seat.css';

interface Props {
  onConsent: (consent: ConnectConsent) => void;
  /** Leave without recording anything. */
  onNotNow?: () => void;
  /** Immersive host: its back control floats over the top of this screen. */
  immersive?: boolean;
  /** Embedded in /welcome setup: the host owns the sides and the ground. */
  setupEmbedded?: boolean;
  /** True only when the background retries are in play: adds Ben's one line
   * beneath the sentence. Off by default; nothing passes it yet. */
  backgroundRetry?: boolean;
}

/** Shown when the permission could not be recorded. An existing flow message, not consent wording. */
const RECORD_FAILED = 'Something went wrong on our side. Please try again in a moment.';

const DocumentSheet: React.FC<{ slug: string | null; title: string; onClose: () => void }> = ({ slug, title, onClose }) => {
  const { data, isFetched, isError } = useLegalDocument(slug ?? undefined);
  return (
    <Sheet open={!!slug} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent
        side="bottom"
        className="p-0 rounded-t-[20px] border-0"
        style={{ fontFamily: FONT, color: INK, background: SHEET_CANVAS, height: '88dvh', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: 'auto minmax(0, 1fr)' }}
      >
        <div className="connect-consent-sheet-head">{title}</div>
        <div className="connect-consent-sheet-body" data-consent-document={slug ?? undefined}>
          {!isFetched ? <div aria-busy="true" className="connect-consent-note">Loading…</div> : null}
          {isFetched && (isError || !data) ? <div className="connect-consent-note">Couldn&rsquo;t load this document. Close and try again.</div> : null}
          {isFetched && data ? <LegalBodyRenderer body={data.body} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export const ConsentScreen: React.FC<Props> = ({ onConsent, onNotNow, immersive = false, setupEmbedded = false, backgroundRetry = false }) => {
  const [tickedAt, setTickedAt] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [open, setOpen] = useState<{ slug: string; title: string } | null>(null);

  const statementRef = useRef<HTMLSpanElement>(null);
  const extraLineRef = useRef<HTMLParagraphElement>(null);

  const ticked = tickedAt !== null;
  const { links } = CONSENT_COPY;

  const connect = async () => {
    if (!tickedAt || recording) return;
    setRecording(true);
    try {
      // The record holds what was on screen, read from the screen itself: the
      // sentence, and the extra line only when it was rendered. The server
      // refuses anything but the signed-off wording, so an edit here fails
      // loudly instead of drifting from the record.
      const shown = [statementRef.current?.textContent, extraLineRef.current?.textContent]
        .filter((t): t is string => typeof t === 'string' && t.length > 0).join('\n');
      const consent = await recordConsent(tickedAt, shown);
      onConsent(consent);
    } catch {
      toast.error(RECORD_FAILED);
    } finally {
      setRecording(false);
    }
  };

  const link = (d: { slug: string; title: string }) => (
    <button type="button" className="consent-m-link" data-consent-link={d.slug} onClick={() => setOpen({ slug: d.slug, title: d.title })}>
      {d.title}
    </button>
  );

  return (
    <div
      className="consent-m"
      data-connect-consent
      data-consent-immersive={immersive ? 'true' : undefined}
      data-consent-embedded={setupEmbedded ? 'true' : undefined}
      style={{ fontFamily: FONT }}
    >
      <div className="consent-m-scroll" data-consent-scroll>
        <h2 className="consent-m-title" data-consent-title>
          {CONSENT_COPY.title[0]}<br />{CONSENT_COPY.title[1]}
        </h2>
        <p className="consent-m-lede">{CONSENT_COPY.lede}</p>

        <div className="consent-m-block" data-consent-rows>
          {CONSENT_COPY.rows.map((r) => (
            <div className="consent-m-row" key={r.label} data-consent-row>
              <span className="consent-m-k">{r.label}</span>
              <span className="consent-m-v">
                {r.value}
                {r.sub ? <span className="consent-m-sub">{r.sub}</span> : null}
              </span>
            </div>
          ))}
        </div>

        <div className="consent-m-note" data-consent-qualifier>
          <span className="consent-m-mark" aria-hidden />
          <p>{CONSENT_COPY.qualifier[0]}<strong>{CONSENT_COPY.qualifier[1]}</strong>{CONSENT_COPY.qualifier[2]}</p>
        </div>

        <label className="consent-m-consent" data-consent-tick data-on={ticked ? 'true' : 'false'}>
          <input
            type="checkbox"
            className="consent-m-input"
            checked={ticked}
            onChange={(e) => setTickedAt(e.target.checked ? new Date().toISOString() : null)}
          />
          <span className="consent-m-box" aria-hidden>
            {ticked ? (
              <svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1 4.6L4.3 8 11 1.2" stroke="#000" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : null}
          </span>
          <span className="consent-m-label" data-consent-statement ref={statementRef}>{CONSENT_COPY.statement}</span>
        </label>

        {backgroundRetry ? (
          <p className="consent-m-links" data-consent-background-retry ref={extraLineRef}>{CONSENT_COPY.backgroundRetry}</p>
        ) : null}

        <p className="consent-m-links" data-consent-links>
          {links.before}{link(links.first)}{links.between}{link(links.second)}{links.after}
        </p>
      </div>

      <div className="consent-m-actions" data-consent-actions>
        <button
          type="button"
          className="consent-m-btn consent-m-primary"
          data-on={ticked ? 'true' : 'false'}
          aria-disabled={!ticked || recording}
          aria-busy={recording || undefined}
          onClick={() => { void connect(); }}
        >
          {CONSENT_COPY.connect}
        </button>
        <button type="button" className="consent-m-btn consent-m-ghost" onClick={onNotNow}>
          {CONSENT_COPY.notNow}
        </button>
      </div>

      <DocumentSheet slug={open?.slug ?? null} title={open?.title ?? ''} onClose={() => setOpen(null)} />
    </div>
  );
};

export default ConsentScreen;
