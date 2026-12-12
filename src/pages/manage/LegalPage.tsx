import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useLegalDocuments } from '@/hooks/useLegalDocuments';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';


export default function LegalPage() {
  const { data, isLoading } = useLegalDocuments();
  const docs = data ?? [];

  return (
    <ManagePageShell title="Legal">
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-legal">
        {isLoading && (
          <div aria-busy="true">
            <div className="ep7-sk" style={{ height: 52, borderRadius: 16 }} />
            <div className="ep7-sk" style={{ height: 52, borderRadius: 16, marginTop: 8 }} />
          </div>
        )}

        {/* eslint-disable-next-line settled/no-not-loading-empty-check -- useLegalDocuments is ungated, so it is never disabled. */}
        {!isLoading && docs.length === 0 && (
          <div className="s9-card"><p style={{ margin: 0 }}>No legal documents are currently published.</p></div>
        )}

        {!isLoading && docs.length > 0 && (
          <div className="ep7-tile">
            {docs.map((doc) => (
              <Link key={doc.slug} to={`/legal/${doc.slug}`} className="s9-doc-row">
                <span>{doc.title}</span>
                <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </ManagePageShell>
  );
}
