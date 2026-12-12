import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useLegalDocument } from '@/hooks/useLegalDocuments';
import LegalBodyRenderer from '@/components/legal/LegalBodyRenderer';
import { formatDayMonthLongYearGB } from '@/i18n/format';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';

function formatEffective(iso: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    return formatDayMonthLongYearGB(d);
  } catch { return null; }
}

interface Props {
  /** Optional override; when omitted the slug comes from the URL. */
  slug?: string;
}

const LegalDocumentPage: React.FC<Props> = ({ slug: slugProp }) => {
  const params = useParams<{ slug: string }>();
  const slug = slugProp ?? params.slug;
  // SETTLED IS NOT "NOT LOADING": the document query is gated on slug.
  const { data, isLoading: fetching, isFetched, isError } = useLegalDocument(slug);
  const isLoading = !isFetched || fetching;

  const title = data?.title ?? (isLoading ? 'Loading…' : 'Not found');
  const effective = formatEffective(data?.effective_date ?? null);

  return (
    <ManagePageShell title={title}>
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-legal-doc" style={{ paddingBottom: 64 }}>
        <div className="s9-doc">
          {isLoading && (
            <div aria-busy="true">
              <div className="ep7-sk" style={{ height: 12, width: '33%' }} />
              <div className="ep7-sk" style={{ height: 12, marginTop: 10 }} />
              <div className="ep7-sk" style={{ height: 12, width: '92%', marginTop: 10 }} />
            </div>
          )}

          {/* eslint-disable-next-line settled/no-not-loading-empty-check -- isLoading is derived as !isFetched || fetching above. */}
          {!isLoading && (isError || !data) && (
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Document not available</div>
              <div style={{ color: 'rgba(248,250,252,.62)', fontSize: 14, marginBottom: 14 }}>
                The document you are looking for is not published or does not exist.
              </div>
              <Link to="/manage/legal" style={{ fontSize: 13, fontWeight: 600, color: '#F8FAFC', textDecoration: 'underline' }}>
                Back to Legal
              </Link>
            </div>
          )}

          {!isLoading && data && (
            <>
              {effective && <div className="s9-doc-upd">Last updated {effective}</div>}
              <LegalBodyRenderer body={data.body} />
              <div className="s9-doc-foot">Operated by CLBHOUZ LTD. Contact: support@clbhouz.co.uk</div>
            </>
          )}
        </div>
      </div>
    </ManagePageShell>
  );
};

export default LegalDocumentPage;
