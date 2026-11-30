import { forwardRef, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { S } from '../lib/tokens';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onCancel: () => void;
  onSubmit?: () => void;
  placeholder?: string;
}

interface SearchFieldBoxProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  /** Brief 63D: opt-in Leaderboards board skin (40px, #18181D, 15px/500 text, bare 13px clear). Default is unchanged. */
  variant?: 'default' | 'board';
  /** Brief 64A: replaces clear only when supplied; all default callers retain their existing output. */
  trailingControl?: ReactNode;
}

/**
 * CANONICAL DARK FIELD TREATMENT (MICRO_BRIEF_CANONICAL_FIELD_TREATMENT),
 * applied to the overlay's own input: REST bg 6% / border 10%, FOCUS bg 10% /
 * border 28%, text 96%, placeholder 38%.
 *
 * SHAPE: rounded-sq-sm (14). The earlier pill shape — "this is a full-screen
 * overlay whose entire job is one input" — is OVERTURNED by
 * BRIEF_FIELD_SHAPE_AND_SIZE_CANON. A text input is a text input wherever it
 * sits: a member moving between Discover, auth and this overlay must meet ONE
 * control, not three variants of one. HEIGHT 44 is the canonical search-bar
 * height (a field that filters as you type, with no submit button).
 * The Cancel control and the clear button stay rounded-full — they are
 * circular controls, not fields.
 */

export const SearchFieldBox = forwardRef<HTMLInputElement, SearchFieldBoxProps>(function SearchFieldBox(
  { value, onChange, onSubmit, placeholder = 'Search clbhouz', variant = 'default', trailingControl },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const board = variant === 'board';
  return (
    <div
      className={board ? 'flex-1 flex items-center' : 'flex-1 flex items-center gap-2 px-3 rounded-sq-sm'}
      data-search-variant={board ? 'board' : undefined}
      style={board ? { height: 40, borderRadius: 14, background: '#18181D', border: '1px solid rgba(255,255,255,0.12)', padding: '0 14px', gap: 10 } : {
        height: 44,
        background: focused ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)',
        border: `1px solid ${focused ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.10)'}`,
        transition: 'background 140ms ease, border-color 140ms ease',
      }}
    >
      <Search className="w-4 h-4 shrink-0" style={{ color: board ? 'rgba(248,250,252,0.5)' : S.QUIET }} />
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onSubmit) onSubmit();
        }}
        placeholder={placeholder}
        className={board ? 'flex-1 min-w-0 bg-transparent outline-none placeholder:text-[rgba(255,255,255,0.38)]' : 'flex-1 bg-transparent text-sm outline-none placeholder:text-[rgba(255,255,255,0.38)]'}
        style={board ? { color: 'rgba(255,255,255,0.96)', fontSize: 15, fontWeight: 500 } : { color: 'rgba(255,255,255,0.96)' }}
        autoComplete="off"
        spellCheck="false"
      />
      {trailingControl !== undefined ? trailingControl : value.length > 0 && board ? (
        <button type="button" onClick={() => onChange('')} className="shrink-0 flex items-center justify-center min-h-[40px] min-w-[24px]" aria-label="Clear">
          <X style={{ width: 13, height: 13, color: 'rgba(248,250,252,0.5)' }} strokeWidth={2.5} />
        </button>
      ) : value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="shrink-0 flex items-center justify-center min-h-[44px] min-w-[44px] -mr-3"
          aria-label="Clear"
        >
          <div
            className="flex items-center justify-center rounded-full"
            style={{ width: 24, height: 24, background: 'rgba(255,255,255,0.14)' }}
          >
            <X className="w-[12px] h-[12px]" style={{ color: S.INK }} strokeWidth={2.5} />
          </div>
        </button>
      )}
    </div>
  );
});

export const SearchField = forwardRef<HTMLInputElement, Props>(function SearchField(
  { value, onChange, onCancel, onSubmit, placeholder = 'Search clbhouz' },
  ref,
) {
  return (
    <div
      className="w-full md:max-w-[560px] flex items-center gap-3 px-4 pb-3"
      style={{
        paddingTop: 'max(var(--safe-top, env(safe-area-inset-top, 0px)), 8px)',
        borderBottom: `1px solid ${S.HAIRLINE}`,
      }}
    >
      <SearchFieldBox
        ref={ref}
        value={value}
        onChange={onChange}
        onSubmit={onSubmit}
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={onCancel}
        className="shrink-0 text-[15px] font-bold min-h-[44px] px-1"
        style={{ color: S.INK }}
      >
        Cancel
      </button>
    </div>
  );
});
