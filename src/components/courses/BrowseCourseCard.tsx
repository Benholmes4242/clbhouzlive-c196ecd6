/** Course list V2 has one presentation for browse and Top 100. Leads are
 * display-only; record identity comes from the existing batched holder read.
 * shortCoursePart owns names across this card, Latest holes and the viewer. */
import React from 'react';
import { getOptimizedImageUrl, generateImageSrcSet } from '@/utils/enhancedImageOptimization';
import { TOPAR_RED } from '@/features/courses/components/holes/analytical/tokens';
import { CategoryScores } from '@/components/courses/course-detail/CategoryScores';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { Button } from '@/components/ui/button';
import { shortCoursePart } from '@/lib/courseMedia/memberShotPosts';
import type { StatBrowseRow, StatLens } from './useStatBrowse';
import type { CourseRecordHolderEntry, CourseListPlayer } from './useCourseRecordHolders';
import { courseListLead } from './courseListCardRules';
import { top100CardLead, hasTop100Rating } from './top100/top100Tab119Rules';
import { ordinal } from '@/lib/text/numbers';
import { fmtCount } from './browse/format';
import './courseListCard.css';
import { PlayedPill, PlayedTickButton, PlayedYouLine, WithPlayedTick, OFF_TICK, type Tick, type PlayedTickSource } from '@/features/played/PlayedTick';
import { stampMonth, stampWord, type CardStamp } from './top100/top100PassportRules';
import './top100/top100Passport.css';

export const PHOTO_H = 190;
export const TOP100_PHOTO_H = 190;
export const RECORD_GOLD = 'var(--course-list-record)';
interface BrowseCourseCardProps {
  row: StatBrowseRow;
  onClick: () => void;
  variant?: 'browse' | 'top100';
  lens?: StatLens;
  rank?: number | null;
  officialRank?: number | null;
  golfersRank?: number | null;
  difficultyPercentile?: number | null;
  viewerRounds?: number;
  viewerBest?: number | null;
  recordHolder?: string | null;
  players?: CourseListPlayer[];
  holder?: CourseRecordHolderEntry | null;
  viewerId?: string | null;
  /** Brief 50: opt-in played tick, pill and you-line (Courses + Top 100 lists only). */
  playedTick?: PlayedTickSource;
  /** Brief 276: the passport stamp on a collected Top 100 course; replaces the PLAYED/REVIEWED pill. */
  stamp?: CardStamp | null;
}
export function BrowseCourseCard(props: BrowseCourseCardProps) {
  return props.playedTick
    ? <WithPlayedTick courseId={props.row.course_id} source={props.playedTick} render={(tick) => <BrowseCourseCardBody {...props} tick={tick} />} />
    : <BrowseCourseCardBody {...props} tick={OFF_TICK} />;
}
function BrowseCourseCardBody({ row, onClick, variant = 'browse', lens = 'played', rank = null,
  officialRank = null, golfersRank = null, recordHolder = null, players = [], holder = null, viewerId = null, stamp = null, tick }: BrowseCourseCardProps & { tick: Tick }) {
  const top100 = variant === 'top100';
  const ratedTop100 = top100 && hasTop100Rating(row.review_count);
  const effectiveLens = top100 ? (ratedTop100 || officialRank != null ? 'rated' : 'played') : lens;
  const lead = top100 ? top100CardLead(row, golfersRank) : courseListLead(effectiveLens, row);
  const shortName = shortCoursePart(row.name);
  const location = [row.region, row.sub_country].filter(Boolean).join(', ') || row.country;
  const record = holder && row.course_record != null && holder.holderName.trim() &&
    (top100 ? Boolean(recordHolder) : holder.recordGross === row.course_record) ? holder : null;
  const noRounds = top100 && row.all_rounds === 0;
  const recordMine = !!viewerId && record?.holderId === viewerId;
  const faces = players.slice(0, 3);
  // The same number never prints twice: a rounds lead pairs with members.
  const leadIsRounds = /^rounds?$/.test(lead.label);
  const sideCount = effectiveLens === 'played' ? (row.all_rounds > 0 ? row.played_members : 0) : leadIsRounds ? row.members : row.rounds;
  const sideWord = effectiveLens === 'played'
    ? (row.played_members === 1 ? 'member' : 'members')
    : leadIsRounds ? (row.members === 1 ? 'member' : 'members') : (row.rounds === 1 ? 'round' : 'rounds');
  const contents = <>
    <div className="course-list-photo" style={{ height: top100 ? TOP100_PHOTO_H : PHOTO_H }}>
      {row.image_url ? <img src={getOptimizedImageUrl(row.image_url, { width: 640 })}
        srcSet={generateImageSrcSet(row.image_url, [{ width: 400 }, { width: 640 }, { width: 800 }])}
        sizes="100vw" alt="" loading="lazy" decoding="async" /> : null}
      <div aria-hidden className="course-list-scrim" />
      {stamp ? <CardStampMark stamp={stamp} /> : null}
      <div className="course-list-name-block">
        {rank != null ? <div className="course-list-position">{rank}</div> : null}
        <div className="course-list-name-column"><h3 className="course-list-name">{shortName}</h3>
          <div className="course-list-area">{location}{top100 && officialRank != null ? ` · Officially ${ordinal(officialRank)}` : ''}<PlayedPill status={stamp ? null : tick.pill} /></div>
        </div>
      </div>
    </div>
    <div className="course-list-body">
    {noRounds && !ratedTop100 ? <div className="course-list-no-rounds">No member has logged an official round yet. <span>Be the first.</span></div> : <>
      <div className="course-list-lead">
        <div className="course-list-lead-value"><div className="course-list-figure" data-tone={effectiveLens === 'lowest' && recordMine ? 'mine' : lead.tone}>{lead.value}</div><div className="course-list-lead-label">{lead.label}</div></div>
        {sideCount > 0 ? <div className="course-list-members" data-side={leadIsRounds ? 'members' : 'rounds'}>
          {faces.length > 0 ? <span className="course-list-faces" aria-hidden style={{ width: 20 + (faces.length - 1) * 15 }}>
            {faces.map((player, index) => <span key={player.id} className="course-list-face" style={{ left: index * 15, zIndex: 3 - index }}>
              <SquircleAvatar src={player.photoUrl} userId={player.id} size={20} alt={player.name ?? ''} surface="canvas" hairlineRing />
            </span>)}
          </span> : null}
          <span><b>{fmtCount(sideCount)}</b> {sideWord}</span>
        </div> : null}
      </div>
      {noRounds ? <div className="course-list-no-rounds t119-rated-no-rounds">No official rounds logged yet. <span>Be the first.</span></div> : null}
      {!noRounds && record ? <div className="course-list-record" data-mine={recordMine ? '' : undefined}>
        <SquircleAvatar src={record.photoUrl} userId={record.holderId} size={26} alt={top100 ? recordHolder ?? record.holderName : record.holderName} surface="canvas" hairlineRing />
        <div className="course-list-holder"><div className="course-list-record-label">LOWEST GROSS</div><div className="course-list-holder-name">{top100 ? recordHolder : record.holderName}</div></div>
        {effectiveLens !== 'lowest' ? <div className="course-list-record-score" style={{ flex: 'none', whiteSpace: 'nowrap' }}><div className="course-list-gross">{row.course_record}</div><div className="course-list-gross-label">GROSS</div></div> : null}
      </div> : null}
    </>}
    {[row.design_score, row.condition_score, row.clubhouse_score, row.facilities_score].some(value => value != null) ?
      <CategoryScores layout="strip" scores={{ design: row.design_score, condition: row.condition_score, clubhouse: row.clubhouse_score, facilities: row.facilities_score }} /> : null}
  </div>
  </>;
  const card = top100
    ? <button type="button" className="course-list-card t119-course-card" onClick={onClick} aria-label={`View ${row.name}`}>{contents}</button>
    : <Button variant="ghost" type="button" className="course-list-card" onClick={onClick} aria-label={`View ${row.name}`} style={{ '--course-list-under': TOPAR_RED } as React.CSSProperties}>{contents}</Button>;
  if (!tick.on) return card;
  return <div className="pl-wrap" data-played-card>
    {card}
    <PlayedTickButton courseId={row.course_id} name={row.name} variant="card" tick={tick} />
    <PlayedYouLine courseId={row.course_id} tick={tick} />
  </div>;
}
/** Brief 276: the ink stamp, tilted, left of the played tick; red with RARE for a rare stamp. */
function CardStampMark({ stamp }: { stamp: CardStamp }) {
  const month = stampMonth(stamp.date);
  return <span className="t276-stamp" aria-hidden data-card-stamp={stamp.how} data-rare={stamp.rare ? '' : undefined}>
    {stamp.rare ? <i>RARE</i> : null}<b>{stampWord(stamp.how)}</b>{month ? <span>{month}</span> : null}
  </span>;
}
export default BrowseCourseCard;
