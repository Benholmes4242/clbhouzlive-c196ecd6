import React, { useMemo } from 'react';
import { fullViewportWidth } from '@/utils/imageSrc';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Pencil, ChevronRight } from 'lucide-react';
import { FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { INDEX_DELTA } from '@/lib/tokens/indexDelta';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { courseLabel } from '@/features/explore-magazine/useClubWeekRounds';
import { useClubGolfers } from '@/features/explore-magazine/useClubGolfers';
import { useProfileRounds, isFullEighteen } from '@/components/profile/rounds/useProfileRounds';
import { fmtSigned } from '@/features/profile-sheet-v2/sheetState';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { homeTileCaptions, otherMembersLabel } from '@/lib/profile/profile98Rules';
import { useClubsCourses, type ClubCourse } from './useClubsCourses';
import '../overview/profile98.css';

interface Club { id: string; name: string; isPrimary?: boolean }
interface ClubsCardProps {
  homeClub: Club | null;
  secondaryClubs: Club[];
  isOwner: boolean;
  isPrivate?: boolean;
  profileId?: string;
  viewerId?: string;
  onEditClick?: () => void;
  onSetHomeClub?: () => void;
  pendingClubName?: string | null;
  ownerFirstName?: string | null;
  className?: string;
}

const VS_AWAY_FLOOR = 5;
function locationOf(course: ClubCourse | undefined): string | null {
  if (!course) return null;
  const parts = [course.region, course.sub_country ?? course.country].filter((part, index, all): part is string => !!part && all.indexOf(part) === index);
  return parts.length ? parts.join(', ') : null;
}
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const shortDate = (date: string) => {
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00Z` : date);
  return Number.isFinite(parsed.getTime()) ? parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }) : null;
};

const ClubsCard: React.FC<ClubsCardProps> = ({
  homeClub, secondaryClubs, isOwner, isPrivate = false, profileId, viewerId,
  onEditClick, onSetHomeClub, pendingClubName, ownerFirstName, className,
}) => {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const clubIds = useMemo(() => [homeClub?.id, ...secondaryClubs.map((club) => club.id)].filter(Boolean) as string[], [homeClub?.id, secondaryClubs]);
  const { data: coursesByClub = {} } = useClubsCourses(clubIds);
  const { data: rounds = [] } = useProfileRounds(profileId);
  const { data: golfersRaw } = useClubGolfers(viewerId, homeClub?.id ?? null, !!homeClub) as {
    data?: { userId: string; photoUrl: string | null; name: string }[];
  };
  const qualifying = useMemo(() => rounds.filter(isFullEighteen), [rounds]);
  const roundsAtClub = (clubId: string) => {
    const ids = new Set((coursesByClub[clubId] ?? []).map((course) => course.id));
    return qualifying.filter((round) => round.course_id && ids.has(round.course_id));
  };
  const title = homeClub
    ? isOwner ? 'Where you play most' : `Where ${ownerFirstName || 'they'} plays most`
    : 'Where do you play?';
  const head = <Head86 kicker="Home club" title={title} meta={isOwner && onEditClick
    ? <button type="button" className="pf98-head-meta" aria-label={t('clubs.edit', 'Edit clubs')} onClick={onEditClick}><Pencil size={15} /></button> : undefined} />;

  if (!homeClub) {
    if (!isOwner || isPrivate) return null;
    return <div className={className}><Section86 testId="home-club">
      {head}
      {pendingClubName ? <div className="pf98-card" style={{ borderColor: 'rgba(247,147,30,.35)', background: 'rgba(247,147,30,.06)' }}>
        <b className="pf98-card-title">{pendingClubName}</b>
        <p className="pf98-card-copy" style={{ color: 'var(--pf98-amber)' }}>{t('clubs.pending', 'Waiting to be added to the catalogue')}</p>
      </div> : <div className="pf98-card">
        <b className="pf98-card-title">Add your home club</b>
        <p className="pf98-card-copy">Your rounds there, your best score and how you play at home against away.</p>
        <button type="button" className="pf98-card-button pf98-card-button-dark" onClick={onSetHomeClub ?? onEditClick}>Add home club</button>
      </div>}
      {secondaryClubs.length > 0 && <SecondaryRows clubs={secondaryClubs} coursesByClub={coursesByClub} onOpen={(id) => navigate(`/courses/${id}`)} />}
    </Section86></div>;
  }

  const courses = coursesByClub[homeClub.id] ?? [];
  const first = courses[0];
  const multi = courses.length > 1;
  const labels = multi ? courses.map((course) => courseLabel(course.name ?? '', homeClub.name)).filter(Boolean).join(' & ') : null;
  const subline = [locationOf(first), labels].filter(Boolean).join(' · ');
  const tappable = courses.length === 1;
  const here = roundsAtClub(homeClub.id);
  const homeIds = new Set(courses.map((course) => course.id));
  const away = qualifying.filter((round) => !round.course_id || !homeIds.has(round.course_id));
  const hereDiffs = here.map((round) => round.handicap_differential).filter((value): value is number => value != null);
  const awayDiffs = away.map((round) => round.handicap_differential).filter((value): value is number => value != null);
  const showVsAway = here.length >= VS_AWAY_FLOOR && away.length >= VS_AWAY_FLOOR && hereDiffs.length > 0 && awayDiffs.length > 0;
  const vsAway = showVsAway ? Math.round((mean(hereDiffs) - mean(awayDiffs)) * 10) / 10 : null;
  const bestRound = here.filter((round) => round.gross_score != null).reduce<(typeof here)[number] | null>((best, round) => !best || Number(round.gross_score) < Number(best.gross_score) ? round : best, null);
  const bestCourse = courses.find((course) => course.id === bestRound?.course_id);
  const captions = homeTileCaptions({
    multiCourse: multi,
    roundsByCourse: courses.map((course) => ({ label: courseLabel(course.name ?? '', homeClub.name), count: here.filter((round) => round.course_id === course.id).length })),
    bestCourseLabel: bestCourse ? courseLabel(bestCourse.name ?? '', homeClub.name) : null,
    bestDate: bestRound ? shortDate(bestRound.play_date) : null,
    vsAway, showVsAway,
  });
  const figures: Array<{ id: string; value: string; label: string; caption?: string; better?: boolean }> = [];
  if (here.length > 0) {
    figures.push({ id: 'rounds', value: String(here.length), label: 'ROUNDS HERE', caption: captions.rounds });
    if (bestRound?.gross_score != null) figures.push({ id: 'best', value: String(bestRound.gross_score), label: 'BEST', caption: captions.best });
    if (vsAway != null) figures.push({ id: 'away', value: fmtSigned(vsAway), label: 'VS AWAY', caption: captions.vsAway, better: vsAway < 0 });
  }
  const golfers = (golfersRaw ?? []).filter((golfer) => golfer.userId !== profileId);

  return <div className={className}><Section86 testId="home-club">
    {head}
    <div role={tappable ? 'button' : undefined} tabIndex={tappable ? 0 : undefined}
      onClick={tappable ? () => navigate(`/courses/${first.id}`) : undefined}
      onKeyDown={tappable ? (event) => { if (event.key === 'Enter' || event.key === ' ') navigate(`/courses/${first.id}`); } : undefined}
      className="pf98-home-photo">
      <CourseImageFallback courseId={first?.id} courseName={first?.name ?? homeClub.name} imageUrl={first?.thumbnail_image}
        flatWhenEmpty cssWidth={fullViewportWidth()} style={{ position: 'absolute', inset: 0 }} />
      <div className="pf98-home-shade" />
      {multi && <span className="pf98-course-chip">{courses.length} COURSES</span>}
      <div className="pf98-home-copy"><b className="pf98-home-name">{homeClub.name}</b>{subline && <span className="pf98-home-place">{subline}</span>}</div>
    </div>

    {rounds.length > 0 && here.length === 0 && <p className="pf98-caption">{t('clubs.noRoundsHere', 'No rounds posted here yet.')}</p>}
    {figures.length > 0 && <div className="ov48-tiles pf98-tiles pf98-home-tiles" style={{ gridTemplateColumns: `repeat(${figures.length},minmax(0,1fr))` }}>
      {figures.map((figure) => <div key={figure.id} className="ov48-tile pf98-tile">
        <b className={figure.better ? 'pf98-vs-better' : undefined} style={FIGS}>{figure.value}</b>
        <span className="ov48-tile-label">{figure.label}</span>
        {figure.caption && <small className="pf98-tile-caption">{figure.caption}</small>}
      </div>)}
    </div>}

    {golfers.length > 0 && <button type="button" className="cp82-members pf98-slim" onClick={() => navigate('/find-people')}>
      <span className="cp82-members-faces pf98-member-faces">{golfers.slice(0, 3).map((golfer) => <span key={golfer.userId}><SquircleAvatar size={24} src={golfer.photoUrl ?? undefined} alt={golfer.name} userId={golfer.userId} /></span>)}</span>
      <span className="cp82-members-text">{otherMembersLabel(golfers.length)}</span>
      <ChevronRight size={14} className="cp82-members-chevron" />
    </button>}
    <SecondaryRows clubs={secondaryClubs} coursesByClub={coursesByClub} onOpen={(id) => navigate(`/courses/${id}`)} />
  </Section86></div>;
};

const SecondaryRows: React.FC<{
  clubs: Club[];
  coursesByClub: Record<string, ClubCourse[]>;
  onOpen: (courseId: string) => void;
}> = ({ clubs, coursesByClub, onOpen }) => <>
  {clubs.map((club) => {
    const first = (coursesByClub[club.id] ?? [])[0];
    const text = <><span className="cp82-members-text">Also a member at <b>{club.name}</b></span><ChevronRight size={14} className="cp82-members-chevron" /></>;
    return first
      ? <button type="button" key={club.id} className="cp82-members pf98-slim pf98-secondary" onClick={() => onOpen(first.id)}>{text}</button>
      : <div key={club.id} className="cp82-members pf98-slim pf98-secondary">{text}</div>;
  })}
</>;

export default ClubsCard;
