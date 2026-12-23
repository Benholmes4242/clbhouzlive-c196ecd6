/** Brief 225 — the honour medal: a 34% squircle, dark plate, 1.5px rim in the
 *  tier tone and the kind's glyph at 42% of the size. New component: the
 *  round-award medals (AwardMark) are a different mark and are not touched. */
import React from 'react';
import type { HonourTier } from './honourTypes';
import { LOCKED_TONE, tierTone } from './honourRules';
import './honours.css';

const GLYPHS: Record<string, React.ReactNode> = {
  /* flag */
  courses_played: <><path d="M6 21V3.5" /><path d="M6 4h11l-2.6 3.8L17 11.6H6" /></>,
  /* crown */
  course_records: <><path d="M3 7l3.5 9h11L21 7l-5 4.5L12 5l-4 6.5z" /><path d="M6 19.5h12" /></>,
  /* crownsm */
  crowns: <><path d="M4 9l3 7h10l3-7-4.5 3.5L12 7l-3.5 5.5z" /><circle cx="4" cy="8" r="1.2" /><circle cx="20" cy="8" r="1.2" /><circle cx="12" cy="5.6" r="1.2" /><path d="M7 19h10" /></>,
  /* laurel */
  course_regular: <>
    <g><path d="M11.2 20.5C7 18.6 4.9 14.2 5.9 7.6" /><ellipse cx="4.3" cy="10.6" rx="1.25" ry="2.3" transform="rotate(-35 4.3 10.6)" /><ellipse cx="5.4" cy="14.9" rx="1.25" ry="2.3" transform="rotate(-60 5.4 14.9)" /><ellipse cx="8.2" cy="18.3" rx="1.2" ry="2.2" transform="rotate(-80 8.2 18.3)" /><ellipse cx="6.6" cy="6.2" rx="1.1" ry="2.1" transform="rotate(-10 6.6 6.2)" /></g>
    <g transform="translate(24 0) scale(-1 1)"><path d="M11.2 20.5C7 18.6 4.9 14.2 5.9 7.6" /><ellipse cx="4.3" cy="10.6" rx="1.25" ry="2.3" transform="rotate(-35 4.3 10.6)" /><ellipse cx="5.4" cy="14.9" rx="1.25" ry="2.3" transform="rotate(-60 5.4 14.9)" /><ellipse cx="8.2" cy="18.3" rx="1.2" ry="2.2" transform="rotate(-80 8.2 18.3)" /><ellipse cx="6.6" cy="6.2" rx="1.1" ry="2.1" transform="rotate(-10 6.6 6.2)" /></g>
  </>,
  top100: <><path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7z" /><path d="M9.2 12.2l2 2 3.8-4" /></>,
  /* star */
  courses_rated: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" />,
  /* camera */
  hole_photos: <><rect x="3.5" y="7" width="17" height="12" rx="3" /><circle cx="12" cy="13" r="3.2" /><path d="M9 7l1.2-2h3.6L15 7" /></>,
  /* ace */
  holes_in_one: <><path d="M9 18V3.5" /><path d="M9 4h8l-2 3 2 3H9" /><circle cx="15.5" cy="17.5" r="2.6" /></>,
  albatrosses: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5.6" /><circle cx="12" cy="12" r="2.6" /></>,
  /* eagle */
  eagles: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="5.2" /></>,
  /* Brief 245, from the Phase 5 mock's icon set. trophy */
  wins: <><path d="M8 4h8v5a4 4 0 01-8 0V4z" /><path d="M8 6H5.5a2.5 2.5 0 002.8 3.6M16 6h2.5a2.5 2.5 0 01-2.8 3.6" /><path d="M12 13v4M9 20h6" /></>,
  /* three bars */
  top10s: <path d="M5 20v-7h4v7M10 20V7h4v13M15 20v-4.5h4V20" />,
  /* globe */
  world_rank: <><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2.6 2.4 2.6 13.6 0 16M12 4c-2.6 2.4-2.6 13.6 0 16" /></>,
  /* two people */
  golfers_coached: <><circle cx="9" cy="9" r="3" /><path d="M3.5 19a5.5 5.5 0 0111 0" /><circle cx="16.5" cy="10" r="2.4" /><path d="M15.2 14.3A4.6 4.6 0 0120.5 19" /></>,
  /* falling line with arrow */
  golfers_improved: <><path d="M4 7l5.5 5.5 3.5-3.5L20 16" /><path d="M15 16h5v-5" /></>,
  /* rosette (Brief 235): the yearly title */
  title: <><circle cx="12" cy="9" r="5.5" /><path d="M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6" /><path d="M12 6.6l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" /></>,
};

export const HONOUR_MEDAL_SIZES = [30, 34, 40, 60, 88, 104] as const;

interface Props {
  kind: string;
  /** The tone's tier; null draws the flat not-connected tone. */
  tier: HonourTier | null;
  size: number;
  locked?: boolean;
  /** Brief 235: a figure ("2", "2nd") drawn in the tone instead of the glyph. */
  text?: string;
}

export const HonourMedal: React.FC<Props> = ({ kind, tier, size, locked = false, text }) => {
  const tone = tier ? tierTone(tier) : LOCKED_TONE;
  const glyph = Math.round(size * 0.42);
  return (
    <span className={`hon-medal${locked ? ' is-locked' : ''}`} data-honour-medal={kind} data-tier={tier ?? 'none'} data-locked={locked ? 'true' : undefined}
      style={{ width: size, height: size, ['--tone' as string]: tone, ['--lg-h' as string]: `${size}px` }}>
      {text ? <span className="hon-mtext" data-honour-medal-text style={{ fontSize: Math.round(size * 0.3) }}>{text}</span>
        : <svg width={glyph} height={glyph} viewBox="0 0 24 24" fill="none" stroke={tone} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {GLYPHS[kind] ?? GLYPHS.courses_played}
        </svg>}
      {locked && !text && <span className="hon-mlock">
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="rgba(248,250,252,0.62)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" />
        </svg>
      </span>}
    </span>
  );
};

export default HonourMedal;
