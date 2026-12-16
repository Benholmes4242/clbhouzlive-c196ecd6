/**
 * The "Can't find" course request, in its three shapes: the tile (hero), the
 * row under search results and the small button.
 *
 * Brief 209 (signed-off mock): one dark card in the app's section grammar and
 * NO amber anywhere in this file. The app is dark-only, so `tone` no longer
 * selects anything; it stays on the props only so existing callers compile.
 * Press feedback is opacity only: nothing changes size when touched.
 *
 * This file owns only the look and the hand-off. The request sheet, the
 * course_requests insert and the home-club behaviour live with the sheet.
 */
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, MapPin, Zap, Bell, ChevronRight } from 'lucide-react';
import { openRequestCourseSheet } from './requestCourseSheetStore';

interface RequestCourseCTAProps {
  prefillName?: string;
  variant?: 'button' | 'row' | 'hero';
  /** Retired by Brief 209: every surface is dark and both values render the same design. */
  tone?: 'light' | 'dark';
  /** On a sheet the tile is a sheet card (#232329 with an inset hairline). Default off. */
  onSheet?: boolean;
  className?: string;
  /**
   * Marks the request as a HOME CLUB request for the signed-in member
   * (BRIEF_HOME_CLUB_PICKER §3.3) — resolving it later connects them
   * automatically. Ordinary course requests leave this off.
   */
  homeClub?: boolean;
  /** Called immediately before the sheet opens — use to close the parent overlay/sheet. */
  onBeforeOpen?: () => void;
}

const INK = '#F8FAFC';
const ON_INK = '#0A0A0C';
const MUTE = 'rgba(248,250,252,.62)';
const DIM = 'rgba(248,250,252,.42)';
const FACT = 'rgba(248,250,252,.78)';
const LINE = 'rgba(255,255,255,.08)';
const CARD = '#141418';
const SHEET_CARD = '#232329';
const SHEET_CARD_EDGE = 'inset 0 0 0 1px rgba(255,255,255,.06)';
const SMALL_BG = '#1C1C21';
const SMALL_EDGE = 'inset 0 0 0 1px rgba(255,255,255,.1)';
const PRESS = 'active:opacity-90 transition-opacity';

const FACT_ROW: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: FACT, minWidth: 0 };
const ONE_LINE: CSSProperties = { margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

function truncate(s: string, max = 24) {
  const t = s.trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).trimEnd() + '…';
}

export function RequestCourseCTA({
  prefillName,
  variant = 'button',
  className = '',
  onBeforeOpen,
  onSheet = false,
  homeClub = false,
}: RequestCourseCTAProps) {
  const { t } = useTranslation('courses');
  const handleOpen = () => {
    onBeforeOpen?.();
    // Defer a tick so any parent close animations can start cleanly first
    setTimeout(() => openRequestCourseSheet(prefillName, { homeClub }), 0);
  };

  if (variant === 'hero') {
    const q = (prefillName ?? '').trim();
    const headline = homeClub
      ? (q ? t('request.hero.clubHeadlineWithQuery', { query: truncate(q) }) : t('request.hero.clubHeadline'))
      : (q ? t('request.hero.headlineWithQuery', { query: truncate(q) }) : t('request.hero.headline'));
    return (
      <div
        data-request-cta="hero"
        data-on-sheet={onSheet ? 'true' : undefined}
        className={className}
        style={{
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          borderRadius: 20,
          padding: 20,
          textAlign: 'left',
          background: onSheet ? SHEET_CARD : CARD,
          boxShadow: onSheet ? SHEET_CARD_EDGE : undefined,
        }}
      >
        <span
          data-request-eyebrow
          style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: MUTE }}
        >
          {t('request.hero.eyebrow')}
        </span>
        <h3
          data-request-title
          style={{ margin: '6px 0 0', fontSize: 21, fontWeight: 700, letterSpacing: '-.035em', lineHeight: 1.1, color: INK, overflowWrap: 'anywhere' }}
        >
          {headline}
        </h3>
        <p data-request-body style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.45, color: MUTE }}>
          {t(homeClub ? 'request.hero.clubBody' : 'request.hero.body')}
        </p>
        <ul
          data-request-facts
          style={{
            listStyle: 'none', margin: '16px 0 0', padding: '14px 0 0', borderTop: `1px solid ${LINE}`,
            display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10,
          }}
        >
          <li style={FACT_ROW}>
            <Zap size={16} color={MUTE} strokeWidth={2} style={{ flex: 'none' }} aria-hidden />
            <span style={{ minWidth: 0 }}>{t('request.hero.perkQuick')}</span>
          </li>
          <li style={FACT_ROW}>
            <Bell size={16} color={MUTE} strokeWidth={2} style={{ flex: 'none' }} aria-hidden />
            <span style={{ minWidth: 0 }}>{t(homeClub ? 'request.hero.clubPerkNotify' : 'request.hero.perkNotify')}</span>
          </li>
        </ul>
        <button
          type="button"
          onClick={handleOpen}
          data-request-cta-primary
          className={PRESS}
          style={{
            marginTop: 18, width: '100%', height: 48, border: 'none', borderRadius: 14,
            background: INK, color: ON_INK, fontSize: 15, fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <Plus size={18} color={ON_INK} strokeWidth={2.5} style={{ flex: 'none' }} aria-hidden />
          {t(homeClub ? 'request.hero.clubCta' : 'request.hero.cta')}
        </button>
      </div>
    );
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleOpen}
        data-request-cta="button"
        className={`${PRESS} ${className}`}
        style={{
          height: 44, padding: '0 16px', border: 'none', borderRadius: 12,
          background: SMALL_BG, boxShadow: SMALL_EDGE, color: INK, fontSize: 14, fontWeight: 600,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, maxWidth: '100%',
        }}
      >
        <Plus size={18} color={INK} strokeWidth={2.5} style={{ flex: 'none' }} aria-hidden />
        {t('request.buttonCta')}
      </button>
    );
  }

  // Row variant — sits under search results, inside the list's own side padding.
  return (
    <button
      type="button"
      onClick={handleOpen}
      data-request-cta="row"
      className={`${PRESS} ${className}`}
      style={{
        width: '100%', minHeight: 56, padding: '8px 0', border: 'none', background: 'transparent',
        display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
      }}
    >
      <span
        data-request-row-icon
        style={{
          width: 42, height: 42, borderRadius: 12, background: LINE, flex: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <MapPin size={20} color={INK} strokeWidth={2.25} aria-hidden />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: 'block' }}>
        <b data-request-row-title style={{ ...ONE_LINE, display: 'block', fontSize: 14, fontWeight: 600, color: INK }}>
          {t('request.row.title')}
        </b>
        <span data-request-row-subtitle style={{ ...ONE_LINE, display: 'block', marginTop: 2, fontSize: 12, color: MUTE }}>
          {t('request.row.subtitle')}
        </span>
      </span>
      <ChevronRight size={16} color={DIM} strokeWidth={2} style={{ flex: 'none', marginLeft: 'auto' }} aria-hidden />
    </button>
  );
}

export default RequestCourseCTA;
