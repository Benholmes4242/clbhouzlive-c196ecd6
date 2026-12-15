/**
 * COURSES TAB SECTION SHELLS — BRIEF_COURSES_SKELETONS Phase 2.
 *
 * Each shell is the loading state of ONE real section and reads that
 * section's own exported geometry constants; nothing here is a chosen number
 * except bar WIDTHS standing in for text (text width is content, not geometry).
 * Bars come from the shared shell vocabulary (Skeleton primitive,
 * clb-shimmer-dark). Rails show what is on screen, not what the rail can hold.
 *
 * HEAD: every shell wraps in the real SECTION_WRAP and reserves the real
 * SectionHead line boxes (kicker HEAD_KICKER_SIZE at lineHeight 1, title
 * HEAD_TITLE_SIZE x HEAD_TITLE_LINE_HEIGHT after HEAD_TITLE_GAP), then HEAD_GAP.
 * EyebrowBar is NOT used inside it: its 20 + 19 rows are Discover's eyebrow,
 * not this head, and using it would make the shell taller than the head.
 */
import React from 'react';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { Bar } from '@/components/skeletons/shellVocabulary';
import { HERO_FIGURE_LABEL, HERO_FIGURE_VALUE } from '../CourseMasthead';
import {
  MEDIA_CARD_W, MOSAIC_H, RAIL_GAP, RAIL_X, REVIEW_AVATAR, REVIEW_BG,
  REVIEW_RADIUS,
} from '../ReviewRailSlot';
import {
  HEAD_GAP, HEAD_KICKER_SIZE, HEAD_TITLE_GAP, HEAD_TITLE_LINE_HEIGHT, HEAD_TITLE_SIZE, SECTION_WRAP,
} from './SectionHead';
import { RAIL_BLEED } from './format';
import { PLAYED_CARD_GROUND, RAIL_CARD_GAP, RAIL_ROW_TOP } from './RegionRails';
import { useChartCardSize } from './useChartCardSize';
import { ClbhouzTenPendingShell } from './ClbhouzTenPendingShell';
import { REGION_GAP, REGION_TILE_H, REGION_TILES_NO_LEAD } from './ByRegionSection';
import { PHOTO_FIGURE_GAP } from './PhotoFigureCard';
import { TOUGH_COUNT, TOUGH_GAP, TOUGH_TILE_H } from './HardestSection';
import { LATEST_HOLE_W, LATEST_HOLE_H } from './LatestHolesSection';
import { LATEST_COURSE_W, LATEST_COURSE_H } from './LatestCoursesSection';
import './coursesTab118.css';

const RAIL_CLIPPED: React.CSSProperties = { ...RAIL_BLEED, overflow: 'hidden' };
const BLEED: React.CSSProperties = { marginLeft: -16, marginRight: -16 };

/** The real SectionHead's line boxes, inside the real SECTION_WRAP. */
function HeadShell({ title = true, children }: { title?: boolean; children: React.ReactNode }) {
  return (
    <section aria-hidden style={SECTION_WRAP}>
      <div style={{ height: HEAD_KICKER_SIZE, display: 'flex', alignItems: 'center' }}>
        <Bar style={{ height: HEAD_KICKER_SIZE - 2, width: 96 }} />
      </div>
      {title ? (
        <div
          style={{
            marginTop: HEAD_TITLE_GAP,
            height: HEAD_TITLE_SIZE * HEAD_TITLE_LINE_HEIGHT,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Bar style={{ height: HEAD_TITLE_SIZE - 3, width: 180 }} />
        </div>
      ) : null}
      <div style={{ marginTop: HEAD_GAP }}>{children}</div>
    </section>
  );
}

/** Brief 118's local Head86 shell. Frozen sibling shells keep HeadShell. */
function Head118Shell({ children, lead = false, who = false }: { children: React.ReactNode; lead?: boolean; who?: boolean }) {
  return (
    <section aria-hidden className="ct118-section" data-who-shell={who ? '' : undefined}>
      <div style={{ padding: '0 20px' }}>
        <Bar style={{ width: 72, height: 11 }} />
        <div style={{ marginTop: 5 }}><Bar style={{ width: 180, maxWidth: '70%', height: 21 }} /></div>
      </div>
      {lead ? <div style={{ margin: '8px 20px 0' }}><Bar style={{ width: 220, maxWidth: '70%', height: 13 }} /></div> : null}
      <div style={{ marginTop: lead ? 12 : 14 }}>{children}</div>
    </section>
  );
}

/** Brief 206 §4.2: the chip bars' widths, standing in for For you and four areas. */
export const WHO_SHELL_CHIPS = [81, 62, 88, 62, 82] as const;
/**
 * Picked for you (Brief 206): no head bars. One chip-bar row whose top edge
 * sits 16px under the Courses / Top 100 switch (played206-lead), then 14px
 * down two card bars at the clbhouz Ten's card size, measured on the shell's
 * own section the way the settled section measures.
 */
export function WhoPlayingShell() {
  const [measureRef, size] = useChartCardSize<HTMLElement>();
  return (
    <section ref={measureRef} aria-hidden className="ct118-section played206-lead" data-who-shell="" style={{ overflow: 'hidden' }}>
      <div data-who-shell-pills="" style={{ display: 'flex', gap: 8, padding: '0 16px', overflow: 'hidden' }}>
        {WHO_SHELL_CHIPS.map((width, i) => <Bar key={i} style={{ flex: 'none', width, height: 34, borderRadius: 17 }} />)}
      </div>
      <div data-who-shell-rail="" style={{ display: 'flex', gap: RAIL_CARD_GAP, overflow: 'hidden', marginTop: RAIL_ROW_TOP, padding: '0 16px' }}>
        {[0, 1].map((i) => <Bar key={i} style={{ flex: 'none', width: size.width, height: size.height, borderRadius: 20, backgroundColor: PLAYED_CARD_GROUND }} />)}
      </div>
    </section>
  );
}

/** Brief 206 §4.3: signed out, the clbhouz Ten leads the page, so the page
 *  fallback shows the Ten's OWN pending shell (one markup, owned by the Ten). */
export function ClbhouzTenShell() {
  const [measureRef, size] = useChartCardSize<HTMLElement>();
  return <ClbhouzTenPendingShell sectionRef={measureRef} size={size} />;
}

/**
 * By region: the NO-LEAD layout — four tiles plus a spanning fifth, all at
 * REGION_TILE_H. The lead layout (168 + two rows) is 46px taller, and whether
 * a lead exists is unknown until the home region resolves, so drawing it would
 * break "never larger than the smallest settled state".
 */
export function ByRegionShell() {
  return (
    <HeadShell>
      <div style={{ ...BLEED, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: REGION_GAP }}>
        {Array.from({ length: REGION_TILES_NO_LEAD }, (_, i) => (
          <Bar
            key={i}
            style={{
              height: REGION_TILE_H, borderRadius: 0,
              gridColumn: i === REGION_TILES_NO_LEAD - 1 ? 'span 2' : undefined,
            }}
          />
        ))}
      </div>
    </HeadShell>
  );
}

/** Latest from the courses: two 332x293 cards, clipped. */
export function LatestCourseSkeletonCard() {
  return <Bar className="latest-course-skeleton-card" style={{ width: LATEST_COURSE_W, height: LATEST_COURSE_H, borderRadius: 0, flex: 'none' }} />;
}

export function LatestHoleSkeletonCard() {
  return <Bar className="latest-hole-skeleton-card" style={{ width: LATEST_HOLE_W, height: LATEST_HOLE_H, borderRadius: 16, flex: 'none' }} />;
}

export function LatestCoursesShell() {
  return (
    <HeadShell>
      <div style={{ ...RAIL_CLIPPED, gap: PHOTO_FIGURE_GAP }}>
        {[0, 1].map(i => <LatestCourseSkeletonCard key={i} />)}
      </div>
    </HeadShell>
  );
}

/** Tough tracks: the 2x2 grid of square tiles. */
export function LatestHolesShell() {
  return (
    <Head118Shell>
      <div style={{ ...RAIL_CLIPPED, marginLeft: 0, marginRight: 0, gap: 8 }}>
        {[0, 1].map(i => <LatestHoleSkeletonCard key={i} />)}
      </div>
    </Head118Shell>
  );
}

export function HardestShell() {
  return (
    <HeadShell>
      <div style={{ ...BLEED, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: TOUGH_GAP }}>
        {Array.from({ length: TOUGH_COUNT }, (_, i) => (
          <Bar key={i} style={{ height: TOUGH_TILE_H, borderRadius: 0 }} />
        ))}
      </div>
    </HeadShell>
  );
}

/**
 * Latest reviews (LATEST_REVIEWS_MAGAZINE): the two rails in their new card
 * shapes — a media card (236px mosaic block, then body lines) and a written
 * card (lines) — each under its rail label bar. Bars stand only for lines
 * the settled card can show; the cards clip, so a bar never escapes its cell.
 */
export function LatestReviewsShell() {
  return (
    <Head118Shell>
      <div>
        <div style={{ display: 'flex', gap: RAIL_GAP, overflow: 'hidden', padding: `0 ${RAIL_X}px` }}>
          <div
            data-review-shell-card=""
            style={{
              width: MEDIA_CARD_W, flexShrink: 0, boxSizing: 'border-box', background: REVIEW_BG,
              borderRadius: REVIEW_RADIUS, overflow: 'hidden', paddingBottom: 16,
            }}
          >
            <Bar style={{ height: MOSAIC_H, width: '100%', borderRadius: 0 }} />
            <div style={{ padding: '14px 16px 0' }}>
              <Bar style={{ height: 9, width: '46%' }} />
              <div style={{ marginTop: 10 }}><Bar style={{ height: 14, width: '78%' }} /></div>
              <div style={{ marginTop: 7 }}><Bar style={{ height: 9, width: '94%' }} /></div>
              <div style={{ marginTop: 6 }}><Bar style={{ height: 9, width: '88%' }} /></div>
              <div style={{ marginTop: 6 }}><Bar style={{ height: 9, width: '52%' }} /></div>
              <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 4 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i}>
                    <Bar style={{ height: 12, width: '60%' }} />
                    <div style={{ marginTop: 5 }}><Bar style={{ height: 6, width: '80%' }} /></div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bar style={{ height: REVIEW_AVATAR, width: REVIEW_AVATAR, borderRadius: '34%' }} />
                <Bar style={{ height: 9, width: '34%' }} />
                <Bar style={{ height: 8, width: '22%', marginLeft: 'auto' }} />
              </div>
            </div>
          </div>
          <div
            data-review-shell-card=""
            style={{
              width: MEDIA_CARD_W, flexShrink: 0, boxSizing: 'border-box', background: REVIEW_BG,
              borderRadius: REVIEW_RADIUS, overflow: 'hidden', padding: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <Bar style={{ height: 9, width: '42%' }} />
              <Bar style={{ height: 20, width: 44 }} />
            </div>
            <div style={{ marginTop: 12 }}><Bar style={{ height: 14, width: '72%' }} /></div>
            <div style={{ marginTop: 10, paddingLeft: 16, borderLeft: '3px solid rgba(248,250,252,.24)', borderRadius: 2 }}>
              <Bar style={{ height: 10, width: '96%' }} />
              <div style={{ marginTop: 7 }}><Bar style={{ height: 10, width: '90%' }} /></div>
              <div style={{ marginTop: 7 }}><Bar style={{ height: 10, width: '58%' }} /></div>
            </div>
            <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 4 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <Bar style={{ height: 12, width: '60%' }} />
                  <div style={{ marginTop: 5 }}><Bar style={{ height: 6, width: '80%' }} /></div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bar style={{ height: REVIEW_AVATAR, width: REVIEW_AVATAR, borderRadius: '34%' }} />
              <Bar style={{ height: 9, width: '34%' }} />
              <Bar style={{ height: 8, width: '14%', marginLeft: 'auto' }} />
            </div>
          </div>
        </div>
      </div>
    </Head118Shell>
  );
}

/**
 * Figures row (CoursesBrowsePage): four cells. Each line box is the REAL
 * HERO_FIGURE_LABEL / HERO_FIGURE_VALUE style holding a non-breaking space, so
 * the line heights are the type's own, not restated. Only the head lives
 * outside (the page's real SectionHead stays rendered).
 */
export function FiguresRowShell() {
  return (
    <div aria-hidden style={{ display: 'flex', marginTop: HEAD_GAP }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ ...HERO_FIGURE_LABEL, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <Bar style={{ height: (HERO_FIGURE_LABEL.fontSize as number) - 2, width: 44 }} />{'\u00A0'}
          </span>
          <span style={{ ...HERO_FIGURE_VALUE, display: 'flex', alignItems: 'center' }}>
            <Bar style={{ height: (HERO_FIGURE_VALUE.fontSize as number) - 3, width: 40 }} />{'\u00A0'}
          </span>
        </div>
      ))}
    </div>
  );
}
