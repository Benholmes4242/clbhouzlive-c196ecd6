/** Brief 106: one five-round ladder, with no alternative projection maths.
 * Course selection keeps its existing newest-first tie rule; only the ladder
 * is chronological. No read occurs here: the dashboard supplies its snapshot.
 */
import React from 'react';
import { Lock } from 'lucide-react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { countsTowardIndex } from '@/lib/whs/counting';
import { fmtDiff } from '@/lib/whs/format';
import type { WhsScore } from '@/lib/whs/types';
import { COPY106, day, formatIndex, whatsNext, words } from '../handicapTab106Rules';
import '../profileHandicap106.css';
export default function WhatsNextSection({scores,currentHandicap}:{scores:readonly WhsScore[];currentHandicap:number|null}) {
  const model = whatsNext(scores,currentHandicap);
  if (!model) return null;
  if (model.kind === 'filling') return <section className="ph106-section" data-ph106-next="filling">
    <div className="ph106-head"><Head86 kicker={COPY106.next} title={COPY106.filling}/></div>
    <div className="ph106-held">Nothing drops out until you have twenty rounds. You have <b>{model.count}</b>, so every round you post adds to them: <b>{20-model.count} to go</b>.</div>
  </section>;
  const {course,target,ageing} = model;
  return <section className="ph106-section" data-ph106-next={model.kind}>
    <div className="ph106-head"><Head86 kicker={COPY106.next} title={model.title}/><p className="ph106-lead">{model.lead}</p></div>
    <div className="ph106-card">{model.rows.map((row,i) => <div className="ph106-ladder-row" data-ph106-ladder={i+1} key={row.leaving.id}>
      <div className="ph106-ordinal">{i === 0 ? <>Next<br/>round</> : ['','2nd','3rd','4th','5th'][i]}</div>
      <div className="ph106-ladder-copy"><b>{day(row.leaving.play_date)}</b>{!countsTowardIndex(row.leaving) ? " leaves. It didn't count." : row.best ? <> leaves: your {fmtDiff(row.leaving.handicap_differential as number)} at {row.leaving.course?.name}, the best of your twenty.</> : <> leaves: a {fmtDiff(row.leaving.handicap_differential as number)} at {row.leaving.course?.name}. {fmtDiff(row.replacement)} takes its place.</>}</div>
      <div className="ph106-ladder-figure"><b data-ladder-figure className={row.figure > (currentHandicap ?? 0) ? 'ph106-red' : ''}>{formatIndex(row.figure)}</b>
        {i===0 && model.locked && <span className="ph106-locked"><Lock size={11} strokeWidth={2.6}/>Locked</span>}
        {row.rise>0 && <span className="ph106-red">+{row.rise.toFixed(1)}</span>}
      </div>
    </div>)}</div>
    {course && (target || ageing?.holdGross != null) && <>
      <div className="ph106-how">
        {target && <p><span className="ph106-how-kicker">Next round</span>{model.prefix && "It can't go up, whatever you shoot. "}A <b>{target.gross}</b> or better at {course.name} brings it down to <b>{formatIndex(target.index)}</b>.</p>}
        {ageing?.holdGross != null && <p><span className="ph106-how-kicker">To stay at {formatIndex(currentHandicap ?? 0)}</span>{ageing.inRounds===1 ? 'Your next round needs a ' : `One of your next ${words(ageing.inRounds ?? 0)} needs a `}<b>{ageing.holdGross}</b> or better at {course.name}.</p>}
      </div><p className="ph106-footnote">Scores are for {course.name}, your most played course in your last twenty.</p>
    </>}
  </section>;
}
