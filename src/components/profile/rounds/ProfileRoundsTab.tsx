/**
 * BRIEF_PROFILE_ROUNDS_TAB — a member's round history on their profile.
 * Brief 105 (mock101): head/chips/tiles, The year(s), Records, Where you play
 * and The log; pure rules in roundsTab101Rules.ts, styles in profileRounds101.css.
 *
 * Missing data is ABSENT, never approximated:
 *  - course_par null  → no to-par figure and out of the to-par average; the
 *                       round still lists with its gross. The form strip is
 *                       differential-based, so par is not needed for it.
 *  - handicap_differential or handicap_index_at_time null → NO form value;
 *    the current index is never substituted for the index held at the time.
 *  - not a full eighteen (isFullEighteen, PersonalBestsSection's test) →
 *    listed and marked, but out of Best, Average, to-par and form.
 */
import React from 'react';
import { ProfileRoundVideos, RoundVideoPill } from '@/features/creator/ProfileRoundVideos';
import type { RoundVideo } from '@/features/creator/profileCreator';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useOwnHandicapState } from '@/lib/whs/useOwnHandicapState';
import { countsTowardIndex } from '@/lib/whs/counting';
import { LinkedHandicapNotice } from '../hero/LinkedHandicapNotice';
import { RoundDetailSheet } from '@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { formatNumber } from '@/i18n/format';
import SeasonSection from './sections/SeasonSection';
import YearSection from './sections/YearSection';
import CoursesPlayedSection from './sections/CoursesPlayedSection';
import { courseStats, parsePlayDate } from './roundsDerivations';
import { SANS } from '@/features/courses/components/holes/analytical/tokens';
import { roundFeats, vsHandicapLabel } from '@/features/explore-magazine/AchievementCallout';
import { handicapPairDisplay } from '@/features/explore-magazine/circleHandicap';
import { toParLabel } from '@/features/explore-magazine/exploreCopy';
import { useOwnHandicapVisibility, useProfileRounds, type ProfileRound } from './useProfileRounds';
import { isFullEighteen, scoring } from './roundPredicates';
import { avgOf, bestIdsByYear, dayMon, dayMonYear, defaultPeriod, fmt1, inPeriod, logTitle, records, recordsTitle, roundsCourseLabel, type Period, type Voice } from './roundsTab101Rules';
import './profileRounds101.css';

interface Props {
  userId: string;
  isOwnProfile: boolean;
  isCreator?: boolean;
  viewerId?: string;
  ownerFirstName?: string | null;
}

type Sort = 'recent' | 'lowest' | 'course';
const INITIAL_ROWS = 20;
const medalTotal = (r: ProfileRound) => (r.medals_gold ?? 0) + (r.medals_silver ?? 0) + (r.medals_bronze ?? 0);
const byDateDesc = (a: ProfileRound, b: ProfileRound) => parsePlayDate(b.play_date).getTime() - parsePlayDate(a.play_date).getTime();
const keyOf = (r: ProfileRound) => r.course_id || `name:${r.course_name ?? 'unknown'}`;
const Chev = () => <svg className="pr101-chev" width="8" height="12" viewBox="0 0 8 12" aria-hidden><path d="M1.5 1.5 6 6l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

type Item = { kind: 'head'; key: string; title: string; sub?: string } | { kind: 'row'; r: ProfileRound };

/** Only the empty owner surface needs link state; populated/visitor histories
 * retain their existing query ownership and never mount a connection invite. */
function EmptyRoundsConnection({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const chip = useOwnHandicapState(userId);
  if (!chip.settled || chip.noHandicap) return null;
  if (chip.linked) return <div className="pr101" data-pr101-linked style={{ fontFamily: SANS }}>
    <Head86 kicker="Rounds" title="Your rounds are on their way" />
    <div className="pr101-linked"><LinkedHandicapNotice provider={chip.connection?.provider} /></div>
  </div>;
  return <div className="pr101" data-pr101-connect style={{ fontFamily: SANS }}>
    <Head86 kicker="Rounds" title="No rounds yet" />
    <div className="pr101-connect">
      <b>Connect your handicap</b>
      <p>Every round you play lands here: your season, your records, where you play and the full log, synced from England Golf and the other unions.</p>
      <button type="button" className="pr101-white" onClick={() => navigate('/manage/handicap')}>Connect your handicap</button>
    </div>
  </div>;
}

export function RoundsSkeleton() {
  return <div className="pr101" aria-busy="true" data-pr101-loading style={{ padding: '28px 0 32px' }}>
    <div style={{ padding: '0 20px' }}><span className="pr101-bone" style={{ width: 84, height: 10 }} /><span className="pr101-bone" style={{ width: 278, maxWidth: '100%', height: 20, marginTop: 10 }} /></div>
    <div className="pr101-chips">{[0, 1, 2, 3].map((i) => <span key={i} className="pr101-bone" style={{ width: 62, height: 32, borderRadius: 11, flex: 'none' }} />)}</div>
    <div className="pr101-tiles">{[0, 1, 2].map((i) => <span key={i} className="pr101-bone" style={{ height: 82, borderRadius: 18 }} />)}</div>
    <div style={{ padding: '34px 20px 0' }}><span className="pr101-bone" style={{ width: 84, height: 10 }} /><span className="pr101-bone" style={{ width: 244, maxWidth: '100%', height: 20, marginTop: 10 }} /></div>
    <span className="pr101-bone" style={{ height: 132, margin: '14px 16px 0', borderRadius: 18 }} />
  </div>;
}

const ProfileRoundsTab: React.FC<Props> = ({ userId, isOwnProfile, viewerId, isCreator = false, ownerFirstName = null }) => {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const q = useProfileRounds(userId);
  const rounds = q.data ?? [];
  const { data: ownVisibility } = useOwnHandicapVisibility(userId, isOwnProfile);
  const [sort, setSort] = React.useState<Sort>('recent');
  const [showAll, setShowAll] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const today = React.useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const [picked, setPicked] = React.useState<Period | null>(null);
  const voice: Voice = { own: isOwnProfile, name: isOwnProfile ? null : ownerFirstName?.trim() || null };
  const bestIds = React.useMemo(() => bestIdsByYear(rounds), [rounds]);

  if (q.isLoading) return <RoundsSkeleton />;
  if (q.isError) {
    return <div className="pr101 pr101-err" data-pr101-error style={{ fontFamily: SANS }}>
      <b>Couldn&apos;t load rounds</b>
      <p>Check your connection and try again.</p>
      <button type="button" className="pr101-white" onClick={() => { void q.refetch?.(); }}>Retry</button>
    </div>;
  }
  if (rounds.length === 0) {
    if (!isOwnProfile) return null;
    return <EmptyRoundsConnection userId={userId} />;
  }

  const period: Period = picked ?? defaultPeriod(rounds, year);
  const emptyYear = period !== 'all' && !rounds.some((r) => parsePlayDate(r.play_date).getFullYear() === period);
  const isPrivateOwn = isOwnProfile && ownVisibility === 'private';
  const recs = records(rounds, year);

  let ordered: ProfileRound[];
  if (sort === 'lowest') {
    ordered = rounds.filter(scoring)
      .sort((a, b) => (a.gross_score as number) - (b.gross_score as number) || byDateDesc(a, b));
  } else if (sort === 'course') {
    const rank = new Map(courseStats(rounds).map((c, i) => [c.key, i]));
    ordered = [...rounds].sort((a, b) => (rank.get(keyOf(a)) ?? Infinity) - (rank.get(keyOf(b)) ?? Infinity) || keyOf(a).localeCompare(keyOf(b)) || byDateDesc(a, b));
  } else {
    ordered = [...rounds].sort(byDateDesc);
  }
  const visible = showAll ? ordered : ordered.slice(0, INITIAL_ROWS);

  const items: Item[] = [];
  let lastKey: string | null = null;
  for (const r of visible) {
    if (sort === 'recent') {
      const y = String(parsePlayDate(r.play_date).getFullYear());
      if (y !== lastKey) { items.push({ kind: 'head', key: `y${y}`, title: y }); lastKey = y; }
    } else if (sort === 'course') {
      const k = keyOf(r);
      if (k !== lastKey) {
        const group = rounds.filter((x) => keyOf(x) === k);
        const a = avgOf(group);
        items.push({ kind: 'head', key: `c${k}`, title: roundsCourseLabel(r.course_name), sub: ` · ${group.length} ${group.length === 1 ? 'round' : 'rounds'}${a != null ? ` · avg ${fmt1(a)}` : ''}` });
        lastKey = k;
      }
    }
    items.push({ kind: 'row', r });
  }

  const renderLog = (roundVideos = new Map<string, RoundVideo[]>()) => {
    let first = sort === 'lowest';
    return (
      <section data-pr101-log style={{ marginTop: 34 }}>
        <Head86 kicker="The log" title={logTitle(sort)} />
        <div className="pr101-chips" role="group" aria-label={t('rounds.sort.a11y', 'Sort rounds')}>
          {(['recent', 'lowest', 'course'] as const).map((s) => (
            <button key={s} type="button" className="pr101-chip" data-pr101-sort={s} aria-pressed={sort === s} onClick={() => setSort(s)}>
              {s === 'recent' ? t('rounds.sort.recent', 'Recent') : s === 'lowest' ? t('rounds.sort.lowest', 'Lowest') : t('rounds.sort.course', 'By course')}
            </button>
          ))}
        </div>
        <div className="pr101-lgrid pr101-lhead"><span /><span>Gross</span><span>Net</span><span>Vs hcp</span><span>Index</span></div>
        <div>
          {items.map((it) => {
            if (it.kind === 'head') {
              first = true;
              return <div key={it.key} className="pr101-group" data-pr101-group>{it.title}{it.sub ? <small>{it.sub}</small> : null}</div>;
            }
            const r = it.r;
            const isFirst = first; first = false;
            const full18 = isFullEighteen(r);
            const toPar = full18 && r.gross_score != null && r.course_par != null ? r.gross_score - r.course_par : null;
            const fs = roundFeats(r, t);
            const net = full18 && r.nett_score != null ? Number(r.nett_score) : null;
            const hasVs = net != null && r.course_par != null;
            const under = hasVs && net! < r.course_par!;
            const toParText = toParLabel(toPar);
            // Deliberately NOT the member's current index: hcp_at_time is the index
            // they held for THAT round. Same header as Explore, different question. Do not "fix".
            const hcpPair = handicapPairDisplay({ handicapIndex: r.hcp_at_time, deltaIndex: r.delta_index });
            const m = medalTotal(r);
            return (
              <button key={r.whs_score_id} type="button" className="pr101-row pr101-lgrid" data-pr101-round={r.whs_score_id} data-first={isFirst ? '' : undefined} onClick={() => setOpenId(r.whs_score_id)}>
                <span style={{ minWidth: 0 }}>
                  <span className="pr101-rname">{sort === 'course' ? dayMonYear(r.play_date) : roundsCourseLabel(r.course_name)}</span>
                  <span className="pr101-meta pr101-tab">
                    {sort !== 'course' ? <span>{dayMon(r.play_date)}</span> : null}
                    <RoundVideoPill rows={roundVideos.get(r.whs_score_id) ?? []} self={isOwnProfile} />
                    {bestIds.has(r.whs_score_id) ? <span className="pr101-ochip" data-pr101-best>BEST</span> : null}
                    {m > 0 ? <span className="pr101-ochip" data-pr101-medal-chip>
                      {(r.medals_gold ?? 0) > 0 ? <i style={{ background: '#F5C542' }} /> : null}
                      {(r.medals_silver ?? 0) > 0 ? <i style={{ background: '#C9CED6' }} /> : null}
                      {(r.medals_bronze ?? 0) > 0 ? <i style={{ background: '#C68A55' }} /> : null}
                      {m}
                    </span> : null}
                    {fs.map((f) => <span key={f} className="pr101-ochip" data-pr101-feat>{f.toUpperCase()}</span>)}
                    {!full18 ? <span className="pr101-ochip m">{(r.whs_joined && r.is_nine_hole ? t('rounds.nineHoles', '9 holes') : t('rounds.notFull', 'Not a full 18')).toUpperCase()}</span> : null}
                  </span>
                </span>
                <span className="pr101-gross">
                  {countsTowardIndex(r) ? <i className="pr101-count" data-pr101-counting aria-label="Counts towards index" /> : null}
                  {r.gross_score != null ? String(r.gross_score) : ''}
                  {toParText ? <em className={(toPar ?? 0) < 0 ? 'u' : undefined}>{toParText}</em> : null}
                </span>
                <span className="pr101-fig m">{net != null ? String(net) : ''}</span>
                <span className={`pr101-fig${under ? ' u' : ''}`}>{hasVs ? vsHandicapLabel(net!, r.course_par!) : ''}</span>
                <span className="pr101-fig m">
                  {hcpPair?.index ?? ''}
                  {hcpPair?.delta ? <sup style={{ color: hcpPair.delta.tone }} aria-hidden>{hcpPair.delta.arrow}</sup> : null}
                </span>
              </button>
            );
          })}
        </div>
        {!showAll && ordered.length > INITIAL_ROWS ? (
          <button type="button" className="pr101-more" data-pr101-show-all onClick={() => setShowAll(true)}>{`Show all ${formatNumber(rounds.length)} ›`}</button>
        ) : null}
      </section>
    );
  };

  return (
    <div className="pr101" style={{ fontFamily: SANS }}>
      {isPrivateOwn ? (
        <div className="pr101-private" data-pr101-private>
          <b>{t('rounds.private.title', 'Only you can see this')}</b>
          <p>Your handicap is set to private, so your rounds are hidden from everyone else.</p>
          <button type="button" onClick={() => navigate('/edit-profile')}>{t('rounds.private.cta', 'Privacy settings')} ›</button>
        </div>
      ) : null}
      <div style={{ marginTop: isPrivateOwn ? 28 : 20 }}>
        <SeasonSection rounds={rounds} period={period} onPeriod={setPicked} current={year} voice={voice} />
      </div>
      {!emptyYear && inPeriod(rounds, period).some(scoring) ? <YearSection rounds={rounds} period={period} today={today} voice={voice} /> : null}
      {recs && recs.length ? (
        <section data-pr101-records style={{ marginTop: 34 }}>
          <Head86 kicker="Records" title={recordsTitle(voice)} />
          <div className="pr101-card">
            {recs.map((rec) => rec.roundId ? (
              <button key={rec.key} type="button" className="pr101-rec" data-pr101-record={rec.key} onClick={() => setOpenId(rec.roundId)}>
                <b>{rec.value}</b>
                <span className="pr101-rec-m"><strong>{rec.label}</strong><small>{rec.caption}</small></span>
                <Chev />
              </button>
            ) : (
              <div key={rec.key} className="pr101-rec" data-pr101-record={rec.key} data-static="">
                <b>{rec.value}</b>
                <span className="pr101-rec-m"><strong>{rec.label}</strong>
                  <small className="pr101-medals">
                    {rec.medals && rec.medals.gold ? <span><i className="pr101-dot g" />{rec.medals.gold}</span> : null}
                    {rec.medals && rec.medals.silver ? <span><i className="pr101-dot s" />{rec.medals.silver}</span> : null}
                    {rec.medals && rec.medals.bronze ? <span><i className="pr101-dot b" />{rec.medals.bronze}</span> : null}
                  </small>
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <CoursesPlayedSection rounds={rounds} userId={userId} viewerId={viewerId} voice={voice} />
      {isCreator ? <ProfileRoundVideos userId={userId} viewerId={viewerId} rounds={rounds}>{renderLog}</ProfileRoundVideos> : renderLog()}
      <RoundDetailSheet open={openId != null} onClose={() => setOpenId(null)} scoreId={openId} profileUserId={userId} />
    </div>
  );
};

export default ProfileRoundsTab;
