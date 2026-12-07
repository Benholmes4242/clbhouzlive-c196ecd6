import React from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import type { StatBrowseBaseRow, StatLens } from '../useStatBrowse';
import { ALL_COURSES_ANCHOR } from './ByRegionSection';
import { fmtCount } from './format';
import { emphasiseDigitRuns, listScopeTitle, tileCaptions } from './coursesTab118Rules';
import './coursesTab118.css';

/** Brief 118 — the scoped list's Head86, localized lead and three live tiles. */
export interface ListScopeFigures {
  courses: number;
  rounds: number;
  /** rounds × 18 for the same scope; exact (see browseFiguresForScope). */
  holes: number;
  avgToPar?: number | null;
}

export function ListScopeHeader({
  region,
  country,
  figures,
  lens = 'rated',
  countSentence = null,
  baseRows = [],
  hasTracked = null,
}: {
  region: string | null;
  country: string | null;
  figures: ListScopeFigures;
  lens?: StatLens;
  countSentence?: string | null;
  baseRows?: readonly StatBrowseBaseRow[];
  hasTracked?: boolean | null;
}) {
  const caption = region ? `Every course in ${region}` : country ? `Every course in ${country}` : 'Every course played';
  const captions = tileCaptions({ country, region }, baseRows, figures);
  const cells = [
    { key: 'courses', label: 'Courses', value: fmtCount(figures.courses), caption: captions.courses },
    { key: 'rounds', label: 'Rounds', value: fmtCount(figures.rounds), caption: captions.rounds },
    { key: 'holes', label: 'Holes', value: fmtCount(figures.holes), caption: captions.holes },
  ];
  const showScopeContent = hasTracked !== false;
  return (
    <section id={ALL_COURSES_ANCHOR} className="ct118-list-head">
      <Head86 kicker={caption} title={listScopeTitle(lens)} />
      {showScopeContent && countSentence ? (
        <div className="ct118-lead" data-ct118-lead>
          {emphasiseDigitRuns(countSentence.trimStart()).map((part, index) => part.emphasis
            ? <b key={index}>{part.text}</b>
            : <React.Fragment key={index}>{part.text}</React.Fragment>)}
        </div>
      ) : null}
      {showScopeContent && figures.courses > 0 ? (
        <div className="ct118-tiles" data-ct118-tiles>
          {cells.map((cell) => (
            <div className="ct118-tile" data-ct118-tile={cell.key} key={cell.key}>
              <b>{cell.value}</b>
              <span>{cell.label}</span>
              {cell.caption ? <small>{cell.caption}</small> : null}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default ListScopeHeader;
