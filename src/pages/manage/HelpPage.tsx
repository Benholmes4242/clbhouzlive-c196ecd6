import { useEffect, useMemo, useRef, useState } from 'react';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useHelpArticles, type HelpArticle } from '@/hooks/useHelpArticles';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';


/** Brief 169 §10: a question row; its answer sits under it when open. */
function AccordionRow({
  article,
  expanded,
  onToggle,
  caption,
}: {
  article: HelpArticle;
  expanded: boolean;
  onToggle: () => void;
  caption?: string;
}) {
  const Chevron = expanded ? ChevronUp : ChevronDown;
  return (
    <>
      <button type="button" className="s9-q" aria-expanded={expanded} onClick={onToggle}>
        <span className="s9-q-lb">{caption && <small>{caption}</small>}{article.question}</span>
        <Chevron size={16} strokeWidth={2.4} aria-hidden="true" />
      </button>
      {expanded && <p className="s9-a" data-testid="s9-answer">{article.answer}</p>}
    </>
  );
}

export default function HelpPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useHelpArticles();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  const matches = useMemo<HelpArticle[]>(() => {
    if (!searching || !data) return [];
    return data.all.filter(
      (a) =>
        a.question.toLowerCase().includes(q) ||
        a.answer.toLowerCase().includes(q),
    );
  }, [data, q, searching]);

  const categoryOrder = data ? Object.keys(data.grouped) : [];

  // BRIEF_CONTENT_DESK 18 — help_search fires 1200ms after typing stops, for
  // 3+ characters, once per distinct q per visit.
  const sentSearches = useRef<Set<string>>(new Set());
  useEffect(() => {
    const term = q.slice(0, 80);
    if (term.length < 3 || !data) return;
    const id = window.setTimeout(() => {
      if (sentSearches.current.has(term)) return;
      sentSearches.current.add(term);
      void analyticsEvents.track('help_search', { q: term, results: matches.length });
    }, 1200);
    return () => window.clearTimeout(id);
  }, [q, data, matches.length]);

  const toggleArticle = (id: string) => {
    const opening = expanded !== id;
    setExpanded(opening ? id : null);
    if (opening) void analyticsEvents.track('help_article_opened', { article_id: id });
  };

  return (
    <ManagePageShell title="Help centre">
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-help">
        <label className="s9-search">
          <Search size={17} strokeWidth={2.2} aria-hidden="true" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search help" aria-label="Search help" />
        </label>

        {isLoading && (
          <div style={{ marginTop: 22 }} aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="ep7-sk" style={{ height: 54, borderRadius: 16, marginTop: i ? 8 : 0 }} />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="s9-card" style={{ marginTop: 22 }}>
            <b>Couldn't load help articles</b>
            <p>Check your connection and try again.</p>
            <button type="button" className="s9-link" onClick={() => refetch()}>Retry</button>
          </div>
        )}

        {/* eslint-disable-next-line settled/no-not-loading-empty-check -- useHelpArticles is ungated, and the branch also requires an active search term. */}
        {!isLoading && searching && matches.length === 0 && (
          <div className="s9-card" style={{ marginTop: 22 }}>
            <p style={{ margin: 0 }}>No articles match that. Try different words, or contact us below.</p>
          </div>
        )}

        {!isLoading && searching && matches.length > 0 && (
          <div className="ep7-tile s9-acc" style={{ marginTop: 22 }}>
            {matches.map((a) => (
              <AccordionRow key={a.id} article={a} caption={a.category} expanded={expanded === a.id} onToggle={() => toggleArticle(a.id)} />
            ))}
          </div>
        )}

        {/* eslint-disable-next-line settled/no-not-loading-empty-check -- the branch requires data to be present. */}
        {!isLoading && !searching && data && categoryOrder.map((cat) => (
          <section key={cat}>
            <h3 className="ep-group ep7-eb">{cat}</h3>
            <div className="ep7-tile s9-acc">
              {data.grouped[cat].map((a) => (
                <AccordionRow key={a.id} article={a} expanded={expanded === a.id} onToggle={() => toggleArticle(a.id)} />
              ))}
            </div>
          </section>
        ))}

        <p className="s9-foot" data-testid="s9-help-foot">Can't find it? <button type="button" className="s9-link" onClick={() => navigate('/manage/contact')}>Contact us</button></p>
      </div>
    </ManagePageShell>
  );
}
