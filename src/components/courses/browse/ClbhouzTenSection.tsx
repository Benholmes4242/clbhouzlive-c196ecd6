import { useState } from 'react';
import { CourseNameStatus } from '@/features/course-status/CourseStatusMark';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { sizedImageSrc } from '@/utils/imageSrc';
import { useSectionReady } from './PageLoadGate';
import { useClbhouzTenChart } from './useClbhouzTenChart';
import { ClbhouzTenSheet } from './ClbhouzTenSheet';
import { BAND_ROWS, chartVisible, prosEligible, movementLabel, chartPlace, tenEyebrow, tenTitle, votersLine, type ChartCohort, type ChartRow } from './clbhouzTenRules';
import { ClbhouzTenPendingShell } from './ClbhouzTenPendingShell';
import '@/styles/clbhouz-ten.css';
import './coursesTab118.css';
import './clbhouzTenBand.css';

/** Brief 32: Everyone admits the section; the eagerly qualified Pros read settles before the page gate.
 * Brief 222 §2: the section is a chart band, not a rail: #1 as one full-width card, ranks 2 to 5
 * as rows, the week in the eyebrow and the voters line in the foot. Data, the cohort switch,
 * prosEligible, chartVisible and the Full chart sheet are unchanged; a tap on #1 or a row opens
 * the course exactly as a Ten card did. The band's photo layer exists only while #1 has a
 * thumbnail that loads; without one the band is the plain canvas. */
export function ClbhouzTenSection() {
  const [cohort, setCohort] = useState<ChartCohort>('everyone');
  const [sheet, setSheet] = useState(false);
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  const everyone = useClbhouzTenChart('everyone');
  const needsPros = !everyone.isError && (everyone.data?.pros_voters ?? 0) >= 5 && chartVisible(everyone.data);
  const pros = useClbhouzTenChart('pros', 10, needsPros);
  const pending = everyone.isPending || (needsPros && pros.isPending);
  useSectionReady('clbhouzTen', !pending);
  const show = !everyone.isError && chartVisible(everyone.data);
  const navigate = useNavigate();
  if (!pending && !show) return null;
  if (pending) return <ClbhouzTenPendingShell />;
  const chart = (cohort === 'everyone' ? everyone : pros).data;
  const rows = chart?.rows.slice(0, BAND_ROWS) ?? [];
  const one = rows[0];
  if (!one) return null;
  const picture = (row: ChartRow) => (row.thumbnail_image && !failed.has(row.thumbnail_image) ? row.thumbnail_image : null);
  const fail = (url: string) => setFailed(prev => new Set(prev).add(url));
  const open = (row: ChartRow) => navigate(`/courses/${row.course_id}`);
  const onePhoto = picture(one);
  const oneMove = movementLabel(one);
  const voters = cohort === 'everyone' ? chart?.everyone_voters ?? 0 : chart?.pros_voters ?? 0;
  const cohortSwitch = !pros.isError && prosEligible(everyone.data, pros.data) ? (
    <span className="clb-ten-switch" aria-label="Chart cohort">{(['everyone', 'pros'] as const).map(option => <Button variant="ghost" key={option} className="clb-ten-option" aria-pressed={cohort === option} onClick={() => setCohort(option)}>{option === 'everyone' ? 'Everyone' : 'Pros'}</Button>)}</span>
  ) : null;
  return <section className="clb-ten ten222 ct118-section" data-clb-ten data-ten-band={onePhoto ? 'photo' : 'flat'}>
    {onePhoto ? <><div className="ten222-glow" data-ten-glow aria-hidden="true" style={{ backgroundImage: `url("${sizedImageSrc(onePhoto, 480)}")` }} /><div className="ten222-veil" aria-hidden="true" /></> : null}
    <div className="ten222-in">
      <div className="ten222-head" data-ov48-head>
        <span className="ten222-kicker" data-ten-eyebrow>{tenEyebrow(chart?.week_start)}</span>
        <div className="ten222-title-row"><h2 className="ten222-title">{tenTitle(cohort)}</h2>{cohortSwitch}</div>
      </div>
      <button type="button" className="ten222-one" data-ten-one data-ten-rank={one.rank} aria-label={`${one.rank}. ${one.name}`} onClick={() => open(one)}>
        {onePhoto ? <><img className="ten222-one-photo" data-ten-one-photo src={sizedImageSrc(onePhoto, 480)} alt="" decoding="async" onError={() => fail(onePhoto)} /><span className="ten222-one-shade" /></> : null}
        <span className="ten222-one-rank">{one.rank}</span>
        {oneMove !== null && <span className="ten222-chip" data-ten-chip data-movement={one.movement}>{oneMove}</span>}
        <span className="ten222-one-foot">
          <CourseNameStatus courseId={one.course_id} name={one.name}><span className="ten222-one-name">{one.name}</span></CourseNameStatus>
          <span className="ten222-one-place" style={{ display: 'block' }}>{chartPlace(one)}</span>
          <span className="ten222-rule" style={{ display: 'block' }} />
          <span className="ten222-figs">
            <span className="ten222-fig"><b>{one.points}</b><small>Points</small></span>
            <span className="ten222-fig"><b>{one.tens}</b><small>Tens</small></span>
            {one.story ? <span className="ten222-story" data-ten-story>{one.story}</span> : null}
          </span>
        </span>
      </button>
      <div className="ten222-list">
        {rows.slice(1).map(row => {
          const thumb = picture(row);
          const move = movementLabel(row, true);
          return <button type="button" key={row.course_id} className="ten222-row" data-ten-row data-ten-rank={row.rank} aria-label={`${row.rank}. ${row.name}`} onClick={() => open(row)}>
            <span className="ten222-rank">{row.rank}</span>
            <span className="ten222-thumb" data-ten-thumb={thumb ? 'photo' : 'empty'}>{thumb ? <img src={sizedImageSrc(thumb, 46)} alt="" loading="lazy" decoding="async" onError={() => fail(thumb)} /> : null}</span>
            <span className="ten222-mid"><CourseNameStatus courseId={row.course_id} name={row.name}><span className="ten222-name">{row.name}</span></CourseNameStatus><span className="ten222-place">{chartPlace(row)}</span></span>
            <span className="ten222-points"><b>{row.points}</b><small>Points</small></span>
            <span className="ten222-move">{move !== null && <span className="ten222-mv" data-ten-move data-movement={row.movement}>{move}</span>}</span>
          </button>;
        })}
      </div>
      <div className="ten222-foot"><span data-ten-voters>{votersLine(cohort, voters)}</span><button type="button" className="ten222-full" onClick={() => setSheet(true)}>Full chart ›</button></div>
    </div>
    <ClbhouzTenSheet cohort={cohort} open={sheet} onOpenChange={setSheet} />
  </section>;
}
