/**
 * CONSENT. Its own screen, after the member chooses England and before any
 * credential is typed (Ben's ruling, 16 Dec 2026).
 *
 * Order, top to bottom: the explanation, the three document links, then the
 * tick box and Continue pinned in the footer. The box is never pre-ticked and
 * Continue is disabled until it is ticked AND the three live document versions
 * have loaded, so a consent can never be given against documents that were not
 * on screen.
 *
 * This screen owns no wording: every sentence comes from consentCopy.ts, which
 * Ben writes. It also owns no recording: it hands the tick time, the versions
 * shown and the sentence to the host, and connect-whs writes the record.
 */
import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useLegalDocument } from '@/hooks/useLegalDocuments';
import LegalBodyRenderer from '@/components/legal/LegalBodyRenderer';
import { SHEET_CANVAS } from '@/lib/tokens/surfaces';
import type { ConnectConsent } from '@/lib/whs/api';
import { FONT, INK } from './designTokens';
import { PrimaryButton, FooterBar, Stage } from './Primitives';
import { ConnectBand } from './ConnectBand';
import { CONSENT_COPY } from './consentCopy';
import { useConsentDocuments } from './useConsentDocuments';
import './connect-seat.css';

interface Props {
  onConsent: (consent: ConnectConsent) => void;
  /** Embedded in /welcome setup: the host owns the heading and the 20px sides. */
  setupEmbedded?: boolean;
}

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

export const ConsentScreen: React.FC<Props> = ({ onConsent, setupEmbedded = false }) => {
  const { data: documents, isError, isFetching, refetch } = useConsentDocuments();
  const [tickedAt, setTickedAt] = useState<string | null>(null);
  const [open, setOpen] = useState<{ slug: string; title: string } | null>(null);

  const ready = Array.isArray(documents) && documents.length > 0;
  const disabled = !ready || tickedAt === null;

  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ fontFamily: FONT }} data-connect-consent>
      <Stage fill style={setupEmbedded ? { padding: '10px 0 0', background: 'transparent', border: 'none' } : { padding: 0 }}>
        {!setupEmbedded && <ConnectBand kicker={CONSENT_COPY.kicker} title={CONSENT_COPY.title} />}
        <div className="connect-consent-body" data-consent-body style={setupEmbedded ? { padding: 0 } : undefined}>
          {CONSENT_COPY.body.map((p) => <p key={p}>{p}</p>)}
        </div>

        <section className="connect-consent-links" data-consent-links style={setupEmbedded ? { margin: '16px 0 0' } : undefined}>
          <div className="connect-consent-links-label">{CONSENT_COPY.linksLabel}</div>
          {ready ? (
            <div className="ov48-card connect-consent-links-card">
              {documents!.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  className="connect-consent-link"
                  data-consent-link={d.slug}
                  onClick={() => setOpen({ slug: d.slug, title: d.title })}
                >
                  <span>{d.title}</span>
                  <ChevronRight size={16} aria-hidden />
                </button>
              ))}
            </div>
          ) : isError && !isFetching ? (
            <div role="alert" className="connect-consent-note" data-consent-error>
              Couldn&rsquo;t load the documents.{' '}
              <button type="button" className="connect-fit-link" onClick={() => { void refetch(); }}>Try again</button>
            </div>
          ) : (
            <div aria-busy="true" className="connect-consent-note">Loading the documents…</div>
          )}
        </section>
        <div style={{ height: 16, flexShrink: 0 }} />
      </Stage>

      <FooterBar style={setupEmbedded ? { padding: '12px 0 8px', paddingBottom: 'calc(34px + env(safe-area-inset-bottom, 0px))' } : { paddingTop: 12 }}>
        <label className="connect-consent-tick" data-consent-tick>
          <input
            type="checkbox"
            checked={tickedAt !== null}
            onChange={(e) => setTickedAt(e.target.checked ? new Date().toISOString() : null)}
          />
          <span>{CONSENT_COPY.statement}</span>
        </label>
        <PrimaryButton
          disabled={disabled}
          className={setupEmbedded ? 'welcome-primary' : undefined}
          onClick={() => {
            if (disabled || !tickedAt || !documents) return;
            onConsent({
              ticked_at: tickedAt,
              documents: documents.map((d) => ({ slug: d.slug, version_id: d.version_id })),
              statement: CONSENT_COPY.statement,
            });
          }}
        >
          Continue
        </PrimaryButton>
      </FooterBar>

      <DocumentSheet slug={open?.slug ?? null} title={open?.title ?? ''} onClose={() => setOpen(null)} />
    </div>
  );
};

export default ConsentScreen;
