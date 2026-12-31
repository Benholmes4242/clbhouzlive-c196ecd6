import React from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import type { StatBrowseBaseRow, StatLens } from '../useStatBrowse';
import { ALL_COURSES_ANCHOR } from './ByRegionSection';
import { listScopeTitle } from './coursesTab118Rules';
import './coursesTab118.css';

/** Brief 118 — the scoped list's Head86 (the lead and tiles were removed on 31 Dec 2026). */
export interface ListScopeFigures {
  courses: number;
  rounds: number;
  /** rounds × 18 for the same scope; exact (see browseFiguresForScope). */
  holes: number;
  avgToPar?: number | null;
}

/* Courses fixes (31 Dec 2026, signed off): the count line ("735 of 23,391 courses tracked…") and the three figure tiles
   are gone. The header is the kicker and title only; the area/region filters sit straight under it. The figure props
   stay on the signature so callers are unchanged, but nothing here reads them. */
export function ListScopeHeader({
  region,
  country,
  lens = 'rated',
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
  return (
    <section id={ALL_COURSES_ANCHOR} className="ct118-list-head">
      <Head86 kicker={caption} title={listScopeTitle(lens)} />
    </section>
  );
}

export default ListScopeHeader;
