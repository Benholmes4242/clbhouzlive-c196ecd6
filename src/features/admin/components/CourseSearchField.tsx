import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { adminTheme as t } from '../theme';
import { RAISED } from '../lib/panels';
import { CandidateCountryFlag } from './CountryMismatchWarning';

/**
 * The admin's ONE golf_courses name search (BRIEF_INBOX_WORK_THE_QUEUE 2.4).
 * `useCourseSearch` is the debounced query; `CourseSearchField` is the Inbox
 * row's field with its result popover. Every admin surface that searches the
 * catalogue by name reads one of the two - never an inline copy.
 */
export interface CourseSearchHit {
  id: string;
  name: string;
  region: string | null;
  sub_country: string | null;
  country: string | null;
  thumbnail_image?: string | null;
  club_id?: string | null;
}

const DEFAULT_COLUMNS = 'id, name, region, sub_country, country';

export function useCourseSearch(
  query: string,
  { limit = 25, columns = DEFAULT_COLUMNS, enabled = true, debounceMs = 220 }:
  { limit?: number; columns?: string; enabled?: boolean; debounceMs?: number } = {},
) {
  const [hits, setHits] = useState<CourseSearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (!enabled || q.length < 2) { setHits([]); setSearching(false); return; }
    let cancelled = false;
    setSearching(true);
    setError(null);
    const handle = setTimeout(async () => {
      const { data, error: err } = await supabase
        .from('golf_courses')
        .select(columns)
        .ilike('name', `%${q}%`)
        .order('name')
        .limit(limit);
      if (cancelled) return;
      setSearching(false);
      if (err) { setError(err.message); setHits([]); return; }
      setHits((data ?? []) as unknown as CourseSearchHit[]);
    }, debounceMs);
    return () => { cancelled = true; clearTimeout(handle); };
  }, [query, limit, columns, enabled, debounceMs]);

  return { hits, searching, error };
}

export default function CourseSearchField({
  placeholder, initialQuery = '', onPick, autoFocus = false, disabled = false, whsCountry = null, compact = false, popoverSpansRow = false,
}: {
  placeholder: string;
  initialQuery?: string;
  onPick: (hit: CourseSearchHit) => void;
  autoFocus?: boolean;
  disabled?: boolean;
  /** The WHS-published country, so each candidate shows its country flag. */
  whsCountry?: string | null;
  /** ADMIN_INBOX_V3 opt-in: 30px inset field with no border, 12px text. Default unchanged. */
  compact?: boolean;
  /** Brief 152 opt-in: the popover positions against the caller's row, not the field. Default unchanged. */
  popoverSpansRow?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { hits, searching } = useCourseSearch(query, { limit: 8 });

  useEffect(() => { setQuery(initialQuery); if (initialQuery) setOpen(true); }, [initialQuery]);
  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  const showPopover = open && query.trim().length >= 2;

  return (
    <div style={{ position: popoverSpansRow ? 'static' : 'relative', flex: 1, minWidth: 0 }}>
      <label
        style={compact ? {
          display: 'flex', alignItems: 'center', gap: 7, height: 30, padding: '0 10px', boxSizing: 'border-box',
          borderRadius: 9, background: 'var(--cc3-inset)', border: 'none',
        } : {
          display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 10px',
          borderRadius: 10, background: RAISED, border: `1px solid ${t.hairline}`,
        }}
      >
        <Search size={14} color={t.inkFaint} aria-hidden />
        <input
          ref={inputRef}
          type="text"
          value={query}
          disabled={disabled}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={compact ? 'inbox-v3-field' : undefined}
          style={{
            flex: 1, minWidth: 0, height: '100%', background: 'transparent', border: 'none',
            outline: 'none', color: compact ? 'var(--cc3-ink)' : t.ink, fontSize: compact ? 12 : 13,
            ...(compact ? { textOverflow: 'ellipsis' } : {}),
          }}
        />
      </label>
      {showPopover && (
        <div
          role="listbox"
          style={{
            position: 'absolute', top: popoverSpansRow ? 'calc(100% + 6px)' : 40, left: 0, right: 0, zIndex: 20,
            background: t.surface, border: `1px solid ${t.line}`, borderRadius: 10,
            boxShadow: t.shadowCard, overflow: 'hidden',
            maxHeight: 'min(60vh, 420px)', overflowY: 'auto',
          }}
        >
          {searching && hits.length === 0 ? (
            <div style={{ padding: '10px 12px', fontSize: 12, color: t.inkMuted }}>Searching…</div>
          ) : hits.length === 0 ? (
            <div style={{ padding: '10px 12px', fontSize: 12, color: t.inkMuted }}>No matches.</div>
          ) : hits.map((h, i) => (
            <button
              key={h.id}
              type="button"
              role="option"
              aria-selected={false}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { setOpen(false); onPick(h); }}
              style={{
                display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px',
                background: 'transparent', border: 'none', cursor: 'pointer',
                borderTop: i === 0 ? 'none' : `1px solid ${t.hairline}`,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: t.ink, whiteSpace: 'normal', overflowWrap: 'anywhere', lineHeight: 1.3 }}>{h.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 11, color: t.inkFaint }}>
                {[h.region, h.sub_country, h.country].filter(Boolean).join(' \u00b7 ') || '\u2014'}
                <CandidateCountryFlag whsCountry={whsCountry} subCountry={h.sub_country} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
