/** Brief 106: handicap-native records only; scoring records belong to Rounds.
 * History is supplied from the dashboard's existing 'all' snapshot so isolated
 * score-reader consumers do not acquire another hook or a new read.
 */
import React, { useState } from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { Button } from '@/components/ui/button';
import { useAllScores } from '@/lib/whs/hooks';
import type { HandicapPoint } from '@/lib/whs/types';
import { fmtDiff } from '@/lib/whs/format';
import RoundDetailSheet from './round-detail/RoundDetailSheet';
import { COPY106, formatIndex, handicapRecords } from '../handicapTab106Rules';
import '../profileHandicap106.css';
interface Props {connectionId:string;userId?:string|null;currentHandicap:number|null;viewMode?:'owner'|'friend';ownerFirstName?:string|null;history?:readonly HandicapPoint[]}
export const PersonalBestsSection: React.FC<Props> = ({connectionId,userId=null,currentHandicap,history=[]}) => {
  const {data:scores,isFetched} = useAllScores(connectionId);
  const [selected,setSelected] = useState<string|null>(null);
  const records=handicapRecords(scores ?? [],history,currentHandicap);
  if(!isFetched || (records.low==null && !records.best)) return null;
  const best=records.best;
  const content=best && <><span className="ph106-record-value">{fmtDiff(best.handicap_differential as number)}</span><div><b>Best differential</b><small>{records.bestCaption}</small></div></>;
  return <section className="ph106-section"><div className="ph106-head"><Head86 kicker={COPY106.records} title={COPY106.recordsTitle}/></div><div className="ph106-card">
    {records.low!=null && <div className="ph106-record" data-ph106-record="index"><span className="ph106-record-value">{formatIndex(records.low)}</span><div><b>Lowest index</b><small>{records.lowCaption}</small></div></div>}
    {best && (best.id ? <Button type="button" variant="ghost" className="ph106-record" data-ph106-record="diff" aria-label={['Best differential',best.course?.name,best.play_date,fmtDiff(best.handicap_differential as number)].filter(Boolean).join(' · ')} onClick={() => setSelected(best.id)}>{content}</Button> : <div className="ph106-record" data-ph106-record="diff">{content}</div>)}
  </div>{selected && <RoundDetailSheet scoreId={selected} connectionId={connectionId} profileUserId={userId} open onClose={() => setSelected(null)} handicapDelta={null}/>}</section>;
};
export default PersonalBestsSection;
