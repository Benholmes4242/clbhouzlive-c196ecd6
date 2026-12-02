/**
 * BRIEF_COURSE_TAB_REBUILD §1 — THE SECTION PRIMITIVE.
 *
 * The Course tab no longer wraps its blocks in `Panel`. Panel itself is
 * UNTOUCHED (it is imported by the business editor, verification, top100,
 * posts, moderation and shared sheets) — this tab simply stops calling it.
 *
 * THE HEADING IS THE SHARED ONE. DiscoverSectionHeading already sets the
 * heading exactly as briefed (16/700/-0.01em INK); only its right slot differed
 * (11/700 MUTE sentence case rather than DIM uppercase) and its gap (10 not
 * 14). EXPLORE WINS on a shared treatment — a member sees Explore and this tab,
 * and two headings differing only in letter case is precisely the drift that
 * gave us two board chips. So: shared heading, shared 10px gap, sentence-case
 * mute meta ("780 rounds", never "780 ROUNDS"). DiscoverSectionHeading is NOT
 * modified. This wrapper keeps the work Discover's heading does not do: the
 * 20px gutter and the 34px above each section.
 *
 * KICKERS ARE UNAFFECTED — 9/700/0.19em uppercase DIM stays for TEES, the stat
 * labels, board names and distribution labels. A kicker is not a section meta.
 */
import React from 'react';
import { A, SANS, FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { DiscoverSectionHeading } from '@/components/ui/DiscoverSectionHeading';
import { SECTION_EYEBROW, SECTION_TITLE, SECTION_TITLE_GAP } from '@/lib/tokens/type';

/** §1 — the page gutter for every section on the tab. */
export const GUTTER = 20;

/** §1 — 34px above each section. */
export const SECTION_SPACE = 34;

/** Discover's 10px heading-to-content gap, so the two pages match. */
export const HEADING_GAP = 10;

/** The shared gap from the sticky tab row to every tab's first content. */
export const TAB_LEAD_IN = 22;

/** The tab's only rule: a row divider inside a list, or a drill-down seam. */
export const AboutHairline: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ height: 1, background: A.HAIRLINE, ...style }} aria-hidden="true" />
);

/** A kicker, used where a section is labelled rather than titled (TEES). */
export const ABOUT_KICKER: React.CSSProperties = {
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: '0.19em',
  textTransform: 'uppercase',
  color: A.DIM,
  fontFamily: SANS,
};

/** Figure treatment for the tab: tight, tabular, never heavier than 700. */
export const aboutFig = (size: number, color: string = A.INK): React.CSSProperties => ({
  fontSize: size,
  fontWeight: 700,
  letterSpacing: '-0.03em',
  color,
  ...FIGS,
});

/** BRIEF_COURSE_TAB_1A — the canonical amber section kicker (11/700/0.16em). */
export const VERDICT_KICKER: React.CSSProperties = {
  ...SECTION_EYEBROW,
  color: A.AMBER,
  fontFamily: SANS,
};

/** Brief 7: public course eyebrows use ink; viewer-owned and unresolved consumers
 * retain VERDICT_KICKER, so shared personal sections cannot change implicitly. */
export const VERDICT_KICKER_INK: React.CSSProperties = { ...VERDICT_KICKER, color: A.INK };

/** BRIEF_COURSE_TAB_1A — the section title under that kicker (19/700/-0.02em). */
export const TAB_TITLE: React.CSSProperties = {
  ...SECTION_TITLE,
  margin: `${SECTION_TITLE_GAP}px 0 0`,
  minWidth: 0,
  overflowWrap: 'anywhere',
  color: A.INK,
  fontFamily: SANS,
};

interface AboutSectionProps {
  /** 16/700/-0.01em INK. Omit for a kicker-only section (§3.2). */
  heading?: string;
  /** BRIEF_COURSE_TAB_1A: with `kicker`, renders the amber kicker + 19px title. */
  title?: string;
  /** 11/700 MUTE sentence case, right-aligned on the heading baseline. */
  meta?: string | null;
  /** Makes the meta slot a button ("See all 18"). */
  onMetaPress?: () => void;
  /** Renders instead of a heading, at the kicker treatment. */
  kicker?: string;
  /** TAB_CANON_1: genuine section eyebrow without a title; small labels stay default. */
  sectionEyebrow?: boolean;
  /** First section on the tab takes no 34px lead-in. */
  first?: boolean;
  /** Overrides the 34px lead-in (the tee control sits 16px under the facts). */
  space?: number;
  /** Content bleeds past the gutter (map, mosaic). Heading keeps its gutter. */
  bleed?: boolean;
  /** YOU_TAB_THIN_COURSE_1 P5 — the heading wraps to two lines (long course names). */
  wrapHeading?: boolean;
  /** Brief 85: opt-in ov48 head (11px kicker, 22px/-0.035em title); default unchanged. */
  ov48Head?: boolean;
  id?: string;
  children: React.ReactNode;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  heading,
  title,
  meta,
  onMetaPress,
  kicker,
  sectionEyebrow = false,
  first = false,
  space,
  bleed = false,
  wrapHeading = false,
  ov48Head = false,
  id,
  children,
}) => (
  <section
    style={{
      marginTop: first ? space ?? 0 : space ?? SECTION_SPACE,
      fontFamily: SANS,
    }}
  >
    {title && ov48Head ? (
      <div className="cp85-head" data-ov48-head>
        {kicker ? <span className="ov48-kicker">{kicker}</span> : null}
        <h2 id={id} className="cp85-title">{title}</h2>
      </div>
    ) : title ? (
      <div style={{ padding: `0 ${GUTTER}px`, marginBottom: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'last baseline',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ flex: '1 1 auto', minWidth: 0 }}>
            {kicker ? <span style={{ ...VERDICT_KICKER_INK, display: 'block' }}>{kicker}</span> : null}
            <h2 id={id} style={TAB_TITLE}>{title}</h2>
          </div>
          {meta ? (
            <span
              className="tabular-nums lining-nums"
              style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: A.MUTE, whiteSpace: 'nowrap' }}
            >
              {meta}
            </span>
          ) : null}
        </div>
      </div>
    ) : heading ? (
      <div style={{ padding: `0 ${GUTTER}px` }}>
        <DiscoverSectionHeading id={id} title={heading} right={meta ?? null} onRightPress={onMetaPress} wrap={wrapHeading} />
      </div>
    ) : kicker || meta ? (
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          padding: `0 ${GUTTER}px`,
          marginBottom: HEADING_GAP,
        }}
      >
        {kicker ? <span style={sectionEyebrow ? VERDICT_KICKER_INK : ABOUT_KICKER}>{kicker}</span> : <span aria-hidden="true" />}
        {meta ? (
          <span
            className="tabular-nums lining-nums"
            style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: A.MUTE, whiteSpace: 'nowrap' }}
          >
            {meta}
          </span>
        ) : null}
      </div>
    ) : null}
    <div style={bleed ? undefined : { padding: `0 ${GUTTER}px` }}>{children}</div>
  </section>
);

export default AboutSection;
