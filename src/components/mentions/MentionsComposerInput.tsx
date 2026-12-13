/**
 * MentionsComposerInput — canonical composer input for mentions v2.
 *
 * Suggestions panel architecture (single source; four consumers:
 * PostComposer, ReviewComposerV2, CommentsSheetV2, CommentComposer):
 *
 *   • react-mentions' own overlay shell (`.suggestions`) is styled
 *     0x0 / pointer-transparent — it exists only as an open/closed
 *     bridge that hands us `children`. We used to render our visible
 *     panel INSIDE that shell; the shell's own layout was piercing
 *     hit-tests (elementFromPoint returned the composer beneath),
 *     so the panel painted but felt invisible.
 *   • AnchoredMentionsPanel now portals its visible chrome directly
 *     to `document.body` via `ReactDOM.createPortal`, as a SIBLING
 *     of the react-mentions shell — no shell/ancestor layout can
 *     clip or occlude it. React tree is unchanged, so the library's
 *     click handlers on the rendered `<li>`s still route normally.
 *   • Placement: measures the composer's input row and fixes itself
 *     to that rect. Width = anchor.width, left = anchor.left,
 *     placement = above/below based on the VISUAL viewport (accounts
 *     for the iOS keyboard shift under Median WebView).
 *   • Listeners: ResizeObserver on the anchor + panel, plus
 *     window.resize/scroll and visualViewport.resize/scroll — all
 *     torn down when the panel unmounts (unmount == close). The
 *     panel remounts every open, so first-frame measurement is
 *     always fresh.
 *   • z-index token: `Z.mentionsPanel` (12010) — clears sheet
 *     surfaces (12003) so comments/top-ten hosts keep working.
 *   • Mouse-down suppression: `onMouseDown` preventDefault on the
 *     panel root keeps the textarea focused so react-mentions'
 *     click handler on the `<li>` lands before blur closes the
 *     suggestions.
 *
 * NO host-level `.suggestions` overrides. Grep for `.suggestions`
 * placement or `mentionsPanel` should only return this file.
 */


import React from 'react';
import { AccountName } from '@/features/pro-verification/AccountName';
import ReactDOM from 'react-dom';
import { MentionsInput, Mention, type SuggestionDataItem } from 'react-mentions';

import { Building2, AtSign } from 'lucide-react';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { supabase } from '@/integrations/supabase/client';
import { withProfilePrivate } from '@/lib/profiles/profileReads';
import { Z } from '@/config/zIndex';
import { extractMentions } from '@/lib/mentions/format';
import { FIELD_PLACEHOLDER } from '@/lib/tokens/field';
import { COMPOSER_PANEL_SURFACE } from '@/lib/tokens/surfaces';
import { isPerfEnabled } from '@/perf/navTiming';

const INK = '#F8FAFC';
const INK_SUBTLE = 'rgba(248,250,252,0.42)';
const AMBER = '#F7931E';
const BORDER = 'rgba(248,250,252,0.10)';
/** Mention sheet ground (dark elevated surface). */
const PANEL_BG = COMPOSER_PANEL_SURFACE;


const PANEL_MAX_HEIGHT = 6 * 44 + 44 + 8; // 6 rows + eyebrow header + gutter


/** react-mentions passes `id` as a string; we encode `${kind}:${uuid}` there. */
interface RichSuggestion extends SuggestionDataItem {
  id: string; // "u:UUID" | "b:UUID"
  display: string;
  avatarUrl?: string | null;
  secondary?: string;
  isVerified?: boolean;
  kind: 'user' | 'business';
}

/** The member half of @mention search. Shared with the post page's
 * "Find someone" (members only, no businesses) so both search one way. */
export function searchMentionMembers(like: string, limit = 6, withHomeClub = false) {
  const query = supabase.from('user_profiles').select('id, display_name, username, profile_photo_url, is_verified')
    .or(`display_name.ilike.${like},username.ilike.${like},first_name.ilike.${like}`)
    .eq('is_suspended', false)
    .limit(limit);
  if (!withHomeClub) return query;
  // Brief 173: the home club is privacy-ruled by get_profile_private and merged by id.
  return query.then(async ({ data, error }) => ({
    data: data ? await withProfilePrivate(data, ['home_club'], { lenient: true }) : null,
    error,
  }));
}

/** Business half of mention search; creator thanks uses the same query with
 * opt-in category metadata, keeping every existing mention payload unchanged. */
export function searchMentionBusinesses(like: string, limit = 4, withCategory = false) {
  const query = withCategory
    ? supabase.from('business_accounts').select('id, name, logo_url, is_verified, city, country, category')
    : supabase.from('business_accounts').select('id, name, logo_url, is_verified, city, country');
  return query
    .ilike('name', like).eq('is_deleted', false).limit(limit);
}

async function searchMentions(
  query: string,
  render: (data: SuggestionDataItem[]) => void,
  excludeKeys?: Set<string>,
) {
  const q = (query ?? '').trim();
  if (q.length === 0) {
    render([]);
    return;
  }
  const like = `%${q.replace(/[%_]/g, ch => '\\' + ch)}%`;
  try {
    const [users, businesses] = await Promise.all([
      searchMentionMembers(like),
      searchMentionBusinesses(like),
    ]);

    const userRows: RichSuggestion[] = (users.data ?? []).map(u => ({
      id: `u:${u.id}`,
      display: u.display_name || u.username || 'Golfer',
      secondary: u.username ? `@${u.username}` : undefined,
      avatarUrl: u.profile_photo_url ?? null,
      isVerified: !!u.is_verified,
      kind: 'user',
    }));
    const bizRows: RichSuggestion[] = (businesses.data ?? []).map(b => ({
      id: `b:${b.id}`,
      display: b.name,
      secondary: [b.city, b.country].filter(Boolean).join(', ') || undefined,
      avatarUrl: b.logo_url ?? null,
      isVerified: !!b.is_verified,
      kind: 'business',
    }));

    const rank = (s: RichSuggestion) => {
      const d = s.display.toLowerCase();
      const qs = q.toLowerCase();
      if (d.startsWith(qs)) return 0;
      if (s.secondary?.toLowerCase().includes(qs)) return 1;
      return 2;
    };
    // Filter BEFORE slice so excluded rows don't eat visible slots.
    const merged = [...userRows, ...bizRows].sort((a, b) => rank(a) - rank(b));
    const filtered = excludeKeys && excludeKeys.size > 0
      ? merged.filter(r => !excludeKeys.has(r.id))
      : merged;

    render(filtered.slice(0, 6));
  } catch {
    // Silent — the library ignores our returned promise, and empty results
    // simply keep the panel closed. Errors don't cascade.
    render([]);
  }
}


export interface MentionsTextStyle {
  fontSize?: number;
  lineHeight?: string | number;
  padding?: string;
  color?: string;
  caretColor?: string;
  minHeight?: number;
  maxHeight?: number;
  /**
   * ::placeholder fill. The textarea now paints its own glyphs (see the note
   * in index.css), so the placeholder renders natively; this prop is kept so
   * each consumer continues to control its own placeholder tier. It
   * originally existed because a transparent text-fill blanked the
   * placeholder. Defaults to the canonical dark tier.
   */
  placeholderColor?: string;
}

interface Props {
  value: string;
  onChange: (markup: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: React.CSSProperties;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
  textStyle?: MentionsTextStyle;
  /**
   * Current viewer's user id. Excludes self from the picker (never mentionable).
   * Pass null when the host has no user id already in scope — already-mentioned
   * exclusion still works without it. Do NOT add a new supabase.auth.getUser()
   * call to satisfy this prop (that reintroduces a first-keystroke race).
   */
  currentUserId?: string | null;
  /**
   * Where the mention panel sits. 'dock' (default) rests on the keyboard for
   * composers with room beneath them; 'above' floats over a composer that
   * itself sits on the keyboard (comments). Chosen by the host, never guessed.
   */
  panelPlacement?: MentionsPanelMode;
  /** Brief 134 §5 (post caption and review words only): a blinking caret at the
   *  placeholder's start while empty, and taps anywhere in the area focus the field. */
  emptyCaret?: boolean;
}

const DEFAULT_TEXT_STYLE: Required<Pick<MentionsTextStyle, 'fontSize' | 'lineHeight' | 'padding' | 'color' | 'caretColor'>> = {
  fontSize: 15,
  lineHeight: '20px',
  padding: '8px 0',
  color: INK,
  caretColor: INK,
};

/**
 * react-mentions style object. `.suggestions` intentionally renders
 * a 0x0 pointer-transparent shell — the visible panel is drawn by
 * `AnchoredMentionsPanel` (see `customSuggestionsContainer`).
 */
function buildMentionsStyle(text: MentionsTextStyle | undefined) {
  const t = { ...DEFAULT_TEXT_STYLE, ...(text ?? {}) };
  const sharedText = {
    fontFamily: 'inherit',
    fontSize: t.fontSize,
    fontWeight: 400,
    lineHeight: t.lineHeight,
    letterSpacing: '0px',
    padding: t.padding,
    border: '0px solid transparent',
    boxSizing: 'border-box' as const,
    margin: 0,
    /* TWO LAYERS, ONE TEXT LAYOUT. WebKit kerns block text and does not
       kern inside form controls, so the painted <div> and the caret-owning
       <textarea> disagree by a fraction of a pixel per character and the
       caret drifts behind the glyphs along the line. Turning both OFF is
       what makes them agree; turning both on is not available, because the
       textarea will not honour it. */
    fontKerning: 'none' as const,
    fontVariantLigatures: 'none' as const,
    fontFeatureSettings: '"kern" 0, "liga" 0, "clig" 0, "calt" 0',
    fontVariant: 'normal' as const,
  };
  const maxH = text?.maxHeight;
  const minH = text?.minHeight;
  return {
    control: {
      background: 'transparent',
      minHeight: minH ?? 36,
      fontFamily: sharedText.fontFamily,
      fontSize: sharedText.fontSize,
      fontWeight: sharedText.fontWeight,
      lineHeight: sharedText.lineHeight,
      letterSpacing: sharedText.letterSpacing,
    },
    highlighter: {
      ...sharedText,
      /* TRANSPARENT NOW, AND STILL LOAD-BEARING. It sizes the control and the
         library measures mention offsets against it; it just no longer paints.
         See the note in index.css. */
      color: 'transparent',
      WebkitTextFillColor: 'transparent',
      minHeight: minH,
      maxHeight: maxH,
      overflow: maxH ? 'hidden' : undefined,
      whiteSpace: 'pre-wrap' as const,
      wordWrap: 'break-word' as const,
      substring: {
        visibility: 'visible' as const,
        color: 'transparent',
        WebkitTextFillColor: 'transparent',
      },
    },
    input: {
      ...sharedText,
      outline: 'none',
      minHeight: minH,
      maxHeight: maxH,
      overflow: maxH ? ('auto' as const) : ('hidden' as const),
      background: 'transparent',
      /* THE TEXTAREA PAINTS. Caret and glyphs in one element, one layout. */
      color: t.color,
      WebkitTextFillColor: t.color,
      caretColor: t.caretColor,
      resize: 'none' as const,
      whiteSpace: 'pre-wrap' as const,
      wordWrap: 'break-word' as const,
    },
    // Invisible/inert shell. All visible chrome + positioning is
    // taken over by AnchoredMentionsPanel below (customSuggestionsContainer).
    suggestions: {
      position: 'fixed' as const,
      top: 0,
      left: 0,
      width: 0,
      height: 0,
      margin: 0,
      padding: 0,
      pointerEvents: 'none' as const,
      background: 'transparent',
      zIndex: Z.mentionsPanel,
      list: {
        background: 'transparent',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      },
      item: {
        padding: 0,
        '&focused': {
          background: 'rgba(247,147,30,0.12)',
        },
      },
    },
  };
}

const mentionStyle = {
  /* Transparent: the textarea above paints these characters. Amber while
     typing is what this fix costs; mentions are still amber everywhere
     they are DISPLAYED. */
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
  fontWeight: 400,
  background: 'transparent',
};

function renderSuggestion(
  entry: SuggestionDataItem,
  _search: string,
  _highlighted: React.ReactNode,
  _index: number,
  focused: boolean,
) {
  const s = entry as RichSuggestion;
  return (
    <div
      className="flex items-center gap-2.5 text-left"
      style={{
        position: 'relative',
        padding: '9px 14px',
        minHeight: 44,
        background: focused ? 'rgba(247,147,30,0.12)' : 'transparent',
      }}
    >
      {focused && (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            top: 6,
            bottom: 6,
            width: 3,
            background: AMBER,
            borderTopRightRadius: 2,
            borderBottomRightRadius: 2,
          }}
        />
      )}
      <SquircleAvatar
        size={30}
        src={s.avatarUrl ?? undefined}
        alt={s.display}
        /* id is encoded `${kind}:${uuid}` — the hue keys on the bare uuid. */
        userId={s.kind === 'user' ? s.id.slice(2) : null}
        hairlineRing
        ringColor={DARK_HAIRLINE}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <AccountName actorType={s.kind === 'business' ? 'business' : 'personal'} actorId={s.id.slice(2)} verified={s.isVerified}><span
            className="truncate"
            style={{ fontSize: 15, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}
          >
            {s.display}
          </span></AccountName>
          {s.kind === 'business' && (
            <Building2 size={11} style={{ color: INK_SUBTLE, flexShrink: 0 }} strokeWidth={2} />
          )}
        </div>
        {s.secondary && (
          <div
            className="truncate"
            style={{ fontSize: 13, color: INK_SUBTLE, lineHeight: 1.2, marginTop: 1 }}
          >
            {s.secondary}
          </div>
        )}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// AnchoredMentionsPanel — the actual visible suggestions surface.
//
// Portaled to document.body via react-mentions' suggestionsPortalHost.
// Measures the composer's anchor row and re-measures on every event
// that can shift geometry:
//   - ResizeObserver on the anchor and on the panel itself
//   - window resize / scroll (capture: true, so ancestor scroll fires)
//   - visualViewport resize / scroll (iOS keyboard show/hide/pan)
// Placement is judged against visualViewport.height so the wizard's
// low verdict field flips ABOVE when the keyboard eats the space
// below.
// ────────────────────────────────────────────────────────────────
interface AnchoredPanelProps {
  anchorRef: React.RefObject<HTMLElement>;
  children: React.ReactNode;
}

/** Smallest list worth docking between the text and the keyboard. */
export const MIN_PANEL = 170;
export { PANEL_MAX_HEIGHT };

export type MentionsPanelMode = 'dock' | 'above';

/**
 * Pure placement, in layout-viewport coordinates (the space
 * getBoundingClientRect uses). vBottom is the top of the keyboard when it
 * is open and the bottom of the screen when it is not.
 *   - dock: room below the composer → the panel sits on vBottom, between
 *     the text and the keyboard, so the text stays visible.
 *   - above: the composer itself sits on the keyboard (comments) → the
 *     panel floats above the composer and never covers it.
 */
export function placeMentionsPanel(p: {
  placement?: MentionsPanelMode;
  vTop: number; vBottom: number; anchorTop: number; anchorBottom: number; safeTop?: number;
}): { mode: MentionsPanelMode; targetBottom: number; maxHeight: number } {
  const safeTop = p.safeTop ?? 0;
  if ((p.placement ?? 'dock') === 'dock') {
    const spaceBelow = p.vBottom - p.anchorBottom - 8;
    return {
      mode: 'dock',
      targetBottom: p.vBottom,
      maxHeight: Math.min(PANEL_MAX_HEIGHT, p.vBottom - safeTop - 16, Math.max(MIN_PANEL, spaceBelow)),
    };
  }
  return {
    mode: 'above',
    targetBottom: p.anchorTop - 8,
    maxHeight: Math.min(PANEL_MAX_HEIGHT, Math.max(0, p.anchorTop - p.vTop - safeTop - 16)),
  };
}

export const MAX_PANEL_CORRECTIONS = 2;

/**
 * One correction step: the WebView's innerHeight can disagree with the
 * visual viewport, so after rendering we read where the panel's bottom
 * edge actually landed and move it by the difference. Capped so it can
 * never loop.
 */
export function correctPanelBottom(s: {
  bottom: number; measuredBottom: number; targetBottom: number; corrections: number;
}): { bottom: number; corrections: number; done: boolean } {
  const delta = s.measuredBottom - s.targetBottom;
  if (Math.abs(delta) <= 1 || s.corrections >= MAX_PANEL_CORRECTIONS) {
    return { bottom: s.bottom, corrections: s.corrections, done: true };
  }
  return { bottom: s.bottom + delta, corrections: s.corrections + 1, done: false };
}

let cachedSafeTop: number | null = null;
function readSafeTop(): number {
  if (cachedSafeTop !== null) return cachedSafeTop;
  if (typeof document === 'undefined') return 0;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top, 0px);';
  document.body.appendChild(probe);
  cachedSafeTop = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  return cachedSafeTop;
}

/**
 * The visible area in SCREEN coordinates. In the app's iOS WebView both
 * getBoundingClientRect and position:fixed are relative to the screen, so the
 * keyboard's top edge is visualViewport.height. visualViewport.offsetTop is the
 * page's keyboard scroll and must never be added — doing so pushed the panel
 * behind the keyboard by exactly that scroll in the review wizard.
 */
export function readVisibleArea(
  win: { innerHeight: number; visualViewport?: { height: number } | null },
): { vTop: number; vBottom: number } {
  const vv = win.visualViewport;
  return { vTop: 0, vBottom: vv ? vv.height : win.innerHeight };
}

interface PanelGeom {
  mode: MentionsPanelMode;
  targetBottom: number;
  maxHeight: number;
  bottom: number;
  corrections: number;
  ready: boolean;
}

function AnchoredMentionsPanel({ anchorRef, children, placement = 'dock' }: AnchoredPanelProps & { placement?: MentionsPanelMode }) {
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const [geom, setGeom] = React.useState<PanelGeom | null>(null);
  // Perf-toggle-only placement readout (admin Settings perf switch).
  const [debugLine, setDebugLine] = React.useState<string | null>(null);

  const measure = React.useCallback(() => {
    if (typeof window === 'undefined') return;
    const anchor = anchorRef.current;
    if (!anchor) return;
    const vv = window.visualViewport;
    const { vTop, vBottom } = readVisibleArea(window);
    const a = anchor.getBoundingClientRect();
    const place = placeMentionsPanel({
      placement, vTop, vBottom, anchorTop: a.top, anchorBottom: a.bottom, safeTop: readSafeTop(),
    });
    setGeom(prev => {
      if (prev && prev.mode === place.mode && Math.abs(prev.targetBottom - place.targetBottom) < 0.5 &&
          prev.maxHeight === place.maxHeight) return prev;
      return {
        ...place,
        bottom: window.innerHeight - place.targetBottom,
        corrections: 0,
        ready: false,
      };
    });
    if (isPerfEnabled()) {
      const r = Math.round;
      const pr = panelRef.current?.getBoundingClientRect();
      setDebugLine(
        `ih ${r(window.innerHeight)} vh ${r(vv ? vv.height : window.innerHeight)} vo ${r(vv ? vv.offsetTop : 0)} ` +
        `sy ${r(window.scrollY)} a ${r(a.top)}-${r(a.bottom)} p ${r(pr?.top ?? 0)}-${r(pr?.bottom ?? 0)} ` +
        `${place.mode} t ${r(place.targetBottom)}`,
      );
    } else {
      setDebugLine(null);
    }
  }, [anchorRef, placement]);

  // Correction pass: put the bottom edge exactly on targetBottom.
  React.useLayoutEffect(() => {
    if (!geom || geom.ready || !panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    const step = correctPanelBottom({
      bottom: geom.bottom, measuredBottom: rect.bottom,
      targetBottom: geom.targetBottom, corrections: geom.corrections,
    });
    setGeom({ ...geom, bottom: step.bottom, corrections: step.corrections, ready: step.done });
  }, [geom]);

  // Mount-time measurement + full listener lifecycle. Runs every time the
  // panel mounts (== every time suggestions open).
  React.useLayoutEffect(() => {
    measure();

    const ro = new ResizeObserver(() => measure());
    if (panelRef.current) ro.observe(panelRef.current);
    const anchor = anchorRef.current;
    if (anchor) ro.observe(anchor);

    const onWinResize = () => measure();
    const onWinScroll = () => measure();
    window.addEventListener('resize', onWinResize);
    window.addEventListener('scroll', onWinScroll, true);
    anchor?.addEventListener('focusin', onWinResize);

    const vv = window.visualViewport;
    vv?.addEventListener('resize', onWinResize);
    vv?.addEventListener('scroll', onWinScroll);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onWinResize);
      window.removeEventListener('scroll', onWinScroll, true);
      anchor?.removeEventListener('focusin', onWinResize);
      vv?.removeEventListener('resize', onWinResize);
      vv?.removeEventListener('scroll', onWinScroll);
    };
  }, [measure, anchorRef]);

  if (typeof document === 'undefined') return null;
  const hasChildren = React.Children.count(children) > 0;
  const above = geom?.mode === 'above';
  return ReactDOM.createPortal(
    <div
      ref={panelRef}
      data-keyboard-keep-open="mentions"
      // Preserve textarea focus so react-mentions' click handler lands
      // before blur closes the suggestions overlay.
      onMouseDown={(e) => e.preventDefault()}
      style={{
        position: 'fixed',
        left: above ? 8 : 0,
        right: above ? 8 : 0,
        bottom: geom?.bottom ?? 0,
        maxHeight: geom?.maxHeight ?? PANEL_MAX_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
        background: PANEL_BG,
        overflow: 'hidden',
        ...(above
          ? {
              borderRadius: 18,
              border: `1px solid ${BORDER}`,
              boxShadow: '0 10px 30px -6px rgba(0,0,0,0.45)',
            }
          : {
              borderRadius: '18px 18px 0 0',
              borderTop: `1px solid ${BORDER}`,
              boxShadow: '0 -10px 30px -6px rgba(0,0,0,0.45)',
            }),
        pointerEvents: 'auto',
        opacity: geom?.ready ? 1 : 0,
        zIndex: Z.mentionsPanel,
      }}
    >
      {hasChildren && (
        <div
          style={{
            flexShrink: 0,
            background: PANEL_BG,
          }}
        >
          <div
            aria-hidden
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '10px 0 6px',
            }}
          >
            <div
              style={{
                width: 36,
                height: 4,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.18)',
              }}
            />
          </div>
          <div
            aria-hidden
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '2px 14px 8px',
              borderBottom: `1px solid ${BORDER}`,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: INK_SUBTLE,
              pointerEvents: 'none',
            }}
          >
            <AtSign size={11} strokeWidth={2.25} style={{ color: INK_SUBTLE }} />
            Mention someone
          </div>
          {debugLine && (
            <div
              aria-hidden
              style={{
                padding: '4px 14px 6px',
                fontSize: 10,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                color: 'rgba(248,250,252,0.6)',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {debugLine}
            </div>
          )}
        </div>
      )}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {children}
      </div>
      {hasChildren && (
        <div
          style={{
            flexShrink: 0,
            height: 6,
            borderTop: `1px solid ${BORDER}`,
            background: PANEL_BG,
          }}
        />
      )}
    </div>,
    document.body,
  );
}


export function MentionsComposerInput({
  value,
  onChange,
  onSubmit,
  placeholder,
  maxLength,
  autoFocus,
  onFocus,
  onBlur,
  style,
  inputRef,
  textStyle,
  currentUserId,
  panelPlacement = 'dock',
  emptyCaret = false,
}: Props) {
  const mentionsStyle = React.useMemo(() => buildMentionsStyle(textStyle), [textStyle]);
  const anchorRef = React.useRef<HTMLDivElement | null>(null);

  // Exclude set — self + everyone already mentioned in the current draft.
  // Derived from live `value`, so removing a mention chip re-enables that
  // person automatically. Keys match `${kind}:${uuid}` shape emitted by
  // searchMentions row ids.
  const excludeKeys = React.useMemo(() => {
    const set = new Set<string>();
    if (currentUserId) set.add(`u:${currentUserId}`);
    for (const m of extractMentions(value)) {
      set.add(`${m.entityType === 'business' ? 'b' : 'u'}:${m.entityId}`);
    }
    return set;
  }, [value, currentUserId]);
  // Stable ref for the react-mentions data callback so its identity is
  // stable across renders but always reads the latest exclude set.
  const excludeKeysRef = React.useRef(excludeKeys);
  React.useEffect(() => { excludeKeysRef.current = excludeKeys; }, [excludeKeys]);
  const dataFn = React.useCallback(
    (q: string, render: (d: SuggestionDataItem[]) => void) =>
      searchMentions(q, render, excludeKeysRef.current),
    [],
  );

  // Server-render / test safety: only enable the portal once we know
  // document.body exists. React-mentions treats a falsy portal host
  // as "render inline" (which is what we did before), so any SSR path
  // still renders a valid tree.
  const portalHost = typeof document !== 'undefined' ? document.body : undefined;

  const customSuggestionsContainer = React.useCallback(
    (children: React.ReactNode) => (
      <AnchoredMentionsPanel anchorRef={anchorRef} placement={panelPlacement}>{children}</AnchoredMentionsPanel>
    ),
    [panelPlacement],
  );

  return (
    <div
      ref={anchorRef}
      data-empty-caret-host={emptyCaret || undefined}
      onMouseDown={emptyCaret ? (e) => {
        const ta = anchorRef.current?.querySelector('textarea');
        if (ta && e.target !== ta && document.activeElement !== ta) { e.preventDefault(); ta.focus(); }
      } : undefined}
      style={{
        position: 'relative',
        flex: 1,
        minWidth: 0,
        width: '100%',
        ['--mention-placeholder' as any]: textStyle?.placeholderColor ?? FIELD_PLACEHOLDER,
        ...style,
      }}
    >
      {/*
        Restores the placeholder fill killed by the transparent text-fill on the
        input. -webkit-text-fill-color MUST be set explicitly: resetting `color`
        alone does not override an inherited fill on WebKit.
      */}
      <style>{`
        .mentions-composer textarea::placeholder,
        .mentions-composer input::placeholder {
          color: var(--mention-placeholder, ${FIELD_PLACEHOLDER});
          -webkit-text-fill-color: var(--mention-placeholder, ${FIELD_PLACEHOLDER});
          opacity: 1;
        }
      `}</style>
      <MentionsInput
        value={value}
        onChange={(_evt, newValue) => onChange(newValue)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoFocus={autoFocus}
        onFocus={onFocus}
        onBlur={onBlur}
        inputRef={inputRef as any}
        // Let the library measure; AnchoredMentionsPanel flips based
        // on visualViewport, so we don't force a direction here.
        allowSuggestionsAboveCursor
        suggestionsPortalHost={portalHost as any}
        customSuggestionsContainer={customSuggestionsContainer}
        style={mentionsStyle}
        onKeyDown={(e: any) => {
          if (e.key === 'Enter' && !e.shiftKey && onSubmit) {
            e.preventDefault();
            onSubmit();
          }
        }}
        className="mentions-composer"
      >
        <Mention
          trigger="@"
          data={dataFn}
          renderSuggestion={renderSuggestion}
          displayTransform={(_id, display) => `@${display}`}
          appendSpaceOnAdd
          style={mentionStyle}
        />
      </MentionsInput>
      {emptyCaret && !value && (
        <span aria-hidden="true" data-testid="empty-caret-layer" className="mentions-empty-caret-layer"
          style={{ padding: mentionsStyle.input.padding as any, fontSize: mentionsStyle.input.fontSize as any, lineHeight: mentionsStyle.input.lineHeight as any }}>
          <span className="mentions-empty-caret" data-testid="empty-caret" />
        </span>
      )}
    </div>
  );
}

