import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { ordinal } from '@/lib/text/numbers';
import { MIN_RATINGS, shortenCourseName, type ArgumentInput } from './theArgument';
import './top100Compare.css';
import { Head86 } from '../course-detail/about/lower86Bits';
import { emphasiseDigitRuns } from '../browse/coursesTab118Rules';
import '../browse/coursesTab118.css';
export type NearCourse = ArgumentInput & { ratedByYou?: boolean };
export function oneRatingAway(rows: NearCourse[]): NearCourse[] { return rows.filter(c => c.publishedRank != null && c.ratingCount === MIN_RATINGS-1 && !c.ratedByYou).sort((a,b)=>(a.publishedRank ?? 0)-(b.publishedRank ?? 0)); }
export function Top100OneRatingAway({ courses,listLabel,onOpenCourse,onRate }: {courses:NearCourse[];listLabel:string;onOpenCourse:(id:string)=>void;onRate:(id:string)=>void}) {
 const eligible=oneRatingAway(courses); if (!eligible.length) return null;
 return <section className="t100b-section" data-t119-near><Head86 kicker="One rating away" title="Help decide where these sit" /><div className="ct118-lead" data-ct118-lead>{emphasiseDigitRuns(`${eligible.length} ${listLabel} courses have one golfer rating. A second puts each into the comparison.`).map((part,i) => part.emphasis ? <b key={i}>{part.text}</b> : <span key={i}>{part.text}</span>)}</div><div className="t100b-near-rail">{eligible.map(c => <div className="t100b-near-card" key={c.id}><button type="button" className="t100b-image-button" aria-label={`${c.name}, open course`} onClick={() => onOpenCourse(c.id)}><CourseImageFallback courseId={c.id} courseName={c.name} imageUrl={c.imageUrl} cssWidth={156} style={{ height: '100%' }} /></button><div className="t100b-near-name">{shortenCourseName(c.name)}</div><div className="t100b-near-line">Officially {ordinal(c.publishedRank ?? 0)}</div><div className="t119-pips"><i aria-hidden /><i aria-hidden />1 of 2 ratings</div><div className="t119-rate-foot"><button type="button" className="t100b-rate" onClick={() => onRate(c.id)}>Rate it</button></div></div>)}</div></section>;
}
