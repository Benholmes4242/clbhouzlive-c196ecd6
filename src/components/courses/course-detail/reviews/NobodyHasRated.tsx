/** REVIEWS_STATE_1 — the signed-off invitation only. The shared sample policy
 * owns zero-rating selection. No score/sample/distribution/category placeholders.
 * Keep the existing first-review handler: no tracked-round or composer changes.
 * Brief 91: Head86, cp86 lede and caption, and a yt89 CTA card; the existing
 * tab lead-in owns the top seam. */
import React from 'react';
import { reviewsCourseState } from '@/lib/reviews/sampleRules';
import { REVIEWS_CATALOGUE_SNAPSHOT, reviewsCatalogueWithoutReview } from '@/lib/reviews/catalogueSnapshot';
import { Head86 } from '../about/lower86Bits';
import '../you/you89.css';
import './reviews91.css';

export interface NobodyHasRatedProps {
  totalRatings: number;
  courseName: string;
  onWriteFirst: () => void;
}

export function NobodyHasRated({ totalRatings, courseName, onWriteFirst }: NobodyHasRatedProps) {
  if (reviewsCourseState(totalRatings) !== 'none') return null;
  const format = (value: number) => value.toLocaleString('en-GB');
  return (
    <section className="rv91-page" aria-labelledby="reviews-first-title">
      <Head86 id="reviews-first-title" kicker="Nobody has rated it" title="You would be the first" />
      <p className="cp86-lede">
        No member has reviewed {courseName}. Yours would be the only word on it until somebody else plays.
      </p>
      <p className="cp86-said">
        <b className="tabular-nums">{format(reviewsCatalogueWithoutReview())} of the {format(REVIEWS_CATALOGUE_SNAPSHOT.total)} courses</b>{' '}we track have no review at all. The ones that do were started by somebody who went first.
      </p>
      <div className="yt89-cta">
        <h3>Write the first review.</h3>
        <p>Reviews score four things — design, condition, clubhouse and facilities — and you can add photographs. You do not need a tracked round here to write one.</p>
        <div className="yt89-btns">
          <button type="button" className="yt89-btn yt89-solid" onClick={onWriteFirst}>Write the first</button>
        </div>
      </div>
    </section>
  );
}
