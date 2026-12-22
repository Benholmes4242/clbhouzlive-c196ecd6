/** Brief 245 — the Top coach plate: the dark plate with the white rim and
 *  foil. Its own component; the PRO plate and the status plate are never
 *  changed for it, and it never sits beside a name. */
import React from 'react';
import './topCoach.css';

export const TopCoachPlate: React.FC<{ size?: 'small' | 'large' }> = ({ size = 'small' }) => (
  <span className="tc-plate" data-top-coach-plate={size} data-size={size} aria-hidden="true"><span className="tc-foil">TOP COACH</span></span>
);

/** The Activity row's mark: the plate squared to the honour medal's 40px. */
export const TopCoachSquare: React.FC = () => (
  <span className="tc-plate tc-sq" data-top-coach-square aria-hidden="true"><span className="tc-foil">TOP<br />COACH</span></span>
);

export default TopCoachPlate;
