/**
 * TOP 100 TAB SHELLS — BRIEF_COURSES_SKELETONS Phase 3.
 *
 * Every number is read from the real component's exported constants. Where a
 * layout varies, the SMALLEST settled state is drawn (it can only expand):
 *  - The grid draws all cells in the real 'nobody' fill (cellStyle('nobody')),
 *    no ring, no played/reviewed state: a shell must never claim progress.
 *  - A top100 card's text block is entirely conditional (members row,
 *    plays-to line, no-round line, and CategoryScores returns null with no
 *    scores), so the smallest settled card is its photo alone.
 *  - The Argument is the chart alone (Brief 73); its lists are gone.
 *
 * Top100PageShell is the tab's PageLoadGate fallback, in page order. Each
 * section shell draws its SMALLEST settled state, and a section the list was
 * last seen without is left out, so the reveal only ever grows. Your Hundred
 * has no shell: it only shows for members with 5 or more played, so its
 * smallest state is absent.
 */
import React from 'react';
import { Bar } from '@/components/skeletons/shellVocabulary';
import {
  HEAD_GAP, HEAD_KICKER_SIZE, HEAD_TITLE_GAP, HEAD_TITLE_LINE_HEIGHT, HEAD_TITLE_SIZE, SECTION_WRAP,
} from '@/components/courses/browse/SectionHead';
import { TOP100_PHOTO_H } from '../BrowseCourseCard';
import { CourseListRowsShell } from '../CourseListRow';
import { TOP100_CARD_GAP } from '../Top100CoursesHubPanel';
import './top100Compare.css';
import { Top100PassportStripShell } from './Top100PassportStrip';


function Head({ children }: { children: React.ReactNode }) {
  return (
    <section aria-hidden className="t100b-section">
      <div className="t119-shell-head">
        <Bar style={{ height: 11, width: 72 }} />
        <Bar style={{ marginTop: 5, height: 21, width: 180, maxWidth: '70%' }} />
      </div>
      <div style={{ marginTop: 14 }}>{children}</div>
    </section>
  );
}

/** T100 reserves only the race's slab/rail/three rows; no unknown pinned row
 * or activity dropdown. Signed-out callers never mount this shell. */
export function YourHundredShell() {
  return <div aria-hidden className="t100-shell" data-race-shell>
    <div className="t100-head"><Bar style={{ height: HEAD_KICKER_SIZE, width: 96 }} /><Bar style={{ marginTop: HEAD_TITLE_GAP, height: HEAD_TITLE_SIZE * HEAD_TITLE_LINE_HEIGHT, width: 160 }} /></div>
    <Bar className="t100-shell-slab" style={{ borderRadius: 16 }} />
    <div className="t100-shell-rail">{[0,1,2].map(i => <Bar key={i} style={{ width: 116, height: 80, borderRadius: 12, flex: 'none' }} />)}</div>
    {[0,1,2].map(i => <div key={i} className="t100-shell-row"><Bar style={{ marginTop: 16, height: 34, width: '80%' }} /></div>)}
  </div>;
}

/** The Argument: the chart rows only (Brief 73 removed the argument lists). */
export function ArgumentShell() {
  return (
    <Head>
      {/* Brief 126: two lead lines, then the toggle row (segments left, See all right). */}
      <div style={{ padding: '0 20px' }} data-argument-shell-lead>
        <Bar style={{ width: '100%', height: 12 }} />
        <Bar style={{ marginTop: 6, width: '70%', height: 12 }} />
      </div>
      <div data-argument-shell-toggle style={{ margin: '14px 20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <Bar style={{ width: 190, height: 34, borderRadius: 999, flex: 'none' }} />
        <Bar style={{ width: 70, height: 11, flex: 'none' }} />
      </div>
      <div className="t100b-chart-shell">{Array.from({length:5},(_,i) => <div className="t100b-shell-row" key={i}><Bar className="t100b-shell-name" /><Bar className="t100b-shell-track" /></div>)}</div>
    </Head>
  );
}

/** Card list: two photo-only cards and a clipped third, TOP100_CARD_GAP apart. */
export function Top100CardListShell() {
  return (
    <div aria-hidden style={{ height: 2 * (TOP100_PHOTO_H + TOP100_CARD_GAP) + TOP100_PHOTO_H / 2, overflow: 'hidden' }}>
      {[0, 1, 2].map((i) => (
        <Bar key={i} style={{ height: TOP100_PHOTO_H, width: '100%', borderRadius: 0, marginBottom: TOP100_CARD_GAP }} />
      ))}
    </div>
  );
}

/** A bar sitting in a real text line: the line keeps the real class's font, so its height is the real line's. */
/** Golfers versus the official list at its smallest settled state: the always-present one-line caption, then three chart rows, no see-all. */
export function ComparisonShell() {
  return (
    <div data-comparison-shell><ArgumentShell /></div>
  );
}

/** One rating away at its smallest settled state: one card. */
export function OneRatingAwayShell() {
  return (
    <section aria-hidden className="t100b-section" data-near-shell>
      <div className="t119-shell-head"><Bar style={{ height: 11, width: 72 }} /><Bar style={{ marginTop: 6, width: 180, maxWidth: '70%', height: 22 }} /></div>
      <div className="t100b-near-rail">
        {[0,1,2].map(i => <Bar key={i} style={{ width: 156, height: 96, borderRadius: 12, flex: 'none' }} />)}
      </div>
    </section>
  );
}

/** The list head: kicker, title and the order toggle. */
export function ListHeadShell() {
  return (
    <section aria-hidden className="t100b-section" data-list-head-shell>
      <div className="t100b-list-head">
        <div><Bar style={{ height: 11, width: 64 }} /><Bar style={{ marginTop: 5, height: 21, width: 150 }} /></div>
        <Bar style={{ width: 168, height: 38, borderRadius: 999, flex: 'none' }} />
      </div>
    </section>
  );
}

/** The Top 100 tab's gate fallback, in page order. A section the list was last seen without is left out, so the reveal only ever grows. */
export function Top100PageShell({ comparison = true, listView = false, passport = false }: { comparison?: boolean; listView?: boolean; passport?: boolean }) {
  return (
    <div className="t100b" aria-hidden data-top100-fallback>
      {passport ? <Top100PassportStripShell /> : null}
      {comparison ? <ComparisonShell /> : null}
      <ListHeadShell />
      <div className="t119-list-content">{listView ? <CourseListRowsShell /> : <Top100CardListShell />}</div>
    </div>
  );
}
